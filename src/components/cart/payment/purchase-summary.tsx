import { formatCurrency } from "@/util/uitl1"

interface PurchaseSummaryProps {
  totalCart: number
  totalCard: number
}

export function PurchaseSummary({ totalCart, totalCard }: PurchaseSummaryProps) {
  return (
    <div className="p-4 bg-card mt-4 rounded-xl space-y-2 mx-4">
      <h2 className="font-bold text-foreground mb-2">Resumo da Compra</h2>
      <div className="flex justify-between">
        <span className="">Produtos:</span>
        <span className="font-bold">{formatCurrency(totalCart)}</span>
      </div>
      <div className="flex justify-between">
        <span className="">Cartões:</span>
        <span className="font-bold">{formatCurrency(totalCard)}</span>
      </div>
    </div>
  )
}
