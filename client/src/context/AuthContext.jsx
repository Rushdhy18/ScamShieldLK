import { createContext, useContext, useEffect, useState } from "react";
import { getCurrentUser, loginAccount, logoutAccount, registerAccount } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { const controller = new AbortController(); getCurrentUser({ signal: controller.signal })
    .then((result) => setUser(result.user ?? null)).catch(() => {}).finally(() => setLoading(false)); return () => controller.abort(); }, []);
  async function login(email, password) { const result = await loginAccount(email, password); setUser(result.user); }
  async function register(name, email, password) { const result = await registerAccount(name, email, password); setUser(result.user); }
  async function logout() { await logoutAccount(); setUser(null); }
  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() { return useContext(AuthContext); }
