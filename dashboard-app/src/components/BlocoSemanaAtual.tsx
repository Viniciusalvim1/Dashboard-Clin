"use client";

import type { ResumoPeriodo } from "@/lib/types";
import { formatBR } from "@/lib/agregacao";
import { BlocoComZoom } from "./BlocoComZoom";

interface BlocoSemanaAtualProps {
  resumoSemanal: ResumoPeriodo;
}

export function BlocoSemanaAtual({ resumoSemanal }: BlocoSemanaAtualProps) {
  const { faturamentoRealizado, metaFaturamento, faturamentoFaltando, percentualFaturamento } =
    resumoSemanal;
  const pct = Math.min(100, percentualFaturamento);

  return (
    <BlocoComZoom
      titulo="Semana atual"
      conteudoZoom={
        <div className="space-y-4">
          <p className="text-sm text-neutral-500">
            Realizado na semana vs meta semanal. Período: {resumoSemanal.dataInicio} a {resumoSemanal.dataFim}.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <p className="text-xs text-neutral-500">Realizado na semana</p>
              <p className="text-xl font-semibold text-emerald-600">{formatBR(faturamentoRealizado)}</p>
            </div>
            <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <p className="text-xs text-neutral-500">Meta semanal</p>
              <p className="text-xl font-semibold">{formatBR(metaFaturamento)}</p>
            </div>
            <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <p className="text-xs text-neutral-500">Gap da semana</p>
              <p className="text-xl font-semibold text-amber-600">{formatBR(faturamentoFaltando)}</p>
            </div>
            <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <p className="text-xs text-neutral-500">% da semana batida</p>
              <p className="text-xl font-semibold">{percentualFaturamento.toFixed(1)}%</p>
            </div>
          </div>
          <div>
            <p className="text-xs text-neutral-500 mb-1">Progresso</p>
            <div className="h-3 w-full rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      }
    >
      <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
        Semana atual
      </h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-neutral-500">Realizado</span>
          <span className="font-medium text-emerald-600">{formatBR(faturamentoRealizado)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-500">Meta</span>
          <span className="font-medium">{formatBR(metaFaturamento)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-500">Gap</span>
          <span className="font-medium text-amber-600">{formatBR(faturamentoFaltando)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-500">% batida</span>
          <span className="font-medium">{percentualFaturamento.toFixed(1)}%</span>
        </div>
      </div>
      <div className="mt-3">
        <div className="h-2 w-full rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
          <div
            className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </BlocoComZoom>
  );
}
