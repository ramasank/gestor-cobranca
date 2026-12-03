/**
 * Mudanças automáticas de situação de um acordo, conforme o dia de hoje
 * (equivalente à "varredura" do protótipo).
 */
import type { Dia } from "./datas";
import { br, diffDias } from "./datas";
import type { Status } from "./status";

export interface ParcelaSituacao {
  rotulo: string;
  vencimento: Dia;
  entrada: boolean;
  pagoEm: Dia | null;
}

export interface MudancaAutomatica {
  status: Status;
  atrasoEm?: Dia;
  acao: string;
  detalhe: string;
}

/**
 * - Entrada (ou pagamento único) não paga depois do vencimento → "Expirada".
 * - Alguma parcela não paga depois do vencimento → "Em atraso"
 *   (segue cobrada com juros e multa; não há taxa de quebra).
 */
export function mudancaAutomatica(
  acordo: { status: string; parcelas: ParcelaSituacao[] },
  hoje: Dia,
): MudancaAutomatica | null {
  if (acordo.status !== "Ativo" && acordo.status !== "Em atraso") return null;

  const ent = acordo.parcelas.find((p) => p.entrada);
  if (ent && !ent.pagoEm && diffDias(hoje, ent.vencimento) > 0) {
    return {
      status: "Expirada",
      acao: "Proposta expirou",
      detalhe:
        (ent.rotulo === "Entrada" ? "entrada não paga" : "pagamento não feito") +
        ` até ${br(ent.vencimento)} — refazer com juros atualizados`,
    };
  }

  const atrasada = acordo.parcelas.find((p) => !p.pagoEm && diffDias(hoje, p.vencimento) > 0);
  if (atrasada && acordo.status === "Ativo") {
    return {
      status: "Em atraso",
      atrasoEm: hoje,
      acao: "Parcela entrou em atraso",
      detalhe: `parcela ${atrasada.rotulo} venceu em ${br(atrasada.vencimento)} · segue cobrada com juros e multa, sem taxa de quebra`,
    };
  }
  return null;
}

/** Situação depois de registrar um pagamento. */
export function statusAposPagamento(
  status: string,
  parcelas: ParcelaSituacao[],
  hoje: Dia,
): { status: string; eventos: { acao: string; detalhe: string }[] } {
  const eventos: { acao: string; detalhe: string }[] = [];
  let novo = status;
  if (novo === "Em atraso" && !parcelas.some((p) => !p.pagoEm && diffDias(hoje, p.vencimento) > 0)) {
    novo = "Ativo";
    eventos.push({ acao: "Atraso regularizado", detalhe: "" });
  }
  if (parcelas.every((p) => p.pagoEm)) {
    novo = "Quitado";
    eventos.push({ acao: "Acordo quitado", detalhe: "todas as parcelas pagas" });
  }
  return { status: novo, eventos };
}
