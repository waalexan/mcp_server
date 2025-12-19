'use client'

import ImageUploadPlugin from "@/src/components/layouts/ImageUpload"
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/src/components/ui/alert-dialog"
import { useState } from "react"
import { ProductImageDescription } from "../../(back-end)/api/ai/image/route";

export default function ExampleAlert() {
  const [descriptionAi, setDescriptionAI] = useState<ProductImageDescription | null>();
  const [claudenaryLinks, setClaudenaryLinks] = useState<string[] | null>();

  const [open, setOpen] = useState(false)

  return (
    <div>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger className="btn">Abrir</AlertDialogTrigger>

        <AlertDialogContent className="p-0 gap-0 contain-content">
          <AlertDialogHeader className="p-6 m-0">
            <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
            <AlertDialogDescription className="">
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div>
            <ImageUploadPlugin
              onClaudenaryLinks={setClaudenaryLinks}
              onDescriptionAI={setDescriptionAI}
              aiAgent="/api/ai/image"
              closeModal={() => setOpen(false)}
            />
          </div>
        </AlertDialogContent>
      </AlertDialog>

      <div>
        <pre>
          {JSON.stringify(descriptionAi, null, 2)}
        </pre>

        {claudenaryLinks && <span>{claudenaryLinks[0]}</span>}
      </div>
    </div>
  )
}
