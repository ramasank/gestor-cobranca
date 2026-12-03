"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { brHora } from "@/lib/regras/datas";
import { type NovoContato, contatosDoCliente, registrarContato } from "@/lib/servidor/contatos";
import { usuarioAtual } from "@/lib/servidor/usuario";

export interface ContatoVisivel {
  id: number;
  quando: string;
  quem: string;
  canal: string;
  resultado: string;
  nota: string;
  retornoEm: string | null;
}

export async function listarContatos(clienteIxcId: string): Promise<ContatoVisivel[]> {
  await usuarioAtual();
  const l = await contatosDoCliente(String(clienteIxcId));
  return l.map((c) => ({
    id: c.id,
    quando: brHora(c.quando),
    quem: c.usuario.nome,
    canal: c.canal,
    resultado: c.resultado,
    nota: c.nota,
    retornoEm: c.retornoEm,
  }));
}

export type RespostaContato = { ok: true } | { ok: false; erro: string };

export async function salvarContato(dados: NovoContato): Promise<RespostaContato> {
  const usuario = await usuarioAtual();
  try {
    await registrarContato(dados, usuario);
  } catch (e) {
    if (e instanceof z.ZodError) return { ok: false, erro: e.issues[0].message };
    throw e;
  }
  // Avisos (retornos) e o contador do menu dependem dos contatos.
  revalidatePath("/", "layout");
  return { ok: true };
}
