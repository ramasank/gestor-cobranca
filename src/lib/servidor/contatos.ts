import "server-only";
import { z } from "zod";
import { CANAIS, RESULTADOS } from "@/lib/regras/contato";
import { type Dia, br, ehDia } from "@/lib/regras/datas";
import { db } from "./db";
import type { Usuario } from "./usuario";

export const NovoContato = z.object({
  clienteIxcId: z.string().min(1),
  clienteNome: z.string().min(1).max(200),
  canal: z.enum(CANAIS),
  resultado: z.enum(RESULTADOS),
  nota: z.string().trim().min(1, "Escreva o que foi conversado.").max(2000),
  retornoEm: z
    .string()
    .optional()
    .transform((v) => (v ? v : undefined))
    .refine((v) => v === undefined || ehDia(v), "Data de retorno inválida."),
});

export type NovoContato = z.input<typeof NovoContato>;

export async function registrarContato(dados: NovoContato, usuario: Usuario) {
  const c = NovoContato.parse(dados);
  await db.contato.create({
    data: {
      clienteIxcId: c.clienteIxcId,
      clienteNome: c.clienteNome,
      usuarioId: usuario.id,
      canal: c.canal,
      resultado: c.resultado,
      nota: c.nota,
      retornoEm: c.retornoEm ?? null,
    },
  });
}

export async function contatosDoCliente(clienteIxcId: string) {
  return db.contato.findMany({
    where: { clienteIxcId },
    orderBy: { id: "desc" },
    take: 50,
    include: { usuario: { select: { nome: true } } },
  });
}

export interface UltimoContato {
  clienteIxcId: string;
  clienteNome: string;
  quando: Date;
  canal: string;
  resultado: string;
  nota: string;
  retornoEm: Dia | null;
}

/** Último contato de cada cliente (para a fila e os avisos de retorno). */
export async function ultimosContatos(): Promise<Map<string, UltimoContato>> {
  const todos = await db.contato.findMany({ orderBy: { id: "desc" } });
  const m = new Map<string, UltimoContato>();
  for (const c of todos) if (!m.has(c.clienteIxcId)) m.set(c.clienteIxcId, c);
  return m;
}

export function textoContato(c: UltimoContato | undefined): string {
  if (!c) return "Nenhum contato";
  const d = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", year: "numeric" }).format(c.quando);
  return `${d} · ${c.canal} · ${c.resultado}`;
}

export function textoRetorno(c: UltimoContato | undefined, hoje: Dia): string {
  if (!c?.retornoEm) return "";
  const atrasado = c.retornoEm < hoje;
  return `Retornar em ${br(c.retornoEm)}` + (atrasado ? " (atrasado)" : c.retornoEm === hoje ? " (hoje)" : "");
}
