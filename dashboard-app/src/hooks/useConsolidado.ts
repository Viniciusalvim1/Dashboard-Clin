"use client";

import { useState, useEffect, useCallback } from "react";
import type { VendaConsolidado } from "@/lib/types";
import { agregarPorPeriodo } from "@/lib/agregacao";
import type { Periodo } from "@/lib/types";
import type { ResumoPeriodo } from "@/lib/types";

const POLL_INTERVAL_MS = 3 * 60 * 1000; // 3 min

interface ConsolidadoState {
  vendas: VendaConsolidado[];
  lastUpdated: string | null;
  loading: boolean;
  error: string | null;
}

export function useConsolidado() {
  const [state, setState] = useState<ConsolidadoState>({
    vendas: [],
    lastUpdated: null,
    loading: true,
    error: null,
  });

  const fetchConsolidado = useCallback(async () => {
    try {
      setState((s) => ({ ...s, loading: true, error: null }));
      const res = await fetch("/api/consolidado");
      const data = await res.json();
      if (!res.ok) {
        setState((s) => ({
          ...s,
          loading: false,
          error: data.error || "Erro ao carregar dados",
        }));
        return;
      }
      setState({
        vendas: data.vendas ?? [],
        lastUpdated: data.lastUpdated ?? null,
        loading: false,
        error: null,
      });
    } catch (e) {
      setState((s) => ({
        ...s,
        loading: false,
        error: "Falha na conexão. Tente novamente.",
      }));
    }
  }, []);

  useEffect(() => {
    fetchConsolidado();
  }, [fetchConsolidado]);

  useEffect(() => {
    const id = setInterval(fetchConsolidado, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchConsolidado]);

  useEffect(() => {
    const onFocus = () => fetchConsolidado();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [fetchConsolidado]);

  return {
    ...state,
    refetch: fetchConsolidado,
    getResumo: useCallback(
      (periodo: Periodo, dataRef?: Date): ResumoPeriodo => {
        return agregarPorPeriodo(state.vendas, periodo, dataRef ?? new Date());
      },
      [state.vendas]
    ),
  };
}
