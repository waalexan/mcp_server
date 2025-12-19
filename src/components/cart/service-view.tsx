import { HandPlatterIcon } from "lucide-react"

export function ServiceView() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center h-full gap-4">
      <HandPlatterIcon size={64} className="text-gray-400" />
      <p className="text-gray-500 text-lg">Nenhum serviço encontrado</p>
    </div>
  )
}
