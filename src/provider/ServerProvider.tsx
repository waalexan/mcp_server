import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react"; // <--- aqui

interface Server {
  id: string;
  name: string;
  host: string;
  port: number;
}

interface ServerContextType {
  servers: Server[];
  defaultID: string;
  setDefaultID: (id: string) => void;
  addServer: (server: Server) => void;
}

const STORAGE_KEY_SERVERS = "@servers";
const STORAGE_KEY_DEFAULT = "@default_server";

const ServerContext = createContext<ServerContextType | undefined>(undefined);

export function ServerProvider({ children }: { children: ReactNode }) {
  const [servers, setServers] = useState<Server[]>([]);
  const [defaultID, setDefaultIDState] = useState<string>("");

  // Carregar do cache na inicialização
  useEffect(() => {
    try {
      const storedServers = localStorage.getItem(STORAGE_KEY_SERVERS);
      const storedDefault = localStorage.getItem(STORAGE_KEY_DEFAULT);

      if (storedServers) {
        setServers(JSON.parse(storedServers));
      } else {
        const defaultServer: Server = {
          id: "1",
          name: "Helena Org",
          host: "https://helena-org.vercel.app",
          port: 443,
        };
        setServers([defaultServer]);
        localStorage.setItem(STORAGE_KEY_SERVERS, JSON.stringify([defaultServer]));
      }

      if (storedDefault) {
        setDefaultIDState(storedDefault);
      } else {
        setDefaultIDState("1");
        localStorage.setItem(STORAGE_KEY_DEFAULT, "1");
      }
    } catch (error) {
      console.error("Erro ao carregar servidores:", error);
    }
  }, []);

  const setDefaultID = (id: string) => {
    setDefaultIDState(id);
    localStorage.setItem(STORAGE_KEY_DEFAULT, id);
  };

  const addServer = (server: Server) => {
    const updated = [...servers, server];
    setServers(updated);
    localStorage.setItem(STORAGE_KEY_SERVERS, JSON.stringify(updated));
  };

  return (
    <ServerContext.Provider value={{ servers, defaultID, setDefaultID, addServer }}>
      {children}
    </ServerContext.Provider>
  );
}

export function useServer() {
  const context = useContext(ServerContext);
  if (!context) throw new Error("useServer deve ser usado dentro de ServerProvider");
  return context;
}
