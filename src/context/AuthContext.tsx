import React, { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { Sala } from "@/types/interfaces";
import { useRouter } from "@tanstack/react-router";
import Cookies from "js-cookie";

export type User = {
  userId: string;
  name: string;
  username: string;
  email: string;
  image: string;
  org: {
    id: string;
    name: string;
    email?: string;
    category: string;
    logo?: string;
  }
};

type AuthContextType = {
  user: User | null;
  sala: Sala | null;
  squadreView: boolean;
  setSala: (sala: Sala | null) => void;
  setUser: (user: User | null) => void;
  setSquadreView: React.Dispatch<React.SetStateAction<boolean>>;
  logout: () => void;
  loading: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sala, setSala] = useState<Sala | null>(null);
  const [squadreView, setSquadreView] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const storedUser = Cookies.get("user");
    if (storedUser) setUser(JSON.parse(storedUser));
    setLoading(false);
  }, []);

  const logout = () => {
    setUser(null);
    setSala(null);
    localStorage.removeItem("user");
    router.navigate({ to: "/auth/login" });
  };

  return (
    <AuthContext.Provider
      value={{ user, sala, setSala, setUser, logout, setSquadreView, squadreView, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return context;
}
