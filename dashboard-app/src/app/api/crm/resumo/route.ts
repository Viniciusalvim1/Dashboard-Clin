import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import type { Periodo } from "@/lib/types";
import {
  META_LEADS_MENSAL,
  META_OPORTUNIDADES_MENSAL,
  metaLeadsDiaria,
  metaLeadsSemanal,
  metaOportunidadesDiaria,
  metaOportunidadesSemanal,
} from "@/lib/metas";

function parsePeriodo(value: string | null): Periodo | null {
  if (value === "diario" || value === "semanal" || value === "mensal") return value;
  return null;
}

function getMetaLeads(periodo: Periodo, diasNoMes: number): number {
  if (periodo === "diario") return metaLeadsDiaria(diasNoMes);
  if (periodo === "semanal") return metaLeadsSemanal();
  return META_LEADS_MENSAL;
}

function getMetaOportunidades(periodo: Periodo, diasNoMes: number): number {
  if (periodo === "diario") return metaOportunidadesDiaria(diasNoMes);
  if (periodo === "semanal") return metaOportunidadesSemanal();
  return META_OPORTUNIDADES_MENSAL;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dataInicioParam = searchParams.get("dataInicio");
  const dataFimParam = searchParams.get("dataFim");
  const periodoParam = searchParams.get("periodo");

  const clinicId = process.env.SUPABASE_CLINIC_ID;
  const supabase = createSupabaseServerClient();

  // #region agent log
  if (!clinicId || !supabase) {
    const debugData = {
      cwd: process.cwd(),
      hasSupabaseUrl: !!process.env.SUPABASE_URL,
      hasServiceRoleKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      hasClinicId: !!process.env.SUPABASE_CLINIC_ID,
      clinicIdLength: (process.env.SUPABASE_CLINIC_ID ?? "").length,
    };
    console.error("[CRM resumo 503 debug]", JSON.stringify(debugData, null, 2));
    fetch("http://127.0.0.1:7246/ingest/9be971b9-7f94-4f30-8106-465ac93ce960", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        location: "api/crm/resumo/route.ts:GET",
        message: "CRM 503 path: env and cwd",
        data: debugData,
        timestamp: Date.now(),
        hypothesisId: "H1",
      }),
    }).catch(() => {});
  }
  // #endregion

  if (!clinicId || !supabase) {
    return NextResponse.json(
      {
        error:
          "Configure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY e SUPABASE_CLINIC_ID nas variáveis de ambiente.",
      },
      { status: 503 }
    );
  }

  if (!dataInicioParam || !dataFimParam) {
    return NextResponse.json(
      { error: "Parâmetros dataInicio e dataFim são obrigatórios (YYYY-MM-DD)." },
      { status: 400 }
    );
  }

  const periodo = parsePeriodo(periodoParam) ?? "mensal";
  const referencia = new Date();
  const year = referencia.getFullYear();
  const month = referencia.getMonth();
  const diasNoMes = new Date(year, month + 1, 0).getDate();

  const metaLeads = getMetaLeads(periodo, diasNoMes);
  const metaOportunidades = getMetaOportunidades(periodo, diasNoMes);
  const startIso = `${dataInicioParam}T00:00:00.000Z`;
  const endIso = `${dataFimParam}T23:59:59.999Z`;

  try {
    const { count: leadsCount, error: errLeads } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("clinic_id", clinicId)
      .gte("created_at", startIso)
      .lte("created_at", endIso);

    if (errLeads) {
      console.error("Erro ao contar leads:", errLeads);
      return NextResponse.json(
        { error: "Erro ao carregar dados do CRM." },
        { status: 500 }
      );
    }

    const { count: oportunidadesCount, error: errOport } = await supabase
      .from("leads")
      .select("*", { count: "exact", head: true })
      .eq("clinic_id", clinicId)
      .eq("payment_confirmed", true)
      .not("payment_confirmed_at", "is", null)
      .gte("payment_confirmed_at", startIso)
      .lte("payment_confirmed_at", endIso);

    if (errOport) {
      console.error("Erro ao contar oportunidades:", errOport);
      return NextResponse.json(
        { error: "Erro ao carregar dados do CRM." },
        { status: 500 }
      );
    }

    const leadsRealizados = leadsCount ?? 0;
    const oportunidadesRealizadas = oportunidadesCount ?? 0;
    const percentualLeads =
      metaLeads > 0 ? Math.min(100, (leadsRealizados / metaLeads) * 100) : 0;
    const percentualOportunidades =
      metaOportunidades > 0
        ? Math.min(100, (oportunidadesRealizadas / metaOportunidades) * 100)
        : 0;
    const leadsFaltando = Math.max(0, Math.round(metaLeads - leadsRealizados));
    const oportunidadesFaltando = Math.max(
      0,
      Math.round(metaOportunidades - oportunidadesRealizadas)
    );

    return NextResponse.json({
      leadsRealizados,
      metaLeads,
      oportunidadesRealizadas,
      metaOportunidades,
      dataInicio: dataInicioParam,
      dataFim: dataFimParam,
      percentualLeads,
      percentualOportunidades,
      leadsFaltando,
      oportunidadesFaltando,
    });
  } catch (e) {
    console.error("Erro API CRM resumo:", e);
    return NextResponse.json(
      { error: "Erro ao carregar dados do CRM." },
      { status: 500 }
    );
  }
}
