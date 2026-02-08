import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import type { LeadPorOrigem, EstagioFunil, PontoSerieTemporalCrm } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dataInicioParam = searchParams.get("dataInicio");
  const dataFimParam = searchParams.get("dataFim");

  const clinicId = process.env.SUPABASE_CLINIC_ID;
  const supabase = createSupabaseServerClient();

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

  const startIso = `${dataInicioParam}T00:00:00.000Z`;
  const endIso = `${dataFimParam}T23:59:59.999Z`;

  try {
    const pipelinesRes = await supabase
      .from("pipelines")
      .select("id")
      .eq("clinic_id", clinicId);
    const pipelineIds = (pipelinesRes.data ?? []).map((p) => p.id);

    let colunas: { id: string; pipeline_id: string; name: string; position: number }[] = [];
    if (pipelineIds.length > 0) {
      const colunasRes = await supabase
        .from("pipeline_columns")
        .select("id, pipeline_id, name, position")
        .in("pipeline_id", pipelineIds)
        .order("position", { ascending: true });
      colunas = (colunasRes.data ?? []) as typeof colunas;
    }

    const [leadsNoPeriodoRes, leadsParaFunilRes, origensRes] = await Promise.all([
      supabase
        .from("leads")
        .select("origin, created_at")
        .eq("clinic_id", clinicId)
        .gte("created_at", startIso)
        .lte("created_at", endIso),
      supabase
        .from("leads")
        .select("column_id")
        .eq("clinic_id", clinicId)
        .eq("is_archived", false),
      supabase
        .from("lead_origins")
        .select("value, name")
        .eq("clinic_id", clinicId),
    ]);

    if (leadsNoPeriodoRes.error) {
      console.error("Erro ao buscar leads no período:", leadsNoPeriodoRes.error);
      return NextResponse.json(
        { error: "Erro ao carregar dados do CRM." },
        { status: 500 }
      );
    }

    const leadsNoPeriodo = leadsNoPeriodoRes.data ?? [];
    const origensMap = new Map<string, string>();
    (origensRes.data ?? []).forEach((o) => {
      origensMap.set(o.value, o.name ?? o.value);
    });

    const porOrigem = new Map<string, number>();
    leadsNoPeriodo.forEach((l) => {
      const key = l.origin ?? "(sem origem)";
      porOrigem.set(key, (porOrigem.get(key) ?? 0) + 1);
    });
    const totalLeads = leadsNoPeriodo.length;
    const leadsPorOrigem: LeadPorOrigem[] = Array.from(porOrigem.entries())
      .map(([origin, count]) => ({
        origin: origin === "(sem origem)" ? null : origin,
        label: origensMap.get(origin) ?? origin,
        count,
      }))
      .sort((a, b) => b.count - a.count);

    const leadsParaFunil = leadsParaFunilRes.data ?? [];
    const porColuna = new Map<string, number>();
    colunas.forEach((c) => porColuna.set(c.id, 0));
    leadsParaFunil.forEach((l: { column_id: string | null }) => {
      if (l.column_id) {
        porColuna.set(l.column_id, (porColuna.get(l.column_id) ?? 0) + 1);
      }
    });
    const funilPorEstagio: EstagioFunil[] = colunas.map((c) => ({
      columnId: c.id,
      columnName: c.name ?? c.id,
      position: c.position ?? 0,
      count: porColuna.get(c.id) ?? 0,
    }));

    const porDia = new Map<string, number>();
    const di = new Date(dataInicioParam);
    const df = new Date(dataFimParam);
    for (let d = new Date(di); d <= df; d.setDate(d.getDate() + 1)) {
      porDia.set(d.toISOString().slice(0, 10), 0);
    }
    leadsNoPeriodo.forEach((l: { created_at: string }) => {
      const day = l.created_at.slice(0, 10);
      if (porDia.has(day)) {
        porDia.set(day, (porDia.get(day) ?? 0) + 1);
      }
    });
    const serieTemporal: PontoSerieTemporalCrm[] = Array.from(porDia.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([data, count]) => ({ data, count }));

    return NextResponse.json({
      leadsPorOrigem,
      funilPorEstagio,
      serieTemporal,
      dataInicio: dataInicioParam,
      dataFim: dataFimParam,
      totalLeads,
    });
  } catch (e) {
    console.error("Erro API CRM agregados:", e);
    return NextResponse.json(
      { error: "Erro ao carregar dados do CRM." },
      { status: 500 }
    );
  }
}
