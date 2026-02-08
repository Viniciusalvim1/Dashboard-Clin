"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { ResumoPeriodo } from "@/lib/types";
import { formatBR } from "@/lib/agregacao";

interface GraficoMetaRealizadoProps {
  resumo: ResumoPeriodo;
}

export function GraficoMetaRealizado({ resumo }: GraficoMetaRealizadoProps) {
  const data = [
    {
      nome: "Faturamento",
      meta: resumo.metaFaturamento,
      realizado: resumo.faturamentoRealizado,
    },
    {
      nome: "Deals",
      meta: resumo.metaDeals,
      realizado: resumo.dealsRealizados,
    },
  ];

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm h-80">
      <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
        Meta vs Realizado
      </p>
      <ResponsiveContainer width="100%" height="90%">
        <BarChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-neutral-200 dark:stroke-neutral-700" />
          <XAxis
            dataKey="nome"
            className="text-xs"
            tick={{ fill: "currentColor" }}
          />
          <YAxis
            className="text-xs"
            tick={{ fill: "currentColor" }}
            tickFormatter={(v) =>
              data[0]?.nome === "Faturamento" && data[0]?.meta > 1000
                ? `R$ ${(v / 1000).toFixed(0)}k`
                : String(v)
            }
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0].payload;
              return (
                <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg p-3 shadow-lg text-sm">
                  <p className="font-medium mb-1">{row.nome}</p>
                  <p>Meta: {row.nome === "Faturamento" ? formatBR(row.meta) : row.meta}</p>
                  <p>Realizado: {row.nome === "Faturamento" ? formatBR(row.realizado) : row.realizado}</p>
                </div>
              );
            }}
          />
          <Legend />
          <Bar dataKey="meta" name="Meta" fill="rgb(148 163 184)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="realizado" name="Realizado" fill="rgb(34 197 94)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
