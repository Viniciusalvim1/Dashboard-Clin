"use client";

import type { ResumoCrmPeriodo } from "@/lib/types";

interface BlocoMetasLeadsOportunidadesProps {
  resumo: ResumoCrmPeriodo;
  periodoLabel: string;
}

function BarraProgresso({ valor, meta }: { valor: number; meta: number }) {
  const pct = meta > 0 ? Math.min(100, (valor / meta) * 100) : 0;
  const cor =
    pct >= 100
      ? "rgb(34 197 94)"
      : pct >= 70
        ? "rgb(234 179 8)"
        : "rgb(239 68 68)";
  return (
    <div className="h-2 w-full rounded-full bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${pct}%`, backgroundColor: cor }}
      />
    </div>
  );
}

export function BlocoMetasLeadsOportunidades({
  resumo,
  periodoLabel,
}: BlocoMetasLeadsOportunidadesProps) {
  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200 mb-1">
        Metas de leads e oportunidades
      </h2>
      <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
        {periodoLabel}. Período: {resumo.dataInicio} a {resumo.dataFim}.
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-lg border border-neutral-200 dark:border-neutral-700 p-4">
          <h3 className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-3">
            Leads (novos no período)
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">Realizado</span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                {resumo.leadsRealizados}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Meta</span>
              <span className="font-medium">{Math.round(resumo.metaLeads)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">% batida</span>
              <span className="font-medium">{resumo.percentualLeads.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Faltando</span>
              <span className="font-medium text-amber-600 dark:text-amber-400">
                {resumo.leadsFaltando}
              </span>
            </div>
          </div>
          <div className="mt-3">
            <BarraProgresso valor={resumo.leadsRealizados} meta={resumo.metaLeads} />
          </div>
        </div>
        <div className="rounded-lg border border-neutral-200 dark:border-neutral-700 p-4">
          <h3 className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-3">
            Oportunidades (pagamento confirmado no período)
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-500">Realizado</span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                {resumo.oportunidadesRealizadas}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Meta</span>
              <span className="font-medium">{Math.round(resumo.metaOportunidades)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">% batida</span>
              <span className="font-medium">{resumo.percentualOportunidades.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-500">Faltando</span>
              <span className="font-medium text-amber-600 dark:text-amber-400">
                {resumo.oportunidadesFaltando}
              </span>
            </div>
          </div>
          <div className="mt-3">
            <BarraProgresso
              valor={resumo.oportunidadesRealizadas}
              meta={resumo.metaOportunidades}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
