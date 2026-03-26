import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const AuthContext = createContext(null);

const DEMO_TOKEN = "demo-token";
const DEMO_USER_KEY = "demoUser";

function isDemoToken(token) {
  return token === DEMO_TOKEN;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrateFromToken = useCallback(async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setAccessToken(null);
      setUser(null);
      setLoading(false);
      return;
    }

    setAccessToken(token);

    // Demo mode: no backend calls.
    if (isDemoToken(token)) {
      const demoUser = localStorage.getItem(DEMO_USER_KEY);
      setUser(demoUser ? JSON.parse(demoUser) : null);
      setLoading(false);
      return;
    }

    try {
      const res = await api.get("/api/auth/me");
      setUser(res.data.data);
    } catch (_err) {
      localStorage.removeItem("accessToken");
      localStorage.removeItem(DEMO_USER_KEY);
      setAccessToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateFromToken();
  }, [hydrateFromToken]);

  function fallbackToDemoUser({ email, name }) {
    const demoUser = {
      id: "demo-user",
      name: name || "Demo User",
      email: email || "demo@example.com",
      role: "admin",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    localStorage.setItem("accessToken", DEMO_TOKEN);
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
    setAccessToken(DEMO_TOKEN);
    setUser(demoUser);
    return demoUser;
  }

  function shouldUseDemoFallback(err) {
    const status = err?.response?.status;
    if (status === 502) return true; // proxy/backend not reachable
    // Axios network error typically has no response.
    if (!status && (err?.message || "").toLowerCase().includes("network")) return true;
    return false;
  }

  const login = useCallback(async ({ email, password }) => {
    try {
      const res = await api.post("/api/auth/login", { email, password });
      const { accessToken: token, user: userData } = res.data.data;
      localStorage.setItem("accessToken", token);
      setAccessToken(token);
      setUser(userData);
      return userData;
    } catch (err) {
      if (shouldUseDemoFallback(err)) {
        // Frontend-only fallback to let you view the portal UI.
        return fallbackToDemoUser({ email });
      }
      throw err;
    }
  }, []);

  const register = useCallback(async ({ name, email, password, role }) => {
    try {
      const res = await api.post("/api/auth/register", { name, email, password, role });
      const { accessToken: token, user: userData } = res.data.data;
      localStorage.setItem("accessToken", token);
      setAccessToken(token);
      setUser(userData);
      return userData;
    } catch (err) {
      if (shouldUseDemoFallback(err)) {
        return fallbackToDemoUser({ email, name });
      }
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem(DEMO_USER_KEY);
    setAccessToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      accessToken,
      loading,
      login,
      register,
      logout,
    }),
    [user, accessToken, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

