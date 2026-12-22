"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { Check } from "lucide-react";
import { BotaoWhatsApp } from "@/components/acoes-mensagem";
import { BotaoContato } from "@/components/painel-contato";
import { Aviso, Badge, Botao, Card, CardHeader, Campo, PageTitle, TipoBadge, botao, campo, cx, iniciais } from "@/components/ui";
import {
  type EntradaProposta,
  type Fatura,
  type FaturaCalculada,
  type Opcao,
  calcularFaturas,
  cobrancaEquipamento,
  cobrancaMultaFidelidade,
  multaFidelidade,
  simularProposta,
  somar,
  somenteCobrar,
  textoDesconto,
  textoLimiteParcelas,
} from "@/lib/regras/calculo";
import { br } from "@/lib/regras/datas";
import { lerValor, money, pct } from "@/lib/regras/dinheiro";
import { type ClienteCarregado, type ExtraPedido, buscarCliente, fecharAcordo } from "./actions";

/** 217.66 → "217,66" para preencher campos */
const paraCampo = (v: number) => v.toFixed(2).replace(".", ",");

/** Faixa de estado solicitada: vermelho acima de 300 dias, âmbar nos demais atrasos. */
function corDias(dias: number) {
  return dias > 300 ? "bg-rose-100 text-rose-800" : "bg-orange-100 text-orange-900";
}

/** Cobranças novas da tela, com os mesmos ids que o servidor vai usar ("nova-1"...). */
function montarExtras(extras: ExtraPedido[], dados: ClienteCarregado): Fatura[] {
  return extras.flatMap((e, i): Fatura[] => {
    const ct = dados.cliente.contratos.find((c) => c.numero === e.contrato);
    if (!ct) return [];
    const id = `nova-${i + 1}`;
    if (e.tipo === "Equipamento") return [cobrancaEquipamento(id, e, dados.hoje)];
    const f = cobrancaMultaFidelidade(id, ct, dados.hoje, dados.regras);
    return f ? [f] : [];
  });
}

export function NovaNegociacao({ docInicial = "", demonstracao, dataDemonstracao }: { docInicial?: string; demonstracao: boolean; dataDemonstracao: string }) {
  const router = useRouter();
  const [doc, setDoc] = useState(docInicial);
  const [buscando, iniciarBusca] = useTransition();
  const [erroBusca, setErroBusca] = useState("");
  const [naoEncontrado, setNaoEncontrado] = useState(false);
  const [dados, setDados] = useState<ClienteCarregado | null>(null);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [extras, setExtras] = useState<ExtraPedido[]>([]);
  const [etapa, setEtapa] = useState<1 | 2>(1);

  const [opcao, setOpcao] = useState<Opcao>("parc");
  const [entrada, setEntrada] = useState("");
  const [parcelas, setParcelas] = useState(1);
  const [customTipo, setCustomTipo] = useState<"parc" | "quit">("parc");
  const [customEntrada, setCustomEntrada] = useState("");
  const [customParcelas, setCustomParcelas] = useState(1);
  const [quitacao, setQuitacao] = useState("");
  const [motivo, setMotivo] = useState("");

  const [fechando, iniciarFechar] = useTransition();
  const [erroFechar, setErroFechar] = useState("");
  const [copiado, setCopiado] = useState("");

  function buscar(documento = doc) {
    setErroBusca("");
    setNaoEncontrado(false);
    iniciarBusca(async () => {
      const r = await buscarCliente(documento);
      if (r.tipo === "erro") {
        setErroBusca(r.mensagem);
        setDados(null);
      } else if (r.tipo === "naoEncontrado") {
        setNaoEncontrado(true);
        setDados(null);
      } else {
        setDados(r.dados);
        setSel(new Set(r.dados.faturas.map((f) => f.id)));
        setExtras([]);
        setEtapa(1);
        setErroFechar("");
      }
    });
  }

  // Veio de Inadimplentes/Avisos/Histórico com o cliente: já busca.
  const buscouInicial = useRef(false);
  useEffect(() => {
    if (docInicial && !buscouInicial.current) {
      buscouInicial.current = true;
      buscar(docInicial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [docInicial]);

  const novas = useMemo(() => (dados ? calcularFaturas(montarExtras(extras, dados), dados.hoje, dados.regras) : []), [dados, extras]);
  const escolhidas = useMemo(() => (dados ? [...dados.faturas.filter((f) => sel.has(f.id)), ...novas] : []), [dados, sel, novas]);
  const soCobrar = dados ? somenteCobrar([...dados.faturas, ...novas], dados.regras) : false;

  const entradaProposta: EntradaProposta = {
    opcao,
    entrada: lerValor(entrada),
    parcelas,
    customTipo,
    customEntrada: lerValor(customEntrada),
    customParcelas,
    quitacao: lerValor(quitacao),
    motivo,
    quebraRecente: !!dados?.quebra,
  };
  const sim = dados ? simularProposta(escolhidas, dados.hoje, dados.regras, entradaProposta) : null;

  function irParaEtapa2() {
    if (!dados || !sim) return;
    setOpcao("parc");
    setEntrada(paraCampo(sim.entradaMin));
    setCustomEntrada(paraCampo(sim.entradaMin));
    setQuitacao(paraCampo(sim.desconto.valor));
    setParcelas(1);
    setCustomParcelas(1);
    setMotivo("");
    setErroFechar("");
    setEtapa(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function fechar() {
    if (!dados) return;
    setErroFechar("");
    iniciarFechar(async () => {
      const r = await fecharAcordo({
        clienteId: dados.cliente.id,
        faturaIds: escolhidas.filter((f) => !f.nova).map((f) => f.id),
        extras,
        opcao,
        entrada: lerValor(entrada),
        parcelas,
        customTipo,
        customEntrada: lerValor(customEntrada),
        customParcelas,
        quitacao: lerValor(quitacao),
        motivo,
      });
      if (r.tipo === "erro") setErroFechar(r.mensagem);
      else router.push(r.pendente ? `/aprovacoes?nova=${r.codigo}` : `/historico/${r.codigo}?novo=1`);
    });
  }

  async function copiar(texto: string, aviso: string) {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(aviso);
    } catch {
      setCopiado("Não foi possível copiar aqui. Selecione o texto e copie manualmente.");
    }
    setTimeout(() => setCopiado(""), 4000);
  }

  return (
    <>
      <PageTitle titulo="Nova negociação">
        <div className="flex flex-wrap items-center justify-end gap-2">
          {demonstracao && <Badge className="bg-orange-100 text-orange-900">Demonstração · {dataDemonstracao}</Badge>}
          {etapa === 1 && (
            <form
              className="flex items-center gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                buscar();
              }}
            >
              <input
                aria-label="CPF ou CNPJ"
                value={doc}
                onChange={(e) => setDoc(e.target.value)}
                inputMode="numeric"
                autoFocus
                placeholder="CPF ou CNPJ"
                className={cx(campo, "w-[200px]")}
              />
              <Botao type="submit" disabled={buscando}>
                {buscando ? "Buscando…" : "Buscar"}
              </Botao>
            </form>
          )}
        </div>
      </PageTitle>
      <Passos etapa={etapa} />

      {erroBusca && <Aviso tipo="erro">{erroBusca}</Aviso>}
      {naoEncontrado && <Aviso tipo="alerta">Nenhum cliente encontrado com o documento {doc}. Confira os números.</Aviso>}
      {process.env.NODE_ENV !== "production" && !dados && etapa === 1 && (
        <p className="text-xs text-ink-faint">
          Exemplos da demonstração: 123.456.789-09 · 987.654.321-00 (bloqueado, quebra recente) · 12.345.678/0001-90 · 111.444.777-35
          (débitos antigos) · 333.222.111-00 (1 fatura pequena)
        </p>
      )}

      {etapa === 1 && dados && sim && (
        <div className="grid items-start gap-5 min-[800px]:max-[1023px]:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex min-w-0 flex-col gap-4">
            <ResumoCliente dados={dados} />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Indicador rotulo="Dívida original" valor={money(somar(escolhidas, "valor"))} />
              <Indicador rotulo="Multa" valor={money(somar(escolhidas, "multa"))} />
              <Indicador rotulo="Juros" valor={money(somar(escolhidas, "juros"))} />
              <Indicador rotulo="Total atualizado" valor={money(somar(escolhidas, "total"))} destaque />
            </div>
            <TabelaFaturas
              dados={dados}
              novas={novas}
              sel={sel}
              setSel={setSel}
              maisAntigaId={sim.desconto.maisAntiga?.id ?? null}
              remover={(id) => setExtras(extras.filter((_, i) => `nova-${i + 1}` !== id))}
            />
            <AdicionarCobranca dados={dados} jaTemMulta={extras.filter((e) => e.tipo === "Multa fidelidade").map((e) => e.contrato)} adicionar={(e) => setExtras([...extras, e])} />
            {soCobrar ? (
              <Aviso tipo="alerta">
                Cliente com só 1 fatura em atraso, de {money(dados.faturas[0].valor)} (até {money(dados.regras.minUma)}): não
                formalizamos negociação. Oriente o pagamento da fatura atualizada ({money(dados.faturas[0].total)}). Se houver
                equipamento ou multa de fidelidade a cobrar, adicione acima e a negociação é liberada.
              </Aviso>
            ) : dados.faturas.length === 0 && novas.length === 0 ? (
              <Aviso tipo="ok">Este cliente não tem faturas em aberto.</Aviso>
            ) : null}
          </div>
          <aside className="flex flex-col gap-4 min-[800px]:max-[1023px]:sticky min-[800px]:max-[1023px]:top-6 xl:sticky xl:top-6">
            <Card className="flex flex-col gap-4 p-5">
              <div>
                <h2 className="text-base font-semibold text-ink">Resumo da proposta</h2>
                <p className="mt-1 text-xs text-ink-faint">Valores dos débitos selecionados</p>
              </div>
              <div className="rounded-xl border border-line bg-surface-muted p-4">
                <p className="text-xs text-ink-faint">Total atualizado</p>
                <p className="tabular mt-1 text-[22px] font-bold text-primary">{money(somar(escolhidas, "total"))}</p>
              </div>
              <dl className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between gap-3"><dt className="text-ink-soft">Faturas selecionadas</dt><dd className="tabular font-semibold">{escolhidas.length} de {dados.faturas.length + novas.length}</dd></div>
                <div className="flex justify-between gap-3"><dt className="text-ink-soft">Cliente</dt><dd className="max-w-40 truncate font-medium">{dados.cliente.nome}</dd></div>
              </dl>
              {!soCobrar && (dados.faturas.length > 0 || novas.length > 0) && (
                <Botao onClick={irParaEtapa2} disabled={escolhidas.length === 0} className="w-full">
                  Continuar para condições
                </Botao>
              )}
            </Card>
          </aside>
        </div>
      )}

      {etapa === 2 && dados && sim && (
        <>
          <p className="-mt-2 text-sm text-slate-500">
            {dados.cliente.nome} · {sim.composicao} · total atualizado <strong className="text-slate-900">{money(sim.total)}</strong>
          </p>

          <div className="grid items-start gap-5 min-[800px]:max-[1023px]:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex min-w-0 flex-col gap-4">
          <Card className="p-5 sm:p-6">
            <h2 className="text-base font-semibold text-ink">Condições</h2>

            {opcao === "parc" && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Campo rotulo={`Entrada no PIX (mín. ${pct(dados.regras.entPct)} = ${money(sim.entradaMin)})`}>
                  <input value={entrada} onChange={(e) => setEntrada(e.target.value)} inputMode="decimal" className={campo} />
                </Campo>
                <Campo rotulo="Parcelas no boleto">
                  <SelectParcelas max={sim.maxParcelas} valor={parcelas} onChange={setParcelas} />
                </Campo>
              </div>
            )}

            {opcao === "vista" && (
              <p className="mt-3 text-sm text-slate-700">
                Pagamento único de <strong>{money(sim.desconto.valor)}</strong> no PIX até {br(sim.plano[0].vencimento)}.
              </p>
            )}

            {opcao === "custom" && (
              <div className="mt-4 flex flex-col gap-4">
                <div className="flex gap-2" role="radiogroup" aria-label="Tipo de proposta personalizada">
                  {(
                    [
                      ["parc", "Entrada menor + parcelas"],
                      ["quit", "Quitação com desconto"],
                    ] as const
                  ).map(([v, r]) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={customTipo === v}
                      onClick={() => setCustomTipo(v)}
                      className={cx(
                        "min-h-10 rounded-lg px-4 text-[13px] font-semibold",
                        customTipo === v ? "border-2 border-primary bg-accent text-ink" : "border border-line-strong bg-surface text-ink-soft",
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                {customTipo === "parc" ? (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Campo rotulo="Entrada no PIX" dica={`${pct(sim.pctPersonalizada)} do total`}>
                      <input value={customEntrada} onChange={(e) => setCustomEntrada(e.target.value)} inputMode="decimal" className={campo} />
                    </Campo>
                    <Campo rotulo="Parcelas no boleto">
                      <SelectParcelas max={sim.maxParcelas} valor={customParcelas} onChange={setCustomParcelas} />
                    </Campo>
                  </div>
                ) : (
                  <Campo
                    rotulo="Valor da quitação (PIX)"
                    dica={`Desconto de ${money(Math.max(0, sim.total - (lerValor(quitacao) || 0)))} (${pct(sim.pctPersonalizada)})`}
                  >
                    <input value={quitacao} onChange={(e) => setQuitacao(e.target.value)} inputMode="decimal" className={cx(campo, "sm:max-w-xs")} />
                  </Campo>
                )}
                <Campo rotulo="Motivo (fica no registro)">
                  <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={2} maxLength={1000} className={cx(campo, "h-auto py-2")} />
                </Campo>
                <Aviso tipo={sim.dentroAlcada ? "ok" : "alerta"}>{sim.alcadaTexto}</Aviso>
              </div>
            )}

            <div className="mt-4 flex flex-col gap-2">
              {opcao !== "vista" && <Aviso>{textoLimiteParcelas(dados.hoje, dados.regras)}</Aviso>}
              {opcao !== "custom" && <Aviso>Desconto à vista: {textoDesconto(sim.desconto, dados.hoje, dados.regras)}</Aviso>}
              {sim.erro && (
                <Aviso tipo="alerta">
                  {sim.erro}
                  {sim.podeConverter && (
                    <button
                      type="button"
                      className="ml-2 font-semibold underline underline-offset-2"
                      onClick={() => {
                        setOpcao("custom");
                        setCustomTipo("parc");
                        setCustomEntrada(entrada);
                        setCustomParcelas(parcelas);
                      }}
                    >
                      Gerar proposta personalizada
                    </button>
                  )}
                </Aviso>
              )}
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">Mensagem para o cliente</h2>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={botao("secundario", "h-9 px-3.5 text-xs")} onClick={() => copiar(sim.mensagem, "Mensagem copiada.")}>
                  Copiar mensagem
                </button>
                <BotaoWhatsApp
                  fone={dados.cliente.telefone}
                  texto={sim.mensagem}
                  clienteId={dados.cliente.id}
                  clienteNome={dados.cliente.nome}
                  resultado="Proposta enviada"
                  nota={`${sim.condicao} · total ${money(sim.total)}`}
                  rotulo="Enviar no WhatsApp"
                />
              </div>
            </div>
            <p className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm leading-relaxed text-emerald-950">{sim.mensagem}</p>
          </Card>

          <Detalhamento faturas={escolhidas} desconto={textoDesconto(sim.desconto, dados.hoje, dados.regras)} vista={sim.desconto.valor} copiar={copiar} hoje={dados.hoje} />

          </div>
          {copiado && (
            <p role="status" className="fixed bottom-5 left-1/2 z-10 -translate-x-1/2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm text-ink">
              {copiado}
            </p>
          )}
          <aside className="flex min-w-0 flex-col gap-4 min-[800px]:max-[1023px]:sticky min-[800px]:max-[1023px]:top-6 xl:sticky xl:top-6">
            <Card className="flex flex-col gap-4 p-5">
              <div>
                <h2 className="text-base font-semibold text-ink">Proposta</h2>
                <p className="mt-1 text-xs text-ink-faint">Escolha uma condição e revise o cronograma.</p>
              </div>
              <div className="flex flex-col gap-2">
                <CartaoOpcao ativo={opcao === "parc"} onClick={() => setOpcao("parc")} titulo="Parcelado">
                  <div className="text-right">
                    <div className="tabular text-lg font-bold">{money(lerValor(entrada) || 0)} + {Math.min(parcelas, sim.maxParcelas)}x</div>
                    <div className="text-xs text-ink-faint">entrada PIX · boletos</div>
                  </div>
                </CartaoOpcao>
                <CartaoOpcao ativo={opcao === "vista"} onClick={() => setOpcao("vista")} titulo="À vista">
                  <div className="text-right">
                    <div className="tabular text-lg font-bold">{money(sim.desconto.valor)}</div>
                    <div className="text-xs text-ink-faint">{pct(sim.desconto.pctEfetivo)} de desconto · PIX</div>
                  </div>
                </CartaoOpcao>
                <CartaoOpcao ativo={opcao === "custom"} onClick={() => setOpcao("custom")} titulo="Personalizada">
                  <div className="text-right">
                    <div className="text-sm font-semibold">Entrada ou quitação</div>
                    <div className="text-xs text-ink-faint">fora do padrão, se necessário</div>
                  </div>
                </CartaoOpcao>
              </div>
              <div className="overflow-hidden rounded-xl border border-line">
                <div className="border-b border-line bg-surface-muted px-3.5 py-2.5">
                  <h3 className="text-xs font-semibold text-ink">Cronograma</h3>
                  <p className="mt-0.5 text-xs text-ink-faint">Entrada e parcelas previstas</p>
                </div>
                <ul className="divide-y divide-line text-xs">
                  {sim.plano.map((p) => (
                    <li key={p.ordem} className="tabular flex flex-wrap justify-between gap-2 px-3.5 py-2.5">
                      <span className="min-w-0"><strong>{p.rotulo}</strong><span className="text-ink-faint"> · {p.forma} · {br(p.vencimento)}</span></span>
                      <strong>{money(p.valor)}</strong>
                    </li>
                  ))}
                </ul>
              </div>
              <Badge className={sim.dentroAlcada ? "w-fit bg-emerald-100 text-emerald-800" : "w-fit bg-orange-100 text-orange-900"}>
                {sim.dentroAlcada ? "Dentro da alçada · fecha direto" : "Vai para aprovação"}
              </Badge>
              {erroFechar && <Aviso tipo="erro">{erroFechar}</Aviso>}
              <div className="flex flex-col gap-2">
                <Botao variante={sim.vaiParaAprovacao ? "alerta" : "primario"} onClick={fechar} disabled={!!sim.erro || fechando} className="beam w-full">
                  {fechando ? "Gravando…" : sim.vaiParaAprovacao ? "Enviar para aprovação" : "Fechar acordo"}
                </Botao>
                <button type="button" className={botao("secundario", "w-full")} onClick={() => copiar(sim.mensagem, "Proposta copiada.")}>
                  Copiar proposta
                </button>
                <Botao variante="secundario" onClick={() => setEtapa(1)} className="w-full">
                  Voltar às faturas
                </Botao>
              </div>
            </Card>
            <p className="px-1 text-xs leading-relaxed text-ink-faint">
              {opcao === "custom"
                ? sim.dentroAlcada
                  ? "Fecha na alçada do atendimento"
                  : "A proposta será encaminhada para o financeiro"
                : opcao === "parc"
                  ? `1 PIX (entrada até ${br(sim.plano[0].vencimento)}) + ${sim.parcelas} boleto(s)`
                  : `1 PIX de ${money(sim.desconto.valor)} até ${br(sim.plano[0].vencimento)}`}
            </p>
          </aside>
        </div>
        </>
      )}
    </>
  );
}

function Passos({ etapa }: { etapa: 1 | 2 }) {
  const bolinha = (n: 1 | 2) =>
    cx(
      "grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold",
      etapa === n ? "bg-primary text-primary-foreground" : etapa > n ? "bg-emerald-100 text-emerald-800" : "bg-surface-muted text-ink-faint",
    );
  return (
    <ol className="flex flex-wrap items-center gap-3 rounded-[14px] border border-line bg-surface px-4 py-3 text-sm font-semibold" aria-label="Etapas">
      <li className="flex items-center gap-3" aria-current={etapa === 1 ? "step" : undefined}>
        <span className={bolinha(1)}>{etapa > 1 ? <Check aria-hidden="true" className="size-4" /> : "1"}</span>
        <span className={etapa === 1 ? "text-ink" : "text-ink-faint"}>Cliente e faturas</span>
      </li>
      <li aria-hidden="true" className={cx("h-px min-w-8 flex-1", etapa > 1 ? "bg-emerald-400" : "bg-line-strong")} />
      <li className="flex items-center gap-3" aria-current={etapa === 2 ? "step" : undefined}>
        <span className={bolinha(2)}>2</span>
        <span className={etapa === 2 ? "text-ink" : "text-ink-faint"}>Condições e mensagem</span>
      </li>
    </ol>
  );
}

function Indicador({ rotulo, valor, destaque = false }: { rotulo: string; valor: string; destaque?: boolean }) {
  return (
    <Card className={cx("min-w-0 p-3.5", destaque && "border-primary bg-accent")}>
      <p className="truncate text-[11px] font-medium text-ink-faint">{rotulo}</p>
      <p className={cx("tabular mt-1 truncate text-base font-bold", destaque ? "text-primary" : "text-ink")}>{valor}</p>
    </Card>
  );
}

function ResumoCliente({ dados }: { dados: ClienteCarregado }) {
  const { cliente, historico, quebra } = dados;
  return (
    <>
      <Card className="flex flex-wrap items-center gap-5 p-5">
        <div
          aria-hidden="true"
          className={cx(
            "grid size-11 shrink-0 place-items-center rounded-xl text-sm font-bold",
            cliente.bloqueado ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800",
          )}
        >
          {iniciais(cliente.nome)}
        </div>
        <div className="min-w-52 flex-1">
          <div className="text-base font-bold text-ink">{cliente.nome}</div>
          <div className="mt-0.5 text-sm text-ink-soft">
            {cliente.documento} · {cliente.telefone || "sem telefone"}
          </div>
        </div>
        <div className="text-xs">
          <div className="text-ink-faint">Contratos</div>
          <div className="mt-1 text-sm font-semibold text-ink">{cliente.contratos.map((c) => c.numero).join(", ") || "—"}</div>
        </div>
        <div className="text-xs">
          <div className="text-ink-faint">Acesso</div>
          <Badge className={cx("mt-1", cliente.bloqueado ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800")}>
            {cliente.bloqueado ? "Bloqueado" : "Liberado"}
          </Badge>
        </div>
        <div className="text-xs">
          <div className="text-ink-faint">Histórico</div>
          <Badge className="mt-1 bg-slate-100 text-slate-700">{historico.resumo}</Badge>
          {historico.ultimo && <div className="mt-1 text-ink-faint">{historico.ultimo}</div>}
        </div>
        <BotaoContato
          clienteId={cliente.id}
          clienteNome={cliente.nome}
          resumo={`${cliente.documento} · ${historico.resumo} · acesso ${cliente.bloqueado ? "bloqueado" : "liberado"}`}
          rotulo="Registrar contato"
        />
      </Card>
      {(quebra || historico.emAndamento) && (
        <Aviso tipo="alerta">
          {quebra && (
            <>
              <strong>Atenção:</strong> o acordo {quebra.codigo} teve parcela em atraso em {br(quebra.atrasoEm)}
              {quebra.status === "Em atraso" ? " e segue em atraso" : ""}. Proposta personalizada vai direto para o financeiro.{" "}
            </>
          )}
          {historico.emAndamento && (
            <>
              Já existe o acordo{" "}
              <Link className="font-semibold underline" href={`/historico/${historico.emAndamento.codigo}`}>
                {historico.emAndamento.codigo}
              </Link>{" "}
              ({historico.emAndamento.status}) em andamento para este cliente.
            </>
          )}
        </Aviso>
      )}
    </>
  );
}

function TabelaFaturas({
  dados,
  novas,
  sel,
  setSel,
  maisAntigaId,
  remover,
}: {
  dados: ClienteCarregado;
  novas: FaturaCalculada[];
  sel: Set<string>;
  setSel: (s: Set<string>) => void;
  maisAntigaId: string | null;
  remover: (id: string) => void;
}) {
  const todas = [...dados.faturas, ...novas];
  const grupos: { titulo: string; sub: string; faturas: FaturaCalculada[] }[] = [];
  for (const c of dados.cliente.contratos) {
    const l = todas.filter((f) => f.contrato === c.numero);
    if (l.length) grupos.push({ titulo: `Contrato ${c.numero}`, sub: [c.plano, c.local].filter(Boolean).join(" · "), faturas: l });
  }
  const conhecidos = new Set(dados.cliente.contratos.map((c) => c.numero));
  const soltas = todas.filter((f) => !f.contrato || !conhecidos.has(f.contrato));
  if (soltas.length) grupos.push({ titulo: "Sem contrato vinculado", sub: "acordos anteriores, taxas avulsas", faturas: soltas });

  const incluida = (f: FaturaCalculada) => !!f.nova || sel.has(f.id);
  const escolhidas = todas.filter(incluida);
  const alternar = (ids: string[], marcar: boolean) => {
    const n = new Set(sel);
    ids.forEach((id) => (marcar ? n.add(id) : n.delete(id)));
    setSel(n);
  };
  const anoAtual = Number(dados.hoje.slice(0, 4));

  return (
    <Card className="overflow-hidden">
      <CardHeader
        titulo="Faturas vencidas"
        sub={`${escolhidas.length} de ${todas.length} selecionadas · atualizado em ${br(dados.hoje)} · juros de ${pct(dados.regras.juros)} a.m. proporcional + multa de ${pct(dados.regras.multa)}`}
        acoes={
          <button
            type="button"
            className={botao("secundario", "h-9 px-3 text-xs text-ink")}
            onClick={() => alternar(dados.faturas.map((f) => f.id), true)}
          >
            Selecionar todas
          </button>
        }
      />
      <div className="overflow-x-auto">
        <table className="tabular w-full min-w-[960px] border-collapse text-[13px] [&_td.text-right]:whitespace-nowrap">
          <thead>
            <tr className="bg-surface-muted text-left text-xs font-semibold uppercase tracking-wide text-ink-faint">
              <th className="w-10 px-5 py-2.5">
                <span className="sr-only">Incluir</span>
              </th>
              <th className="px-3 py-2.5">Fatura</th>
              <th className="px-3 py-2.5">Vencimento</th>
              <th className="px-3 py-2.5">Atraso</th>
              <th className="px-3 py-2.5 text-right">Original</th>
              <th className="px-3 py-2.5 text-right">Multa + juros</th>
              <th className="px-3 py-2.5 text-right">Total</th>
              <th className="px-5 py-2.5">Ano da fatura</th>
            </tr>
          </thead>
          {grupos.map((g) => {
            const doIxc = g.faturas.filter((f) => !f.nova);
            const todasMarcadas = doIxc.length > 0 && doIxc.every((f) => sel.has(f.id));
            return (
              <tbody key={g.titulo}>
                <tr className="border-t border-line bg-slate-100/80">
                  <td className="px-5 py-2">
                    {doIxc.length > 0 && (
                      <input
                        type="checkbox"
                        checked={todasMarcadas}
                        onChange={() => alternar(doIxc.map((f) => f.id), !todasMarcadas)}
                        aria-label={`Incluir todas de ${g.titulo}`}
                        className="size-4"
                      />
                    )}
                  </td>
                  <td colSpan={7} className="px-3 py-2 text-xs">
                    <strong>{g.titulo}</strong> <span className="text-slate-500">{g.sub && "· " + g.sub}</span>
                    <span className="text-slate-500">
                      {" "}
                      · {g.faturas.length} débito(s) · {money(somar(g.faturas, "total"))}
                    </span>
                  </td>
                </tr>
                {g.faturas.map((f) => (
                  <tr key={f.id} className={cx("border-t border-slate-100", incluida(f) ? "bg-surface-muted" : "text-slate-400")}>
                    <td className="px-5 py-2.5">
                      {f.nova ? (
                        <button
                          type="button"
                          onClick={() => remover(f.id)}
                          className="text-xs font-semibold text-rose-800 underline underline-offset-2"
                          aria-label={`Remover ${f.descricao}`}
                        >
                          Remover
                        </button>
                      ) : (
                        <input
                          type="checkbox"
                          checked={sel.has(f.id)}
                          onChange={() => alternar([f.id], !sel.has(f.id))}
                          aria-label={`Incluir ${f.descricao} de ${br(f.vencimento)}`}
                          className="size-4"
                        />
                      )}
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <TipoBadge tipo={f.tipo} />
                        <span>{f.descricao}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">{f.nova ? "—" : br(f.vencimento)}</td>
                    <td className="px-3 py-2.5">
                      {f.nova ? (
                        "—"
                      ) : (
                        <Badge className={corDias(f.dias)}>{f.dias} dias</Badge>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-right text-ink-soft">{money(f.valor)}</td>
                    <td className="px-3 py-2.5 text-right text-ink-soft">{money(f.juros + f.multa)}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-ink">{money(f.total)}</td>
                    <td className="px-5 py-2.5 text-xs">
                      {f.nova ? (
                        <span className="text-slate-500">cobrança nova (sem desconto)</span>
                      ) : (
                        <>
                          {anoAtual - f.idade} ·{" "}
                          <span className={f.idade === 0 ? "text-[11px] text-ink-faint" : undefined}>
                            {f.idade === 0 ? "ano atual" : f.idade === 1 ? "1 ano" : `${f.idade} anos`}
                          </span>
                          {f.id === maisAntigaId && <Badge className="ml-2 bg-emerald-100 text-emerald-800">define o desconto</Badge>}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            );
          })}
          <tfoot>
            <tr className="border-t-2 border-line bg-surface-muted font-bold text-ink">
              <td />
              <td colSpan={3} className="px-3 py-3">
                Total ({escolhidas.length} de {todas.length})
              </td>
              <td className="px-3 py-3 text-right">{money(somar(escolhidas, "valor"))}</td>
              <td className="px-3 py-3 text-right">{money(somar(escolhidas, "juros") + somar(escolhidas, "multa"))}</td>
              <td className="px-3 py-3 text-right text-primary">{money(somar(escolhidas, "total"))}</td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </Card>
  );
}

function AdicionarCobranca({
  dados,
  jaTemMulta,
  adicionar,
}: {
  dados: ClienteCarregado;
  jaTemMulta: string[];
  adicionar: (e: ExtraPedido) => void;
}) {
  const contratos = dados.cliente.contratos;
  const [aberto, setAberto] = useState(false);
  const [tipo, setTipo] = useState<"Equipamento" | "Multa fidelidade">("Equipamento");
  const [contrato, setContrato] = useState(contratos[0]?.numero ?? "");
  const [descricao, setDescricao] = useState("Roteador / ONU");
  const [qtd, setQtd] = useState("1");
  const [valor, setValor] = useState(paraCampo(dados.regras.equipValor));
  if (!contratos.length) return null;

  const ct = contratos.find((c) => c.numero === contrato) ?? contratos[0];
  const q = Math.floor(Number(qtd));
  const vu = lerValor(valor);
  let total = 0;
  let info = "";
  let ok = false;
  if (tipo === "Equipamento") {
    total = Number.isFinite(q * vu) ? Math.round(q * vu * 100) / 100 : 0;
    ok = q >= 1 && vu > 0 && !!descricao.trim();
    info = ok ? `${q} × ${money(vu)} = ${money(total)} · ${descricao.trim()} · contrato ${ct.numero}` : "Preencha descrição, quantidade e valor.";
  } else {
    const f = multaFidelidade(ct, dados.hoje, dados.regras);
    total = f.valor;
    const repetida = jaTemMulta.includes(ct.numero);
    ok = f.valor > 0 && !repetida;
    info = repetida
      ? `A multa fidelidade do contrato ${ct.numero} já foi adicionada.`
      : `Dados do IXC: ativação ${br(f.ativacao)} · fidelidade de ${ct.fidelidadeMeses} meses, até ${br(f.fim)} · mensalidade ${money(ct.mensalidade)}. ` +
        (f.restantes > 0
          ? `Cumpridos ${f.cumpridos} meses até ${br(dados.hoje)}, faltam ${f.restantes}: ${f.restantes} × ${money(ct.mensalidade)} = ${money(f.soma)} × ${pct(dados.regras.fidPct)} = multa de ${money(f.valor)}.`
          : `Contrato fora da fidelidade desde ${br(f.fim)}: não há multa a cobrar.`);
  }

  if (!aberto)
    return (
      <div>
        <Botao variante="secundario" onClick={() => setAberto(true)}>
          + Adicionar cobrança (equipamento ou multa fidelidade)
        </Botao>
      </div>
    );

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-ink">Adicionar cobrança</h2>
          <p className="mt-1 text-xs text-slate-500">Cobrança nova entra na negociação sem juros, multa ou desconto.</p>
        </div>
        <button type="button" onClick={() => setAberto(false)} className="text-xs text-slate-600 underline underline-offset-2">
          Fechar
        </button>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Campo rotulo="Tipo">
          <select value={tipo} onChange={(e) => setTipo(e.target.value as typeof tipo)} className={campo}>
            <option>Equipamento</option>
            <option>Multa fidelidade</option>
          </select>
        </Campo>
        <Campo rotulo="Contrato">
          <select value={ct.numero} onChange={(e) => setContrato(e.target.value)} className={campo}>
            {contratos.map((c) => (
              <option key={c.numero} value={c.numero}>
                {c.numero} · {c.plano}
              </option>
            ))}
          </select>
        </Campo>
        {tipo === "Equipamento" && (
          <>
            <Campo rotulo="Equipamento">
              <input value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={200} className={campo} />
            </Campo>
            <div className="grid grid-cols-2 gap-3">
              <Campo rotulo="Quantidade">
                <input value={qtd} onChange={(e) => setQtd(e.target.value)} inputMode="numeric" className={campo} />
              </Campo>
              <Campo rotulo="Valor unitário">
                <input value={valor} onChange={(e) => setValor(e.target.value)} inputMode="decimal" className={campo} />
              </Campo>
            </div>
          </>
        )}
      </div>
      <Aviso tipo={ok ? "info" : "alerta"} className="mt-4">
        {info}
      </Aviso>
      <div className="mt-4">
        <Botao
          disabled={!ok}
          onClick={() => {
            adicionar(
              tipo === "Equipamento"
                ? { tipo, contrato: ct.numero, descricao: descricao.trim(), qtd: q, valorUnitario: vu }
                : { tipo, contrato: ct.numero },
            );
            setAberto(false);
          }}
        >
          Adicionar à negociação · {money(total)}
        </Botao>
      </div>
    </Card>
  );
}

function CartaoOpcao({ ativo, titulo, onClick, children }: { ativo: boolean; titulo: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={ativo}
      onClick={onClick}
      className={cx(
        "flex min-h-16 w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors",
        ativo ? "border-2 border-primary bg-accent text-ink" : "border border-line bg-surface hover:border-line-strong hover:bg-surface-muted",
      )}
    >
      <span className="text-sm font-semibold text-ink">{titulo}</span>
      {children}
    </button>
  );
}

function SelectParcelas({ max, valor, onChange }: { max: number; valor: number; onChange: (n: number) => void }) {
  return (
    <select value={Math.min(valor, max)} onChange={(e) => onChange(Number(e.target.value))} className={campo}>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <option key={n} value={n}>
          {n} {n > 1 ? "parcelas" : "parcela"}
        </option>
      ))}
    </select>
  );
}

function Detalhamento({
  faturas,
  desconto,
  vista,
  copiar,
  hoje,
}: {
  faturas: FaturaCalculada[];
  desconto: string;
  vista: number;
  copiar: (t: string, aviso: string) => void;
  hoje: string;
}) {
  const tsv = [
    ["Tipo", "Contrato", "Descrição", "Vencimento", "Dias", "Original", "Juros", "Multa", "Total"].join("\t"),
    ...faturas.map((f) =>
      [f.tipo, f.contrato ?? "Sem contrato", f.descricao, br(f.vencimento), f.dias, money(f.valor), money(f.juros), money(f.multa), money(f.total)].join("\t"),
    ),
    ["Total", "", "", "", "", money(somar(faturas, "valor")), money(somar(faturas, "juros")), money(somar(faturas, "multa")), money(somar(faturas, "total"))].join("\t"),
    `Desconto à vista: ${desconto} · À vista: ${money(vista)}`,
  ].join("\n");
  return (
    <Card className="overflow-hidden">
      <CardHeader
        titulo="Detalhamento do cálculo"
        sub={`Data de atualização: ${br(hoje)} · Desconto à vista: ${desconto}`}
        acoes={
          <button type="button" className={botao("secundario", "h-9 px-3.5 text-xs")} onClick={() => copiar(tsv, "Tabela copiada — cole na planilha.")}>
            Copiar tabela
          </button>
        }
      />
      <div className="overflow-x-auto">
        <table className="tabular w-full min-w-[820px] border-collapse text-[13px] [&_td.text-right]:whitespace-nowrap">
          <thead>
            <tr className="bg-surface-muted text-left text-xs font-semibold uppercase tracking-wide text-ink-faint">
              <th className="px-5 py-2.5">Débito</th>
              <th className="px-3 py-2.5">Vencimento</th>
              <th className="px-3 py-2.5">Dias</th>
              <th className="px-3 py-2.5 text-right">Original</th>
              <th className="px-3 py-2.5 text-right">Juros</th>
              <th className="px-3 py-2.5 text-right">Multa</th>
              <th className="px-5 py-2.5 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {faturas.map((f) => (
              <tr key={f.id} className="border-t border-slate-100">
                <td className="px-5 py-2.5">
                  <span className="text-slate-500">{f.tipo} · {f.contrato ? `contrato ${f.contrato}` : "sem contrato"} · </span>
                  {f.descricao}
                </td>
                <td className="px-3 py-2.5">{f.nova ? "—" : br(f.vencimento)}</td>
                <td className="px-3 py-2.5">{f.dias}</td>
                <td className="px-3 py-2.5 text-right text-ink-soft">{money(f.valor)}</td>
                <td className="px-3 py-2.5 text-right text-ink-soft">{money(f.juros)}</td>
                <td className="px-3 py-2.5 text-right text-ink-soft">{money(f.multa)}</td>
                <td className="px-5 py-2.5 text-right font-bold text-ink">{money(f.total)}</td>
              </tr>
            ))}
            <tr className="border-t-2 border-line bg-surface-muted font-bold text-ink">
              <td className="px-5 py-2.5" colSpan={3}>
                Total · à vista {money(vista)}
              </td>
              <td className="px-3 py-2.5 text-right">{money(somar(faturas, "valor"))}</td>
              <td className="px-3 py-2.5 text-right">{money(somar(faturas, "juros"))}</td>
              <td className="px-3 py-2.5 text-right">{money(somar(faturas, "multa"))}</td>
              <td className="px-5 py-2.5 text-right">{money(somar(faturas, "total"))}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}
