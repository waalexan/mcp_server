"use client"

import { paymentMethods } from "@/types/interfaces"
import { Button } from "../../ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import NumericKeyboard from "../../layouts/NumericKeyboard"
import { useState } from "react"
import { Input } from "@/components/ui/input"

interface PaymentMethodsSelectorProps {
  onSelectMethod: (method: any, amount: number) => void
  amount: number
}

export function PaymentMethodsSelector({ onSelectMethod, amount }: PaymentMethodsSelectorProps) {
  const [value, setValue] = useState("");


  return (
    <div className="p-4 bg-card mt-4 rounded-xl">
      <h2 className="font-bold mb-3">Adicionar Pagamento</h2>
      <div className="grid grid-cols-3 gap-4 grid-flow-row-dense">
        {paymentMethods.map((method, index) => (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                key={index}
                variant={"outline"}
                className="flex flex-col w-full items-center justify-center h-28 rounded p-2 hover:opacity-90 transition"
              >
                <span className="text-sm mt-1 font-medium">
                  {method.name}
                </span>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete your account
                  and remove your data from our servers.
                  {amount && <Button onClick={() => setValue(amount.toString())}>
                    <h1>{amount}</h1>
                  </Button>}
                </AlertDialogDescription>
                <div>
                  <h1 className="text-2xl font-semibold mb-6">Teclado Numérico</h1>
                  <Input
                    className="mb-4 text-3xl font-mono"
                    value={value || "0"}
                    onChange={(e) => setValue(e.target.value)}
                  />
                  <NumericKeyboard value={value} onChange={setValue} allowDecimal />
                </div>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="bg-red-600">Cancel</AlertDialogCancel>
                <Button
                  className="bg-orange-500"
                  onClick={() => setValue("")}
                >
                  limpar
                </Button>
                <AlertDialogAction
                className="bg-green-700"
                  onClick={() => onSelectMethod(method, Number(value) || 0)}
                >
                  Continue
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ))}
      </div>
    </div>
  )
}
