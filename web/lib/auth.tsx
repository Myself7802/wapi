"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api, getToken, setToken, type Account } from "./api";

type AuthState = {
  account: Account | null;
  loading: boolean;
  signup: (email: string, password: string, name: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!getToken()) {
        setLoading(false);
        return;
      }
      try {
        const { account } = await api<{ account: Account }>("/auth/me");
        if (active) setAccount(account);
      } catch {
        setToken(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const signup = useCallback(
    async (email: string, password: string, name: string) => {
      const { token, account } = await api<{ token: string; account: Account }>(
        "/auth/signup",
        { method: "POST", body: { email, password, name }, noAuth: true }
      );
      setToken(token);
      setAccount(account);
    },
    []
  );

  const login = useCallback(async (email: string, password: string) => {
    const { token, account } = await api<{ token: string; account: Account }>(
      "/auth/login",
      { method: "POST", body: { email, password }, noAuth: true }
    );
    setToken(token);
    setAccount(account);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {
      // token may already be invalid — clear locally regardless
    }
    setToken(null);
    setAccount(null);
  }, []);

  return (
    <AuthContext.Provider value={{ account, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
