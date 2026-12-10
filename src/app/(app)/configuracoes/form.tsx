"use client";
import { useActionState } from "react";
import { Aviso, Botao, Card, campo } from "@/components/ui";
import { ROTULO_REGRA, type Regras } from "@/lib/regras/config";
import { acaoSalvarRegras } from "./actions";

type Chave = keyof Regras;

const GRUPOS: { titulo: string; campos: Chave[] }[] = [
  { titulo: "Encargos", campos: ["multa", "juros"] },
  { titulo: "Proposta padrão", campos: ["entPct", "validade", "modo", "dezMeses", "minUma"] },
  { titulo: "Desconto à vista (pelo ano da fatura mais antiga)", campos: ["desc0", "desc1", "desc2", "desc3", "desc4"] },
  { titulo: "Alçada do atendimento", campos: ["alcEnt", "alcQuit", "histBloq", "histMeses"] },
  { titulo: "Cobranças criadas na negociação", campos: ["equipValor", "fidPct"] },
  { titulo: "Acesso", campos: ["libAuto"] },
];

const MODOS: Record<Regras["modo"], string> = {
  ano: "Só até dezembro do ano (em dezembro, 1 parcela)",
  dezembro: "Até dezembro; em dezembro abre o ano seguinte",
  livre: "Até 12 parcelas, sem limite de ano",
};

export function FormRegras({ regras, podeEditar }: { regras: Regras; podeEditar: boolean }) {
  const [estado, acao, enviando] = useActionState(acaoSalvarRegras, undefined);
  return (
    <form action={acao} className="flex flex-col gap-4">
      <fieldset disabled={!podeEditar} className="flex flex-col gap-4">
        {GRUPOS.map((g) => (
          <Card key={g.titulo} className="p-5">
            <h2 className="text-[15px] font-semibold">{g.titulo}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {g.campos.map((k) => {
                const v = regras[k];
                if (typeof v === "boolean")
                  return (
                    <label key={k} className="flex items-start gap-2.5 text-sm sm:col-span-2 lg:col-span-3">
                      <input type="checkbox" name={k} defaultChecked={v} className="mt-0.5 size-4" />
                      {ROTULO_REGRA[k]}
                    </label>
                  );
                if (k === "modo")
                  return (
                    <label key={k} className="flex flex-col gap-1.5 text-xs font-medium text-slate-600 sm:col-span-2">
                      {ROTULO_REGRA[k]}
                      <select name={k} defaultValue={String(v)} className={campo}>
                        {Object.entries(MODOS).map(([m, r]) => (
                          <option key={m} value={m}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                return (
                  <label key={k} className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
                    {ROTULO_REGRA[k]}
                    <input name={k} defaultValue={String(v).replace(".", ",")} inputMode="decimal" required className={campo} />
                  </label>
                );
              })}
            </div>
          </Card>
        ))}
      </fieldset>
      {estado?.erro && <Aviso tipo="erro">{estado.erro}</Aviso>}
      {estado?.ok && <Aviso tipo="ok">{estado.ok}</Aviso>}
      {podeEditar && (
        <div className="flex flex-wrap gap-2">
          <Botao disabled={enviando}>{enviando ? "Salvando…" : "Salvar regras"}</Botao>
          <Botao type="reset" variante="secundario" disabled={enviando}>
            Descartar
          </Botao>
          <Botao
            variante="perigo"
            name="acao"
            value="padrao"
            disabled={enviando}
            onClick={(e) => {
              if (!confirm("Voltar todas as regras aos valores padrão? A mudança fica registrada.")) e.preventDefault();
            }}
          >
            Restaurar padrão
          </Botao>
        </div>
      )}
    </form>
  );
}
