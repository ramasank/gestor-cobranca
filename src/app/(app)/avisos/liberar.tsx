"use client";
import { useActionState } from "react";
import { Botao } from "@/components/ui";
import { acaoLiberar } from "./actions";

export function BotaoLiberar({ acordoId }: { acordoId: number }) {
  const [estado, acao, enviando] = useActionState(acaoLiberar, undefined);
  return (
    <form
      action={acao}
      onSubmit={(e) => {
        if (!confirm("Confirma que o acesso já foi liberado no IXC?")) e.preventDefault();
      }}
      className="flex items-center gap-2"
    >
      <input type="hidden" name="acordoId" value={acordoId} />
      {estado?.erro && <span className="text-xs text-rose-800">{estado.erro}</span>}
      <Botao variante="sucesso" className="h-9 px-3 text-xs" disabled={enviando}>
        {enviando ? "Registrando…" : "Marquei como liberado"}
      </Botao>
    </form>
  );
}
