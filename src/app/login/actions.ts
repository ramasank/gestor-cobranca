"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/servidor/db";
import { type Papel, criarSessao, encerrarSessao } from "@/lib/servidor/sessao";

const Login = z.object({
  login: z.string().trim().toLowerCase().min(1, "Digite o usuário."),
  senha: z.string().min(1, "Digite a senha."),
});

// Freio contra tentativa de adivinhar senha: 5 erros seguidos bloqueiam o usuário por 15 minutos.
const tentativas = new Map<string, { n: number; ate: number }>();
const LIMITE = 5;
const BLOQUEIO_MS = 15 * 60 * 1000;
const HASH_FALSO = bcrypt.hashSync("senha-que-nao-existe", 10);

export type EstadoLogin = { erro?: string } | undefined;

export async function entrar(_: EstadoLogin, form: FormData): Promise<EstadoLogin> {
  const dados = Login.safeParse({ login: form.get("login"), senha: form.get("senha") });
  if (!dados.success) return { erro: dados.error.issues[0].message };
  const { login, senha } = dados.data;

  const t = tentativas.get(login);
  if (t && t.n >= LIMITE && t.ate > Date.now()) {
    return { erro: "Muitas tentativas erradas. Espere 15 minutos ou peça ajuda ao financeiro." };
  }

  const u = await db.usuario.findUnique({ where: { login } });
  // Compara sempre (mesmo sem usuário) para não revelar quais logins existem pelo tempo de resposta.
  const ok = await bcrypt.compare(senha, u?.senhaHash ?? HASH_FALSO);
  if (!u || !u.ativo || !ok) {
    const atual = t && t.ate > Date.now() ? t.n : 0;
    tentativas.set(login, { n: atual + 1, ate: Date.now() + BLOQUEIO_MS });
    return { erro: "Usuário ou senha incorretos." };
  }

  tentativas.delete(login);
  await criarSessao({ uid: u.id, papel: u.papel as Papel });
  redirect("/");
}

export async function sair() {
  await encerrarSessao();
  redirect("/login");
}
