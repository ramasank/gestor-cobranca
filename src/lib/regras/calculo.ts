/**
 * Cálculos da negociação, portados do protótipo aprovado
 * (canvas "Gestor de Cobrança Tri Telecom — prévia das mudanças").
 *
 * Tudo aqui é puro: recebe dados e devolve resultados, sem banco nem tela.
 * A tela usa estas funções para mostrar a simulação; o servidor usa as
 * MESMAS funções para recalcular tudo antes de gravar, sem confiar no navegador.
 */
import type { Regras } from "./config";
import { type Dia, addDias, ano, br, dia, diffDias, fimDoMes, mes } from "./datas";
import { money, pct, r2 } from "./dinheiro";
import { type TipoAcordo, type TipoDebito, composicao } from "./status";

export interface Fatura {
  id: string;
  vencimento: Dia;
  /** Valor original */
  valor: number;
  tipo: TipoDebito;
  /** Número do contrato no IXC; null = sem contrato (acordo anterior, taxa avulsa) */
  contrato: string | null;
  descricao: string;
  /** Cobrança criada agora (equipamento, multa de fidelidade): sem juros, sem multa e sem desconto */
  nova?: boolean;
  qtd?: number;
}

export interface FaturaCalculada extends Fatura {
  dias: number;
  juros: number;
  multa: number;
  total: number;
  /** Anos entre o vencimento e hoje (0 = ano atual) */
  idade: number;
}

/** Juros de X% ao mês proporcional aos dias (dias/30) + multa fixa de Y%. */
export function calcularFatura(f: Fatura, hoje: Dia, r: Regras): FaturaCalculada {
  const dias = Math.max(0, diffDias(hoje, f.vencimento));
  const juros = f.nova ? 0 : r2(((f.valor * r.juros) / 100) * (dias / 30));
  const multa = f.nova || dias <= 0 ? 0 : r2((f.valor * r.multa) / 100);
  return {
    ...f,
    dias,
    juros,
    multa,
    total: r2(f.valor + juros + multa),
    idade: Math.max(0, ano(hoje) - ano(f.vencimento)),
  };
}

export function calcularFaturas(lista: Fatura[], hoje: Dia, r: Regras): FaturaCalculada[] {
  return lista
    .map((f) => calcularFatura(f, hoje, r))
    .sort((a, b) => diffDias(a.vencimento, b.vencimento));
}

export function somar(lista: FaturaCalculada[], campo: "valor" | "juros" | "multa" | "total"): number {
  return r2(lista.reduce((s, f) => s + f[campo], 0));
}

export function percentualDescontoPorIdade(idade: number, r: Regras): number {
  if (idade <= 0) return r.desc0;
  if (idade === 1) return r.desc1;
  if (idade === 2) return r.desc2;
  if (idade === 3) return r.desc3;
  return r.desc4;
}

export interface DescontoAVista {
  /** % da tabela aplicado (pela fatura mais antiga) */
  pctTabela: number;
  maisAntiga: FaturaCalculada | null;
  /** Débitos com desconto (os que já existiam) */
  base: number;
  /** Cobranças novas, sem desconto */
  extras: number;
  /** Valor final à vista */
  valor: number;
  /** Desconto efetivo sobre o total, em % */
  pctEfetivo: number;
}

/** Desconto à vista: % pela idade da fatura mais antiga, só sobre os débitos antigos. */
export function descontoAVista(sel: FaturaCalculada[], r: Regras): DescontoAVista {
  const antigas = sel.filter((f) => !f.nova);
  const maisAntiga = [...antigas].sort((a, b) => diffDias(a.vencimento, b.vencimento))[0] ?? null;
  const pctTabela = maisAntiga ? percentualDescontoPorIdade(maisAntiga.idade, r) : 0;
  const total = somar(sel, "total");
  const base = somar(antigas, "total");
  const extras = r2(total - base);
  const valor = r2(base * (1 - pctTabela / 100) + extras);
  return { pctTabela, maisAntiga, base, extras, valor, pctEfetivo: total ? (1 - valor / total) * 100 : 0 };
}

/** Quantas parcelas no boleto a regra permite hoje. */
export function maxParcelas(hoje: Dia, r: Regras): number {
  if (r.modo === "livre") return 12;
  if (r.modo === "dezembro" && mes(hoje) === 11) return Math.max(1, Math.min(12, r.dezMeses));
  return 12 - mes(hoje);
}

/** Vencimentos das parcelas: último dia de cada mês, a partir do mês atual. */
export function datasParcelas(hoje: Dia, r: Regras, n: number): Dia[] {
  const inicio = r.modo === "dezembro" && mes(hoje) === 11 ? 12 : mes(hoje);
  return Array.from({ length: n }, (_, i) => fimDoMes(ano(hoje), inicio + i));
}

export interface ParcelaPlano {
  ordem: number;
  rotulo: string;
  vencimento: Dia;
  valor: number;
  forma: "PIX" | "Boleto";
  entrada: boolean;
}

/**
 * Entrada (ou pagamento único) no PIX com vencimento em `validade` dias,
 * mais `n` boletos dividindo o saldo. A última parcela absorve os centavos
 * do arredondamento, para a soma bater exatamente com o saldo.
 */
export function cronograma(
  hoje: Dia,
  r: Regras,
  entrada: { rotulo: string; valor: number },
  n: number,
  saldo: number,
): ParcelaPlano[] {
  const plano: ParcelaPlano[] = [
    { ordem: 0, rotulo: entrada.rotulo, vencimento: addDias(hoje, r.validade), valor: r2(entrada.valor), forma: "PIX", entrada: true },
  ];
  if (n <= 0) return plano;
  const base = r2(saldo / n);
  datasParcelas(hoje, r, n).forEach((venc, i) => {
    const valor = i === n - 1 ? r2(saldo - base * (n - 1)) : base;
    plano.push({ ordem: i + 1, rotulo: `${i + 1}/${n}`, vencimento: venc, valor, forma: "Boleto", entrada: false });
  });
  return plano;
}

/** Valor de uma parcela de acordo em atraso: mesma multa e juros de qualquer fatura. */
export function valorAtualizadoParcela(
  p: { valor: number; vencimento: Dia; pagoEm: Dia | null },
  hoje: Dia,
  r: Regras,
): number {
  const atraso = diffDias(hoje, p.vencimento);
  if (p.pagoEm || atraso <= 0) return p.valor;
  return r2(p.valor * (1 + r.multa / 100) + ((p.valor * r.juros) / 100) * (atraso / 30));
}

/**
 * Cliente com uma única fatura pequena: não se formaliza acordo, só cobra.
 * Se uma cobrança nova (equipamento, multa) entrar junto, deixa de ser "1 fatura".
 */
export function somenteCobrar(todas: Fatura[], r: Regras): boolean {
  return todas.length === 1 && !todas[0].nova && todas[0].valor <= r.minUma;
}

// ---------------------------------------------------------------------------
// Cobranças criadas na negociação

export interface ContratoFidelidade {
  numero: string;
  /** Data de ativação AAAA-MM-DD */
  ativacao: Dia;
  fidelidadeMeses: number;
  mensalidade: number;
}

export interface InfoFidelidade {
  ativacao: Dia;
  /** Último dia da fidelidade (ativação + N meses) */
  fim: Dia;
  /** Meses completos desde a ativação: o mês só conta ao chegar no mesmo dia da ativação */
  cumpridos: number;
  restantes: number;
  /** Mensalidades restantes × mensalidade */
  soma: number;
  /** Multa = soma × % da regra */
  valor: number;
}

/** Multa de fidelidade: X% das mensalidades que faltam para completar a fidelidade. */
export function multaFidelidade(c: ContratoFidelidade, hoje: Dia, r: Regras): InfoFidelidade {
  const [aA, aM, aD] = c.ativacao.split("-").map(Number);
  const [hA, hM, hD] = hoje.split("-").map(Number);
  let m = (hA - aA) * 12 + (hM - aM);
  if (hD < aD) m--;
  const cumpridos = Math.max(0, m);
  const restantes = Math.max(0, c.fidelidadeMeses - cumpridos);
  const soma = r2(restantes * c.mensalidade);
  return {
    ativacao: c.ativacao,
    fim: dia(aA, aM - 1 + c.fidelidadeMeses, aD),
    cumpridos,
    restantes,
    soma,
    valor: r2((soma * r.fidPct) / 100),
  };
}

/** Débito novo de multa de fidelidade (sem juros, multa ou desconto). */
export function cobrancaMultaFidelidade(id: string, c: ContratoFidelidade, hoje: Dia, r: Regras): Fatura | null {
  const f = multaFidelidade(c, hoje, r);
  if (f.valor <= 0) return null;
  return {
    id,
    vencimento: hoje,
    valor: f.valor,
    tipo: "Multa fidelidade",
    contrato: c.numero,
    descricao: `${f.restantes} mensalidade(s) restante(s) × ${money(c.mensalidade)} × ${pct(r.fidPct)} (fidelidade até ${br(f.fim)})`,
    nova: true,
  };
}

/** Débito novo de equipamento não devolvido: quantidade × valor unitário. */
export function cobrancaEquipamento(
  id: string,
  d: { contrato: string; descricao: string; qtd: number; valorUnitario: number },
  hoje: Dia,
): Fatura {
  return {
    id,
    vencimento: hoje,
    valor: r2(d.qtd * d.valorUnitario),
    tipo: "Equipamento",
    contrato: d.contrato,
    descricao: `${d.qtd}x ${d.descricao.trim()} (${money(d.valorUnitario)} cada)`,
    nova: true,
    qtd: d.qtd,
  };
}

// ---------------------------------------------------------------------------
// Proposta

export type Opcao = "parc" | "vista" | "custom";

export interface EntradaProposta {
  opcao: Opcao;
  /** Opção 1: entrada no PIX e quantidade de boletos */
  entrada: number;
  parcelas: number;
  /** Opção 3 (personalizada) */
  customTipo: "parc" | "quit";
  customEntrada: number;
  customParcelas: number;
  quitacao: number;
  motivo: string;
  /** Cliente atrasou acordo nos últimos meses (e a regra está ligada) */
  quebraRecente: boolean;
}

export interface ResultadoProposta {
  total: number;
  composicao: string;
  entradaMin: number;
  desconto: DescontoAVista;
  maxParcelas: number;
  /** Parcelas efetivas da opção escolhida (já limitadas ao máximo) */
  parcelas: number;
  valorParcela: number;
  plano: ParcelaPlano[];
  /** Problema que impede fechar; null = pode fechar */
  erro: string | null;
  /** A entrada ficou abaixo do mínimo: dá para virar proposta personalizada */
  podeConverter: boolean;
  dentroAlcada: boolean;
  alcadaTexto: string;
  vaiParaAprovacao: boolean;
  /** % de entrada (personalizada parcelada) ou de desconto (quitação) */
  pctPersonalizada: number;
  tipo: TipoAcordo;
  valorFinal: number;
  condicao: string;
  padrao: string;
  mensagem: string;
}

export function simularProposta(
  sel: FaturaCalculada[],
  hoje: Dia,
  r: Regras,
  e: EntradaProposta,
): ResultadoProposta {
  const total = somar(sel, "total");
  const desconto = descontoAVista(sel, r);
  const entradaMin = r2((total * r.entPct) / 100);
  const mx = maxParcelas(hoje, r);
  const limita = (n: number) => Math.max(1, Math.min(Math.floor(n) || 1, mx));

  let erro: string | null = sel.length === 0 ? "Selecione ao menos um débito." : null;
  let podeConverter = false;
  let dentroAlcada = true;
  let alcadaTexto = `Alçada do atendimento: entrada a partir de ${pct(r.alcEnt)} ou quitação com até ${pct(r.alcQuit)} de desconto.`;
  let pctPersonalizada = 0;
  let tipo: TipoAcordo;
  let valorFinal: number;
  let condicao: string;
  let padrao = "";
  let plano: ParcelaPlano[];
  let parcelas = 0;
  let valorParcela = 0;
  let mensagem: string;

  const exigeValor = (v: number, nome: string) => {
    if (!erro && !Number.isFinite(v)) erro = `Digite ${nome}.`;
  };

  if (e.opcao === "parc") {
    parcelas = limita(e.parcelas);
    exigeValor(e.entrada, "o valor da entrada");
    const entrada = r2(e.entrada || 0);
    if (!erro && entrada < entradaMin - 0.004) {
      erro = `Entrada abaixo do mínimo de ${pct(r.entPct)} (${money(entradaMin)}). Para aceitar menos, gere uma proposta personalizada.`;
      podeConverter = true;
    } else if (!erro && entrada >= total) {
      erro = `A entrada não pode ser igual ou maior que o total (${money(total)}).`;
    } else if (!erro && entrada < 0) {
      erro = "A entrada não pode ser negativa.";
    }
    const saldo = r2(total - entrada);
    valorParcela = r2(saldo / parcelas);
    plano = cronograma(hoje, r, { rotulo: "Entrada", valor: entrada }, parcelas, saldo);
    tipo = "PARCELADO";
    valorFinal = total;
    condicao = `Entrada ${money(entrada)} + ${parcelas}x ${money(valorParcela)}`;
    mensagem =
      `O valor total dos débitos é de ${money(total)}. Podemos realizar um parcelamento com entrada de ` +
      `${money(entrada)} no PIX mais ${parcelas}x parcelas de ${money(valorParcela)} no boleto. ` +
      `Para pagamento à vista com desconto, fica por ${money(desconto.valor)}.`;
  } else if (e.opcao === "vista") {
    plano = cronograma(hoje, r, { rotulo: "Pagamento único", valor: desconto.valor }, 0, 0);
    tipo = "A_VISTA";
    valorFinal = desconto.valor;
    condicao = `PIX à vista (${pct(desconto.pctEfetivo)} desc.)`;
    mensagem = `O valor total dos débitos é de ${money(total)}. Para pagamento à vista com desconto, fica por ${money(desconto.valor)} no PIX.`;
  } else {
    const quit = e.customTipo === "quit";
    if (quit) {
      exigeValor(e.quitacao, "o valor da quitação");
      const q = r2(e.quitacao || 0);
      pctPersonalizada = total ? (1 - q / total) * 100 : 0;
      if (!erro && (q <= 0 || q >= total)) erro = `O valor de quitação precisa ser maior que zero e menor que o total (${money(total)}).`;
      dentroAlcada = !e.quebraRecente && pctPersonalizada <= r.alcQuit + 0.001;
      plano = cronograma(hoje, r, { rotulo: "Pagamento único", valor: q }, 0, 0);
      tipo = "PERS_QUITACAO";
      valorFinal = q;
      condicao = `Quitação ${money(q)} no PIX`;
      padrao = `À vista ${money(desconto.valor)} (${pct(desconto.pctEfetivo)} desc.)`;
      mensagem = `O valor total dos débitos é de ${money(total)}. Para quitação, podemos fechar por ${money(q)} no PIX.`;
      alcadaTexto =
        `Desconto de ${pct(pctPersonalizada)}` +
        (dentroAlcada
          ? ` — dentro da alçada do atendimento (até ${pct(r.alcQuit)}): fecha na hora.`
          : ` — acima da alçada do atendimento (até ${pct(r.alcQuit)}): vai para o financeiro.`);
    } else {
      parcelas = limita(e.customParcelas);
      exigeValor(e.customEntrada, "o valor da entrada");
      const ent = r2(e.customEntrada || 0);
      pctPersonalizada = total ? (ent / total) * 100 : 0;
      if (!erro && (ent <= 0 || ent >= total)) erro = `A entrada precisa ser maior que zero e menor que o total (${money(total)}).`;
      dentroAlcada = !e.quebraRecente && pctPersonalizada >= r.alcEnt - 0.001;
      const saldo = r2(total - ent);
      valorParcela = r2(saldo / parcelas);
      plano = cronograma(hoje, r, { rotulo: "Entrada", valor: ent }, parcelas, saldo);
      tipo = "PERS_ENTRADA";
      valorFinal = total;
      condicao = `Entrada ${money(ent)} + ${parcelas}x ${money(valorParcela)}`;
      padrao = `Entrada mín. ${money(entradaMin)} (${pct(r.entPct)})`;
      mensagem =
        `O valor total dos débitos é de ${money(total)}. Podemos realizar um parcelamento com entrada de ` +
        `${money(ent)} no PIX mais ${parcelas}x parcelas de ${money(valorParcela)} no boleto.`;
      alcadaTexto =
        `Entrada de ${pct(pctPersonalizada)} do total` +
        (dentroAlcada
          ? ` — dentro da alçada do atendimento (a partir de ${pct(r.alcEnt)}): fecha na hora.`
          : ` — abaixo da alçada do atendimento (${pct(r.alcEnt)}): vai para o financeiro.`);
    }
    if (e.quebraRecente) {
      alcadaTexto = `Cliente teve parcela em atraso em acordo dos últimos ${r.histMeses} meses: proposta personalizada vai direto para o financeiro.`;
    }
    if (!erro && !e.motivo.trim()) {
      erro = "Escreva o motivo — ele fica no registro" + (dentroAlcada ? "." : " e o financeiro usa para decidir.");
    }
  }

  return {
    total,
    composicao: composicao(sel),
    entradaMin,
    desconto,
    maxParcelas: mx,
    parcelas,
    valorParcela,
    plano,
    erro,
    podeConverter,
    dentroAlcada,
    alcadaTexto,
    vaiParaAprovacao: e.opcao === "custom" && !dentroAlcada,
    pctPersonalizada,
    tipo,
    valorFinal,
    condicao,
    padrao,
    mensagem,
  };
}

/** Texto do limite de parcelas para mostrar na tela. */
export function textoLimiteParcelas(hoje: Dia, r: Regras): string {
  const mx = maxParcelas(hoje, r);
  const y = ano(hoje);
  if (r.modo === "livre") return "Sem limite de ano: até 12 parcelas.";
  if (r.modo === "dezembro" && mes(hoje) === 11)
    return `Dezembro: parcelamento abre em ${y + 1}, até ${mx} parcela(s), vencendo no último dia de cada mês.`;
  return `Parcelamento só até dezembro/${y}: no máximo ${mx} parcela(s), vencendo no último dia de cada mês.`;
}

/** Texto da tabela de desconto à vista para mostrar na tela. */
export function textoDesconto(d: DescontoAVista, hoje: Dia, r: Regras): string {
  const y = ano(hoje);
  const m = d.maisAntiga;
  return (
    `${pct(d.pctTabela)} sobre o total` +
    (m ? `, pela fatura mais antiga (${br(m.vencimento)}, ${m.idade === 0 ? "ano atual" : m.idade + (m.idade === 1 ? " ano" : " anos")})` : "") +
    (d.extras > 0 ? "; cobranças novas sem desconto" : "") +
    ` · tabela: ${y} ${r.desc0}% · ${y - 1} ${r.desc1}% · ${y - 2} ${r.desc2}% · ${y - 3} ${r.desc3}% · ${y - 4} ou antes ${r.desc4}%`
  );
}
