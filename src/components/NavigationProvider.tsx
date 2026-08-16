"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type AppTab = "assistant" | "dictate" | "memory";

type NavigationContextValue = {
  tab: AppTab;
  setTab: (tab: AppTab) => void;
  flash: string | null;
  setFlash: (message: string | null) => void;
};

const NavigationContext = createContext<NavigationContextValue | null>(null);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<AppTab>("assistant");
  const [flash, setFlash] = useState<string | null>(null);

  const value = useMemo(
    () => ({ tab, setTab, flash, setFlash }),
    [tab, flash],
  );

  return (
    <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>
  );
}

export function useNavigation() {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error("useNavigation must be used within NavigationProvider");
  return ctx;
}

export function useOptionalNavigation() {
  return useContext(NavigationContext);
}
