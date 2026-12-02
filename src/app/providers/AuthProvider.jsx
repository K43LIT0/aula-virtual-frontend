import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { get, post, setUnauthorizedHandler } from "../../shared/api/client";

const AuthContext = createContext(null);

/** Sesión de la persona: `user` es undefined mientras carga, null sin sesión, o el usuario. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined);
  const [notice, setNotice] = useState("");
  const [offline, setOffline] = useState(false);
  const userRef = useRef(user);
  userRef.current = user;

  useEffect(() => {
    setUnauthorizedHandler(() => {
      if (userRef.current) { setNotice("Tu sesión expiró. Ingresa de nuevo."); setUser(null); }
    });
    get("/api/auth/me").then(setUser).catch((e) => { if (e.status === 0) setOffline(true); setUser(null); });
  }, []);

  const login = useCallback(async (username, password) => { const u = await post("/api/auth/login", { username, password }); setNotice(""); setUser(u); return u; }, []);
  const register = useCallback(async (data) => { const u = await post("/api/auth/register", data); setNotice(""); setUser(u); return u; }, []);
  const changePassword = useCallback(async (current, next) => { const u = await post("/api/auth/change-password", { current, next }); setUser(u); return u; }, []);
  const logout = useCallback(async () => { try { await post("/api/auth/logout"); } catch { /* ya sin sesión */ } setNotice(""); setUser(null); }, []);

  const value = useMemo(() => ({ user, notice, offline, login, register, changePassword, logout, clearNotice: () => setNotice("") }),
    [user, notice, offline, login, register, changePassword, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
