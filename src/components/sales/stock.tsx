import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { formatCurrency } from "@/util/uitl1";
import type { Price, Stock } from "@/types/interfaces";
import { useAuth } from "@/context/AuthContext";
import { graphQLClient } from "@/lib/graphql-client.ts";
import { GET_STOCK } from "@/graphql/query/stock";
import { toast } from "sonner";

export default function StockElectron() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Stock | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { user } = useAuth();

  const { data: products, error, isLoading, refetch } = useQuery({
    queryKey: ["products", user?.org.id],
    queryFn: async () => {
      try {
        const res = await graphQLClient.request(GET_STOCK, { organizationId: user?.org.id });
        return res?.stock ?? [];
      } catch (err: any) {
        toast.error(err.message)
      }
    },
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    enabled: !!user?.org?.id,
  });

  const filteredProducts = useMemo(() => {
    if (!products || !searchQuery.trim()) return products;
    const query = searchQuery.toLowerCase();
    return products.filter((product: any) =>
      product.name?.toLowerCase().includes(query) ||
      product.category?.toLowerCase().includes(query) ||
      product.barcode?.includes(searchQuery)
    );
  }, [products, searchQuery]);

  const formatQuantityDisplay = (product: Stock) => {
    const q = product.quantity;
    const u = product.unitsPerBox;
    const unitText = product.unit;

    if (u > 1) {
      const boxes = Math.floor(q / u);
      const units = q % u;
      let result = "";
      if (boxes > 0) result += `${boxes} ${unitText}${boxes > 1 ? "s" : ""}`;
      if (boxes > 0 && units > 0) result += " e ";
      if (units > 0) result += `${units} ${unitText}${units > 1 ? "s" : ""}`;
      return result || `0 ${unitText}s`;
    } else {
      return `${q} ${unitText}${q !== 1 ? "s" : ""}`;
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center bg-slate-50">
        <div className="loader mb-3"></div>
        <span className="text-slate-500 text-base">Carregando produtos...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center bg-slate-50">
        <span className="text-red-500 text-lg mb-4 text-center">❌ Erro ao carregar produtos</span>
        <button
          onClick={() => refetch()}
          className="bg-blue-500 px-6 py-3 rounded-lg text-white font-semibold"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 bg-slate-50">
      {/* Search */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Pesquisar produtos..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-gray-300 text-base focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Products grid */}
      <div className="grid grid-cols-2 gap-4">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((item: any) => (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => { setSelectedProduct(item); setIsModalOpen(true); }}
            >
              <div className="h-28 bg-gray-400 flex items-center justify-center">
                {item.image && <img src={item.image} alt={item.name} className="w-full h-full object-contain" />}
              </div>

              <div className="p-3">
                <h3 className="text-sm font-semibold text-slate-800 mb-1">{item.name}</h3>
                <p className="text-xs text-slate-500 mb-2">{item.category}</p>

                <div className="mb-2">
                  {item.prices.slice(0, 2).map((priceItem: Price, idx: number) => (
                    <p key={idx} className="text-sm font-semibold text-slate-700">
                      {priceItem.quantity === 1 ? formatCurrency(priceItem.price) : `${priceItem.quantity}x - ${formatCurrency(priceItem.price)}`}
                    </p>
                  ))}
                  {item.prices.length > 2 && <p className="text-xs text-slate-400">+{item.prices.length - 2} preços</p>}
                </div>

                <div className="flex justify-between items-center">
                  <span className={`px-2 py-1 rounded ${item.quantity > 0 ? 'bg-emerald-500 text-white' : 'bg-gray-300 text-gray-700'} text-xs font-medium`}>
                    {item.quantity > 0 ? "Em estoque" : "Sem estoque"}
                  </span>
                  <span className="text-xs text-slate-500">{item.quantity}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2 text-center py-20 text-slate-400">
            {searchQuery ? "Nenhum produto encontrado" : "Nenhum produto disponível"}
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white w-3/4 max-w-4xl p-6 rounded-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-500 font-bold text-xl"
            >
              &times;
            </button>

            <div className="flex flex-row gap-6">
              {selectedProduct.image && (
                <img src={selectedProduct.image} alt={selectedProduct.name} className="w-1/3 h-auto object-contain" />
              )}

              <div className="flex-1">
                <h2 className="text-2xl font-bold text-slate-800 mb-4">{selectedProduct.name}</h2>

                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-base text-slate-500 font-medium">Categoria:</span>
                  <span className="text-base text-slate-800">{selectedProduct.category}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-base text-slate-500 font-medium">Código:</span>
                  <span className="text-base text-slate-800 font-mono">{selectedProduct.barcode}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-base text-slate-500 font-medium">Unidade:</span>
                  <span className="text-base text-slate-800">{selectedProduct.unit}</span>
                </div>

                <div className="py-3 border-b border-slate-100">
                  <span className="text-base text-slate-500 font-medium mb-2 block">Preços:</span>
                  {selectedProduct.prices.map((priceItem, idx) => (
                    <p key={idx} className="text-base text-slate-800 font-semibold mb-1">
                      {priceItem.quantity === 1 ? formatCurrency(priceItem.price) : `${priceItem.quantity}x - ${formatCurrency(priceItem.price)}`}
                    </p>
                  ))}
                </div>

                <div className="flex justify-between items-center py-3 border-b border-slate-100">
                  <span className="text-base text-slate-800 font-semibold">{formatQuantityDisplay(selectedProduct)}</span>
                </div>

                {selectedProduct.unitsPerBox > 1 && (
                  <div className="flex justify-between items-center py-3">
                    <span className="text-base text-slate-500 font-medium">Unidades por caixa:</span>
                    <span className="text-base text-slate-800">{selectedProduct.unitsPerBox}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
