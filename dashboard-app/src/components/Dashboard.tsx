"use client";

import { useMemo, useState } from "react";
import type { Periodo } from "@/lib/types";
import { useConsolidado } from "@/hooks/useConsolidado";
import { useCrm } from "@/hooks/useCrm";
import { useCrmAgregados } from "@/hooks/useCrmAgregados";
import {
  agregarPorPeriodo,
  serieMensalAcumulada,
  serieAcumuladaPorPeriodo,
  faturamentoPorDia,
  resumoToDataInicioFim,
} from "@/lib/agregacao";
import { PlacarMeta } from "./PlacarMeta";
import { GraficoEvolucaoMensal } from "./GraficoEvolucaoMensal";
import { BlocoComZoom } from "./BlocoComZoom";
import { BlocoTempoRitmo } from "./BlocoTempoRitmo";
import { GraficoFaturamentoDiario } from "./GraficoFaturamentoDiario";
import { BlocoSemanaAtual } from "./BlocoSemanaAtual";
import { BlocoPerformanceCanalCategoria } from "./BlocoPerformanceCanalCategoria";
import { BlocoVisaoCrm } from "./BlocoVisaoCrm";
import { formatBR } from "@/lib/agregacao";

const PERIODO_OPCOES: { value: Periodo; label: string }[] = [
  { value: "mensal", label: "Mês atual" },
  { value: "semanal", label: "Semana atual" },
  { value: "diario", label: "Hoje" },
];

export function Dashboard() {
  const { vendas, lastUpdated, loading, error } = useConsolidado();

  const [periodoGlobal, setPeriodoGlobal] = useState<Periodo>("mensal");
  const [periodoPadrao] = useState<Periodo>("mensal");
  const [origemFiltro, setOrigemFiltro] = useState<string | null>(null);

  const vendasFiltradas = useMemo(() => {
    if (!origemFiltro) return vendas;
    return vendas.filter((v) => v.origem === origemFiltro);
  }, [vendas, origemFiltro]);

  const origensUnicas = useMemo(
    () => [...new Set(vendas.map((v) => v.origem).filter(Boolean))].sort(),
    [vendas]
  );

  const referencia = new Date();
  const resumoGlobal = useMemo(
    () => agregarPorPeriodo(vendasFiltradas, periodoGlobal, referencia),
    [vendasFiltradas, periodoGlobal]
  );
  const resumoDiario = useMemo(
    () => agregarPorPeriodo(vendasFiltradas, "diario", referencia),
    [vendasFiltradas]
  );
  const resumoSemanal = useMemo(
    () => agregarPorPeriodo(vendasFiltradas, "semanal", referencia),
    [vendasFiltradas]
  );

  const { dataInicio, dataFim } = resumoToDataInicioFim(resumoGlobal);

  const { resumoCrm, loading: crmLoading, error: crmError } = useCrm(
    resumoGlobal.dataInicio,
    resumoGlobal.dataFim,
    periodoGlobal
  );
  const { agregados, loading: agregadosLoading, error: agregadosError } = useCrmAgregados(
    resumoGlobal.dataInicio,
    resumoGlobal.dataFim
  );

  const serie = useMemo(() => {
    if (periodoGlobal === "mensal") {
      return serieMensalAcumulada(vendasFiltradas, referencia);
    }
    return serieAcumuladaPorPeriodo(
      vendasFiltradas,
      dataInicio,
      dataFim,
      resumoGlobal.metaFaturamento
    );
  }, [vendasFiltradas, periodoGlobal, dataInicio, dataFim, resumoGlobal.metaFaturamento]);

  const serieFaturamentoDiario = useMemo(
    () => faturamentoPorDia(vendasFiltradas, dataInicio, dataFim),
    [vendasFiltradas, dataInicio, dataFim]
  );

  const periodoLabel =
    periodoGlobal === "mensal"
      ? "Mês atual"
      : periodoGlobal === "semanal"
        ? "Semana atual"
        : "Hoje";

  const handlePeríodoPadrão = () => {
    setPeriodoGlobal(periodoPadrao);
  };

  const [pinned, setPinned] = useState(false);
  const [hoverHeader, setHoverHeader] = useState(false);
  const topoExpandido = pinned || hoverHeader;

  const gapValor = resumoGlobal.metaFaturamento - resumoGlobal.faturamentoRealizado;
  const atrasado = gapValor > 0;
  const pctBatida =
    resumoGlobal.metaFaturamento > 0
      ? Math.min(100, (resumoGlobal.faturamentoRealizado / resumoGlobal.metaFaturamento) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-foreground">
      <header
        className="sticky top-0 z-10 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900"
        onMouseEnter={() => setHoverHeader(true)}
        onMouseLeave={() => setHoverHeader(false)}
      >
        <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg font-bold">Dashboard Metas de Faturamento</h1>
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-neutral-500">
                Atualizado: {new Date(lastUpdated).toLocaleTimeString("pt-BR")}
              </span>
            )}
            {topoExpandido && (
              <button
                type="button"
                onClick={() => setPinned(false)}
                className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
              >
                Recolher
              </button>
            )}
          </div>
        </div>

        {topoExpandido ? (
          <div className="max-w-6xl mx-auto px-4 pb-4">
            <div className="flex flex-wrap items-stretch gap-4">
              <PlacarMeta resumo={resumoGlobal} periodoLabel={periodoLabel} />
              <div className="flex flex-col gap-2 min-w-[200px]">
                <label className="text-xs text-neutral-500">Período</label>
                <select
                  value={periodoGlobal}
                  onChange={(e) => setPeriodoGlobal(e.target.value as Periodo)}
                  className="rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-sm px-3 py-2"
                >
                  {PERIODO_OPCOES.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <label className="text-xs text-neutral-500 mt-1">Origem</label>
                <select
                  value={origemFiltro ?? ""}
                  onChange={(e) => setOrigemFiltro(e.target.value || null)}
                  className="rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-sm px-3 py-2"
                >
                  <option value="">Todas</option>
                  {origensUnicas.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handlePeríodoPadrão}
                  className="mt-2 rounded-lg bg-neutral-200 dark:bg-neutral-700 hover:bg-neutral-300 dark:hover:bg-neutral-600 text-sm px-3 py-2"
                >
                  Período padrão
                </button>
              </div>
              <div className="flex items-end">
                <div className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 py-3">
                  <p className="text-xs text-neutral-500">Faturamento de hoje</p>
                  <p className="text-xl font-semibold text-emerald-600">
                    {formatBR(resumoDiario.faturamentoRealizado)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-6xl mx-auto px-4 pb-3">
            <button
              type="button"
              onClick={() => setPinned(true)}
              className="w-full text-left rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 px-4 py-2.5 shadow-sm flex flex-wrap items-center gap-x-6 gap-y-1 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors cursor-pointer"
            >
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Meta do período
              </span>
              <span className="text-sm font-semibold tabular-nums">{formatBR(resumoGlobal.metaFaturamento)}</span>
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Faturamento realizado
              </span>
              <span className="text-sm font-semibold text-emerald-600 tabular-nums">
                {formatBR(resumoGlobal.faturamentoRealizado)}
              </span>
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                % da meta batida
              </span>
              <span className="text-sm font-semibold tabular-nums">{pctBatida.toFixed(1)}%</span>
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Gap em R$</span>
              <span
                className={`text-sm font-semibold tabular-nums ${
                  atrasado ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {atrasado ? "-" : "+"}
                {formatBR(Math.abs(gapValor))}
              </span>
              <span className="text-xs text-neutral-400 ml-auto">Passe o mouse ou clique para ver filtros</span>
            </button>
          </div>
        )}
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {error && (
          <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3">
            {error}
          </div>
        )}
        {loading && vendas.length === 0 ? (
          <div className="flex flex-col justify-center py-20 text-neutral-500 text-center">
            Carregando dados da planilha...
          </div>
        ) : (
          <>
            <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <BlocoComZoom
                  titulo="Evolução – Meta vs Realizado"
                  conteudoZoom={
                    <div className="h-[80vh]">
                      <GraficoEvolucaoMensal serie={serie} />
                    </div>
                  }
                >
                  <GraficoEvolucaoMensal serie={serie} />
                </BlocoComZoom>
              </div>
              <div>
                <BlocoTempoRitmo resumo={resumoGlobal} />
              </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm">
                <GraficoFaturamentoDiario serie={serieFaturamentoDiario} />
              </div>
              <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm">
                <BlocoSemanaAtual resumoSemanal={resumoSemanal} />
              </div>
            </section>

            <section>
              <BlocoPerformanceCanalCategoria
                vendas={vendasFiltradas}
                dataInicio={dataInicio}
                dataFim={dataFim}
                faturamentoTotalPeriodo={resumoGlobal.faturamentoRealizado}
              />
            </section>

            <section>
              <BlocoVisaoCrm
                resumoCrm={resumoCrm}
                agregados={agregados}
                periodoLabel={periodoLabel}
                loading={crmLoading || agregadosLoading}
                error={crmError ?? agregadosError}
              />
            </section>
          </>
        )}
      </main>
    </div>
  );
}
