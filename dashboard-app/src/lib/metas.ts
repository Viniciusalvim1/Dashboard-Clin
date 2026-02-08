import type { Categoria } from "./types";

/**
 * Metas fixas (não integradas a planilha).
 * Valores baseados na planilha de metas do negócio.
 */

export const META_FATURAMENTO_MENSAL = 76380;
export const META_DEALS_MENSAL = 77;
export const META_LEADS_MENSAL = 50;
export const META_OPORTUNIDADES_MENSAL = 20;
export const TICKET_MEDIO = 991.95;

export const METAS_POR_CATEGORIA = {
  facial: { quantidade: 20, valor: 10720 },
  corporal: { quantidade: 16, valor: 13240 },
  emagrecimento: { quantidade: 13, valor: 30800 },
  laser: { quantidade: 28, valor: 21620 },
} as const;

/**
 * Meta em R$ por (canal, categoria) para o mês.
 * Valores de Janeiro (soma dos procedimentos por categoria na planilha de metas por canal).
 * Chave = nome do canal (igual à coluna Origem no Consolidado).
 */
export const METAS_CANAL_CATEGORIA: Record<string, Record<Categoria, number>> = {
  "Revenda para clientes (recompras)": {
    Facial: 3216,
    Emagrecimento: 9240,
    Corporal: 3972,
    Laser: 6486,
  },
  Indicação: {
    Facial: 1266.2,
    Emagrecimento: 1848,
    Corporal: 794.4,
    Laser: 1297.2,
  },
  cupons: {
    Facial: 1692.65,
    Emagrecimento: 5446.8,
    Corporal: 2164.75,
    Laser: 3307.86,
  },
  "Grupo de WhatsApp": {
    Facial: 1128.43,
    Emagrecimento: 3357.2,
    Corporal: 1443.16,
    Laser: 2205.24,
  },
  "Disparo de mensagem (WhatsApp)": {
    Facial: 536,
    Emagrecimento: 1540,
    Corporal: 662,
    Laser: 1081,
  },
  "Instagram Orgânico": {
    Facial: 536,
    Emagrecimento: 1540,
    Corporal: 662,
    Laser: 1081,
  },
  "Google (Busca Local / Perfil)": {
    Facial: 536,
    Emagrecimento: 1540,
    Corporal: 662,
    Laser: 1081,
  },
  "Native Ads": {
    Facial: 536,
    Emagrecimento: 1540,
    Corporal: 662,
    Laser: 1081,
  },
  "Facebook Ads": {
    Facial: 536,
    Emagrecimento: 1540,
    Corporal: 662,
    Laser: 1081,
  },
};

/** Lista de canais com meta definida (para dropdown). */
export const CANAIS_METAS = Object.keys(METAS_CANAL_CATEGORIA).sort();

/** Retorna a meta em R$ para (canal, categoria). Retorna 0 se não houver entrada. */
export function getMetaCanalCategoria(canal: string, categoria: Categoria): number {
  const porCategoria = METAS_CANAL_CATEGORIA[canal];
  if (!porCategoria) return 0;
  return porCategoria[categoria] ?? 0;
}

/** Meta de faturamento diária (mensal / 30). */
export function metaFaturamentoDiaria(diasNoMes = 30): number {
  return META_FATURAMENTO_MENSAL / diasNoMes;
}

/** Meta de faturamento semanal (mensal / 4). */
export function metaFaturamentoSemanal(): number {
  return META_FATURAMENTO_MENSAL / 4;
}

/** Meta de deals diária. */
export function metaDealsDiaria(diasNoMes = 30): number {
  return META_DEALS_MENSAL / diasNoMes;
}

/** Meta de deals semanal. */
export function metaDealsSemanal(): number {
  return META_DEALS_MENSAL / 4;
}

/** Meta de leads diária. */
export function metaLeadsDiaria(diasNoMes = 30): number {
  return META_LEADS_MENSAL / diasNoMes;
}

/** Meta de leads semanal. */
export function metaLeadsSemanal(): number {
  return META_LEADS_MENSAL / 4;
}

/** Meta de oportunidades diária. */
export function metaOportunidadesDiaria(diasNoMes = 30): number {
  return META_OPORTUNIDADES_MENSAL / diasNoMes;
}

/** Meta de oportunidades semanal. */
export function metaOportunidadesSemanal(): number {
  return META_OPORTUNIDADES_MENSAL / 4;
}
