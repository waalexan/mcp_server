"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Trash2, ShoppingCart, Plus, Minus } from "lucide-react";
import { useSales } from "@/context/SalesContext";
import { formatCurrency } from "@/util/uitl1";
import { queryClient } from "@/main";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function CartList({ id }: { id: string }) {
  const { getSaleCarts, deleteCartItem, updateCartItem } = useSales();
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  const { data: carts = [] } = useQuery({
    queryKey: ["carts", id],
    queryFn: () => getSaleCarts(id),
    enabled: !!id,
  });

  const handleIncrement = async (itemId: string, currentQty: number) => {
    await updateCartItem(itemId, { quantity: currentQty + 1 });
    await queryClient.invalidateQueries({ queryKey: ["carts", id] });
  };

  const handleDecrement = async (itemId: string, currentQty: number) => {
    if (currentQty > 1) {
      await updateCartItem(itemId, { quantity: currentQty - 1 });
      await queryClient.invalidateQueries({ queryKey: ["carts", id] });
    } else {
      setDeleteItemId(itemId);
    }
  };

  const handleDeleteCartItem = async () => {
    if (!deleteItemId) return;
    await deleteCartItem(deleteItemId);
    await queryClient.invalidateQueries({ queryKey: ["carts", id] });
    setDeleteItemId(null);
  };

  return (
    <>
      <div className="flex flex-col min-h-screen bg-background py-1">
        {carts.length > 0 ? (
          <ul className="flex flex-col gap-1 px-1">
            {carts.map((item) => (
              <li
                key={item.CartSalesId}
                className="border border-primary/20 rounded-md p-4 flex justify-between items-start bg-card"
              >
                <div className="w-full">
                  <h2 className="font-bold text-lg text-foreground">{item.name}</h2>
                  <p className="text-sm text-muted-foreground">{item.category}</p>
                  <div className="flex justify-between mt-2 w-full ">
                    <span className="text-foreground">
                      <strong>{item.quantity}</strong>
                    </span>
                    <span className="font-bold text-primary">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {item.quantity > 1 ? (
                    <button
                      onClick={() =>
                        handleDecrement(item.CartSalesId, item.quantity)
                      }
                      className="ml-3 p-2 rounded-lg bg-orange-500 hover:bg-orange-600 transition"
                    >
                      <Minus size={18} color="white" />
                    </button>
                  ) : (
                    <button
                      onClick={() => setDeleteItemId(item.CartSalesId)}
                      className="ml-3 p-2 rounded-lg bg-red-500 hover:bg-red-600 transition"
                    >
                      <Trash2 size={18} color="white" />
                    </button>
                  )}
                  <button
                    onClick={() =>
                      handleIncrement(item.CartSalesId, item.quantity)
                    }
                    className="ml-3 p-2 rounded-lg bg-green-500 hover:bg-green-600 transition"
                  >
                    <Plus size={18} color="white" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col justify-center items-center flex-1 text-center px-4">
            <ShoppingCart size={64} className="text-muted-foreground mb-4 opacity-50" />
            <p className="text-lg text-muted-foreground mb-4">Carrinho vazio</p>
          </div>
        )}
      </div>

      {/* ALERT DIALOG PARA CONFIRMAR REMOÇÃO */}
      <AlertDialog open={!!deleteItemId} onOpenChange={() => setDeleteItemId(null)}>
        <AlertDialogContent asChild>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover item</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover este item do carrinho?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCartItem}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
