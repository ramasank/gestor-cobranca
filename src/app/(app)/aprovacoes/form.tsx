"use client";
import { useActionState } from "react";
import { Aviso, Botao, campo } from "@/components/ui";
import { decidir } from "./actions";

export function FormDecisao({ acordoId }: { acordoId: number }) {
  const [estado, acao, enviando] = useActionState(decidir, undefined);
  return (
    <form action={acao} className="flex flex-col gap-3 border-t border-slate-100 pt-4">
      <input type="hidden" name="acordoId" value={acordoId} />
      <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
        Observação (obrigatória para recusar)
        <input name="obs" className={campo} />
      </label>
      {estado?.erro && <Aviso tipo="erro">{estado.erro}</Aviso>}
      <div className="flex flex-wrap gap-2">
        <Botao variante="primario" name="decisao" value="aprovar" disabled={enviando}>
          Aprovar
        </Botao>
        <Botao variante="secundario" name="decisao" value="recusar" disabled={enviando}>
          Recusar
        </Botao>
      </div>
    </form>
  );
}
