"use client"

import { useState, useEffect, useMemo } from "react"
import { useNavigate } from "@tanstack/react-router"
import { SendSale } from "@/actions/mutatins/sendSale"
import { useAuth } from "@/context/AuthContext"
import { useSales } from "@/context/SalesContext"
import { PaymentStatus } from "./payment-status"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "../../ui/button"
import { PaymentHeader } from "./payment-header"
import { PurchaseSummary } from "./purchase-summary"
import { PaymentMethodsSelector } from "./payment-methods-selector"
import { CompletedPayments } from "./completed-payments"
import { PaymentActions } from "./payment-actions"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import { useSaleMutation } from "@/hooks/useSaleMutation"

export default function PaymentPage({ SaleId }: { SaleId: string }) {
  const navigate = useNavigate()

  const { sales, getSaleCarts, getSaleCards,
    getSalePayMethods, getTotal,
    addPayMethod, updateSale, deletePayMethod } = useSales()  // <-- importante

  const { user, sala } = useAuth()

  const sale = sales.find((s) => s.SaleId === SaleId)
  const [client, setClient] = useState(sale?.client || "")

  // estado para confirmar remoção
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(null)
  const [alertOpen, setAlertOpen] = useState(false)

  useEffect(() => {
    if (sale?.client) setClient(sale.client)
  }, [sale?.client])

  const carts = getSaleCarts(SaleId)
  const cards = getSaleCards(SaleId)
  const payMethods = getSalePayMethods(SaleId)

  const totalCompra = useMemo(() => getTotal(SaleId), [carts, cards])
  const totalPago = useMemo(() => payMethods.reduce((sum, p) => sum + p.value, 0), [payMethods])
  const totalCard = useMemo(() => cards.reduce((sum, p) => sum + p.price, 0), [carts, cards])
  const totalCart = useMemo(() => carts.reduce((sum, p) => sum + p.price * p.quantity, 0), [carts, cards])

  const troco = totalPago - totalCompra
  const faltaPagar = totalCompra - totalPago
  const isPaymentComplete = totalPago >= totalCompra

  const { mutate, isPending } = useSaleMutation();

  const handleSaveSale = async () => {
    if (!isPaymentComplete) {
      alert("O pagamento ainda não foi completado!")
      return
    }
    try {
      if (!user || !sala) return
      const payload = await SendSale(SaleId, client, { getSalePayMethods, getSaleCarts, getSaleCards, user, sala });
      mutate({ payload }, {
        onSuccess: async (result) => {
          if (result.newSale.id == null) {
            toast.info("Usuario nao encontrado");
          } else {
            toast.success(`ID: ${result.newSale.id} \nCliente: ${result.newSale.client}`);
            await updateSale(SaleId, { id: result.newSale.id })
            navigate({ to: "/sala" })
          }
        },
        onError: (error) => {
          console.log(error.message)
          toast.error(error.name, {
            description: error.stack
          })
        }
      })
    } catch (error) {
      console.error("Erro ao finalizar:", error)
      alert(error instanceof Error ? error.message : String(error))
    } 
  }

  const handleAddPaymentMethod = (method: any, amount: number) => {
    addPayMethod(SaleId, {
      method: method.name,
      value: amount || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
  }

  const handlePaymentClick = (paymentId: string) => {
    setSelectedPaymentId(paymentId)
    setAlertOpen(true)
  }

  const handleConfirmRemovePayment = () => {
    if (selectedPaymentId) {
      deletePayMethod(selectedPaymentId)
      setSelectedPaymentId(null)
      setAlertOpen(false)
    }
  }

  if (!sale) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground">
        <div className="text-4xl mb-2">❌</div>
        <p className="text-lg mb-2">Venda não encontrada</p>
        <p className="text-sm text-muted mb-4">{SaleId}</p>
        <button onClick={() => navigate({ to: "/sala" })} className="bg-primary text-white px-4 py-2 rounded-lg">
          Voltar
        </button>
      </div>
    )
  }

  return (
    <>
      <Sheet>
        <SheetTrigger asChild>
          <div className="flex items-center justify-center w-full h-full absolute top-0 p-1">
            <Button className="w-full h-full bg-green-950">Finalizar venda</Button>
          </div>
        </SheetTrigger>
        <SheetContent>
          <div className="flex flex-col h-full bg-background">
            <PaymentHeader totalCompra={totalCompra} client={client} />

            <div className="flex-1 overflow-y-auto">
              <PurchaseSummary totalCart={totalCart} totalCard={totalCard} />

              <PaymentMethodsSelector onSelectMethod={handleAddPaymentMethod} amount={faltaPagar > 0 ? faltaPagar : 0} />

              <CompletedPayments
                payments={payMethods}
                onPaymentClick={handlePaymentClick}
              />

              <PaymentStatus totalCompra={totalCompra} totalPago={totalPago} troco={troco} faltaPagar={faltaPagar} />
            </div>

            <PaymentActions
              totalPago={totalPago}
              faltaPagar={faltaPagar}
              isPaymentComplete={isPaymentComplete}
              loading={isPending}
              onApplyDiscount={() => alert("Funcionalidade em desenvolvimento")}
              onFinalizeSale={handleSaveSale}
            />
          </div>
        </SheetContent>
      </Sheet>

      {/* Alert Dialog de confirmação */}
      <AlertDialog open={alertOpen} onOpenChange={setAlertOpen}>
        <AlertDialogContent asChild>
          <AlertDialogHeader>
            <AlertDialogTitle>Apagar pagamento</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja apagar este registro de pagamento?
              Essa ação não poderá ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmRemovePayment}>
              Apagar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
