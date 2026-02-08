"use client";

import { useState } from "react";
import type { ResumoPeriodo } from "@/lib/types";
import { formatBR } from "@/lib/agregacao";
import { BlocoComZoom } from "./BlocoComZoom";

interface PlacarMetaProps {
  resumo: ResumoPeriodo;
  periodoLabel: string;
}

export function PlacarMeta({ resumo, periodoLabel }: PlacarMetaProps) {
  const [periodoLocalZoom, setPeriodoLocalZoom] = useState<ResumoPeriodo | null>(null);
  const temFiltroLocal = periodoLocalZoom != null;

  const display = periodoLocalZoom ?? resumo;
  const gapValor = display.metaFaturamento - display.faturamentoRealizado;
  const gapPercentual =
    display.metaFaturamento > 0 ? (gapValor / display.metaFaturamento) * 100 : 0;
  const atrasado = gapValor > 0;
  const pctBatida =
    display.metaFaturamento > 0
      ? Math.min(100, (display.faturamentoRealizado / display.metaFaturamento) * 100)
      : 0;

  return (
    <BlocoComZoom
      titulo="Placar da meta"
      temFiltroLocal={temFiltroLocal}
      onLimparFiltroLocal={temFiltroLocal ? () => setPeriodoLocalZoom(null) : undefined}
      conteudoZoom={
        <div className="space-y-4">
          <p className="text-sm text-neutral-500">
            No zoom você pode trocar o período só deste bloco. Período global do dashboard: {periodoLabel}.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <CardZoom label="Meta do período" valor={formatBR(display.metaFaturamento)} />
            <CardZoom label="Faturamento realizado" valor={formatBR(display.faturamentoRealizado)} />
            <CardZoom label="% da meta batida" valor={`${pctBatida.toFixed(1)}%`} />
            <CardZoom
              label="Gap em R$"
              valor={`${atrasado ? "-" : "+"}${formatBR(Math.abs(gapValor))}`}
              destaque={atrasado}
            />
          </div>
          <p className="text-xs text-neutral-400">
            Período: {display.dataInicio} a {display.dataFim}
          </p>
        </div>
      }
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pr-10">
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">Meta do período</p>
          <p className="text-2xl font-bold">{formatBR(resumo.metaFaturamento)}</p>
        </div>
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">Faturamento realizado</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatBR(resumo.faturamentoRealizado)}
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">% da meta batida</p>
          <p className="text-2xl font-bold">
            {resumo.metaFaturamento > 0
              ? Math.min(100, (resumo.faturamentoRealizado / resumo.metaFaturamento) * 100).toFixed(1)
              : "0"}
            %
          </p>
        </div>
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 uppercase tracking-wide">Gap em R$</p>
          <p
            className={`text-2xl font-bold ${
              atrasado ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {atrasado ? "-" : "+"}
            {formatBR(Math.abs(gapValor))}
            {gapPercentual !== 0 && (
              <span className="text-base font-normal ml-1">
                ({atrasado ? "-" : "+"}
                {Math.abs(gapPercentual).toFixed(1)}%)
              </span>
            )}
          </p>
        </div>
      </div>
    </BlocoComZoom>
  );
}

function CardZoom({
  label,
  valor,
  destaque,
}: {
  label: string;
  valor: string;
  destaque?: boolean;
}) {
  return (
    <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
      <p className="text-xs text-neutral-500">{label}</p>
      <p className={`text-xl font-semibold ${destaque ? "text-amber-600" : ""}`}>{valor}</p>
    </div>
  );
}
