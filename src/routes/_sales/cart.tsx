"use client"

import { createFileRoute, useSearch } from "@tanstack/react-router"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, CreditCardIcon, HandPlatterIcon, Search, ShoppingCartIcon, Star } from "lucide-react"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import Header from "@/components/gui/header"
import { useEffect, useMemo, useState } from "react"
import { router } from "@/main"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { requireAuth } from "@/lib/authMiddleware"
import { CartView } from "@/components/cart/cart-view"
import { CardView } from "@/components/cart/card-view"
import { ServiceView } from "@/components/cart/service-view"
import CartList from "@/components/cart/list/cart-list"
import { useSales } from "@/context/SalesContext"
import { formatCurrency } from "@/util/uitl1"
import PaymentPage from "@/components/cart/payment/payment-page"
import { GET_STOCK } from "@/graphql/query/stock"
import { graphQLClient } from "@/lib/graphql-client.ts"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"

export const Route = createFileRoute("/_sales/cart")({
  component: RouteComponent,
  beforeLoad: async () => {
    await requireAuth()
  },
})

function RouteComponent() {
  const { id } = useSearch<any>({ from: "/_sales/cart" })
  const [searchQuery, setSearchQuery] = useState("")
  const { getTotal } = useSales();
  const { user } = useAuth();

  const totalCompra = useMemo(() => getTotal(id), [id, getTotal]);

  useEffect(() => {
    if (window.electronAPI) {
      if (window.electronAPI?.resizeWindow) {
        window.electronAPI.resizeWindow("maximize")
      }
    }
  }, [])

  const handleBackClick = () => {
    router.navigate({ to: "/sala" })
  }

  const { data: products, isLoading } = useQuery({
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
  })

  console.log(products)

  const filteredProducts = useMemo(() => {
    if (!products || !searchQuery.trim()) return products
    const query = searchQuery.toLowerCase()
    return products.filter(
      (product: any) =>
        product.name?.toLowerCase().includes(query) ||
        product.category?.toLowerCase().includes(query) ||
        product.barcode?.includes(searchQuery),
    )
  }, [products, searchQuery])

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <Tabs defaultValue="cart" className="w-full flex flex-row h-[calc(100vh-60px)] gap-0">
        <TabsList className="w-[80px] bg-background rounded-none border-r justify-between items-center flex-col h-full py-4">
          <div className="w-full flex flex-col p-2 gap-2">
            <TabsTrigger
              onClick={handleBackClick}
              className="flex rounded-lg flex-col py-3 px-2 gap-1  data-[state=active]:bg-transparent data-[state=active]:text-green cursor-pointer data-[state=active]:shadow-none transition-colors group"
              value="back"
            >
              <ArrowLeft size={20} />
              <span className="text-xs font-medium">VOLTAR</span>
            </TabsTrigger>

            <TabsTrigger
              className="flex rounded-lg flex-col py-3 px-2 gap-1 shadow-none data-[state=active]:bg-amber-400 data-[state=active]:text-amber-900 hover:bg-gray-100 transition-colors group"
              value="cart"
            >
              <ShoppingCartIcon size={20} />
              <span className="text-xs font-medium">Carrinho</span>
            </TabsTrigger>

            <TabsTrigger
              className="flex rounded-lg flex-col py-3 px-2 gap-1 shadow-none data-[state=active]:bg-amber-400 data-[state=active]:text-amber-900 hover:bg-gray-100 transition-colors group"
              value="service"
            >
              <HandPlatterIcon size={20} />
              <span className="text-xs font-medium">Serviços</span>
            </TabsTrigger>

            <TabsTrigger
              className="flex rounded-lg flex-col py-3 px-2 gap-1 shadow-none data-[state=active]:bg-amber-400 data-[state=active]:text-amber-900 hover:bg-gray-100 transition-colors group"
              value="card"
            >
              <CreditCardIcon size={20} />
              <span className="text-xs font-medium">Cartões</span>
            </TabsTrigger>
          </div>
        </TabsList>

        <div className="flex-1 bg-white overflow-auto">
          <ResizablePanelGroup direction="horizontal">
            <ResizablePanel defaultSize={75}>
              <TabsContent value="cart" className="h-full m-0 contain-content">
                <ResizablePanelGroup direction="vertical" className="gap-0">
                  <ResizablePanel defaultSize={5} className="flex border-b flex-row items-center bg-muted p-4 w-full gap-3">
                    <Search size={18} />
                    <input
                      placeholder="Nome do Produto, Código de Barras, Categoria..."
                      className="flex-1 bg-transparent outline-0"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </ResizablePanel>
                  {/* <ResizableHandle /> */}
                  <ResizablePanel defaultSize={85} className="overflow-hidden">
                    {isLoading ? (
                      <h1>carregando</h1>
                    ) : (
                      <CartView filteredProducts={filteredProducts} searchQuery={searchQuery} saleId={id} />
                    )}
                  </ResizablePanel>
                  {/* <ResizableHandle /> */}
                  <ResizablePanel defaultSize={10} className="border-t flex items-center justify-center">
                    {(() => {
                      const categories = Array.from(
                        new Set((products || []).map((p: any) => p.category || "Sem categoria")),
                      )
                      return (
                        <div className="flex items-center justify-center gap-3 overflow-auto px-4">
                          <Button
                            variant="outline"
                            onClick={() => setSearchQuery("")}
                            className={`whitespace-nowrap ${!searchQuery ? "bg-amber-400 text-amber-900" : ""}`}
                          >
                            <Star />
                            <span className="ml-2">Todos</span>
                          </Button>

                          {categories.length > 0 ? (
                            categories.map((cat, index) => (
                              <Button
                                key={index}
                                variant="outline"
                                onClick={() => setSearchQuery(cat as any)}
                                className={`whitespace-nowrap ${searchQuery === cat ? "bg-amber-400 text-amber-900" : ""}`}
                              >
                                <Star />
                                <span className="ml-2">{cat as any}</span>
                              </Button>
                            ))
                          ) : (
                            <div className="text-sm text-slate-500">Nenhuma categoria</div>
                          )}
                        </div>
                      )
                    })()}
                  </ResizablePanel>
                </ResizablePanelGroup>
              </TabsContent>

              <TabsContent value="service" className="h-full m-0">
                <ServiceView />
              </TabsContent>

              <TabsContent value="card" className="h-full m-0">
                <CardView />
              </TabsContent>
            </ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize={25}>
              <ResizablePanelGroup direction="vertical" className="gap-0">
                <ResizablePanel defaultSize={5} className="flex border-b flex-row items-center bg-muted p-4 w-full gap-3">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground">
                      <strong className="text-2xl">{formatCurrency(totalCompra)}</strong>
                    </span>
                  </div>
                </ResizablePanel>
                {/* <ResizableHandle /> */}
                <ResizablePanel defaultSize={85} className="overflow-hidden">
                  <CartList id={id} />
                </ResizablePanel>
                {/* <ResizableHandle /> */}
                <ResizablePanel defaultSize={10} className="flex border-t items-center justify-center relative">
                  <div className="w-full h-full relative">
                    <PaymentPage SaleId={id} />
                  </div>
                </ResizablePanel>
              </ResizablePanelGroup>
            </ResizablePanel>
          </ResizablePanelGroup>
        </div>
      </Tabs>
    </div>
  )
}
