import { formatCurrency } from "@/util/uitl1"

interface PaymentHeaderProps {
  totalCompra: number
  client: string
}

export function PaymentHeader({ totalCompra, client }: PaymentHeaderProps) {
  return (
    <div className="bg-card p-4 border-b sticky top-0 z-10">
      <h1 className="text-2xl font-bold text-green-800">{formatCurrency(totalCompra)}</h1>
      <p className="text-sm">{client}</p>
    </div>
  )
}
