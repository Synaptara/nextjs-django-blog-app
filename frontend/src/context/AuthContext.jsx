"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  authApi,
  clearStoredTokens,
  getStoredTokens,
  setStoredTokens,
} from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function hydrateUser() {
      const tokens = getStoredTokens();
      if (!tokens?.access) {
        if (active) setLoading(false);
        return;
      }

      try {
        const data = await authApi.me();
        if (active) setUser(data.user);
      } catch {
        clearStoredTokens();
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    hydrateUser();
    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const data = await authApi.login(credentials);
    setStoredTokens(data.tokens);
    setUser(data.user);
    return data.user;
  }

  async function register(payload) {
    const data = await authApi.register(payload);
    setStoredTokens(data.tokens);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    const tokens = getStoredTokens();
    try {
      if (tokens?.refresh) {
        await authApi.logout(tokens.refresh);
      }
    } catch {
      // Even if server logout fails (e.g. already expired), clear local session
    } finally {
      clearStoredTokens();
      setUser(null);
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }
  return context;
}
