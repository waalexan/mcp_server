import { useAuth } from "@/context/AuthContext";
import { useSales } from "@/context/SalesContext";
import { formatCurrency } from "@/util/uitl1";
import { imprimirResumo } from "@/actions/mutatins/documents";
import { useMemo, useState } from "react";

export default function Overview() {
  const { sala } = useAuth();
  const [isPending, setIsPending] = useState(false);
  const { getSales, getCards, getCarts, getSalePayMethods, getTotal, closeSala } = useSales();

  // todas as vendas da sala atual
  const vendas = useMemo(() => getSales(), [getSales, sala?.id]);
  const cards = useMemo(() => getCards(), [getCards, sala?.id]);
  const carts = useMemo(() => getCarts(), [getCarts, sala?.id]);

  // totais
  const totalVendas = useMemo(() => vendas.reduce((acc, v) => acc + getTotal(v.SaleId), 0), [vendas, getTotal]);
  const totalCards = useMemo(() => cards.reduce((acc, c) => acc + c.price, 0), [cards]);
  const totalCarts = useMemo(() => carts.reduce((acc, c) => acc + c.price * c.quantity, 0), [carts]);

  // totais por forma de pagamento
  const totaisPagamento = useMemo(() => {
    const totals: Record<string, number> = {};
    vendas.forEach((sale) => {
      const methods = getSalePayMethods(sale.SaleId);
      methods.forEach((m) => {
        totals[m.method] = (totals[m.method] || 0) + m.value;
      });
    });
    return totals;
  }, [vendas, getSalePayMethods]);

  return (
    <div className="flex flex-col gap-4 p-4 bg-gray-100 h-[100vh-60px]">
      {/* Cabeçalho Sala */}
      <div className="bg-white rounded-xl p-6 flex flex-col items-center gap-2">
        <h2 className="text-lg font-bold">Sala {sala?.index}</h2>
        <p className="text-blue-600 text-2xl font-bold">{formatCurrency(totalVendas)}</p>
        <p className="text-sm">Valor Inicial: {formatCurrency(Number(sala?.openValue || 0))}</p>

        <div className="flex gap-2 mt-4 w-full">
          <button
            className={`flex-1 py-2 rounded-md text-white font-semibold ${isPending ? "bg-gray-400" : "bg-blue-600"}`}
            disabled={isPending}
            onClick={() => {
              setIsPending(true);
              imprimirResumo({ sala, totalVendas, totalCarts, carts, totalCards, cards, totaisPagamento })
                .finally(() => setIsPending(false));
            }}
          >
            {isPending ? "Gerando..." : "Gerar relatório de vendas"}
          </button>

          <button
            className="flex-1 py-2 rounded-md bg-green-600 text-white font-semibold"
            onClick={() => {
              if (confirm(`Deseja finalizar as vendas de hoje?`)) {
                closeSala();
                window.location.href = "/"; // redireciona
              }
            }}
          >
            Fechar (sala {sala?.index})
          </button>
        </div>
      </div>

      {/* Resumo geral */}
      <div className="bg-white rounded-xl p-4 flex flex-wrap justify-around gap-4">
        <div className="text-center">
          <p className="text-sm">Total de Vendas</p>
          <p className="font-bold">{carts.length}</p>
          <p className="text-blue-600 font-bold">{formatCurrency(totalCarts)}</p>
        </div>

        <div className="text-center">
          <p className="text-sm">Total de Cartões</p>
          <p className="font-bold">{cards.length}</p>
          <p className="text-blue-600 font-bold">{formatCurrency(totalCards)}</p>
        </div>
      </div>

      {/* Totais por forma de pagamento */}
      <div className="bg-white rounded-xl p-4">
        <h3 className="font-bold mb-2">Pagamentos</h3>
        {Object.entries(totaisPagamento).map(([method, valor]) => {
          const percent = totalVendas > 0 ? (valor / totalVendas) * 100 : 0;
          return (
            <div key={method} className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                {/* Se tiver ícone use <img src={paymentIcons[method]} /> */}
                <span>{method}</span>
              </div>
              <div className="text-right">
                <p className="font-bold">{formatCurrency(valor)}</p>
                <p className="text-xs text-gray-500">{percent.toFixed(1)}%</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
