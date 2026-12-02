import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const ThemeContext = createContext(null);
const KEY = "aula-theme"; // "light" | "dark" | "system"
const query = () => matchMedia("(prefers-color-scheme: dark)");

const resolve = (pref) => (pref === "system" ? (query().matches ? "dark" : "light") : pref);
const stored = () => { try { return localStorage.getItem(KEY) || "system"; } catch { return "system"; } };

/** Tema claro/oscuro. Sigue al sistema hasta que la persona elige uno; la elección se recuerda. */
export function ThemeProvider({ children }) {
  const [pref, setPref] = useState(stored);
  const [theme, setTheme] = useState(() => resolve(stored()));

  useEffect(() => {
    const apply = () => {
      const t = resolve(pref);
      setTheme(t);
      document.documentElement.setAttribute("data-theme", t);
    };
    apply();
    const mq = query();
    if (pref === "system") { mq.addEventListener("change", apply); return () => mq.removeEventListener("change", apply); }
  }, [pref]);

  const setPreference = useCallback((p) => {
    setPref(p);
    try { localStorage.setItem(KEY, p); } catch { /* sin almacenamiento */ }
  }, []);
  const toggle = useCallback(() => setPreference(theme === "dark" ? "light" : "dark"), [theme, setPreference]);

  const value = useMemo(() => ({ theme, preference: pref, setPreference, toggle }), [theme, pref, setPreference, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
