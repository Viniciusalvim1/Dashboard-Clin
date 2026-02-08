"use client";

import { useMemo, useState } from "react";
import type { VendaConsolidado } from "@/lib/types";
import type { Categoria } from "@/lib/types";
import {
  faturamentoPorCanalECategoria,
  formatBR,
} from "@/lib/agregacao";
import { getMetaCanalCategoria, CANAIS_METAS } from "@/lib/metas";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

const CATEGORIAS: Categoria[] = ["Facial", "Emagrecimento", "Corporal", "Laser"];
const OPCOES_CATEGORIA: ("Todas" | Categoria)[] = ["Todas", ...CATEGORIAS];

interface BlocoPerformanceCanalCategoriaProps {
  vendas: VendaConsolidado[];
  dataInicio: Date;
  dataFim: Date;
  faturamentoTotalPeriodo: number;
}

interface LinhaCanal {
  canal: string;
  realizado: number;
  pctDoTotal: number;
  meta: number;
  pctBatida: number;
  gap: number;
}

function corPorPct(pct: number): string {
  if (pct >= 100) return "rgb(34 197 94)";
  if (pct >= 70) return "rgb(234 179 8)";
  return "rgb(239 68 68)";
}

function metaCanalTodasCategorias(canal: string): number {
  return CATEGORIAS.reduce((s, cat) => s + getMetaCanalCategoria(canal, cat), 0);
}

export function BlocoPerformanceCanalCategoria({
  vendas,
  dataInicio,
  dataFim,
  faturamentoTotalPeriodo,
}: BlocoPerformanceCanalCategoriaProps) {
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<"Todas" | Categoria>("Todas");
  const [canalSelecionado, setCanalSelecionado] = useState<string | null>(null);

  const dadosPorCanalCategoria = useMemo(
    () => faturamentoPorCanalECategoria(vendas, dataInicio, dataFim),
    [vendas, dataInicio, dataFim]
  );

  const linhasPorCategoria = useMemo(() => {
    const isTodas = categoriaSelecionada === "Todas";
    const porCanal = new Map<string, number>();
    for (const d of dadosPorCanalCategoria) {
      if (!isTodas && d.categoria !== categoriaSelecionada) continue;
      porCanal.set(d.canal, (porCanal.get(d.canal) ?? 0) + d.realizado);
    }
    const linhas: LinhaCanal[] = [];
    const canaisParaExibir =
      canalSelecionado != null
        ? [canalSelecionado]
        : [...new Set([...porCanal.keys(), ...CANAIS_METAS])];
    const totalParaPct = faturamentoTotalPeriodo > 0 ? faturamentoTotalPeriodo : 1;
    for (const canal of canaisParaExibir) {
      const realizado = porCanal.get(canal) ?? 0;
      const meta = isTodas
        ? metaCanalTodasCategorias(canal)
        : getMetaCanalCategoria(canal, categoriaSelecionada);
      const gap = meta - realizado;
      const pctBatida = meta > 0 ? Math.min(150, (realizado / meta) * 100) : realizado > 0 ? 100 : 0;
      const pctDoTotal = (realizado / totalParaPct) * 100;
      linhas.push({ canal, realizado, pctDoTotal, meta, pctBatida, gap });
    }
    return linhas
      .filter((l) => l.realizado > 0 || l.meta > 0)
      .sort((a, b) => b.realizado - a.realizado);
  }, [
    dadosPorCanalCategoria,
    categoriaSelecionada,
    canalSelecionado,
    faturamentoTotalPeriodo,
  ]);

  const CORES_PARTICIPACAO = ["rgb(34 197 94)", "rgb(59 130 246)", "rgb(168 85 247)", "rgb(236 72 153)", "rgb(249 115 22)", "rgb(234 179 8)"];
  const LIMIAR_OUTROS_PCT = 5;

  const participacaoData = useMemo(() => {
    const principais = linhasPorCategoria.filter((l) => l.pctDoTotal >= LIMIAR_OUTROS_PCT);
    const outros = linhasPorCategoria.filter((l) => l.pctDoTotal < LIMIAR_OUTROS_PCT);
    const valorOutros = outros.reduce((s, l) => s + l.realizado, 0);
    const pctOutros = outros.reduce((s, l) => s + l.pctDoTotal, 0);
    type ItemParticipacao = { id: string; name: string; canal: string; value: number; pct: number; color: string };
    const itens: ItemParticipacao[] = principais.map((l, i) => ({
      id: l.canal,
      name: l.canal.length > 24 ? l.canal.slice(0, 22) + "…" : l.canal,
      canal: l.canal,
      value: l.realizado,
      pct: l.pctDoTotal,
      color: CORES_PARTICIPACAO[i % CORES_PARTICIPACAO.length],
    }));
    if (valorOutros > 0) {
      itens.push({
        id: "outros-agregado",
        name: "Outros",
        canal: "Outros",
        value: valorOutros,
        pct: pctOutros,
        color: "rgb(148 163 184)",
      });
    }
    return itens.sort((a, b) => b.value - a.value);
  }, [linhasPorCategoria]);

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 mb-4">
        Performance por canal e categoria
      </h2>

      <div className="flex flex-wrap gap-4 mb-6">
        <div>
          <label className="text-xs text-neutral-500 block mb-1">Categoria</label>
          <div className="flex gap-1 flex-wrap">
            {OPCOES_CATEGORIA.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoriaSelecionada(cat)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  categoriaSelecionada === cat
                    ? "bg-neutral-800 text-white dark:bg-neutral-200 dark:text-neutral-900"
                    : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="text-xs text-neutral-500 block mb-1">Canal</label>
          <select
            value={canalSelecionado ?? ""}
            onChange={(e) => setCanalSelecionado(e.target.value || null)}
            className="rounded-lg border border-neutral-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-sm px-3 py-2 min-w-[180px]"
          >
            <option value="">Todos</option>
            {CANAIS_METAS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {linhasPorCategoria.length === 0 ? (
        <p className="text-sm text-neutral-500 py-6">
          Nenhum dado para {categoriaSelecionada}
          {canalSelecionado ? ` em ${canalSelecionado}` : ""} no período.
        </p>
      ) : (
        <div className="space-y-6">
          {/* Participação no faturamento (gráfico de pizza) */}
          <div>
            <h3 className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-3">
              Participação no faturamento (% do total)
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={participacaoData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {participacaoData.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number | undefined, _n?: string, item?: { payload?: { canal: string; pct?: number } }) => [
                      `${formatBR(value ?? 0)} (${(item?.payload?.pct ?? 0).toFixed(1)}%)`,
                      item?.payload?.canal ?? "",
                    ]}
                  />
                  <Legend layout="vertical" align="right" verticalAlign="middle" wrapperStyle={{ paddingLeft: 16 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tabela principal: Canal | Faturamento | % total | Meta | % batida | Barra */}
          <div>
            <h3 className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-3">
              Realizado vs meta por canal
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-700 text-left text-neutral-500 dark:text-neutral-400">
                    <th className="py-2 pr-4 font-medium">Canal</th>
                    <th className="py-2 pr-4 font-medium text-right">Faturamento (R$)</th>
                    <th className="py-2 pr-4 font-medium text-right">% do total</th>
                    <th className="py-2 pr-4 font-medium text-right">Meta (R$)</th>
                    <th className="py-2 pr-4 font-medium text-right">% batida</th>
                    <th className="py-2 pl-4 font-medium min-w-[100px]">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {linhasPorCategoria.map((l) => {
                    const cor = corPorPct(l.pctBatida);
                    const pctBar = l.meta > 0 ? Math.min(100, (l.realizado / l.meta) * 100) : 0;
                    return (
                      <tr
                        key={l.canal}
                        className="border-b border-neutral-100 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                      >
                        <td className="py-3 pr-4 text-neutral-800 dark:text-neutral-200 max-w-[200px]" title={l.canal}>
                          <span className="truncate block">{l.canal}</span>
                        </td>
                        <td className="py-3 pr-4 text-right font-medium tabular-nums">
                          {formatBR(l.realizado)}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums text-neutral-600 dark:text-neutral-300">
                          {l.pctDoTotal.toFixed(1)}%
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums text-neutral-600 dark:text-neutral-300">
                          {l.meta > 0 ? formatBR(l.meta) : "—"}
                        </td>
                        <td className="py-3 pr-4 text-right tabular-nums font-medium" style={{ color: l.meta > 0 ? cor : undefined }}>
                          {l.meta > 0 ? `${l.pctBatida.toFixed(0)}%` : "—"}
                        </td>
                        <td className="py-3 pl-4">
                          {l.meta > 0 ? (
                            <div className="flex items-center gap-2">
                              <div className="flex-1 min-w-[60px] h-2 rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{ width: `${pctBar}%`, backgroundColor: cor }}
                                />
                              </div>
                            </div>
                          ) : (
                            <span className="text-neutral-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
