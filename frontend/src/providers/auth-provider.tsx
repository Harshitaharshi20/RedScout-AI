"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import type { UserResponse } from "@/types/api";

interface AuthContextType {
  isAuthenticated: boolean;
  token: string | null;
  user: UserResponse | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  token: null,
  user: null,
  logout: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { token, user, isAuthenticated, clearAuth } = useAuthStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const logout = () => {
    clearAuth();
  };

  if (!mounted) {
    return null;
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, token, user, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
