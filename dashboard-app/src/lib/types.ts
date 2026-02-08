/** Categorias de procedimento para performance por canal. */
export type Categoria = "Facial" | "Emagrecimento" | "Corporal" | "Laser";

/** Linha da planilha Consolidado (colunas na ordem do docs-estrutura-dados). */
export interface VendaConsolidado {
  codigoVenda: string;
  dataVenda: string; // ISO ou DD/MM/YYYY
  formasPagamento: string;
  valorTotal: number;
  numeroParcelas: string;
  numeroParcelasPagas: string;
  valorTotalPago: string;
  numeroParcelasAtrasadas: string;
  valorTotalAtrasado: string;
  numeroParcelasEmDia: string;
  valorTotalEmDia: string;
  linkContrato: string;
  status: string;
  nomeCliente: string;
  cpfCnpj: string;
  nomeVendedor: string;
  itensVenda: string;
  franquia: string;
  origem: string;
  categoria: string;
}

export type Periodo = "diario" | "semanal" | "mensal";

export interface ResumoPeriodo {
  periodo: Periodo;
  dataInicio: string;
  dataFim: string;
  faturamentoRealizado: number;
  dealsRealizados: number;
  metaFaturamento: number;
  metaDeals: number;
  percentualFaturamento: number;
  percentualDeals: number;
  faturamentoFaltando: number;
  dealsFaltando: number;
}

/** Resumo do CRM (leads e oportunidades) para um período. */
export interface ResumoCrmPeriodo {
  leadsRealizados: number;
  metaLeads: number;
  oportunidadesRealizadas: number;
  metaOportunidades: number;
  dataInicio: string;
  dataFim: string;
  percentualLeads: number;
  percentualOportunidades: number;
  leadsFaltando: number;
  oportunidadesFaltando: number;
}

/** Leads agrupados por origem (período). */
export interface LeadPorOrigem {
  origin: string | null;
  label: string;
  count: number;
}

/** Estágio do funil (snapshot atual). */
export interface EstagioFunil {
  columnId: string;
  columnName: string;
  position: number;
  count: number;
}

/** Ponto da série temporal (leads por dia). */
export interface PontoSerieTemporalCrm {
  data: string;
  count: number;
}

/** Resposta da API /api/crm/agregados. */
export interface AgregadosCrm {
  leadsPorOrigem: LeadPorOrigem[];
  funilPorEstagio: EstagioFunil[];
  serieTemporal: PontoSerieTemporalCrm[];
  dataInicio: string;
  dataFim: string;
  totalLeads: number;
}
