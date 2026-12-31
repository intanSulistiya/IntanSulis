"use client";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type Theme = "light" | "dark";

interface UiValue {
  theme: Theme;
  toggleTheme: () => void;
  /** true kalau pengunjung menekan tombol jeda animasi */
  paused: boolean;
  togglePaused: () => void;
  toast: (message: string) => void;
}

const UiContext = createContext<UiValue | undefined>(undefined);

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [paused, setPaused] = useState(false);
  const [message, setMessage] = useState("");
  const [shown, setShown] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // Atribut di <html> sudah dipasang oleh skrip di layout sebelum halaman tampil.
  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
    setPaused(document.documentElement.dataset.gerak === "mati");
  }, []);

  const save = (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  };

  const toggleTheme = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    save("tema", next);
    setTheme(next);
  };

  const togglePaused = () => {
    const next = !paused;
    document.documentElement.dataset.gerak = next ? "mati" : "hidup";
    save("gerak", next ? "mati" : "hidup");
    setPaused(next);
  };

  const toast = useCallback((text: string) => {
    setMessage(text);
    setShown(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setShown(false), 2600);
  }, []);

  return (
    <UiContext.Provider value={{ theme, toggleTheme, paused, togglePaused, toast }}>
      {children}
      <div id="toast" role="status" className={shown ? "on" : undefined}>
        {message}
      </div>
    </UiContext.Provider>
  );
}

export function useUi() {
  const context = useContext(UiContext);
  if (!context) throw new Error("useUi must be used within a UiProvider");
  return context;
}
