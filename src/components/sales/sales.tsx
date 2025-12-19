import  { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSales } from "@/context/SalesContext";
import { useAuth } from "@/context/AuthContext";
import { Wallet } from "lucide-react";
import { formatCurrency } from "@/util/uitl1";
import { useRouter } from "@tanstack/react-router";
import type { PayMethod, Sales } from "@/types/interfaces";
import NewSalebButton from "../dialogs/newSale";

export default function MySalesList() {
  const router = useRouter();
  const { setSaleID, getSales, getSaleCarts, getSaleCards, getSalePayMethods } = useSales();
  const { sala } = useAuth();

  const { data: sales = [], isLoading } = useQuery<Sales[]>({
    queryKey: ["sales", sala?.id],
    queryFn: () => getSales(),
    select: (data) => [...(data || [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  });

  const calculateSale = useCallback((sale: Sales) => {
    const carts = getSaleCarts(sale.SaleId);
    const cards = getSaleCards(sale.SaleId);
    const payMethods = getSalePayMethods(sale.SaleId);

    const totalPago = payMethods.reduce((sum, p) => sum + p.value, 0);
    const totalCard = cards.reduce((sum, c) => sum + c.price, 0);
    const totalCart = carts.reduce((sum, c) => sum + c.price * c.quantity, 0);
    const totalCompra = totalCart + totalCard;
    const troco = Math.max(0, totalPago - totalCompra);
    const faltaPagar = Math.max(0, totalCompra - totalPago);

    return { totalPago, totalCompra, troco, faltaPagar, payMethods, itemsCount: { vendas: sale.cartIds?.length || 0, cartoes: sale.cardIds?.length || 0 } };
  }, [getSaleCarts, getSaleCards, getSalePayMethods]);

  const handleSaleClick = async (sale: Sales) => {
    await setSaleID(sale.SaleId);
    router.navigate({to: `/cart?id=${sale.id || sale.SaleId}&&client=${sale.client}&&data=${sale.createdAt}`,})
  };

  const PaymentMethods = useCallback(({ methods }: { methods: PayMethod[] }) => (
    <div className="flex flex-col gap-2">
      {methods.map((m) => m.value > 0 && (
        <div key={`${m.method}-${m.value}`} className="flex items-center gap-2">
          {/* <img src={paymentIcons[m.method]} className="w-6 h-6 rounded-md object-contain" /> */}
          <span className="text-xs text-gray-600">{m.method} - <b>{formatCurrency(m.value)}</b></span>
        </div>
      ))}
    </div>
  ), []);

  const SaleItem = useCallback(({ sale, index }: { sale: Sales, index: number }) => {
    const calc = calculateSale(sale);

    return (
      <div
        key={index}
        onClick={() => handleSaleClick(sale)}
        className="w-full bg-white p-4 rounded-lg mb-3 cursor-pointer hover:shadow-md transition-shadow"
      >
        <div className="flex justify-between mb-3">
          <div className="flex-1">
            <h3 className="text-lg font-bold text-black mb-1">{sale.client || "Cliente"}</h3>
            <div className="flex gap-4 text-sm text-gray-600">
              <span>Vendas: <b>{calc.itemsCount.vendas}</b></span>
              <span>Cartões: <b>{calc.itemsCount.cartoes}</b></span>
            </div>
          </div>
          <div className="text-right">
            <PaymentMethods methods={calc.payMethods} />
            <span className="text-xs text-gray-500 mt-2">{new Date(sale.createdAt).toLocaleDateString('pt-BR')}</span>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-3">
          <div className="flex justify-between mb-1">
            <span className="text-sm text-gray-600">Total:</span>
            <span className="text-sm font-bold text-black">{formatCurrency(calc.totalCompra)}</span>
          </div>
          <div className="flex justify-between mb-1">
            <span className="text-sm text-gray-600">Pago:</span>
            <span className="text-sm font-bold text-black">{formatCurrency(calc.totalPago)}</span>
          </div>
          {calc.troco > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Troco:</span>
              <span className="font-bold">{formatCurrency(calc.troco)}</span>
            </div>
          )}
          {calc.faltaPagar > 0 && (
            <div className="flex justify-between text-red-600">
              <span>Falta pagar:</span>
              <span className="font-bold">{formatCurrency(calc.faltaPagar)}</span>
            </div>
          )}
        </div>
      </div>
    );
  }, [calculateSale, handleSaleClick, PaymentMethods]);

  const EmptyComponent = useCallback(() => (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="bg-gray-50 rounded-full p-8 mb-6">
        <Wallet size={48} color="#9CA3AF" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">Nenhuma venda encontrada</h3>
      <p className="text-sm text-gray-500 text-center mb-8 px-8">Comece criando sua primeira venda para ver o histórico aqui</p>
      <NewSalebButton />
    </div>
  ), [router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center">
        <span className="text-gray-600">Carregando vendas...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col  bg-gray-100 p-4 overflow-y-auto h-[calc(100vh-60px)]">
      {sales.length > 0 ? sales.map((sale, index) => (
        <SaleItem key={sale.id || sale.SaleId} sale={sale} index={index} />
      )) : <EmptyComponent />}
    </div>
  );
}
