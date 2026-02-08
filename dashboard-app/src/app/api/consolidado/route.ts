import { NextResponse } from "next/server";
import { parse } from "csv-parse/sync";
import { rowToVenda } from "@/lib/agregacao";

function buildExportUrl(): string | null {
  const url = process.env.GOOGLE_SHEETS_CONSOLIDADO_URL;
  if (url) return url;
  const id = process.env.GOOGLE_SHEET_ID;
  if (!id) return null;
  const gid = process.env.GOOGLE_SHEET_CONSOLIDADO_GID ?? "0";
  return `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`;
}

export async function GET() {
  const exportUrl = buildExportUrl();
  if (!exportUrl) {
    return NextResponse.json(
      {
        error:
          "Configure GOOGLE_SHEET_ID ou GOOGLE_SHEETS_CONSOLIDADO_URL nas variáveis de ambiente.",
      },
      { status: 503 }
    );
  }

  try {
    const res = await fetch(exportUrl, {
      headers: { "User-Agent": "Dashboard-Metas/1.0" },
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `Planilha inacessível: ${res.status}. Publique a aba Consolidado (Arquivo > Compartilhar > Publicar na Web).` },
        { status: 502 }
      );
    }
    const text = await res.text();
    const firstLine = text.split(/\r?\n/)[0] ?? "";
    const delimiter = firstLine.includes(";") && !firstLine.includes('"') ? ";" : ",";
    const records = parse(text, {
      delimiter,
      relax_column_count: true,
      trim: true,
      skip_empty_lines: true,
    }) as string[][];
    if (records.length < 2) {
      return NextResponse.json({
        vendas: [],
        lastUpdated: new Date().toISOString(),
      });
    }

    const [headerRow, ...dataRows] = records;
    const headers = (headerRow ?? []).map((h: string) => String(h).trim());
    const vendas = dataRows
      .map((row) => rowToVenda(headers, row))
      .filter((v): v is NonNullable<typeof v> => v != null && (v.valorTotal > 0 || v.codigoVenda.length > 0));

    return NextResponse.json({
      vendas,
      lastUpdated: new Date().toISOString(),
    });
  } catch (e) {
    console.error("Erro ao ler Consolidado:", e);
    return NextResponse.json(
      { error: "Erro ao carregar planilha. Verifique o ID e se a aba está publicada." },
      { status: 500 }
    );
  }
}
