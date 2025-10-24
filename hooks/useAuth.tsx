"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { UserRole } from "@/types/user";
import { AuthResponse } from "@/types/auth";

interface AuthContextState {
  token: string | null;
  role: UserRole | null;
  userId: string | null;
  name: string | null;
  email: string | null;
  loading: boolean;
  login: (payload: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = window.localStorage.getItem("aegiscare-auth");
    if (stored) {
      const parsed = JSON.parse(stored);
      setToken(parsed.token);
      setRole(parsed.role);
      setUserId(parsed.userId);
      setName(parsed.name);
      setEmail(parsed.email);
      axios.defaults.headers.common.Authorization = `Bearer ${parsed.token}`;
    }
    setLoading(false);
  }, []);

  const login = (payload: AuthResponse) => {
    setToken(payload.token);
    setRole(payload.user.role);
    setUserId(payload.user.id);
    setName(payload.user.name);
    setEmail(payload.user.email);
    axios.defaults.headers.common.Authorization = `Bearer ${payload.token}`;
    window.localStorage.setItem(
      "aegiscare-auth",
      JSON.stringify({
        token: payload.token,
        role: payload.user.role,
        userId: payload.user.id,
        name: payload.user.name,
        email: payload.user.email,
      }),
    );
  };

  const logout = () => {
    setToken(null);
    setRole(null);
    setUserId(null);
    setName(null);
    setEmail(null);
    delete axios.defaults.headers.common.Authorization;
    window.localStorage.removeItem("aegiscare-auth");
    router.push("/login");
  };

  const value = useMemo(
    () => ({ token, role, userId, name, email, loading, login, logout }),
    [token, role, userId, name, email, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
