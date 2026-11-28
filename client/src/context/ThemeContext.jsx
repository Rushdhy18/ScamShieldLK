import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);
const KEY = "scamshield-theme";

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  function changeTheme(next) {
    if (next !== "light" && next !== "dark") return;
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch { /* Preferences may be unavailable. */ }
    setTheme(next);
  }
  return <ThemeContext.Provider value={{ theme, changeTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() { return useContext(ThemeContext); }
