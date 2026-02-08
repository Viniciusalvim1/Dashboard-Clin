"use client";

import type { ResumoPeriodo } from "@/lib/types";
import {
  formatBR,
  resumoToDataInicioFim,
  diasTotaisPeriodo,
  diasPassadosPeriodo,
  diasRestantesPeriodo,
} from "@/lib/agregacao";
import { BlocoComZoom } from "./BlocoComZoom";

interface BlocoTempoRitmoProps {
  resumo: ResumoPeriodo;
}

export function BlocoTempoRitmo({ resumo }: BlocoTempoRitmoProps) {
  const { dataInicio, dataFim } = resumoToDataInicioFim(resumo);
  const hoje = new Date();
  const diasTotais = diasTotaisPeriodo(dataInicio, dataFim);
  const diasPassados = diasPassadosPeriodo(dataInicio, dataFim, hoje);
  const diasRestantes = diasRestantesPeriodo(dataInicio, dataFim, hoje);

  const ritmoIdealDia = diasTotais > 0 ? resumo.metaFaturamento / diasTotais : 0;
  const ritmoAtual = diasPassados > 0 ? resumo.faturamentoRealizado / diasPassados : 0;
  const ritmoNecessario =
    diasRestantes > 0 ? resumo.faturamentoFaltando / diasRestantes : 0;

  return (
    <BlocoComZoom
      titulo="Tempo e ritmo"
      conteudoZoom={
        <div className="space-y-4">
          <p className="text-sm text-neutral-500">
            Pressão do calendário: dias totais, passados, restantes; ritmo ideal, atual e necessário.
          </p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <p className="text-neutral-500">Dias totais</p>
              <p className="text-xl font-semibold">{diasTotais}</p>
            </div>
            <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <p className="text-neutral-500">Dias passados</p>
              <p className="text-xl font-semibold">{diasPassados}</p>
            </div>
            <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <p className="text-neutral-500">Dias restantes</p>
              <p className="text-xl font-semibold">{diasRestantes}</p>
            </div>
            <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <p className="text-neutral-500">Ritmo ideal/dia</p>
              <p className="text-xl font-semibold">{formatBR(ritmoIdealDia)}</p>
            </div>
            <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <p className="text-neutral-500">Ritmo atual</p>
              <p className="text-xl font-semibold">{formatBR(ritmoAtual)}</p>
            </div>
            <div className="p-3 rounded-lg border border-neutral-200 dark:border-neutral-700">
              <p className="text-neutral-500">Ritmo necessário</p>
              <p className="text-xl font-semibold text-amber-600">{formatBR(ritmoNecessario)}</p>
            </div>
          </div>
        </div>
      }
    >
      <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
        Tempo e ritmo
      </h3>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-neutral-500">Dias totais</span>
          <span className="font-medium">{diasTotais}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-500">Dias passados</span>
          <span className="font-medium">{diasPassados}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-500">Dias restantes</span>
          <span className="font-medium">{diasRestantes}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-500">Ritmo ideal/dia</span>
          <span className="font-medium">{formatBR(ritmoIdealDia)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-500">Ritmo atual</span>
          <span className="font-medium">{formatBR(ritmoAtual)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-500">Ritmo necessário</span>
          <span className="font-medium text-amber-600 dark:text-amber-400">
            {formatBR(ritmoNecessario)}
          </span>
        </div>
      </div>
    </BlocoComZoom>
  );
}
