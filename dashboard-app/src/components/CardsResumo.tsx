"use client";

import type { ResumoPeriodo } from "@/lib/types";
import { formatBR } from "@/lib/agregacao";

interface CardsResumoProps {
  resumo: ResumoPeriodo;
}

export function CardsResumo({ resumo }: CardsResumoProps) {
  const {
    faturamentoRealizado,
    metaFaturamento,
    percentualFaturamento,
    faturamentoFaltando,
    dealsRealizados,
    metaDeals,
    percentualDeals,
    dealsFaltando,
  } = resumo;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card
        title="Faturamento realizado"
        valor={faturamentoRealizado}
        meta={metaFaturamento}
        percentual={percentualFaturamento}
        formatar
      />
      <Card
        title="Faturamento faltando"
        valor={faturamentoFaltando}
        meta={metaFaturamento}
        percentual={metaFaturamento > 0 ? (faturamentoFaltando / metaFaturamento) * 100 : 0}
        formatar
        invertido
      />
      <Card
        title="Deals realizados"
        valor={dealsRealizados}
        meta={metaDeals}
        percentual={percentualDeals}
      />
      <Card
        title="Deals faltando"
        valor={dealsFaltando}
        meta={metaDeals}
        percentual={metaDeals > 0 ? (dealsFaltando / metaDeals) * 100 : 0}
        invertido
      />
    </div>
  );
}

function Card({
  title,
  valor,
  meta,
  percentual,
  formatar = false,
  invertido = false,
}: {
  title: string;
  valor: number;
  meta: number;
  percentual: number;
  formatar?: boolean;
  invertido?: boolean;
}) {
  const display = formatar ? formatBR(valor) : Math.round(valor).toString();
  const cor = invertido
    ? (percentual <= 0 ? "text-green-600" : "text-amber-600")
    : (percentual >= 100 ? "text-green-600" : percentual >= 70 ? "text-amber-600" : "text-foreground");

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm">
      <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">{title}</p>
      <p className={`text-2xl font-semibold ${cor}`}>{display}</p>
      <p className="text-xs text-neutral-400 mt-1">
        {percentual.toFixed(1)}% da meta ({formatar ? formatBR(meta) : Math.round(meta)})
      </p>
    </div>
  );
}
