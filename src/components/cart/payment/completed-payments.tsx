"use client"

import { Button } from "@/components/ui/button"
import { formatCurrency } from "@/util/uitl1"
import { Trash2 } from "lucide-react"

interface Payment {
  PayMethodId: string
  method: string
  value: number
  src?: string
}

interface CompletedPaymentsProps {
  payments: Payment[]
  onPaymentClick: (paymentId: string) => void
}

export function CompletedPayments({ payments, onPaymentClick }: CompletedPaymentsProps) {
  if (payments.length === 0) return null

  return (
    <div className="p-4 bg-card mt-4 rounded-xl w-full">
      <h2 className="font-bold mb-3">Pagamentos Realizados</h2>
      <div className="flex flex-col gap-3">
        {payments.map(
        (payment) =>
          payment.value > 0 && (
            <Button
              variant={"outline"}
              key={payment.PayMethodId}
              className="w-full flex items-center justify-between "
              onClick={() => onPaymentClick(payment.PayMethodId)}
            >
              <div className="flex justify-between gap-2 ">
                {/* <img
                  src={payment.src || "/placeholder.svg"}
                  alt={payment.method}
                  className="w-7 h-7 object-contain rounded-md"
                /> */}
                <span className="font-medium">{payment.method}</span>
              </div>
              <div className="items-center  justify-center gap-2">
                <Button variant={"default"} size={"sm"} className="px-0">
                  <span className="font-bold">{formatCurrency(payment.value)}</span>
                  <Trash2 />
                </Button>
              </div>
            </Button>
          ),
      )}
      </div>
    </div>
  )
}
