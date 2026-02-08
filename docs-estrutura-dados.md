# Estrutura de dados para o dashboard

## Metas (fixas no app – sem integração)

Valores a definir em config/constantes no código:

- **Faturamento mensal:** R$ 76.380,00  
- **Quantidade de deals (procedimentos) no mês:** 77  
  - Faciais: 20 proced. / R$ 10.720  
  - Corporais: 16 proced. / R$ 13.240  
  - Emagrecimento: 13 proced. / R$ 30.800  
  - Depilação/Laser: 28 proced. / R$ 21.620  
- **Ticket médio:** R$ 991,95  

Metas diárias e semanais: derivar da meta mensal (ex.: mensal / dias úteis; mensal / 4 semanas).

---

## Planilha Consolidado (Google Sheets – integrada)

Única aba que o dashboard lê. Novas linhas aqui disparam atualização no dashboard (polling).

**Cabeçalhos (ordem das colunas):**

1. Código da venda  
2. Data da venda  
3. Formas de pagamento  
4. Valor total  
5. Número de parcelas  
6. Número de parcelas pagas  
7. Valor total pago  
8. Número parcelas atrasadas  
9. Valor total atrasado  
10. Número de parcelas em dia  
11. Valor total em dia  
12. Link contrato  
13. Status  
14. Nome cliente  
15. cpf / cnpj  
16. Nome vendedor  
17. Itens da venda  
18. Franquia  
19. Origem  
20. Categoria  

**Categoria:** Facial | Emagrecimento | Corporal | Laser (usado no bloco Performance por canal e categoria).

**Uso no dashboard:**

- **Data da venda** → agrupar por dia / semana / mês  
- **Valor total** → faturamento realizado (soma no período)  
- **Código da venda** (ou contagem de linhas) → quantidade de deals  
- Opcionais: Nome vendedor, Itens da venda, Franquia, Origem, Categoria para filtros ou breakdown (Performance por canal e categoria)  

**Comparação:** soma de *Valor total* e contagem de vendas no período selecionado vs metas (faturamento e quantidade de deals) do mesmo período.
