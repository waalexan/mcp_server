"use client"

import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/util/uitl1"

interface PaymentActionsProps {
  totalPago: number
  faltaPagar: number
  isPaymentComplete: boolean
  loading: boolean
  onApplyDiscount: () => void
  onFinalizeSale: () => void
}

export function PaymentActions({
  totalPago,
  faltaPagar,
  isPaymentComplete,
  loading,
  onApplyDiscount,
  onFinalizeSale,
}: PaymentActionsProps) {
  if (totalPago === 0) return null

  return (
    <div className="p-2 space-y-3 flex flex-col gap-1  border-t">
      {faltaPagar > 0 && (
        <Button
          className="bg-yellow-100 border border-yellow-300 p-4 text-yellow-800 font-bold hover:bg-yellow-200 transition"
          onClick={onApplyDiscount}
        >
          Aplicar Desconto
        </Button>
      )}

      <Button
        disabled={!isPaymentComplete}
        onClick={onFinalizeSale}
        className={`p-4 text-white   font-bold text-lg w-full  ${
          isPaymentComplete ? "bg-green-600 hover:bg-green-700 h-full" : "bg-transparent text-red-900  cursor-not-allowed"
        }`}
      >
        {isPaymentComplete && totalPago > 0 ? (loading ? "Finalizando..." : "Finalizar Venda") : ""}
        {!isPaymentComplete && <div className="text-sm">Falta: {formatCurrency(faltaPagar)}</div>}
      </Button>
    </div>
  )
}
