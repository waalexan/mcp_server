"use client"

import { useEffect, useState } from "react"
import { Plus, Minus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { formatCurrency } from "@/util/uitl1"
import { queryClient } from "@/main"
import { useSales } from "@/context/SalesContext"
import type { Price, Stock } from "@/types/interfaces"

interface CartViewProps {
  filteredProducts: any[]
  searchQuery: string
  saleId: string
}

export function CartView({ filteredProducts, searchQuery, saleId }: CartViewProps) {
  const { addCartItem } = useSales()
  const [selectedProduct, setSelectedProduct] = useState<Stock | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [addQtd, setAddQtd] = useState(1)
  const [price, setPrice] = useState(0)
  const [priceID, setPriceID] = useState<string | null>(null)
  const [stockID, setStockID] = useState<string | null>(null)
  const [qtd, setQtd] = useState(1)

  const resetFields = () => {
    setSelectedProduct(null)
    setAddQtd(1)
    setPrice(0)
    setPriceID(null)
    setStockID(null)
    setQtd(1)
  }

  const handleAddToCart = async () => {
    if (price <= 0 || !selectedProduct) return

    await addCartItem(saleId, {
      name: selectedProduct.name,
      quantity: addQtd * qtd,
      price: price,
      image: selectedProduct.image,
      priceId: priceID,
      stockId: stockID,
      category: selectedProduct.category || "",
    })

    await queryClient.invalidateQueries({ queryKey: ["carts", saleId] })
    resetFields()
    setIsModalOpen(false)
  }

  useEffect(() => {
    // ✅ Resetar tudo quando o componente monta
    resetFields()
  }, [])

  const handleOpenModal = (item: Stock) => {
    // Reseta os campos sempre que abrir um modal
    resetFields()
    setSelectedProduct(item)
    setIsModalOpen(true)

    // 🪙 Se tiver só um preço, seleciona automaticamente
    if (item.prices.length === 1) {
      const uniquePrice = item.prices[0]
      setPrice(uniquePrice.price)
      setPriceID(uniquePrice.id)
      setStockID(uniquePrice.stockId)
      setQtd(uniquePrice.quantity)
    }
  }

  return (
    <>
      <div className="p-4 overflow-y-auto h-full">
        <div className="grid grid-cols-1 w-full sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((item: any) => (
              <div
                key={item.id}
                className="bg-white rounded-md border overflow-hidden cursor-pointer hover:shadow-md transition-shadow relative"
                onClick={() => handleOpenModal(item)}
              >
                <div className="h-28 bg-gray-100 flex items-center justify-center">
                  {item.image && (
                    <img
                      src={item.image || "/placeholder.svg"}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  )}
                </div>

                <div className="flex flex-col justify-between">
                  <div className="p-3 border-t">
                    <h3 className="text-sm font-semibold text-slate-800 mb-1">{item.name}</h3>
                    <p className="text-xs text-slate-500 mb-2">{item.category}</p>

                    <div className="mb-2">
                      {item.prices.slice(0, 2).map((priceItem: Price, idx: number) => (
                        <p key={idx} className="text-sm font-semibold text-slate-700">
                          {priceItem.quantity === 1
                            ? formatCurrency(priceItem.price)
                            : `${priceItem.quantity}x - ${formatCurrency(priceItem.price)}`}
                        </p>
                      ))}
                      {item.prices.length > 2 && (
                        <p className="text-xs text-slate-400">+{item.prices.length - 2} preços</p>
                      )}
                    </div>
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
      </div>

      {/* Product Modal */}
      {isModalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-background bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white w-3/4 max-w-4xl p-6 rounded-2xl relative">
            <button
              onClick={() => {
                resetFields()
                setIsModalOpen(false)
              }}
              className="cursor-pointer absolute top-0 right-0 text-gray-500 font-bold text-4xl"
            >
              <X />
            </button>

            <div className="flex flex-row gap-6">
              {selectedProduct.image && (
                <img
                  src={selectedProduct.image || "/placeholder.svg"}
                  alt={selectedProduct.name}
                  className="w-1/6 h-auto object-contain"
                />
              )}

              <div className="flex-1">
                <h2 className="text-2xl font-bold text-slate-800 mb-4">{selectedProduct.name}</h2>

                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-base text-slate-500 font-medium">Categoria:</span>
                  <span className="text-base text-slate-800">{selectedProduct.category}</span>
                </div>

                <div className="flex justify-between py-2 border-b border-slate-100">
                  <span className="text-base text-slate-500 font-medium">Código:</span>
                  <span className="text-base text-slate-800 font-mono -tracking-wider" title={selectedProduct.barcode}>
                    {selectedProduct.barcode.slice(0, 13)}
                  </span>
                </div>

                {selectedProduct.prices.length > 1 && (
                  <div className="py-3 border-b border-slate-100 flex justify-between items-end">
                    <div>
                      <span className="text-base text-slate-500 font-medium mb-2 flex">Preços:</span>
                      {selectedProduct.prices.map((priceItem: Price, idx: number) => (
                        <Button
                          variant={priceID === priceItem.id ? "default" : "outline"}
                          onClick={() => {
                            setPrice(priceItem.price)
                            setPriceID(priceItem.id)
                            setStockID(priceItem.stockId)
                            setQtd(priceItem.quantity)
                          }}
                          key={idx}
                          className="text-base text-slate-800 font-semibold mb-1 mr-5"
                        >
                          {priceItem.quantity === 1
                            ? formatCurrency(priceItem.price)
                            : `${priceItem.quantity}x - ${formatCurrency(priceItem.price)}`}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-row gap-3 justify-center items-center my-6">
                  <Button
                    variant="default"
                    size="icon"
                    onClick={() => setAddQtd((prev) => (prev > 1 ? prev - 1 : 1))}
                    className="w-12 h-12 rounded-lg items-center justify-center"
                  >
                    <Minus />
                  </Button>

                  <Input
                    value={addQtd}
                    onChange={(e) => setAddQtd(Math.max(1, Number(e.target.value) || 1))}
                    type="number"
                    className="text-center font-bold"
                  />

                  <Button
                    variant="default"
                    size="icon"
                    onClick={() => setAddQtd((prev) => prev + 1)}
                    className="w-12 h-12 rounded-lg items-center justify-center"
                  >
                    <Plus />
                  </Button>
                </div>

                <div className="flex flex-row gap-3">
                  <Button onClick={handleAddToCart} className="flex-1 py-6 items-center" disabled={price <= 0}>
                    Adicionar ao Carrinho
                  </Button>
                </div>

                <div className="w-full flex justify-center items-center">
                  {price > 0 && (
                    <div className="p-3 rounded-lg">
                      <span className="text-center text-xl font-bold">{formatCurrency(price * addQtd)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
