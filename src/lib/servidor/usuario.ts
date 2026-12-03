import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { type Papel, lerSessao } from "./sessao";

export interface Usuario {
  id: number;
  nome: string;
  papel: Papel;
}

/**
 * Usuário logado, conferido no banco a cada requisição (um usuário desativado
 * perde o acesso na hora). Sem sessão válida, manda para o login.
 */
export const usuarioAtual = cache(async (): Promise<Usuario> => {
  const s = await lerSessao();
  if (!s) redirect("/login");
  const u = await db.usuario.findUnique({ where: { id: s.uid } });
  if (!u || !u.ativo) redirect("/login");
  return { id: u.id, nome: u.nome, papel: u.papel as Papel };
});

export class SemPermissao extends Error {
  constructor() {
    super("Somente o financeiro pode fazer isso.");
  }
}

export async function exigirFinanceiro(): Promise<Usuario> {
  const u = await usuarioAtual();
  if (u.papel !== "FINANCEIRO") throw new SemPermissao();
  return u;
}

export const ROTULO_PAPEL: Record<Papel, string> = {
  ATENDIMENTO: "Atendimento",
  FINANCEIRO: "Financeiro",
};
