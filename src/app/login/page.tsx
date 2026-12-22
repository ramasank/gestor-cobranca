import type { Metadata } from "next";
import { BotaoTema } from "@/components/tema";
import { FormLogin } from "./form";

export const metadata: Metadata = { title: "Entrar" };

export default function PaginaLogin() {
  const demonstracao = process.env.IXC_MODO !== "real";

  return (
    <main className="login-page relative grid min-h-screen place-items-center p-4 text-ink">
      <div className="absolute right-4 top-4 sm:right-8 sm:top-8">
        <BotaoTema className="w-auto" />
      </div>
      <section className="login-card border border-line p-8 sm:px-8 sm:py-9">
        <header className="flex flex-col items-center text-center">
          <h1 className="text-[26px] font-semibold leading-tight">Entrar</h1>
          <p className="mt-1 text-sm text-ink-soft">Gestor de Cobrança · Tri Telecom</p>
        </header>
        <FormLogin />
        {demonstracao && (
          <div className="mt-5 flex justify-center">
            <span className="rounded-full border border-line-strong bg-surface-muted px-3 py-1.5 text-xs font-medium text-ink-soft">
              Modo demonstração
            </span>
          </div>
        )}
      </section>
    </main>
  );
}
