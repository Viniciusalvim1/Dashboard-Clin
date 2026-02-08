import type { VendaConsolidado, Periodo, ResumoPeriodo, Categoria } from "./types";
import {
  META_FATURAMENTO_MENSAL,
  META_DEALS_MENSAL,
  metaFaturamentoDiaria,
  metaFaturamentoSemanal,
  metaDealsDiaria,
  metaDealsSemanal,
} from "./metas";

/** Converte string de valor BR (ex: "R$ 1.234,56") ou número puro (ex: "10900") para número. */
function parseValorBR(s: string): number {
  if (!s || typeof s !== "string") return 0;
  const trimmed = s.trim();
  if (trimmed.includes(",")) {
    const n = trimmed.replace(/\D/g, "");
    const parsed = parseInt(n, 10);
    return isNaN(parsed) ? 0 : parsed / 100;
  }
  const asNumber = parseFloat(trimmed.replace(/\s/g, "").replace(",", "."));
  return isNaN(asNumber) ? 0 : asNumber;
}

/** Converte data DD/MM/YYYY, DD-MM-YYYY ou YYYY-MM-DD para Date. */
function parseDataBR(s: string): Date | null {
  if (!s || typeof s !== "string") return null;
  const raw = s.trim().replace(/-/g, "/");
  const parts = raw.split("/");
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;
  let day: number;
  let month: number;
  let year: number;
  const first = parseInt(parts[0], 10);
  const second = parseInt(parts[1], 10);
  const third = parseInt(parts[2], 10);
  if (parts[0].length === 4 && first >= 1900 && first <= 2100) {
    year = first;
    month = second - 1;
    day = third;
  } else {
    day = first;
    month = second - 1;
    year = third;
  }
  if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
  const date = new Date(year, month, day);
  return isNaN(date.getTime()) ? null : date;
}

/** Índice da coluna por nome do header (case-insensitive). */
function indexOfHeader(headers: string[], name: RegExp | string): number {
  const pattern = typeof name === "string" ? new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i") : name;
  return headers.findIndex((h) => pattern.test(String(h).trim()));
}

/** Normaliza uma linha raw (array de células) para VendaConsolidado. */
export function rowToVenda(headers: string[], row: string[]): VendaConsolidado | null {
  const get = (i: number) => (row[i] ?? "").toString().trim();
  const dataStr = get(1); // Data da venda
  if (!dataStr) return null;
  const valorTotal = parseValorBR(get(3)) || parseFloat(get(3)) || 0;
  const idxCategoria = indexOfHeader(headers, /categoria/i);
  const categoria = idxCategoria >= 0 ? get(idxCategoria) : "";
  return {
    codigoVenda: get(0),
    dataVenda: dataStr,
    formasPagamento: get(2),
    valorTotal,
    numeroParcelas: get(4),
    numeroParcelasPagas: get(5),
    valorTotalPago: get(6),
    numeroParcelasAtrasadas: get(7),
    valorTotalAtrasado: get(8),
    numeroParcelasEmDia: get(9),
    valorTotalEmDia: get(10),
    linkContrato: get(11),
    status: get(12),
    nomeCliente: get(13),
    cpfCnpj: get(14),
    nomeVendedor: get(15),
    itensVenda: get(16),
    franquia: get(17),
    origem: get(18),
    categoria,
  };
}

/** Normaliza valor bruto da coluna Categoria para o tipo Categoria. Retorna null se não reconhecido. */
export function normalizarCategoria(raw: string): Categoria | null {
  const s = raw?.trim() || "";
  if (!s) return null;
  const lower = s.toLowerCase();
  if (/facial/i.test(lower)) return "Facial";
  if (/emagrecimento/i.test(lower)) return "Emagrecimento";
  if (/corporal/i.test(lower)) return "Corporal";
  if (/laser|depilação|depilacao/i.test(lower)) return "Laser";
  return null;
}

/**
 * Normaliza o valor da coluna Origem para o nome canônico do canal (igual à chave em METAS_CANAL_CATEGORIA).
 * Ex.: "Cupons - Flavia - Equipe" → "cupons", para que todas as equipes de cupons evoluam a mesma meta.
 */
export function normalizarCanalParaMeta(origem: string): string {
  const s = origem?.trim() || "";
  if (!s) return "(sem origem)";
  if (/^cupons\s*-/i.test(s)) return "cupons";
  return s;
}

/** Agrupa vendas por período e retorna resumo. */
export function agregarPorPeriodo(
  vendas: VendaConsolidado[],
  periodo: Periodo,
  referencia: Date = new Date()
): ResumoPeriodo {
  const validas = vendas.filter((v) => v.valorTotal > 0 || v.codigoVenda);
  let dataInicio: Date;
  let dataFim: Date;
  let metaFaturamento: number;
  let metaDeals: number;
  const year = referencia.getFullYear();
  const month = referencia.getMonth();
  const diasNoMes = new Date(year, month + 1, 0).getDate();

  if (periodo === "diario") {
    dataInicio = new Date(year, month, referencia.getDate(), 0, 0, 0);
    dataFim = new Date(year, month, referencia.getDate(), 23, 59, 59);
    metaFaturamento = metaFaturamentoDiaria(diasNoMes);
    metaDeals = metaDealsDiaria(diasNoMes);
  } else if (periodo === "semanal") {
    const day = referencia.getDay();
    const diff = referencia.getDate() - day + (day === 0 ? -6 : 1);
    dataInicio = new Date(year, month, diff, 0, 0, 0);
    dataFim = new Date(dataInicio);
    dataFim.setDate(dataFim.getDate() + 6);
    dataFim.setHours(23, 59, 59, 999);
    metaFaturamento = metaFaturamentoSemanal();
    metaDeals = metaDealsSemanal();
  } else {
    dataInicio = new Date(year, month, 1, 0, 0, 0);
    dataFim = new Date(year, month, diasNoMes, 23, 59, 59);
    metaFaturamento = META_FATURAMENTO_MENSAL;
    metaDeals = META_DEALS_MENSAL;
  }

  const noPeriodo = validas.filter((v) => {
    const d = parseDataBR(v.dataVenda);
    if (!d) return false;
    const t = d.getTime();
    return t >= dataInicio.getTime() && t <= dataFim.getTime();
  });

  const faturamentoRealizado = noPeriodo.reduce((s, v) => s + v.valorTotal, 0);
  const dealsRealizados = noPeriodo.length;
  const percentualFaturamento =
    metaFaturamento > 0 ? Math.min(100, (faturamentoRealizado / metaFaturamento) * 100) : 0;
  const percentualDeals =
    metaDeals > 0 ? Math.min(100, (dealsRealizados / metaDeals) * 100) : 0;
  const faturamentoFaltando = Math.max(0, metaFaturamento - faturamentoRealizado);
  const dealsFaltando = Math.max(0, Math.round(metaDeals - dealsRealizados));

  return {
    periodo,
    dataInicio: dataInicio.toISOString().slice(0, 10),
    dataFim: dataFim.toISOString().slice(0, 10),
    faturamentoRealizado,
    dealsRealizados,
    metaFaturamento,
    metaDeals,
    percentualFaturamento,
    percentualDeals,
    faturamentoFaltando,
    dealsFaltando,
  };
}

export function formatBR(valor: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
}

/** Converte dataInicio/dataFim do resumo (YYYY-MM-DD) para Date em horário local. */
export function resumoToDataInicioFim(resumo: ResumoPeriodo): { dataInicio: Date; dataFim: Date } {
  const [yi, mi, di] = resumo.dataInicio.split("-").map(Number);
  const [yf, mf, df] = resumo.dataFim.split("-").map(Number);
  return {
    dataInicio: new Date(yi, mi - 1, di, 0, 0, 0),
    dataFim: new Date(yf, mf - 1, df, 23, 59, 59),
  };
}

/** Dia no mês em que a venda ocorreu (1-31), ou null se fora do mês. */
function getDiaNoMes(d: Date, year: number, month: number): number | null {
  if (d.getFullYear() !== year || d.getMonth() !== month) return null;
  return d.getDate();
}

/** Série diária acumulada do mês para o gráfico de evolução (meta vs realizado). */
export interface PontoSerieMensal {
  data: string;
  dia: number;
  metaAcumulada: number;
  realizadoAcumulada: number;
}

export function serieMensalAcumulada(
  vendas: VendaConsolidado[],
  referencia: Date = new Date()
): PontoSerieMensal[] {
  const year = referencia.getFullYear();
  const month = referencia.getMonth();
  const diasNoMes = new Date(year, month + 1, 0).getDate();
  const mesmoMes = referencia.getFullYear() === year && referencia.getMonth() === month;
  const ultimoDia = mesmoMes ? referencia.getDate() : diasNoMes;

  const metaPorDia = META_FATURAMENTO_MENSAL / diasNoMes;
  const validas = vendas.filter((v) => v.valorTotal > 0 || v.codigoVenda.length > 0);

  const pontos: PontoSerieMensal[] = [];
  for (let dia = 1; dia <= ultimoDia; dia++) {
    const dataStr = `${String(dia).padStart(2, "0")}/${String(month + 1).padStart(2, "0")}`;
    const metaAcumulada = metaPorDia * dia;
    const realizadoAcumulada = validas
      .filter((v) => {
        const d = parseDataBR(v.dataVenda);
        if (!d) return false;
        const dDia = getDiaNoMes(d, year, month);
        return dDia !== null && dDia <= dia;
      })
      .reduce((s, v) => s + v.valorTotal, 0);

    pontos.push({ data: dataStr, dia, metaAcumulada, realizadoAcumulada });
  }
  return pontos;
}

/** Dias restantes na semana (segunda a domingo). Ex.: quinta = 2 (sexta e sábado). */
export function diasRestantesNaSemana(dataRef: Date = new Date()): number {
  const d = dataRef.getDay();
  return d === 0 ? 0 : 6 - d;
}

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Dias entre duas datas (inclusive). */
export function diasTotaisPeriodo(dataInicio: Date, dataFim: Date): number {
  const start = new Date(dataInicio.getFullYear(), dataInicio.getMonth(), dataInicio.getDate()).getTime();
  const end = new Date(dataFim.getFullYear(), dataFim.getMonth(), dataFim.getDate()).getTime();
  return Math.max(0, Math.floor((end - start) / MS_PER_DAY)) + 1;
}

/** Dias já passados no período (de dataInicio até hoje, ou até dataFim se período acabou). */
export function diasPassadosPeriodo(dataInicio: Date, dataFim: Date, hoje: Date = new Date()): number {
  const start = new Date(dataInicio.getFullYear(), dataInicio.getMonth(), dataInicio.getDate()).getTime();
  const end = new Date(dataFim.getFullYear(), dataFim.getMonth(), dataFim.getDate()).getTime();
  const now = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime();
  if (now < start) return 0;
  const last = Math.min(now, end);
  return Math.floor((last - start) / MS_PER_DAY) + 1;
}

/** Dias restantes no período (de amanhã até dataFim). */
export function diasRestantesPeriodo(dataInicio: Date, dataFim: Date, hoje: Date = new Date()): number {
  const end = new Date(dataFim.getFullYear(), dataFim.getMonth(), dataFim.getDate()).getTime();
  const now = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime();
  if (now >= end) return 0;
  const tomorrow = now + MS_PER_DAY;
  return Math.max(0, Math.floor((end - tomorrow) / MS_PER_DAY)) + 1;
}

/** Série acumulada para um intervalo arbitrário (dia a dia). Meta proporcional ao total. */
export function serieAcumuladaPorPeriodo(
  vendas: VendaConsolidado[],
  dataInicio: Date,
  dataFim: Date,
  metaTotal: number
): PontoSerieMensal[] {
  const diasTotal = diasTotaisPeriodo(dataInicio, dataFim);
  const metaPorDia = diasTotal > 0 ? metaTotal / diasTotal : 0;
  const validas = vendas.filter((v) => v.valorTotal > 0 || v.codigoVenda.length > 0);
  const pontos: PontoSerieMensal[] = [];
  const start = new Date(dataInicio.getFullYear(), dataInicio.getMonth(), dataInicio.getDate());
  let realizadoAcum = 0;
  for (let i = 0; i < diasTotal; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const dataStr = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    const metaAcumulada = metaPorDia * (i + 1);
    const diaStart = d.getTime();
    const diaEnd = d.getTime() + MS_PER_DAY - 1;
    const doDia = validas
      .filter((v) => {
        const parsed = parseDataBR(v.dataVenda);
        if (!parsed) return false;
        const t = parsed.getTime();
        return t >= diaStart && t <= diaEnd;
      })
      .reduce((s, v) => s + v.valorTotal, 0);
    realizadoAcum += doDia;
    pontos.push({
      data: dataStr,
      dia: i + 1,
      metaAcumulada,
      realizadoAcumulada: realizadoAcum,
    });
  }
  return pontos;
}

export interface PontoFaturamentoDia {
  data: string;
  valor: number;
}

export function faturamentoPorDia(
  vendas: VendaConsolidado[],
  dataInicio: Date,
  dataFim: Date
): PontoFaturamentoDia[] {
  const diasTotal = diasTotaisPeriodo(dataInicio, dataFim);
  const validas = vendas.filter((v) => v.valorTotal > 0 || v.codigoVenda.length > 0);
  const start = new Date(dataInicio.getFullYear(), dataInicio.getMonth(), dataInicio.getDate());
  const pontos: PontoFaturamentoDia[] = [];
  for (let i = 0; i < diasTotal; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const dataStr = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    const diaStart = d.getTime();
    const diaEnd = d.getTime() + MS_PER_DAY - 1;
    const valor = validas
      .filter((v) => {
        const parsed = parseDataBR(v.dataVenda);
        if (!parsed) return false;
        const t = parsed.getTime();
        return t >= diaStart && t <= diaEnd;
      })
      .reduce((s, v) => s + v.valorTotal, 0);
    pontos.push({ data: dataStr, valor });
  }
  return pontos;
}

export interface PontoOrigem {
  origem: string;
  faturamento: number;
  quantidade: number;
}

export function faturamentoPorOrigem(
  vendas: VendaConsolidado[],
  dataInicio: Date,
  dataFim: Date
): PontoOrigem[] {
  const validas = vendas.filter((v) => v.valorTotal > 0 || v.codigoVenda.length > 0);
  const inicio = dataInicio.getTime();
  const fim = dataFim.getTime() + MS_PER_DAY - 1;
  const noPeriodo = validas.filter((v) => {
    const d = parseDataBR(v.dataVenda);
    if (!d) return false;
    const t = d.getTime();
    return t >= inicio && t <= fim;
  });
  const map = new Map<string, { faturamento: number; quantidade: number }>();
  for (const v of noPeriodo) {
    const key = v.origem?.trim() || "(sem origem)";
    const cur = map.get(key) ?? { faturamento: 0, quantidade: 0 };
    cur.faturamento += v.valorTotal;
    cur.quantidade += 1;
    map.set(key, cur);
  }
  return Array.from(map.entries())
    .map(([origem, { faturamento, quantidade }]) => ({ origem, faturamento, quantidade }))
    .sort((a, b) => b.faturamento - a.faturamento);
}

export interface PontoCanalCategoria {
  canal: string;
  categoria: Categoria;
  realizado: number;
}

/** Faturamento realizado agrupado por canal e categoria no período. Ignora vendas sem categoria reconhecida. */
export function faturamentoPorCanalECategoria(
  vendas: VendaConsolidado[],
  dataInicio: Date,
  dataFim: Date
): PontoCanalCategoria[] {
  const validas = vendas.filter((v) => v.valorTotal > 0 || v.codigoVenda.length > 0);
  const inicio = dataInicio.getTime();
  const fim = dataFim.getTime() + MS_PER_DAY - 1;
  const noPeriodo = validas.filter((v) => {
    const d = parseDataBR(v.dataVenda);
    if (!d) return false;
    const t = d.getTime();
    return t >= inicio && t <= fim;
  });
  const map = new Map<string, number>();
  for (const v of noPeriodo) {
    const cat = normalizarCategoria(v.categoria);
    if (cat == null) continue;
    const canal = normalizarCanalParaMeta(v.origem);
    const key = `${canal}\0${cat}`;
    map.set(key, (map.get(key) ?? 0) + v.valorTotal);
  }
  return Array.from(map.entries())
    .map(([key, realizado]) => {
      const [canal, categoria] = key.split("\0");
      return { canal, categoria: categoria as Categoria, realizado };
    })
    .sort((a, b) => b.realizado - a.realizado);
}
