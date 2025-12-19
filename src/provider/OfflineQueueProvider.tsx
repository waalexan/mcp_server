// import React, {
//   createContext,
//   useContext,
//   useEffect,
//   useState,
//   useCallback,
// } from "react";
// import NetInfo from "@react-native-community/netinfo";
// import * as SecureStore from "expo-secure-store";

// type QueueItem = {
//   id: string;              // identificador único local
//   queueKey: string;        // vendas, compras, stock, etc
//   endpoint: string;        // API endpoint
//   body: any;               // dados a enviar
//   status: "pending" | "sent" | "failed";
// };

// type QueueContextType = {
//   enqueue: (item: Omit<QueueItem, "id" | "status">) => Promise<void>;
//   getByKey: (queueKey: string) => QueueItem[];
//   allQueue: QueueItem[];
// };

// const STORAGE_KEY = "offline_queue";

// const QueueContext = createContext<QueueContextType | null>(null);

// export const QueueProvider = ({ children }: { children: React.ReactNode }) => {
//   const [queue, setQueue] = useState<QueueItem[]>([]);

//   // 🔹 Carregar fila persistida no SecureStore
//   useEffect(() => {
//     (async () => {
//       const saved = await SecureStore.getItemAsync(STORAGE_KEY);
//       if (saved) setQueue(JSON.parse(saved));
//     })();
//   }, []);

//   // 🔹 Persistir fila sempre que mudar
//   useEffect(() => {
//     SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(queue));
//   }, [queue]);

//   // 🔹 Adicionar item à fila
//   const enqueue = useCallback(
//     async (item: Omit<QueueItem, "id" | "status">) => {
//       const newItem: QueueItem = {
//         ...item,
//         id: Date.now().toString(),
//         status: "pending",
//       };
//       setQueue((prev) => [...prev, newItem]);
//     },
//     []
//   );

//   // 🔹 Filtrar itens por chave
//   const getByKey = useCallback(
//     (queueKey: string) => queue.filter((i) => i.queueKey === queueKey),
//     [queue]
//   );

//   // 🔹 Monitorar rede e tentar reenviar (só esqueleto)
//   useEffect(() => {
//     const unsubscribe = NetInfo.addEventListener((state) => {
//       if (state.isConnected) {
//         console.log("🔌 Online, poderia reenviar a fila...");
//         // aqui você chamaria uma função processQueue()
//       }
//     });
//     return () => unsubscribe();
//   }, [queue]);

//   return (
//     <QueueContext.Provider value={{ enqueue, getByKey, allQueue: queue }}>
//       {children}
//     </QueueContext.Provider>
//   );
// };

// export const useQueue = () => {
//   const context = useContext(QueueContext);
//   if (!context)
//     throw new Error("useQueue deve ser usado dentro de QueueProvider");
//   return context;
// };
