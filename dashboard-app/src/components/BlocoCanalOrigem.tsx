"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { PontoOrigem } from "@/lib/agregacao";
import { formatBR } from "@/lib/agregacao";
import { BlocoComZoom } from "./BlocoComZoom";

interface BlocoCanalOrigemProps {
  dados: PontoOrigem[];
  totalPeriodo: number;
}

const CORES = [
  "rgb(34 197 94)",
  "rgb(59 130 246)",
  "rgb(168 85 247)",
  "rgb(236 72 153)",
  "rgb(249 115 22)",
  "rgb(234 179 8)",
];

export function BlocoCanalOrigem({ dados, totalPeriodo }: BlocoCanalOrigemProps) {
  const dataPie = dados.map((d, i) => ({
    name: d.origem,
    value: d.faturamento,
    color: CORES[i % CORES.length],
    pct: totalPeriodo > 0 ? (d.faturamento / totalPeriodo) * 100 : 0,
  }));

  return (
    <BlocoComZoom
      titulo="Canal de aquisição (Origem)"
      conteudoZoom={
        <div className="space-y-4">
          <p className="text-sm text-neutral-500">
            Faturamento por origem e % de participação no total do período.
          </p>
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dataPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  label={(entry: unknown) => {
                    const e = entry as { name?: string; pct?: number };
                    return `${e.name ?? ""} ${(e.pct ?? 0).toFixed(1)}%`;
                  }}
                >
                  {dataPie.map((entry, index) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number | undefined, name?: string, props?: { payload?: { pct?: number } }) => [
                    `${formatBR(v ?? 0)} (${(props?.payload?.pct ?? 0).toFixed(1)}%)`,
                    name ?? "",
                  ]}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="text-sm space-y-1">
            {dados.slice(0, 10).map((d) => (
              <li key={d.origem} className="flex justify-between">
                <span>{d.origem}</span>
                <span>
                  {formatBR(d.faturamento)} (
                  {totalPeriodo > 0 ? ((d.faturamento / totalPeriodo) * 100).toFixed(1) : 0}%)
                </span>
              </li>
            ))}
          </ul>
        </div>
      }
    >
      <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
        Canal de aquisição (Origem)
      </h3>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={dataPie}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={70}
            >
              {dataPie.map((entry, index) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(v: number | undefined, name?: string, props?: { payload?: { pct?: number } }) => [
                `${formatBR(v ?? 0)} (${(props?.payload?.pct ?? 0).toFixed(1)}%)`,
                name ?? "",
              ]}
              contentStyle={{ fontSize: 11 }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="text-xs space-y-0.5 mt-2 max-h-24 overflow-y-auto">
        {dados.slice(0, 5).map((d) => (
          <li key={d.origem} className="flex justify-between">
            <span className="truncate mr-2">{d.origem}</span>
            <span className="shrink-0">
              {totalPeriodo > 0 ? ((d.faturamento / totalPeriodo) * 100).toFixed(0) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </BlocoComZoom>
  );
}
