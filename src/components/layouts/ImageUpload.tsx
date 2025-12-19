"use client"

import { useRef, useState } from "react"
import { Button } from "@/src/components/ui/button"
import { Input } from "@/src/components/ui/input"
import { Loader2, Upload } from "lucide-react"
import { removeBackgroundAction } from "@/src/tools/movebg.tool"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { toast } from "sonner"
import { extractJsonFromText } from "@/src/lib/utils"
import { ImageCompare } from "@/src/components/layouts/ImageCompare"
import { ProductImageDescription } from "@/src/app/(back-end)/api/ai/image/route"
import { generateUniqueCode } from "@/src/action/util/util"

interface ImageUploadPluginProp {
  onDescriptionAI?: (value: ProductImageDescription | null) => void
  onClaudenaryLinks?: (links: string[] | null) => void
  closeModal?: () => void
  aiAgent?: string
}

export default function ImageUploadPlugin({ onDescriptionAI, onClaudenaryLinks, closeModal, aiAgent }: ImageUploadPluginProp) {
  const [file, setFile] = useState<File | null>(null)
  const [imageUrl, setImageUrl] = useState("")
  const [result, setResult] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const selectFile = useRef<HTMLInputElement | null>(null)

  const { sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: aiAgent || "/api/ai/image" }),
    onFinish: (message: any) => {
      try {
        const raw = message.message.parts[1]?.text ?? ""
        const parsed = extractJsonFromText(raw)
        onDescriptionAI?.(parsed)
        toast.success("Descrição extraída com sucesso!")
      } catch {
        toast.error("Falha ao converter a descrição")
      }
    },
    onError: (error) => toast.error("Erro ao descrever a imagem: " + error.message),
  })

  async function handleRemoveBg() {
    if (!file && !imageUrl) return
    setLoading(true)
    const data = new FormData()

    try {
      if (file) {
        data.append("file", file)
      } else if (imageUrl) {
        data.append("imageUrl", imageUrl)
      }

      const output = await removeBackgroundAction(data)
      setResult(output)
    } catch {
      toast.error("Ocorreu um erro ao remover o fundo.")
    }

    setLoading(false)
  }

  async function handleDescribeImage() {
    try {
      if (file) {
        const dataTransfer = new DataTransfer()
        dataTransfer.items.add(file)
        return await sendMessage({ files: dataTransfer.files })
      }

      if (imageUrl) {
        return await sendMessage({ text: imageUrl })
      }
    } catch {
      toast.error("Erro ao preparar imagem para descrição.")
    }
  }

  // NOVO: Enviar imagem para Claudenary
  async function handleAddToClaudenary() {
    if (!file && !imageUrl && !result) return
    setSaving(true)

    try {
      const formData = new FormData()
      // Se existir imagem com fundo removido, converter para Blob
      if (result) {
        const res = await fetch(result) // result pode ser uma URL ou base64
        const blob = await res.blob()
        formData.append("file", blob, generateUniqueCode(9)) // nome opcional
      } else if (file) {
        formData.append("file", file) // nome opcional
      } else if (imageUrl) {
        const tmpData = [];
        tmpData.push(imageUrl)
        onClaudenaryLinks?.(tmpData || [])
        setSaving(false)
        closeModal?.()
        return;
      }

      const res = await fetch("/api/claudenary/upload", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) throw new Error("Falha ao enviar imagem")
      const data = await res.json()
      onClaudenaryLinks?.(data.links || [])
      toast.success("Imagem adicionada ao Claudenary com sucesso!")
      closeModal?.()
    } catch (err: any) {
      toast.error("Erro ao enviar para Claudenary: " + err.message)
    } finally {
      setSaving(false)
    }
  }


  function handleUrlChange(e: React.ChangeEvent<HTMLInputElement>) {
    const url = e.target.value
    setImageUrl(url)
    setFile(null)
    setResult(null)

    if (url.startsWith("http://") || url.startsWith("https://")) setPreview(url)
    else setPreview(null)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setImageUrl("")
    setResult(null)
    setPreview(URL.createObjectURL(f))
  }

  function onDragOver(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(true)
  }

  function onDragLeave() {
    setIsDragging(false)
  }

  function onDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragging(false)
    const f = e.dataTransfer.files?.[0]
    if (!f) return
    setFile(f)
    setImageUrl("")
    setResult(null)
    setPreview(URL.createObjectURL(f))
  }

  return (
    <div className="flex flex-col justify-center items-center p-6 space-y-6">
      {/* DROPPER */}
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={() => selectFile.current?.click()}
        className={`
          border-2 border-dashed w-full rounded-md p-2 text-center text-sm select-none min-h-64 
          flex items-center justify-center transition-all duration-200
          ${isDragging ? "border-[var(--main-color)] bg-muted cursor-move" : "cursor-pointer border-muted-foreground/30 hover:border-[var(--main-color)] hover:bg-sidebar"}
        `}
      >
        {preview ? (
          <div className="w-full">
            {!result && (
              <img src={preview} alt="preview" className="max-h-64 rounded border object-contain mx-auto" />
            )}
            {preview && result && <ImageCompare before={preview} after={result} height={320} />}
          </div>
        ) : (
          <div className="flex flex-col h-full items-center justify-center gap-3 text-muted-foreground">
            <Upload size={28} />
            <span>Arraste uma imagem aqui ou clique para selecionar</span>
          </div>
        )}

        <Input type="file" accept="image/*" hidden ref={selectFile} onChange={handleFileChange} />
      </div>

      <Input placeholder="https://exemplo.com/imagem.png" value={imageUrl} onChange={handleUrlChange} />

      {/* ACTION BUTTONS */}
      <div className="flex gap-3 flex-wrap w-full">
        {(file || imageUrl) && (
          <Button className="flex-1" variant={'outline'} onClick={handleRemoveBg} disabled={loading || (!file && !imageUrl)}>
            {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Remover Fundo
          </Button>
        )}

        {(file || imageUrl) && (
          <Button className="flex-1" variant="outline" onClick={handleDescribeImage} disabled={status === "streaming" || status === "submitted"}>
            {(status === "streaming" || status === "submitted") && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            IA Descrição
          </Button>
        )}

        {(file || imageUrl) && (
          <Button className="flex-1" variant="default" onClick={handleAddToClaudenary} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Continuar
          </Button>
        )}
        {(!file || !imageUrl) && (
          <Button className="flex-1" variant="destructive" onClick={closeModal} disabled={saving}>
            Cancelar
          </Button>
        )}
      </div>
    </div>
  )
}
