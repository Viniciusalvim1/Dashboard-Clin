"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { PontoSerieMensal } from "@/lib/agregacao";
import { formatBR } from "@/lib/agregacao";

interface GraficoEvolucaoMensalProps {
  serie: PontoSerieMensal[];
}

export function GraficoEvolucaoMensal({ serie }: GraficoEvolucaoMensalProps) {
  if (!serie.length) {
    return (
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm h-80 flex items-center justify-center text-neutral-500">
        Sem dados do mês para exibir.
      </div>
    );
  }

  const hoje = new Date();
  const hojeStr = `${String(hoje.getDate()).padStart(2, "0")}/${String(hoje.getMonth() + 1).padStart(2, "0")}`;
  const temHojeNaSerie = serie.some((p) => p.data === hojeStr);

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-4 shadow-sm h-80">
      <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-3">
        Evolução – Meta vs Realizado
      </p>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={serie} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-neutral-200 dark:stroke-neutral-700" />
          {temHojeNaSerie && (
            <ReferenceLine
              x={hojeStr}
              stroke="rgb(249 115 22)"
              strokeWidth={1.5}
              strokeDasharray="4 2"
              label={{ value: "Hoje", position: "top", fill: "rgb(249 115 22)", fontSize: 11 }}
            />
          )}
          <XAxis
            dataKey="data"
            className="text-xs"
            tick={{ fill: "currentColor" }}
          />
          <YAxis
            className="text-xs"
            tick={{ fill: "currentColor" }}
            tickFormatter={(v) => `R$ ${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0].payload as PontoSerieMensal;
              return (
                <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 rounded-lg p-3 shadow-lg text-sm">
                  <p className="font-medium mb-1">Dia {row.data}</p>
                  <p>Meta acumulada: {formatBR(row.metaAcumulada)}</p>
                  <p>Realizado acumulado: {formatBR(row.realizadoAcumulada)}</p>
                </div>
              );
            }}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="metaAcumulada"
            name="Meta"
            stroke="rgb(148 163 184)"
            strokeDasharray="5 5"
            dot={false}
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="realizadoAcumulada"
            name="Realizado"
            stroke="rgb(34 197 94)"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
