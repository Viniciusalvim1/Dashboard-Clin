"use client";

import type { ResumoPeriodo } from "@/lib/types";
import { formatBR } from "@/lib/agregacao";

interface CardsIndicadoresProps {
  resumoDiario: ResumoPeriodo;
  resumoSemanal: ResumoPeriodo;
  resumoMensal: ResumoPeriodo;
  diasRestantes: number;
}

function BarraProgresso({ percentual }: { percentual: number }) {
  const p = Math.min(100, Math.max(0, percentual));
  return (
    <div className="h-2 w-full rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden mt-1">
      <div
        className="h-full rounded-full bg-emerald-500 dark:bg-emerald-400 transition-all"
        style={{ width: `${p}%` }}
      />
    </div>
  );
}

export function CardsIndicadores({
  resumoDiario,
  resumoSemanal,
  resumoMensal,
  diasRestantes,
}: CardsIndicadoresProps) {
  const pctBatidoMes = resumoMensal.percentualFaturamento;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      <Card
        title="R$/Dia"
        subtitle="Realizado hoje / Meta do dia"
        valor={`${formatBR(resumoDiario.faturamentoRealizado)} / ${formatBR(resumoDiario.metaFaturamento)}`}
        barra={resumoDiario.metaFaturamento > 0 ? (resumoDiario.faturamentoRealizado / resumoDiario.metaFaturamento) * 100 : 0}
      />
      <Card
        title="Meta do dia"
        subtitle="Quanto deveria bater no dia"
        valor={formatBR(resumoDiario.metaFaturamento)}
      />
      <Card
        title="R$/Sem"
        subtitle="Realizado na semana / Meta da semana"
        valor={`${formatBR(resumoSemanal.faturamentoRealizado)} / ${formatBR(resumoSemanal.metaFaturamento)}`}
        barra={resumoSemanal.metaFaturamento > 0 ? (resumoSemanal.faturamentoRealizado / resumoSemanal.metaFaturamento) * 100 : 0}
      />
      <Card
        title="Faltando na semana"
        subtitle={`Para bater ${formatBR(resumoSemanal.metaFaturamento)} esta semana`}
        valor={formatBR(resumoSemanal.faturamentoFaltando)}
        destaque={resumoSemanal.faturamentoFaltando > 0}
      />
      <Card
        title="Deals/Sem"
        subtitle="Realizados / Meta"
        valor={`${resumoSemanal.dealsRealizados} / ${resumoSemanal.metaDeals.toFixed(1)}`}
        barra={resumoSemanal.metaDeals > 0 ? (resumoSemanal.dealsRealizados / resumoSemanal.metaDeals) * 100 : 0}
      />
      <Card
        title="Dias restantes"
        subtitle="Na semana"
        valor={diasRestantes.toString()}
      />
      <Card
        title="% batido (mês)"
        subtitle="Faturamento realizado da meta mensal"
        valor={`${pctBatidoMes.toFixed(1)}%`}
        barra={pctBatidoMes}
      />
    </div>
  );
}

function Card({
  title,
  subtitle,
  valor,
  barra,
  destaque,
}: {
  title: string;
  subtitle?: string;
  valor: string;
  barra?: number;
  destaque?: boolean;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm">
      <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">{title}</p>
      {subtitle && (
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">{subtitle}</p>
      )}
      <p className={`text-xl font-semibold mt-1 ${destaque ? "text-amber-600 dark:text-amber-400" : ""}`}>
        {valor}
      </p>
      {barra !== undefined && <BarraProgresso percentual={barra} />}
    </div>
  );
}
