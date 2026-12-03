import type { NextRequest } from "next/server";
import { br } from "@/lib/regras/datas";
import { TIPOS_ACORDO, type TipoAcordo } from "@/lib/regras/status";
import { listarAcordos } from "@/lib/servidor/acordos";
import { usuarioAtual } from "@/lib/servidor/usuario";

/** Planilha (CSV para Excel em português) com os acordos do filtro atual do Histórico. */
export async function GET(req: NextRequest) {
  await usuarioAtual();
  const sp = req.nextUrl.searchParams;
  const acordos = await listarAcordos({ busca: sp.get("q") ?? "", status: sp.get("status") ?? "Todos" });
  const cel = (v: string | number) => {
    const t = typeof v === "number" ? v.toFixed(2).replace(".", ",") : v;
    // Aspas sempre; neutraliza fórmulas (=, +, -, @) ao abrir no Excel.
    return `"${(/^[=+\-@]/.test(t) && typeof v !== "number" ? "'" : "") + t.replace(/"/g, '""')}"`;
  };
  const linhas = [
    ["Acordo", "Cliente", "Documento", "Data", "Tipo", "Condição", "Total dos débitos", "Valor do acordo", "Situação", "Débitos"],
    ...acordos.map((a) => [a.codigo, a.clienteNome, a.clienteDoc, br(a.data), TIPOS_ACORDO[a.tipo as TipoAcordo] ?? a.tipo, a.condicao, a.totalDebitos, a.valor, a.status, a.itens]),
  ].map((l) => l.map(cel).join(";"));
  return new Response("﻿" + linhas.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="acordos.csv"',
      "Cache-Control": "no-store",
    },
  });
}
