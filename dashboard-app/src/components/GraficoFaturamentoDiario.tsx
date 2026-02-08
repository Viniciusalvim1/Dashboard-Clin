"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { PontoFaturamentoDia } from "@/lib/agregacao";
import { formatBR } from "@/lib/agregacao";
import { BlocoComZoom } from "./BlocoComZoom";

interface GraficoFaturamentoDiarioProps {
  serie: PontoFaturamentoDia[];
}

export function GraficoFaturamentoDiario({ serie }: GraficoFaturamentoDiarioProps) {
  return (
    <BlocoComZoom
      titulo="Faturamento diário"
      conteudoZoom={
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={serie} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-neutral-200 dark:stroke-neutral-700" />
              <XAxis dataKey="data" tick={{ fontSize: 12 }} />
              <YAxis tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(v: number | undefined) => [formatBR(v ?? 0), "Faturamento"]}
                labelFormatter={(label) => `Dia ${label}`}
              />
              <Bar dataKey="valor" name="Faturamento" fill="rgb(34 197 94)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      }
    >
      <h3 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
        Faturamento diário
      </h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={serie} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-neutral-200 dark:stroke-neutral-700" />
            <XAxis dataKey="data" tick={{ fontSize: 10 }} />
            <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 10 }} width={36} />
            <Tooltip
              formatter={(v: number | undefined) => [formatBR(v ?? 0), "Faturamento"]}
              contentStyle={{ fontSize: 12 }}
            />
            <Bar dataKey="valor" fill="rgb(34 197 94)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </BlocoComZoom>
  );
}
