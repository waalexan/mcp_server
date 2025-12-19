"use client"

import { useQuery } from "@tanstack/react-query"
import { ResizablePanel, ResizablePanelGroup } from "../../ui/resizable"
import Loading from "../../templates/divs/Loading"
import { useIsMobile } from "@/src/hooks/use-mobile"
import { useRouter } from "@bprogress/next/app"
import { toast } from "sonner"
import { ArrowRight, Trash2, FileText, Download, Lock, LockOpen, AlertCircle } from "lucide-react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/src/components/ui/table"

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
} from "@/src/components/ui/alert-dialog"

import { Badge } from "../../ui/badge"
import { Button } from "../../ui/button"
import { getReports } from "@/src/action/query/getReport"
import { NumberFormat } from "@/src/lib/utils"
import { useAuth } from "@/src/hooks/useAuth"
import NewReport from "./tools/newReport"
import { queryClient } from "@/src/providers/QueryClientProvider"
import { DeleteReport, UpdateStatusReport } from "@/src/action/mutation/createReport"
import { useParams } from "next/navigation"
import { ReportPDFWrapper } from "../../layouts/ReportPDFWrapper"
import { useState } from "react"

export default function Report() {
  const router = useRouter()
  const isMobile = useIsMobile()
  const { user } = useAuth()
  const [loadingId, setLoadingId] = useState<string | null>(null)

  const params = useParams();
  const organizationId = params.id as string;

  const {
    isPending,
    error,
    data: reports,
  } = useQuery({
    queryKey: ["getReports"],
    queryFn: () => getReports(organizationId),
  })

  if (isPending)
    return (
      <div className="flex items-center justify-center h-[calc(100vh-70px-49px)]">
        <Loading />
      </div>
    )

  if (error instanceof Error)
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-70px-49px)] gap-3">
        <AlertCircle className="w-12 h-12 text-destructive" />
        <p className="text-muted-foreground">Ocorreu um erro: {error.message}</p>
      </div>
    )

  const handleUpdateStatusReport = async ({
    ReportId,
    userId,
    status,
  }: {
    ReportId: string
    userId: string
    status: string
  }) => {
    setLoadingId(ReportId)
    try {
      const result = await UpdateStatusReport({ ReportId, userId, status })
      if (result.ok) {
        queryClient.invalidateQueries({ queryKey: ["getReports", organizationId] })
        toast.success(status === "closed" ? "Relatório fechado com sucesso!" : "Relatório reaberto com sucesso!")
      }
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoadingId(null)
    }
  }

  const handleDeleteReport = async (ReportId: string) => {
    setLoadingId(ReportId)
    try {
      await DeleteReport({ id: ReportId })
      toast.success("Relatório excluído com sucesso!")
      queryClient.invalidateQueries({ queryKey: ["getReports"] })
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setLoadingId(null)
    }
  }

  return (
    <div className="flex w-full h-[calc(100vh-70px-50px)]">
      <ResizablePanelGroup direction="horizontal" className="w-full">
        <ResizablePanel defaultSize={100}>
          <header className="h-[60px] border-b border-border flex flex-row justify-between items-center px-6 bg-card">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div className="flex items-center gap-3">
                {!isMobile && <h1 className="text-xl font-semibold">Relatórios de Vendas</h1>}
                {reports && reports.length > 0 && (
                  <Badge variant="secondary" className="font-normal">
                    {reports.length} {reports.length === 1 ? "relatório" : "relatórios"}
                  </Badge>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <NewReport organizationId={organizationId} />
              <Button variant="outline" className="gap-2 bg-transparent">
                <Download className="w-4 h-4" />
                <span>Excel</span>
              </Button>
            </div>
          </header>

          <div className="h-[calc(100%-60px)] overflow-y-auto">
            {reports && reports.length > 0 ? (
              <Table className="border-b">
                <TableHeader className="bg-muted/50 sticky top-0 z-20">
                  <TableRow className="border-b-2">
                    <TableHead colSpan={4} className="text-center font-semibold text-foreground">
                      Abertura
                    </TableHead>
                    <TableHead colSpan={3} className="text-center font-semibold border-l text-foreground">
                      Fechamento
                    </TableHead>
                    <TableHead colSpan={7} className="text-center font-semibold border-l text-foreground">
                      Resumo
                    </TableHead>
                  </TableRow>

                  <TableRow className="bg-card border-b-2">
                    <TableHead className="sticky left-0 z-10 bg-card border-r font-medium">Detalhes</TableHead>
                    <TableHead className="font-medium">Responsável</TableHead>
                    <TableHead className="font-medium">Data/Hora</TableHead>
                    <TableHead className="border-r font-medium">Valor Inicial</TableHead>
                    <TableHead className="font-medium">Responsável</TableHead>
                    <TableHead className="font-medium">Data/Hora</TableHead>
                    <TableHead className="border-r font-medium">Qtd. Vendas</TableHead>
                    <TableHead className="font-medium">Cards</TableHead>
                    <TableHead className="font-medium">Carts</TableHead>
                    <TableHead className="font-medium">Qtd. Produtos</TableHead>
                    <TableHead className="font-medium">Total Cards</TableHead>
                    <TableHead className="font-medium">Total Carts</TableHead>
                    <TableHead className="font-medium">Total Receita</TableHead>
                    <TableHead className="font-medium">Opções</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {reports.map((report, index) => {
                    const totalCards =
                      report.sales?.reduce((sum, s) => sum + (s.card?.reduce((t, c) => t + c.price, 0) || 0), 0) || 0

                    const totalCarts =
                      report.sales?.reduce(
                        (sum, s) => sum + (s.cart?.reduce((t, c) => t + c.price * c.quantity, 0) || 0),
                        0,
                      ) || 0

                    const qtdProdutos =
                      report.sales?.reduce((sum, s) => sum + (s.cart?.reduce((t, c) => t + c.quantity, 0) || 0), 0) || 0

                    const isOpen = report.status === "open"

                    return (
                      <TableRow
                        key={report.id}
                        className={`
                          transition-colors duration-150
                          cursor-pointer
                          ${isOpen
                            ? " border-2 border-green-500"
                            : index % 2 === 0
                              ? "bg-card/50 hover:bg-accent/50"
                              : "bg-background hover:bg-accent/50"
                          }
                        `}
                      >
                        <TableCell
                          className={`${isOpen ? "bg-primary/10 border-l-3 border-green-500" : index % 2 === 0 ? "bg-card/50" : "bg-background"
                            } sticky left-0 z-10 border-r`}
                        >
                          <Button
                            onClick={() => router.push(`/organization/${organizationId}/report/${report.id}`)}
                            variant="ghost"
                            size="icon"
                            className="hover:bg-primary/20"
                          >
                            <ArrowRight className="w-4 h-4" />
                          </Button>
                        </TableCell>
                        <TableCell className="font-medium">{report.userOpen?.name}</TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {new Date(report.openDateTime).toLocaleString("pt-BR")}
                        </TableCell>
                        <TableCell className="border-r font-medium">{NumberFormat(report.openValue)}</TableCell>
                        <TableCell className="font-medium">
                          {report.userClose?.name || <span className="text-muted-foreground">—</span>}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {report.closeDateTime ? (
                            new Date(report.closeDateTime).toLocaleString("pt-BR")
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="border-r">
                          <Badge variant="secondary" className="font-normal">
                            {report.sales?.length || 0}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-normal text-blue-600 border-blue-600/30">
                            {report.sales?.reduce((sum, s) => sum + (s.card?.length || 0), 0)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="font-normal">
                            {report.sales?.reduce((sum, s) => sum + (s.cart?.length || 0), 0)}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{qtdProdutos}</TableCell>
                        <TableCell className="font-medium">{NumberFormat(totalCards)}</TableCell>
                        <TableCell className="font-medium">{NumberFormat(totalCarts)}</TableCell>
                        <TableCell className="font-bold text-primary">
                          {NumberFormat(totalCards + totalCarts)}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant={isOpen ? "outline" : "outline"}
                                    size="sm"
                                    disabled={loadingId === report.id}
                                    className="gap-2 bg-transparent"
                                  >
                                    {loadingId === report.id ? (
                                      "Processando..."
                                    ) : (
                                      <>
                                        {isOpen ? (
                                          <>
                                            <Lock className="w-4 h-4" />
                                            Fechar
                                          </>
                                        ) : (
                                          <>
                                            <LockOpen className="w-4 h-4" />
                                            Reabrir
                                          </>
                                        )}
                                      </>
                                    )}
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      {isOpen
                                        ? "Ao fechar o relatório, não será possível reabrir."
                                        : "Ao reabrir o relatório, ele voltará para o status aberto."}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() =>
                                        handleUpdateStatusReport({
                                          ReportId: report.id,
                                          status: isOpen ? "closed" : "open",
                                          userId: user?.id || "",
                                        })
                                      }
                                    >
                                      Confirmar
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                              {report.status === "closed" && (
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="icon"
                                      disabled={loadingId === report.id}
                                      className="hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 bg-transparent"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader>
                                      <AlertDialogTitle>Excluir Relatório</AlertDialogTitle>
                                      <AlertDialogDescription>
                                        Essa ação é permanente e não poderá ser desfeita.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                      <AlertDialogAction onClick={() => handleDeleteReport(report.id)}>
                                        Confirmar
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              )}
                            </>
                            <ReportPDFWrapper id={report.id} organizationId={organizationId} />
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] gap-4">
                <div className="p-4 rounded-full bg-muted">
                  <FileText className="w-12 h-12 text-muted-foreground" />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-lg font-medium">Nenhum relatório encontrado</p>
                  <p className="text-sm text-muted-foreground">Crie um novo relatório para começar</p>
                </div>
              </div>
            )}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
