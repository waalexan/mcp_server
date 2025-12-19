import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/util/uitl1";
import { CalendarDays, Milestone, RefreshCcw } from "lucide-react";
import type { Sala } from "@/types/interfaces";
import { requireAuth } from "@/lib/authMiddleware";
import { graphQLClient } from "@/lib/graphql-client.ts";
import { useQuery } from "@tanstack/react-query";
import { GET_OPENROOMS } from "@/graphql/query/report";
import { toast } from "sonner";

export const Route = createFileRoute('/_panel/')({
  component: RouteComponent,
  beforeLoad: async () => {
    await requireAuth();
  },
});

export default function RouteComponent() {
  const { setSala, user } = useAuth();
  const [selectedSala, setSelectedSala] = useState<Sala | null>(null);
  const [refreshing] = useState(false);

  const router = useRouter();

  const { data: salas, error, isLoading, refetch } = useQuery({
    queryKey: ["sales", user?.org.id],
    queryFn: async () => {
      try {
        const res = await graphQLClient.request(GET_OPENROOMS, { organizationId: user?.org.id });
        return res?.openRooms ?? [];
      } catch (err: any) {
        toast.error(err.message)
      }
    },
    enabled: !!user?.org?.id,
  });

  useEffect(() => {
    if (window.electronAPI)
      window.electronAPI.resizeWindow({ width: 400, height: 980 });
  }, []);

  const handleSelectSala = useCallback((sala: Sala, index: number) => {
    setSelectedSala({ ...sala, index: index + 1 });
  }, []);

  const handleOpenSala = useCallback(async () => {
    if (!selectedSala) return;
    await setSala(selectedSala);
    router.navigate({ to: "/sala" });
  }, [selectedSala, router, setSala]);

  const formatDateTime = useCallback((dateTime: string) => {
    try {
      const date = new Date(dateTime);
      if (isNaN(date.getTime())) return dateTime;

      const now = new Date();
      const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

      if (diffInHours < 24)
        return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + " (hoje)";

      if (diffInHours < 48)
        return date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + " (ontem)";

      return date.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return dateTime;
    }
  }, []);

  const getStatusConfig = useCallback((status: string) => {
    const s = status?.toLowerCase().trim();

    const configs: Record<string, any> = {
      ativo: { textColor: "text-green-700", bgColor: "bg-green-100", icon: "🟢", label: "Ativo" },
      aberto: { textColor: "text-green-700", bgColor: "bg-green-100", icon: "🟢", label: "Ativo" },
      fechado: { textColor: "text-red-700", bgColor: "bg-red-100", icon: "🔴", label: "Fechado" },
      pendente: { textColor: "text-yellow-700", bgColor: "bg-yellow-100", icon: "🟡", label: "Pendente" },
      suspenso: { textColor: "text-orange-700", bgColor: "bg-orange-100", icon: "⏸️", label: "Suspenso" },
    };

    return configs[s] ?? {
      textColor: "text-gray-700",
      bgColor: "bg-gray-100",
      icon: "⚪",
      label: status || "Indefinido"
    };
  }, []);

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <div className="loader mb-4"></div>
      <p className="text-gray-600">Carregando salas...</p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <p className="text-6xl mb-4">⚠️</p>
      <p className="text-red-600 text-xl font-bold mb-2 text-center">{error.message}</p>
      <button className="bg-blue-500 px-8 py-4 rounded-xl text-white font-semibold" onClick={() => refetch()}>
        Tentar Novamente
      </button>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen bg-gray-100">

      {/* Header */}
      <div className="bg-white px-6 py-6 border-b border-gray-200 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">💰 Caixa</h1>
          <p className="text-sm text-gray-500 mt-1">{salas.length} sala(s) • Atualizado agora</p>
        </div>

        <button
          className="p-3 bg-blue-50 rounded-full"
          onClick={() => refetch()}
          disabled={refreshing}
        >
          <RefreshCcw className={`text-blue-500 ${refreshing ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Lista */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {salas.map((sala: Sala, index: number) => {
          const status = getStatusConfig(sala.status);

          return (
            <div
              key={sala.id}
              className={`bg-white p-5 rounded-xl border cursor-pointer ${selectedSala?.id === sala.id ? "border-blue-500" : "border-gray-100"
                }`}
              onClick={() => handleSelectSala(sala, index)}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-1">
                    Sala #{index + 1}
                  </h2>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <CalendarDays size={14} /> {formatDateTime(sala.openDateTime)}
                  </p>
                </div>

                <div className={`px-3 py-2 rounded-full flex items-center ${status.bgColor}`}>
                  <span className="text-xs mr-1">{status.icon}</span>
                  <span className={`text-xs font-semibold ${status.textColor}`}>
                    {status.label}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs text-gray-400 mb-1">VALOR INICIAL</p>
                  <p className="text-xl font-bold text-blue-600">
                    {formatCurrency(sala.openValue)}
                  </p>
                </div>

                <div className="text-right text-blue-500 font-medium">
                  Toque para detalhes →
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Drawer */}
      {selectedSala && (
        <Drawer>
          <DrawerTrigger asChild>
            <button className="fixed bottom-6 right-6 bg-blue-500 p-3 rounded-full text-white">
              Detalhes
            </button>
          </DrawerTrigger>

          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Sala #{selectedSala.index}</DrawerTitle>
              <DrawerDescription>
                Detalhes completos da sala selecionada
              </DrawerDescription>
            </DrawerHeader>

            <div className="space-y-4 p-6">
              {/* Valor */}
              <div className="bg-blue-50 p-5 rounded-md border border-blue-200">
                <p className="text-sm font-semibold text-blue-700 mb-2">💰 VALOR INICIAL</p>
                <p className="text-3xl font-bold text-blue-900">
                  {formatCurrency(selectedSala.openValue)}
                </p>
              </div>

              {/* Data */}
              <div className="p-5 rounded-md border border-gray-200">
                <p className="text-sm font-semibold text-gray-700 mb-2">
                  <CalendarDays size={14} /> DATA DE ABERTURA
                </p>
                <p className="text-lg font-semibold text-gray-900">
                  {formatDateTime(selectedSala.openDateTime)}
                </p>
              </div>

              {/* Status */}
              <div className="p-5 rounded-md border border-gray-200">
                <p className="text-sm font-semibold text-gray-700 mb-3">
                  <Milestone size={14} /> STATUS ATUAL
                </p>

                {(() => {
                  const st = getStatusConfig(selectedSala.status);
                  return (
                    <div className={`inline-flex px-4 py-2 rounded-full items-center ${st.bgColor}`}>
                      <span className="text-base mr-2">{st.icon}</span>
                      <span className={`font-bold text-base ${st.textColor}`}>{st.label}</span>
                    </div>
                  );
                })()}
              </div>
            </div>

            <DrawerFooter>
              <Button onClick={handleOpenSala}>Abrir Sala</Button>
              <DrawerClose asChild>
                <Button variant="outline">Fechar</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  );
}
