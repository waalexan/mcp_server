import { NextRequest, NextResponse } from "next/server"

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME
const UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET || ""

if (!CLOUD_NAME || !UPLOAD_PRESET) {
  throw new Error("Cloudinary não configurado corretamente")
}

async function uploadToCloudinary(file: File | Blob, fileName: string) {
  const formData = new FormData()
  formData.append("file", file)
  formData.append("upload_preset", UPLOAD_PRESET)
  formData.append("public_id", fileName.split(".")[0])

  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: "POST",
    body: formData,
  })

  if (!res.ok) {
    throw new Error("Falha ao enviar para Cloudinary")
  }

  const data = await res.json()
  return data.secure_url
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || ""
    let links: string[] = []

    // Se for multipart/form-data (arquivo)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData()
      const file = formData.get("file") as File | null
      if (!file) return NextResponse.json({ error: "Nenhum arquivo enviado" }, { status: 400 })

      const url = await uploadToCloudinary(file, file.name)
      links.push(url)
    }
    // Se for JSON com imageUrl
    else if (contentType.includes("application/json")) {
      const body = await req.json()
      const imageUrl = body.imageUrl
      if (!imageUrl) return NextResponse.json({ error: "Nenhuma URL fornecida" }, { status: 400 })

      // Baixa a imagem e envia para Cloudinary
      const res = await fetch(imageUrl)
      const blob = await res.blob()
      const fileName = imageUrl.split("/").pop() || "image.png"
      const url = await uploadToCloudinary(blob, fileName)
      links.push(url)
    } else {
      return NextResponse.json({ error: "Content-Type inválido" }, { status: 400 })
    }

    return NextResponse.json({ links })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Erro interno" }, { status: 500 })
  }
}