"use client";

import { useState, useEffect, useCallback } from "react";
import type { AgregadosCrm } from "@/lib/types";

const POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 min

interface AgregadosState {
  agregados: AgregadosCrm | null;
  loading: boolean;
  error: string | null;
}

export function useCrmAgregados(dataInicio: string, dataFim: string) {
  const [state, setState] = useState<AgregadosState>({
    agregados: null,
    loading: true,
    error: null,
  });

  const fetchAgregados = useCallback(async () => {
    if (!dataInicio || !dataFim) {
      setState((s) => ({ ...s, loading: false, agregados: null }));
      return;
    }
    try {
      setState((s) => ({ ...s, loading: true, error: null }));
      const params = new URLSearchParams({ dataInicio, dataFim });
      const res = await fetch(`/api/crm/agregados?${params}`);
      const data = await res.json();
      if (!res.ok) {
        setState((s) => ({
          ...s,
          loading: false,
          agregados: null,
          error: data.error || "Erro ao carregar agregados do CRM",
        }));
        return;
      }
      setState({
        agregados: data as AgregadosCrm,
        loading: false,
        error: null,
      });
    } catch (e) {
      setState((s) => ({
        ...s,
        loading: false,
        agregados: null,
        error: "Falha na conexão com o CRM.",
      }));
    }
  }, [dataInicio, dataFim]);

  useEffect(() => {
    fetchAgregados();
  }, [fetchAgregados]);

  useEffect(() => {
    const id = setInterval(fetchAgregados, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchAgregados]);

  return {
    agregados: state.agregados,
    loading: state.loading,
    error: state.error,
    refetch: fetchAgregados,
  };
}
