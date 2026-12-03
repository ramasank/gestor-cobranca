import { timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { hoje } from "@/lib/regras/datas";
import { atualizarSituacoes } from "@/lib/servidor/acordos";
import { db } from "@/lib/servidor/db";

/**
 * Rotina diária (chamar pelo cron do servidor, ex.: 06:00):
 *   curl -X POST -H "Authorization: Bearer $ROTINA_SEGREDO" https://.../api/rotina
 *
 * Hoje ela expira propostas sem entrada no prazo e marca acordos em atraso
 * (cada mudança vira evento do "Sistema"). A baixa automática de pagamentos e a
 * liberação de acesso dependem da integração real com o IXC (ainda bloqueada).
 */
export async function POST(req: NextRequest) {
  const segredo = process.env.ROTINA_SEGREDO;
  if (!segredo || segredo.length < 32) {
    return Response.json({ erro: "ROTINA_SEGREDO não configurado (mínimo 32 caracteres)." }, { status: 503 });
  }
  const enviado = Buffer.from(req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "");
  const esperado = Buffer.from(segredo);
  if (enviado.length !== esperado.length || !timingSafeEqual(enviado, esperado)) {
    return Response.json({ erro: "Não autorizado." }, { status: 401 });
  }

  const dia = hoje();
  const antes = await db.evento.count();
  await atualizarSituacoes(dia);
  const mudancas = (await db.evento.count()) - antes;
  return Response.json({ dia, mudancas });
}
