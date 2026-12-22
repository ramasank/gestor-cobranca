"use client";
import { useActionState } from "react";
import { botao, campo, cx } from "@/components/ui";
import { entrar } from "./actions";

export function FormLogin() {
  const [estado, acao, enviando] = useActionState(entrar, undefined);
  return (
    <form action={acao} className="mt-7 flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="login" className="text-xs font-medium text-ink-soft">Usuário</label>
        <input
          id="login"
          name="login"
          autoComplete="username"
          autoCapitalize="none"
          required
          className={cx(campo, "h-11")}
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="senha" className="text-xs font-medium text-ink-soft">Senha</label>
        <input
          id="senha"
          name="senha"
          type="password"
          autoComplete="current-password"
          required
          className={cx(campo, "h-11")}
        />
      </div>
      {estado?.erro && (
        <div aria-live="polite" className="rounded-[10px] bg-rose-100 px-3 py-2.5 text-sm leading-relaxed text-rose-800">
          {estado.erro}
        </div>
      )}
      <button
        type="submit"
        disabled={enviando}
        className={botao("primario", "beam h-[46px] w-full rounded-xl")}
      >
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
