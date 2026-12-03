import type { Metadata } from "next";
import { Logo } from "@/components/logo";
import { FormLogin } from "./form";

export const metadata: Metadata = { title: "Entrar" };

export default function PaginaLogin() {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <Logo />
        <h1 className="mt-8 text-xl font-bold">Entrar</h1>
        <p className="mt-1 text-sm text-slate-500">Use o usuário e a senha que o financeiro passou para você.</p>
        <FormLogin />
      </div>
    </main>
  );
}
