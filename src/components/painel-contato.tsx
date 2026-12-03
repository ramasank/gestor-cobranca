"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { type ContatoVisivel, listarContatos, salvarContato } from "@/app/(app)/contatos-actions";
import { CANAIS, type Canal, RESULTADOS, type Resultado } from "@/lib/regras/contato";
import { br } from "@/lib/regras/datas";
import { Aviso, Botao, Campo, botao, campo, cx } from "./ui";

interface Props {
  clienteId: string;
  clienteNome: string;
  /** Linha de contexto: documento, histórico, acesso */
  resumo?: string;
  /** Link para negociar (some quando já está na negociação) */
  negociarHref?: string;
  rotulo?: string;
  className?: string;
}

/** Botão que abre o painel de contatos do cliente: registrar contato + histórico. */
export function BotaoContato({ clienteId, clienteNome, resumo, negociarHref, rotulo = "Contato", className }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [lista, setLista] = useState<ContatoVisivel[] | null>(null);
  const [canal, setCanal] = useState<Canal>("WhatsApp");
  const [resultado, setResultado] = useState<Resultado>("Falou com o cliente");
  const [nota, setNota] = useState("");
  const [retorno, setRetorno] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");
  const [salvando, iniciar] = useTransition();

  function abrir() {
    setErro("");
    setOk("");
    dialogo.current?.showModal();
    listarContatos(clienteId).then(setLista);
  }

  function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    iniciar(async () => {
      const r = await salvarContato({ clienteIxcId: clienteId, clienteNome, canal, resultado, nota, retornoEm: retorno || undefined });
      if (!r.ok) {
        setErro(r.erro);
        return;
      }
      setNota("");
      setRetorno("");
      setOk("Contato registrado.");
      setLista(await listarContatos(clienteId));
      router.refresh();
    });
  }

  return (
    <>
      <button type="button" onClick={abrir} className={className ?? botao("secundario", "h-9 px-3 text-xs")}>
        {rotulo}
      </button>
      <dialog
        ref={dialogo}
        aria-labelledby={`contato-${clienteId}`}
        className="m-auto w-[min(640px,calc(100vw-2rem))] rounded-xl border border-slate-200 p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/40"
      >
        <div className="flex max-h-[85vh] flex-col">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 id={`contato-${clienteId}`} className="text-[15px] font-semibold">
                Contatos · {clienteNome}
              </h2>
              {resumo && <p className="mt-1 text-xs text-slate-500">{resumo}</p>}
            </div>
            <button type="button" onClick={() => dialogo.current?.close()} className="rounded-md px-2 text-lg leading-none text-slate-500 hover:bg-slate-100" aria-label="Fechar">
              ×
            </button>
          </div>
          <div className="flex flex-col gap-4 overflow-y-auto px-5 py-4">
            <form onSubmit={salvar} className="grid gap-3 sm:grid-cols-2">
              <Campo rotulo="Canal">
                <select value={canal} onChange={(e) => setCanal(e.target.value as Canal)} className={campo}>
                  {CANAIS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Campo>
              <Campo rotulo="Resultado">
                <select value={resultado} onChange={(e) => setResultado(e.target.value as Resultado)} className={campo}>
                  {RESULTADOS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Campo>
              <div className="sm:col-span-2">
                <Campo rotulo="O que foi conversado">
                  <textarea value={nota} onChange={(e) => setNota(e.target.value)} required rows={2} maxLength={2000} className={cx(campo, "h-auto py-2")} />
                </Campo>
              </div>
              <Campo rotulo="Retornar em (opcional)">
                <input type="date" value={retorno} onChange={(e) => setRetorno(e.target.value)} className={campo} />
              </Campo>
              <div className="flex items-end gap-2">
                <Botao disabled={salvando} className="w-full">
                  {salvando ? "Salvando…" : "Registrar contato"}
                </Botao>
              </div>
              {erro && (
                <Aviso tipo="erro" className="sm:col-span-2">
                  {erro}
                </Aviso>
              )}
              {ok && (
                <Aviso tipo="ok" className="sm:col-span-2">
                  {ok}
                </Aviso>
              )}
            </form>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Histórico de contatos</h3>
              {lista === null ? (
                <p className="mt-2 text-sm text-slate-500">Carregando…</p>
              ) : lista.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">Nenhum contato registrado.</p>
              ) : (
                <ol className="mt-2 divide-y divide-slate-100 text-[13px]">
                  {lista.map((c) => (
                    <li key={c.id} className="py-2.5">
                      <div className="flex flex-wrap gap-x-2 text-xs text-slate-500">
                        <span className="tabular">{c.quando}</span>· <span>{c.quem}</span>·{" "}
                        <span>
                          {c.canal} · {c.resultado}
                        </span>
                        {c.retornoEm && <span>· retornar em {br(c.retornoEm)}</span>}
                      </div>
                      <div className="mt-0.5">{c.nota}</div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
          {negociarHref && (
            <div className="flex justify-end border-t border-slate-100 px-5 py-3">
              <Link href={negociarHref} className={botao("primario", "h-9 px-4 text-xs")}>
                Negociar
              </Link>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
