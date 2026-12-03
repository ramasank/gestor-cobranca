import { type NextRequest, NextResponse } from "next/server";
import { COOKIE_SESSAO, lerToken } from "@/lib/servidor/sessao";

/**
 * Barreira rápida: sem sessão válida, vai para o login. A verificação
 * completa (usuário ativo, papel) acontece de novo em cada página e ação.
 */
export async function proxy(req: NextRequest) {
  const logado = await lerToken(req.cookies.get(COOKIE_SESSAO)?.value);
  const noLogin = req.nextUrl.pathname === "/login";
  if (!logado && !noLogin) return NextResponse.redirect(new URL("/login", req.url));
  if (logado && noLogin) return NextResponse.redirect(new URL("/", req.url));
  return NextResponse.next();
}

export const config = {
  // /api/rotina tem a própria autenticação (segredo do cron), não a sessão.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/rotina|.*\\.(?:png|svg|jpg|ico|webp)$).*)"],
};
