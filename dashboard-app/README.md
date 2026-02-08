# Dashboard Metas de Faturamento

Aplicação web para acompanhamento de metas de faturamento e quantidade de deals, com visões **diária**, **semanal** e **mensal**. Os dados realizados vêm da planilha **Consolidado** no Google Sheets; as metas são fixas no app.

## Funcionalidades

- **Visões de período:** Diário, Semanal, Mensal (período atual).
- **Meta vs realizado:** Cards com faturamento realizado/faltando, deals realizados/faltando e percentual da meta.
- **Gráfico:** Barras comparando meta e realizado (faturamento e deals).
- **Atualização automática:** Polling a cada 3 minutos e nova leitura ao voltar na aba do navegador.

## Configuração

### 1. Planilha Google Sheets

A planilha deve ter uma aba **Consolidado** com as colunas (na ordem):

- Código da venda, Data da venda, Formas de pagamento, Valor total, Número de parcelas, Número de parcelas pagas, Valor total pago, Número parcelas atrasadas, Valor total atrasado, Número de parcelas em dia, Valor total em dia, Link contrato, Status, Nome cliente, cpf / cnpj, Nome vendedor, Itens da venda, Franquia, Origem

**Publicar a aba para o dashboard conseguir ler:**

1. No Google Sheets: **Arquivo > Compartilhar > Publicar na Web**.
2. Escolha a aba **Consolidado** e publique como **CSV** (ou deixe o link padrão).
3. O dashboard usa a URL de exportação; não é necessário tornar a planilha pública para “qualquer um com o link” — apenas “Publicar na Web” para essa aba.

### 2. Variáveis de ambiente

Copie `.env.example` para `.env.local` e preencha:

```bash
cp .env.example .env.local
```

- **GOOGLE_SHEET_ID** (recomendado): ID da planilha (na URL: `https://docs.google.com/spreadsheets/d/ESTE_ID/edit`).
- **GOOGLE_SHEET_CONSOLIDADO_GID** (opcional): GID da aba Consolidado. Se não definir, usa a primeira aba (0).
- **GOOGLE_SHEETS_CONSOLIDADO_URL** (opcional): URL completa de exportação CSV. Se definida, ignora ID e GID.

### 3. Integração CRM (Supabase)

Para exibir **metas de leads e oportunidades** no dashboard, configure a conexão com o Supabase do seu CRM:

- **SUPABASE_URL:** URL do projeto (ex.: `https://seu-projeto.supabase.co`).
- **SUPABASE_SERVICE_ROLE_KEY:** Chave com permissão de leitura (service role ignora RLS; o filtro por `clinic_id` garante o escopo).
- **SUPABASE_CLINIC_ID:** ID da clínica fixa (ex.: `00000000-0000-0000-0000-000000000001`).

O dashboard lê da tabela **leads**: conta **novos leads** no período (`created_at`) e **oportunidades** (leads com `payment_confirmed = true` e `payment_confirmed_at` no período). As metas de leads e oportunidades estão em `src/lib/metas.ts` (`META_LEADS_MENSAL`, `META_OPORTUNIDADES_MENSAL`). Sem essas variáveis, o bloco “Metas de leads e oportunidades” mostra mensagem de indisponibilidade.

### 4. Desenvolvimento

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

### 5. Deploy (Vercel)

1. Conecte o repositório à [Vercel](https://vercel.com).
2. Em **Settings > Environment Variables**, adicione `GOOGLE_SHEET_ID` (e, se quiser, `GOOGLE_SHEET_CONSOLIDADO_GID` ou `GOOGLE_SHEETS_CONSOLIDADO_URL`).
3. Faça o deploy. A API Route `/api/consolidado` roda no servidor e lê a planilha; o front faz polling e atualiza ao focar na aba.

## Metas (fixas no app)

As metas não vêm da planilha; estão em `src/lib/metas.ts`:

- Faturamento mensal: R$ 76.380
- Deals no mês: 77
- Leads no mês: 50 (`META_LEADS_MENSAL`)
- Oportunidades no mês: 20 (`META_OPORTUNIDADES_MENSAL`)
- Metas diárias/semanais: derivadas da meta mensal (dia = mensal/30, semana = mensal/4).

Para alterar, edite `src/lib/metas.ts`.
