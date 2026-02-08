"use client";

import { useState, useEffect, useCallback } from "react";
import type { ResumoCrmPeriodo } from "@/lib/types";
import type { Periodo } from "@/lib/types";

const POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 min

interface CrmState {
  resumoCrm: ResumoCrmPeriodo | null;
  loading: boolean;
  error: string | null;
}

export function useCrm(
  dataInicio: string,
  dataFim: string,
  periodo: Periodo
) {
  const [state, setState] = useState<CrmState>({
    resumoCrm: null,
    loading: true,
    error: null,
  });

  const fetchCrm = useCallback(async () => {
    if (!dataInicio || !dataFim) {
      setState((s) => ({ ...s, loading: false, resumoCrm: null }));
      return;
    }
    try {
      setState((s) => ({ ...s, loading: true, error: null }));
      const params = new URLSearchParams({
        dataInicio,
        dataFim,
        periodo,
      });
      const res = await fetch(`/api/crm/resumo?${params}`);
      const data = await res.json();
      if (!res.ok) {
        setState((s) => ({
          ...s,
          loading: false,
          resumoCrm: null,
          error: data.error || "Erro ao carregar dados do CRM",
        }));
        return;
      }
      setState({
        resumoCrm: data as ResumoCrmPeriodo,
        loading: false,
        error: null,
      });
    } catch (e) {
      setState((s) => ({
        ...s,
        loading: false,
        resumoCrm: null,
        error: "Falha na conexão com o CRM. Tente novamente.",
      }));
    }
  }, [dataInicio, dataFim, periodo]);

  useEffect(() => {
    fetchCrm();
  }, [fetchCrm]);

  useEffect(() => {
    const id = setInterval(fetchCrm, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchCrm]);

  useEffect(() => {
    const onFocus = () => fetchCrm();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [fetchCrm]);

  return {
    resumoCrm: state.resumoCrm,
    loading: state.loading,
    error: state.error,
    refetch: fetchCrm,
  };
}
