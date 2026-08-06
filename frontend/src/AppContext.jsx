import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api } from "./api";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [rates, setRates] = useState(null);
  const [ready, setReady] = useState(false);
  const loadedRef = useRef(false);

  const refreshSettings = useCallback(async () => {
    const [s, r] = await Promise.all([api.get("/settings"), api.get("/rates")]);
    setSettings(s);
    setRates(r);
    document.documentElement.classList.toggle("dark", s.theme === "dark");
    return { settings: s, rates: r };
  }, []);

  useEffect(() => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    refreshSettings()
      .catch(() => {})
      .finally(() => setReady(true));
  }, [refreshSettings]);

  const value = {
    settings,
    rates,
    ready,
    currency: settings?.currency_symbol || "₹",
    dairyName: settings?.dairy_name || "DairyDesk",
    refreshSettings,
    setSettings,
    setRates,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
