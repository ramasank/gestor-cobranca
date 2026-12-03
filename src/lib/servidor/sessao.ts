import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const COOKIE_SESSAO = "gc_sessao";
const DURACAO_MS = 12 * 60 * 60 * 1000; // um turno de trabalho

export type Papel = "ATENDIMENTO" | "FINANCEIRO";
export interface Sessao {
  uid: number;
  papel: Papel;
}

function chave() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET precisa ter pelo menos 32 caracteres (veja .env.example).");
  return new TextEncoder().encode(s);
}

export async function lerToken(token: string | undefined): Promise<Sessao | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, chave(), { algorithms: ["HS256"] });
    if (typeof payload.uid !== "number" || (payload.papel !== "ATENDIMENTO" && payload.papel !== "FINANCEIRO")) return null;
    return { uid: payload.uid, papel: payload.papel };
  } catch {
    return null;
  }
}

export async function lerSessao(): Promise<Sessao | null> {
  return lerToken((await cookies()).get(COOKIE_SESSAO)?.value);
}

export async function criarSessao(s: Sessao) {
  const expira = new Date(Date.now() + DURACAO_MS);
  const token = await new SignJWT({ uid: s.uid, papel: s.papel })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expira)
    .sign(chave());
  (await cookies()).set(COOKIE_SESSAO, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expira,
  });
}

export async function encerrarSessao() {
  (await cookies()).delete(COOKIE_SESSAO);
}
