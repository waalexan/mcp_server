import { formatCurrency } from "@/util/uitl1"

interface PaymentStatusProps {
  totalCompra: number
  totalPago: number
  troco: number
  faltaPagar: number
}

export function PaymentStatus({ totalCompra, totalPago, troco, faltaPagar }: PaymentStatusProps) {
  return (
    <div className="p-4 bg-card mt-4 rounded-xl space-y-3">
      <h2 className="font-bold mb-3">Status do Pagamento</h2>
      <div className="flex justify-between">
        <span className="">Total da compra:</span>
        <span className="font-bold">{formatCurrency(totalCompra)}</span>
      </div>
      <div className="flex justify-between">
        <span className="">Total pago:</span>
        <span className="font-bold">{formatCurrency(totalPago)}</span>
      </div>
      <div className="flex justify-between pt-3">
        <span className="font-bold text-lg">{troco >= 0 ? "Troco:" : "Restante:"}</span>
        <span className={`font-bold text-lg ${troco >= 0 ? "text-green-600" : "text-red-600"}`}>
          {formatCurrency(Math.abs(troco >= 0 ? troco : faltaPagar))}
        </span>
      </div>
    </div>
  )
}
