"use client";
import { useActionState, useState } from "react";
import { Aviso, Botao, Card, CardHeader, campo, cx } from "@/components/ui";
import { acaoCancelar, acaoPagar } from "../actions";

export function BotaoPagar({ acordoId, parcelaId }: { acordoId: number; parcelaId: number }) {
  const [estado, acao, enviando] = useActionState(acaoPagar, undefined);
  return (
    <form
      action={acao}
      onSubmit={(e) => {
        if (!confirm("Registrar o pagamento desta parcela?")) e.preventDefault();
      }}
      className="flex items-center gap-2"
    >
      <input type="hidden" name="acordoId" value={acordoId} />
      <input type="hidden" name="parcelaId" value={parcelaId} />
      {estado?.erro && <span className="text-xs text-rose-800">{estado.erro}</span>}
      <Botao variante="secundario" className="h-9 px-3 text-xs" disabled={enviando}>
        {enviando ? "Registrando…" : "Registrar pagamento"}
      </Botao>
    </form>
  );
}

export function FormCancelar({ acordoId }: { acordoId: number }) {
  const [estado, acao, enviando] = useActionState(acaoCancelar, undefined);
  const [aberto, setAberto] = useState(false);
  if (!aberto)
    return (
      <div>
        <Botao variante="perigo" onClick={() => setAberto(true)}>
          Cancelar acordo
        </Botao>
      </div>
    );
  return (
    <Card className="p-5">
      <form action={acao} className="flex flex-col gap-3">
        <input type="hidden" name="acordoId" value={acordoId} />
        <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
          Motivo do cancelamento (fica no registro)
          <textarea name="motivo" required rows={2} className={cx(campo, "h-auto py-2")} />
        </label>
        {estado?.erro && <Aviso tipo="erro">{estado.erro}</Aviso>}
        <div className="flex gap-2">
          <Botao variante="perigo" disabled={enviando}>
            {enviando ? "Cancelando…" : "Confirmar cancelamento"}
          </Botao>
          <Botao type="button" variante="secundario" onClick={() => setAberto(false)}>
            Voltar
          </Botao>
        </div>
      </form>
    </Card>
  );
}

export function Termo({ codigo, linhas }: { codigo: string; linhas: string[] }) {
  const [aberto, setAberto] = useState(false);
  const [msg, setMsg] = useState("");
  const texto = [`TERMO DE ACORDO ${codigo}`, ...linhas].join("\n\n");
  return (
    <Card className="overflow-hidden">
      <CardHeader
        titulo="Termo de acordo"
        sub="Texto para o cliente aceitar (WhatsApp ou impresso)."
        acoes={
          <div className="flex gap-2">
            <Botao variante="secundario" className="h-9 px-3.5 text-xs" onClick={() => setAberto(!aberto)} aria-expanded={aberto}>
              {aberto ? "Esconder termo" : "Ver termo"}
            </Botao>
            <Botao
              variante="secundario"
              className="h-9 px-3.5 text-xs"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(texto);
                  setMsg("Termo copiado.");
                } catch {
                  setMsg("Não foi possível copiar.");
                }
              }}
            >
              Copiar termo
            </Botao>
          </div>
        }
      />
      {msg && (
        <p role="status" className="px-5 pt-3 text-xs text-emerald-800">
          {msg}
        </p>
      )}
      {aberto && (
        <div className="flex flex-col gap-3 px-5 py-4 text-[13px] leading-relaxed">
          <p className="font-bold">TERMO DE ACORDO {codigo}</p>
          {linhas.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      )}
    </Card>
  );
}
