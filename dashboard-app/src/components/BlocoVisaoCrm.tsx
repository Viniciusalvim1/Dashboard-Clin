"use client";

import type { ResumoCrmPeriodo } from "@/lib/types";
import type { AgregadosCrm } from "@/lib/types";
import { BlocoMetasLeadsOportunidades } from "./BlocoMetasLeadsOportunidades";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface BlocoVisaoCrmProps {
  resumoCrm: ResumoCrmPeriodo | null;
  agregados: AgregadosCrm | null;
  periodoLabel: string;
  loading: boolean;
  error: string | null;
}

export function BlocoVisaoCrm({
  resumoCrm,
  agregados,
  periodoLabel,
  loading,
  error,
}: BlocoVisaoCrmProps) {
  if (error) {
    return (
      <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 text-amber-800 dark:text-amber-200 px-4 py-3">
        Visão CRM indisponível: {error}
      </div>
    );
  }

  if (loading && !resumoCrm && !agregados) {
    return (
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-8 text-center text-neutral-500">
        Carregando dados do CRM...
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm space-y-6">
      <h2 className="text-lg font-semibold text-neutral-800 dark:text-neutral-200">
        Visão CRM
      </h2>

      {resumoCrm && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-700 px-3 py-2">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Leads no período</p>
              <p className="text-xl font-semibold text-emerald-600 dark:text-emerald-400">
                {resumoCrm.leadsRealizados}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-700 px-3 py-2">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Oportunidades no período</p>
              <p className="text-xl font-semibold text-emerald-600 dark:text-emerald-400">
                {resumoCrm.oportunidadesRealizadas}
              </p>
            </div>
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-700 px-3 py-2">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Meta leads</p>
              <p className="text-xl font-semibold">{Math.round(resumoCrm.metaLeads)}</p>
            </div>
            <div className="rounded-lg border border-neutral-200 dark:border-neutral-700 px-3 py-2">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Meta oportunidades</p>
              <p className="text-xl font-semibold">{Math.round(resumoCrm.metaOportunidades)}</p>
            </div>
          </div>

          <BlocoMetasLeadsOportunidades resumo={resumoCrm} periodoLabel={periodoLabel} />
        </>
      )}

      {agregados && agregados.leadsPorOrigem.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-3">
            Leads por origem ({agregados.dataInicio} a {agregados.dataFim})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 dark:border-neutral-700 text-left text-neutral-500 dark:text-neutral-400">
                  <th className="py-2 pr-4 font-medium">Origem</th>
                  <th className="py-2 pr-4 font-medium text-right">Quantidade</th>
                  <th className="py-2 font-medium text-right">% do total</th>
                </tr>
              </thead>
              <tbody>
                {agregados.leadsPorOrigem.map((row) => {
                  const pct =
                    agregados.totalLeads > 0
                      ? ((row.count / agregados.totalLeads) * 100).toFixed(1)
                      : "0";
                  return (
                    <tr
                      key={row.origin ?? "sem-origem"}
                      className="border-b border-neutral-100 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                    >
                      <td className="py-2 pr-4 text-neutral-800 dark:text-neutral-200">
                        {row.label || "(sem origem)"}
                      </td>
                      <td className="py-2 pr-4 text-right font-medium tabular-nums">
                        {row.count}
                      </td>
                      <td className="py-2 text-right tabular-nums text-neutral-600 dark:text-neutral-300">
                        {pct}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {agregados && agregados.funilPorEstagio.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-3">
            Funil por estágio (snapshot atual)
          </h3>
          <div className="space-y-2">
            {agregados.funilPorEstagio.map((estagio) => (
              <div
                key={estagio.columnId}
                className="flex items-center gap-3"
              >
                <span className="text-sm text-neutral-700 dark:text-neutral-300 min-w-[120px] truncate">
                  {estagio.columnName}
                </span>
                <div className="flex-1 h-6 rounded-md bg-neutral-200 dark:bg-neutral-700 overflow-hidden">
                  <div
                    className="h-full rounded-md bg-indigo-500 dark:bg-indigo-400 transition-all min-w-[2px]"
                    style={{
                      width: `${Math.max(2, (estagio.count / Math.max(1, Math.max(...agregados.funilPorEstagio.map((e) => e.count)))) * 100)}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-medium tabular-nums w-10 text-right">
                  {estagio.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {agregados && agregados.serieTemporal.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-neutral-600 dark:text-neutral-400 mb-3">
            Evolução de leads no período
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={agregados.serieTemporal}
                margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-neutral-200 dark:stroke-neutral-700"
                />
                <XAxis dataKey="data" tick={{ fontSize: 10 }} />
                <YAxis
                  tickFormatter={(v) => `${v}`}
                  tick={{ fontSize: 10 }}
                  width={28}
                  allowDecimals={false}
                />
                <Tooltip
                  formatter={(v: number | undefined) => [v ?? 0, "Leads"]}
                  contentStyle={{ fontSize: 12 }}
                  labelFormatter={(label) => `Dia ${label}`}
                />
                <Bar
                  dataKey="count"
                  name="Leads"
                  fill="rgb(59 130 246)"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {agregados &&
        agregados.leadsPorOrigem.length === 0 &&
        agregados.funilPorEstagio.length === 0 &&
        agregados.serieTemporal.length === 0 &&
        !loading && (
          <p className="text-sm text-neutral-500 py-4">
            Nenhum dado de leads ou funil no período.
          </p>
        )}
    </div>
  );
}
