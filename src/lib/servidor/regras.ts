import "server-only";
import { type Regras, ROTULO_REGRA, RegrasSchema, lerRegras } from "@/lib/regras/config";
import { db } from "./db";
import type { Usuario } from "./usuario";

export async function obterRegras(): Promise<Regras> {
  const c = await db.configuracao.findUnique({ where: { id: 1 } });
  return lerRegras(c?.dados);
}

function mostrar(v: unknown): string {
  if (typeof v === "boolean") return v ? "sim" : "não";
  return String(v);
}

/** Salva as regras e registra o que mudou. Devolve a lista de mudanças. */
export async function salvarRegras(novas: Regras, quem: Usuario): Promise<string[]> {
  const validas = RegrasSchema.parse(novas);
  const atuais = await obterRegras();
  const mudancas = (Object.keys(validas) as (keyof Regras)[])
    .filter((k) => validas[k] !== atuais[k])
    .map((k) => `${ROTULO_REGRA[k]}: ${mostrar(atuais[k])} → ${mostrar(validas[k])}`);
  if (!mudancas.length) return [];
  await db.$transaction([
    db.configuracao.upsert({
      where: { id: 1 },
      create: { id: 1, dados: JSON.stringify(validas) },
      update: { dados: JSON.stringify(validas) },
    }),
    db.evento.create({
      data: { usuarioId: quem.id, referencia: "Configurações", acao: "Alterou regras", detalhe: mudancas.join("; ") },
    }),
  ]);
  return mudancas;
}
