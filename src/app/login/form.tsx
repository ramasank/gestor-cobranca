"use client";
import { useActionState } from "react";
import { Aviso, Botao, Campo, campo } from "@/components/ui";
import { entrar } from "./actions";

export function FormLogin() {
  const [estado, acao, enviando] = useActionState(entrar, undefined);
  return (
    <form action={acao} className="mt-6 flex flex-col gap-4">
      <Campo rotulo="Usuário">
        <input name="login" autoComplete="username" autoCapitalize="none" required className={campo} />
      </Campo>
      <Campo rotulo="Senha">
        <input name="senha" type="password" autoComplete="current-password" required className={campo} />
      </Campo>
      {estado?.erro && <Aviso tipo="erro">{estado.erro}</Aviso>}
      <Botao type="submit" disabled={enviando}>
        {enviando ? "Entrando…" : "Entrar"}
      </Botao>
    </form>
  );
}
