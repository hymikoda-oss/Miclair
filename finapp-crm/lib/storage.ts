"use client";

import { useState, useEffect, useCallback } from "react";

const PREFIX = "finapp_";

export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(PREFIX + key);
      if (stored !== null) setValue(JSON.parse(stored));
    } catch (e) {
      console.error("Erro ao ler localStorage", e);
    }
    setLoaded(true);
  }, [key]);

  const update = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const v = typeof next === "function" ? (next as (p: T) => T)(prev) : next;
        try {
          localStorage.setItem(PREFIX + key, JSON.stringify(v));
        } catch (e) {
          console.error("Erro ao salvar localStorage", e);
        }
        return v;
      });
    },
    [key]
  );

  return [value, update, loaded] as const;
}

// Helpers
export const formatBRL = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const formatDate = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
};

export const formatDateFull = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
};

export const daysUntil = (iso: string) => {
  const target = new Date(iso);
  target.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
};

export const todayISO = () => new Date().toISOString().split("T")[0];

export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
