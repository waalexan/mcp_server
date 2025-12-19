import type { User } from "@/context/AuthContext";
import type { CardSales, CartSales, PayMethod, Sala } from "@/types/interfaces";

interface SendSaleParams {
  getSalePayMethods: (id: string) => PayMethod[];
  getSaleCarts: (id: string) => CartSales[];
  getSaleCards: (id: string) => CardSales[];
  user: User;
  sala: Sala;
}

export const SendSale = async (
  id: string,
  client: string,
  { getSalePayMethods, getSaleCarts, getSaleCards, user, sala }: SendSaleParams
) => {
  const carts = getSaleCarts(id);
  const cards = getSaleCards(id);
  const payMethods = getSalePayMethods(id);

  const payload = {
    employeeId: user.userId || "",
    client,
    reportId: sala.id,

    cart: carts.map((c) => ({
      name: c.name,
      quantity: c.quantity,
      price: c.price,
      category: c.category,
      CartSalesId: c.CartSalesId,
      reportId: sala.id,
    })),

    card: cards.map((c) => {
      // Cria array de boolean baseado em c.checked
      const selected: boolean[] = Array(c.quantity).fill(false);

      if (Array.isArray(c.checked)) {
        c.checked.forEach((i) => {
          if (i >= 0 && i < selected.length) selected[i] = true;
        });
      } else if (typeof c.checked === "number") {
        if (c.checked >= 0 && c.checked < selected.length) selected[c.checked] = true;
      }

      const checkedCount = selected.filter(Boolean).length;

      return {
        title: c.title,
        product: c.product,
        quantity: c.quantity,
        price: c.price,
        checked: checkedCount,
        CardSalesId: c.CardSalesId,
        reportId: sala.id,
      };
    }),

    PayMethod: payMethods.map((p) => ({
      method: p.method,
      value: p.value,
    })),
  };
  console.log(payload)
  return payload
};
