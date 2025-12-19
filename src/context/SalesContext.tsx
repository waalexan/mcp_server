import React, { createContext, useContext, useEffect, useState } from "react";
import { MCID } from "@/util/uitl1";
import { useAuth } from "./AuthContext";
import type { CardSales, CartSales, PayMethod, Sales } from "@/types/interfaces";

interface SalesContextType {
  sales: Sales[];
  carts: CartSales[];
  cards: CardSales[];
  payMethods: PayMethod[];
  createSale: (userId: string, client?: string | null, reportId?: string | null) => string;
  addCartItem: (SaleId: string, item: Omit<CartSales, "CartSalesId" | "salesId">) => void;
  addCardItem: (SaleId: string, item: Omit<CardSales, "CardSalesId" | "salesId">) => CardSales | undefined;
  addPayMethod: (SaleId: string, method: Omit<PayMethod, "PayMethodId" | "salesId">) => PayMethod;
  updateSale: (SaleId: string, updates: Partial<Sales>) => void;
  updatePayMethod: (PayMethodId: string, updates: Partial<PayMethod>) => void;
  updateCartItem: (CartSalesId: string, updates: Partial<CartSales>) => void;
  deleteSale: (SaleId: string) => void;
  deleteCartItem: (CartSalesId: string) => void;
  deleteCardItem: (CardSalesId: string) => void;
  deletePayMethod: (PayMethodId: string) => void;
  getTotal: (SaleId: string) => number;
  getSales: () => Sales[];
  getCards: () => CardSales[];
  getCarts: () => CartSales[];
  getSaleCarts: (SaleId: string) => CartSales[];
  getSaleCards: (SaleId: string) => CardSales[];
  getSalePayMethods: (SaleId: string) => PayMethod[];
  saleID: string | null;
  setSaleID: React.Dispatch<React.SetStateAction<string | null>>;
  getCardByCode: (cardCode: string) => CardSales | null;
  updateCardItem: (CardSalesId: string, updates: Partial<CardSales>) => void;
  closeSala: () => void;
}

const SalesContext = createContext<SalesContextType | undefined>(undefined);

export const SalesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sales, setSales] = useState<Sales[]>([]);
  const [saleID, setSaleID] = useState<string | null>(null);
  const [carts, setCarts] = useState<CartSales[]>([]);
  const { sala } = useAuth();
  const [cards, setCards] = useState<CardSales[]>([]);
  const [payMethods, setPayMethods] = useState<PayMethod[]>([]);

  // Carregar dados do localStorage
  useEffect(() => {
    const savedSales = localStorage.getItem("sales");
    const savedCarts = localStorage.getItem("carts");
    const savedCards = localStorage.getItem("cards");
    const savedPayMethods = localStorage.getItem("payMethods");

    if (savedSales) setSales(JSON.parse(savedSales));
    if (savedCarts) setCarts(JSON.parse(savedCarts));
    if (savedCards) setCards(JSON.parse(savedCards));
    if (savedPayMethods) setPayMethods(JSON.parse(savedPayMethods));
  }, []);

  // Salvar sempre que mudar
  useEffect(() => { localStorage.setItem("sales", JSON.stringify(sales)); }, [sales]);
  useEffect(() => { localStorage.setItem("carts", JSON.stringify(carts)); }, [carts]);
  useEffect(() => { localStorage.setItem("cards", JSON.stringify(cards)); }, [cards]);
  useEffect(() => { localStorage.setItem("payMethods", JSON.stringify(payMethods)); }, [payMethods]);

  const createSale = (userId: string, client: string | null = null, reportId: string | null = null) => {
    const SaleId = MCID(64);
    const newSale: Sales = {
      SaleId,
      userId,
      client,
      reportId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      cartIds: [],
      cardIds: [],
      payMethodIds: [],
      total: 0,
    };
    setSales(prev => [...prev, newSale]);
    return SaleId;
  };

  const addCartItem = (
    SaleId: string,
    item: Omit<CartSales, "CartSalesId" | "salesId" | "reportId">
  ) => {
    setCarts((prev) => {
      // Verifica se já existe um item com mesmo ID, nome e preço
      const existingItem = prev.find(
        (cart) =>
          cart.salesId === SaleId &&
          cart.id === item.id &&
          cart.name === item.name &&
          cart.price === item.price
      );

      if (existingItem) {
        // ✅ Incrementa a quantidade do item existente
        return prev.map((cart) =>
          cart.CartSalesId === existingItem.CartSalesId
            ? { ...cart, quantity: cart.quantity + item.quantity }
            : cart
        );
      } else {
        // 🆕 Adiciona um novo item
        const CartSalesId = MCID(32);
        const newCart: CartSales = {
          ...item,
          CartSalesId,
          salesId: SaleId,
          reportId: sala?.id,
        };
        return [...prev, newCart];
      }
    });

    // Atualiza o total da venda
    setSales((prev) =>
      prev.map((s) =>
        s.SaleId === SaleId
          ? { ...s, total: getTotal(SaleId) }
          : s
      )
    );
  };

  const addCardItem = (SaleId: string, item: Omit<CardSales, "CardSalesId" | "salesId" | "reportId">) => {
    if (!sala?.id) return;
    const CardSalesId = MCID(32);
    const newCard: CardSales = { ...item, CardSalesId, salesId: SaleId, reportId: sala.id };
    setCards(prev => [...prev, newCard]);
    setSales(prev => prev.map(s => s.SaleId === SaleId ? { ...s, cardIds: [...s.cardIds, CardSalesId], total: getTotal(SaleId) } : s));
    return newCard;
  };

  const deletePayMethod = (PayMethodId: string) => {
    const method = payMethods.find(p => p.PayMethodId === PayMethodId);
    if (!method) return;
    setPayMethods(prev => prev.filter(p => p.PayMethodId !== PayMethodId));
    setSales(prev =>
      prev.map(s =>
        s.SaleId === method.salesId
          ? { ...s, payMethodIds: s.payMethodIds.filter(id => id !== PayMethodId) }
          : s
      )
    );
  };


  const addPayMethod = (SaleId: string, method: Omit<PayMethod, "PayMethodId" | "salesId">) => {
    const PayMethodId = MCID(32);
    const newMethod: PayMethod = { ...method, PayMethodId, salesId: SaleId };
    setPayMethods(prev => [...prev, newMethod]);
    setSales(prev => prev.map(s => s.SaleId === SaleId ? { ...s, payMethodIds: [...s.payMethodIds, PayMethodId] } : s));
    return newMethod;
  };

  const updateSale = (SaleId: string, updates: Partial<Sales>) => {
    setSales(prev => prev.map(s => s.SaleId === SaleId ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s));
  };

  const updatePayMethod = (PayMethodId: string, updates: Partial<PayMethod>) => {
    setPayMethods(prev => prev.map(p => p.PayMethodId === PayMethodId ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p));
  };

  const deleteSale = (SaleId: string) => {
    setSales(prev => prev.filter(s => s.SaleId !== SaleId));
    setCarts(prev => prev.filter(c => c.salesId !== SaleId));
    setCards(prev => prev.filter(c => c.salesId !== SaleId));
    setPayMethods(prev => prev.filter(p => p.salesId !== SaleId));
  };

  const deleteCartItem = (CartSalesId: string) => {
    const cart = carts.find(c => c.CartSalesId === CartSalesId);
    if (!cart) return;
    setCarts(prev => prev.filter(c => c.CartSalesId !== CartSalesId));
    setSales(prev => prev.map(s => s.SaleId === cart.salesId ? { ...s, cartIds: s.cartIds.filter(id => id !== CartSalesId), total: getTotal(s.SaleId) } : s));
  };

  const deleteCardItem = (CardSalesId: string) => {
    const card = cards.find(c => c.CardSalesId === CardSalesId);
    if (!card) return;
    setCards(prev => prev.filter(c => c.CardSalesId !== CardSalesId));
    setSales(prev => prev.map(s => s.SaleId === card.salesId ? { ...s, cardIds: s.cardIds.filter(id => id !== CardSalesId), total: getTotal(s.SaleId) } : s));
  };

  const getTotal = (SaleId: string) => {
    const saleCarts = carts.filter(c => c.salesId === SaleId);
    const saleCards = cards.filter(c => c.salesId === SaleId);
    return saleCarts.reduce((acc, i) => acc + i.price * i.quantity, 0) + saleCards.reduce((acc, i) => acc + i.price, 0);
  };

  const getSales = () => sales.filter(s => s.reportId === sala?.id);
  const getCards = () => cards.filter(c => c.reportId === sala?.id);
  const getCarts = () => carts.filter(c => c.reportId === sala?.id);
  const getSaleCarts = (SaleId: string) => carts.filter(c => c.salesId === SaleId);
  const getSaleCards = (SaleId: string) => cards.filter(c => c.salesId === SaleId);
  const getSalePayMethods = (SaleId: string) => payMethods.filter(p => p.salesId === SaleId);

  const getCardByCode = (cardCode: string) => cards.find(c => c.cardCode === cardCode) || null;

  const updateCardItem = (CardSalesId: string, updates: Partial<CardSales>) => {
    setCards(prev => prev.map(c => c.CardSalesId === CardSalesId ? { ...c, ...updates, updatedAt: new Date().toISOString() } : c));
    const card = cards.find(c => c.CardSalesId === CardSalesId);
    if (card) setSales(prev => prev.map(s => s.SaleId === card.salesId ? { ...s, total: getTotal(s.SaleId) } : s));
  };

  const updateCartItem = (CartSalesId: string, updates: Partial<CartSales>) => {
    setCarts(prev =>
      prev.map(c =>
        c.CartSalesId === CartSalesId
          ? { ...c, ...updates, updatedAt: new Date().toISOString() }
          : c
      )
    );

    const cart = carts.find(c => c.CartSalesId === CartSalesId);
    if (cart) {
      setSales(prev =>
        prev.map(s =>
          s.SaleId === cart.salesId
            ? { ...s, total: getTotal(s.SaleId) }
            : s
        )
      );
    }
  };


  const closeSala = () => {
    if (!sala?.id) return;
    const salaId = sala.id;
    setSales(prev => prev.filter(s => s.reportId !== salaId));
    setCarts(prev => prev.filter(c => c.reportId !== salaId));
    setCards(prev => prev.filter(c => c.reportId !== salaId));
    setPayMethods(prev => prev.filter(p => {
      const sale = sales.find(s => s.SaleId === p.salesId);
      return sale?.reportId !== salaId;
    }));
    setSaleID(null);
  };

  return (
    <SalesContext.Provider
      value={{
        sales,
        carts,
        cards,
        saleID,
        setSaleID,
        payMethods,
        createSale,
        addCartItem,
        addCardItem,
        addPayMethod,
        updateSale,
        updatePayMethod,
        updateCartItem,
        deleteSale,
        deleteCartItem,
        deleteCardItem,
        deletePayMethod,
        getTotal,
        getSales,
        getCards,
        getCarts,
        getSaleCarts,
        getSaleCards,
        getSalePayMethods,
        getCardByCode,
        updateCardItem,
        closeSala
      }}
    >
      {children}
    </SalesContext.Provider>
  );
};

export const useSales = () => {
  const context = useContext(SalesContext);
  if (!context) throw new Error("useSales deve ser usado dentro de SalesProvider");
  return context;
};
