import { describe, expect, it } from "vitest";
import { REGRAS_PADRAO, lerRegras, type Regras } from "./config";
import {
  type EntradaProposta,
  type Fatura,
  calcularFatura,
  calcularFaturas,
  cobrancaEquipamento,
  cobrancaMultaFidelidade,
  cronograma,
  datasParcelas,
  descontoAVista,
  maxParcelas,
  multaFidelidade,
  simularProposta,
  somar,
  somenteCobrar,
  valorAtualizadoParcela,
} from "./calculo";
import { addDias, br, diffDias, ehDia, fimDoMes } from "./datas";
import { lerValor, money, r2 } from "./dinheiro";
import { mudancaAutomatica, statusAposPagamento } from "./situacao";
import { composicao } from "./status";

const R: Regras = { ...REGRAS_PADRAO };

const mens = (id: string, venc: string, valor = 139.9): Fatura => ({
  id,
  vencimento: venc,
  valor,
  tipo: "Mensalidade",
  contrato: "24018",
  descricao: "Mensalidade",
});

// Exemplo das telas da proposta: 3 mensalidades de R$ 139,90, atualizadas em 01/12/2026.
const EXEMPLO = [mens("a", "2026-09-10"), mens("b", "2026-10-10"), mens("c", "2026-11-10")];

const base: EntradaProposta = {
  opcao: "parc",
  entrada: 0,
  parcelas: 1,
  customTipo: "parc",
  customEntrada: 0,
  customParcelas: 1,
  quitacao: 0,
  motivo: "",
  quebraRecente: false,
};

describe("datas", () => {
  it("conta dias e soma dias sem depender de fuso", () => {
    expect(diffDias("2026-12-01", "2026-09-10")).toBe(82);
    expect(addDias("2026-12-30", 3)).toBe("2027-01-02");
    expect(fimDoMes(2027, 1)).toBe("2027-02-28");
    expect(fimDoMes(2026, 12)).toBe("2027-01-31");
    expect(br("2026-03-05")).toBe("05/03/2026");
  });
  it("valida datas", () => {
    expect(ehDia("2026-02-30")).toBe(false);
    expect(ehDia("2026-02-28")).toBe(true);
    expect(ehDia("28/02/2026")).toBe(false);
  });
});

describe("dinheiro", () => {
  it("lê valores digitados em português", () => {
    expect(lerValor("1.234,56")).toBe(1234.56);
    expect(lerValor("R$ 100")).toBe(100);
    expect(lerValor("150.5")).toBe(150.5);
    expect(Number.isNaN(lerValor(""))).toBe(true);
  });
  it("formata em reais", () => {
    expect(money(435.32)).toBe("R$ 435,32");
    expect(r2(0.1 + 0.2)).toBe(0.3);
  });
});

describe("encargos (tabela da Etapa 1 do protótipo)", () => {
  it("bate com os valores da tela: juros 1% a.m. proporcional + multa 2%", () => {
    const [a, b, c] = calcularFaturas(EXEMPLO, "2026-12-01", R);
    expect([a.dias, a.juros, a.multa, a.total]).toEqual([82, 3.82, 2.8, 146.52]);
    expect([b.dias, b.juros, b.multa, b.total]).toEqual([52, 2.42, 2.8, 145.12]);
    expect([c.dias, c.juros, c.multa, c.total]).toEqual([21, 0.98, 2.8, 143.68]);
  });
  it("totaliza R$ 435,32", () => {
    const sel = calcularFaturas(EXEMPLO, "2026-12-01", R);
    expect(somar(sel, "valor")).toBe(419.7);
    expect(somar(sel, "juros")).toBe(7.22);
    expect(somar(sel, "multa")).toBe(8.4);
    expect(somar(sel, "total")).toBe(435.32);
  });
  it("fatura que vence hoje não tem multa nem juros", () => {
    const f = calcularFatura(mens("x", "2026-12-01"), "2026-12-01", R);
    expect([f.dias, f.juros, f.multa, f.total]).toEqual([0, 0, 0, 139.9]);
  });
  it("cobrança nova não tem encargos", () => {
    const f = calcularFatura({ ...mens("x", "2026-01-01"), nova: true }, "2026-12-01", R);
    expect(f.total).toBe(139.9);
  });
});

describe("desconto à vista", () => {
  it("usa o % pelo ano da fatura mais antiga", () => {
    const hoje = "2026-12-01";
    expect(descontoAVista(calcularFaturas(EXEMPLO, hoje, R), R).pctTabela).toBe(10);
    const velhas = calcularFaturas([mens("v", "2024-11-10", 119.9), mens("n", "2026-07-10")], hoje, R);
    expect(descontoAVista(velhas, R).pctTabela).toBe(30);
  });
  it("não dá desconto em cobrança nova", () => {
    const sel = calcularFaturas([mens("a", "2026-11-10", 100), { ...mens("e", "2026-12-01", 540), nova: true }], "2026-12-01", R);
    const d = descontoAVista(sel, R);
    expect(d.extras).toBe(540);
    expect(d.valor).toBe(r2(sel[0].total * 0.9 + 540));
  });
});

describe("parcelas até dezembro", () => {
  it("em dezembro, regra 'ano' permite só 1 parcela", () => {
    expect(maxParcelas("2026-12-02", R)).toBe(1);
    expect(datasParcelas("2026-12-02", R, 1)).toEqual(["2026-12-31"]);
  });
  it("em março permite até 10, vencendo no último dia de cada mês", () => {
    expect(maxParcelas("2026-03-15", R)).toBe(10);
    expect(datasParcelas("2026-03-15", R, 3)).toEqual(["2026-03-31", "2026-04-30", "2026-05-31"]);
  });
  it("regra 'dezembro' abre o ano seguinte", () => {
    const rd: Regras = { ...R, modo: "dezembro", dezMeses: 3 };
    expect(maxParcelas("2026-12-02", rd)).toBe(3);
    expect(datasParcelas("2026-12-02", rd, 3)).toEqual(["2027-01-31", "2027-02-28", "2027-03-31"]);
  });
  it("regra 'livre' vai até 12", () => {
    expect(maxParcelas("2026-12-02", { ...R, modo: "livre" })).toBe(12);
  });
  it("a soma das parcelas bate com o saldo, sem sobrar centavo", () => {
    const p = cronograma("2026-03-15", R, { rotulo: "Entrada", valor: 100 }, 3, 100);
    expect(p.map((x) => x.valor)).toEqual([100, 33.33, 33.33, 33.34]);
    expect(p[0]).toMatchObject({ vencimento: "2026-03-18", forma: "PIX", entrada: true });
  });
});

describe("proposta", () => {
  const hoje = "2026-12-01";
  const sel = calcularFaturas(EXEMPLO, hoje, R);

  it("opção 1 com a mensagem no modelo padrão", () => {
    const r = simularProposta(sel, hoje, R, { ...base, entrada: 217.66 });
    expect(r.erro).toBeNull();
    expect(r.entradaMin).toBe(217.66);
    expect(r.parcelas).toBe(1);
    expect(r.valorParcela).toBe(217.66);
    expect(r.mensagem).toBe(
      "O valor total dos débitos é de R$ 435,32. Podemos realizar um parcelamento com entrada de R$ 217,66 no PIX " +
        "mais 1x parcelas de R$ 217,66 no boleto. Para pagamento à vista com desconto, fica por R$ 391,79.",
    );
    expect(r.plano.map((p) => p.vencimento)).toEqual(["2026-12-04", "2026-12-31"]);
  });

  it("entrada abaixo do mínimo não fecha e oferece personalizada", () => {
    const r = simularProposta(sel, hoje, R, { ...base, entrada: 100 });
    expect(r.erro).toMatch(/abaixo do mínimo/);
    expect(r.podeConverter).toBe(true);
  });

  it("entrada maior que o total não fecha", () => {
    expect(simularProposta(sel, hoje, R, { ...base, entrada: 500 }).erro).toMatch(/maior que o total/);
  });

  it("limita a quantidade de parcelas ao máximo da regra", () => {
    expect(simularProposta(sel, hoje, R, { ...base, entrada: 300, parcelas: 6 }).parcelas).toBe(1);
  });

  it("à vista aplica o desconto", () => {
    const r = simularProposta(sel, hoje, R, { ...base, opcao: "vista" });
    expect(r.valorFinal).toBe(391.79);
    expect(r.plano).toHaveLength(1);
  });

  it("personalizada: entrada ≥ 40% fecha na alçada; abaixo vai para aprovação", () => {
    const ok = simularProposta(sel, hoje, R, { ...base, opcao: "custom", customEntrada: 180, motivo: "x" });
    expect(ok.erro).toBeNull();
    expect(ok.vaiParaAprovacao).toBe(false);
    const baixa = simularProposta(sel, hoje, R, { ...base, opcao: "custom", customEntrada: 100, motivo: "x" });
    expect(baixa.vaiParaAprovacao).toBe(true);
  });

  it("personalizada exige motivo", () => {
    const r = simularProposta(sel, hoje, R, { ...base, opcao: "custom", customEntrada: 180 });
    expect(r.erro).toMatch(/motivo/);
  });

  it("quitação: até 15% de desconto fecha; acima vai para aprovação", () => {
    const q = (v: number) => simularProposta(sel, hoje, R, { ...base, opcao: "custom", customTipo: "quit", quitacao: v, motivo: "x" });
    expect(q(380).vaiParaAprovacao).toBe(false);
    expect(q(350).vaiParaAprovacao).toBe(true);
  });

  it("quebra recente manda qualquer personalizada para o financeiro", () => {
    const r = simularProposta(sel, hoje, R, { ...base, opcao: "custom", customEntrada: 400, motivo: "x", quebraRecente: true });
    expect(r.vaiParaAprovacao).toBe(true);
  });
});

describe("uma fatura pequena", () => {
  it("só cobra, não negocia", () => {
    expect(somenteCobrar(calcularFaturas([mens("a", "2026-11-20")], "2026-12-01", R), R)).toBe(true);
    expect(somenteCobrar(calcularFaturas(EXEMPLO, "2026-12-01", R), R)).toBe(false);
  });
});

describe("situação automática", () => {
  const parcelas = [
    { rotulo: "Entrada", vencimento: "2026-12-04", entrada: true, pagoEm: null },
    { rotulo: "1/1", vencimento: "2026-12-31", entrada: false, pagoEm: null },
  ];
  it("entrada não paga depois do prazo: expira", () => {
    expect(mudancaAutomatica({ status: "Ativo", parcelas }, "2026-12-04")).toBeNull();
    expect(mudancaAutomatica({ status: "Ativo", parcelas }, "2026-12-05")?.status).toBe("Expirada");
  });
  it("parcela vencida: entra em atraso", () => {
    const pagas = [{ ...parcelas[0], pagoEm: "2026-12-03" }, parcelas[1]];
    expect(mudancaAutomatica({ status: "Ativo", parcelas: pagas }, "2027-01-01")).toMatchObject({ status: "Em atraso", atrasoEm: "2027-01-01" });
  });
  it("pagando tudo: quitado", () => {
    const todas = parcelas.map((p) => ({ ...p, pagoEm: "2026-12-03" }));
    expect(statusAposPagamento("Ativo", todas, "2026-12-03").status).toBe("Quitado");
  });
  it("parcela em atraso é atualizada com multa e juros", () => {
    expect(valorAtualizadoParcela({ valor: 100, vencimento: "2026-11-01", pagoEm: null }, "2026-12-01", R)).toBe(103);
  });
});

describe("outros", () => {
  it("composição dos débitos", () => {
    expect(composicao([{ tipo: "Mensalidade" }, { tipo: "Mensalidade" }, { tipo: "TX de Serviço" }])).toBe("2 Mensalidades, 1 TX de Serviço");
  });
  it("regras salvas incompletas completam com o padrão", () => {
    expect(lerRegras('{"juros":2}')).toEqual({ ...REGRAS_PADRAO, juros: 2 });
    expect(lerRegras("lixo")).toEqual(REGRAS_PADRAO);
  });
});

// ---------------------------------------------------------------------------
// Casos de teste da especificação (docs/01-regras-de-negocio.md, item 14):
// hoje = 02/12/2026, tabela de desconto 10/20/30/40.
describe("casos da especificação (02/12/2026)", () => {
  const H = "2026-12-02";

  it("Caso A — 3 mensalidades de R$ 139,90", () => {
    const fs = calcularFaturas(EXEMPLO, H, R);
    expect(fs.map((f) => [f.dias, f.juros, f.multa, f.total])).toEqual([
      [83, 3.87, 2.8, 146.57],
      [53, 2.47, 2.8, 145.17],
      [22, 1.03, 2.8, 143.73],
    ]);
    expect(somar(fs, "total")).toBe(435.47);
    const d = descontoAVista(fs, R);
    expect(d.pctTabela).toBe(10);
    expect(d.valor).toBe(391.92);
    const p = simularProposta(fs, H, R, { ...base, entrada: 217.74 });
    expect(p.entradaMin).toBe(217.74);
    expect(p.maxParcelas).toBe(1);
    expect(p.plano[1].vencimento).toBe("2026-12-31");
  });

  it("Caso B — débitos de vários anos", () => {
    const lista: Fatura[] = [
      mens("1", "2024-11-10", 119.9),
      mens("2", "2025-03-31", 200),
      mens("3", "2025-06-10", 119.9),
      mens("4", "2025-12-10", 129.9),
      mens("5", "2026-07-10", 139.9),
    ];
    const fs = calcularFaturas(lista, H, R);
    expect(fs.map((f) => [f.dias, f.juros, f.multa, f.total])).toEqual([
      [752, 30.05, 2.4, 152.35],
      [611, 40.73, 4, 244.73],
      [540, 21.58, 2.4, 143.88],
      [357, 15.46, 2.6, 147.96],
      [145, 6.76, 2.8, 149.46],
    ]);
    expect(somar(fs, "total")).toBe(838.38);
    const d = descontoAVista(fs, R);
    expect(d.pctTabela).toBe(30);
    expect(d.valor).toBe(586.87);
    expect(simularProposta(fs, H, R, base).entradaMin).toBe(419.19);
    // Sem a de 2024, a mais antiga passa a ser de 2025 → 20%.
    expect(descontoAVista(fs.slice(1), R).pctTabela).toBe(20);
  });

  it("Caso C — 1 fatura só, até R$ 300: bloqueia negociação", () => {
    const fs = calcularFaturas([mens("u", "2026-11-20")], H, R);
    expect([fs[0].dias, fs[0].juros, fs[0].multa, fs[0].total]).toEqual([12, 0.56, 2.8, 143.26]);
    expect(somenteCobrar(fs, R)).toBe(true);
    // Com uma cobrança nova junto, deixa de ser "1 fatura".
    const equip = cobrancaEquipamento("e", { contrato: "24018", descricao: "Roteador", qtd: 1, valorUnitario: 540 }, H);
    expect(somenteCobrar(calcularFaturas([mens("u", "2026-11-20"), equip], H, R), R)).toBe(false);
  });

  it("Caso D — multa fidelidade", () => {
    const ct = { numero: "24390", ativacao: "2026-05-10", fidelidadeMeses: 12, mensalidade: 99.9 };
    const f = multaFidelidade(ct, H, R);
    expect([f.cumpridos, f.restantes, f.soma, f.valor, f.fim]).toEqual([6, 6, 599.4, 239.76, "2027-05-10"]);
    expect(cobrancaMultaFidelidade("m", ct, H, R)).toMatchObject({ tipo: "Multa fidelidade", valor: 239.76, nova: true });
    const fora = multaFidelidade({ ...ct, ativacao: "2025-09-15" }, H, R);
    expect([fora.cumpridos, fora.valor]).toEqual([14, 0]);
    expect(cobrancaMultaFidelidade("m", { ...ct, ativacao: "2025-09-15" }, H, R)).toBeNull();
    // O mês só conta quando chega o mesmo dia da ativação.
    expect(multaFidelidade({ ...ct, ativacao: "2026-05-03" }, H, R).cumpridos).toBe(6);
    expect(multaFidelidade({ ...ct, ativacao: "2026-05-20" }, H, R).cumpridos).toBe(6);
    expect(multaFidelidade({ ...ct, ativacao: "2026-06-03" }, H, R).cumpridos).toBe(5);
  });

  it("tabela de 5 faixas: 2026 10% · 2025 20% · 2024 30% · 2023 40% · 2022 ou antes 50%", () => {
    const pctDe = (venc: string) => descontoAVista(calcularFaturas([mens("x", venc)], H, R), R).pctTabela;
    expect(["2026-01-10", "2025-01-10", "2024-01-10", "2023-01-10", "2022-01-10", "2019-01-10"].map(pctDe)).toEqual([10, 20, 30, 40, 50, 50]);
  });

  it("Caso F — cliente da planilha de 03/12/2026 (5 faturas de 2022)", () => {
    const fs = calcularFaturas(
      [mens("1", "2022-11-27", 250), mens("2", "2022-10-17", 19.97), mens("3", "2022-09-15", 119.9), mens("4", "2022-08-15", 119.9), mens("5", "2022-07-15", 119.9)],
      "2026-12-03",
      R,
    );
    expect(fs.map((f) => [f.dias, f.juros, f.multa, f.total])).toEqual([
      [1602, 64.03, 2.4, 186.33],
      [1571, 62.79, 2.4, 185.09],
      [1540, 61.55, 2.4, 183.85],
      [1508, 10.04, 0.4, 30.41],
      [1467, 122.25, 5, 377.25],
    ]);
    expect([somar(fs, "valor"), somar(fs, "juros"), somar(fs, "multa"), somar(fs, "total")]).toEqual([629.67, 320.66, 12.6, 962.93]);
    const d = descontoAVista(fs, R);
    expect([d.pctTabela, d.valor]).toEqual([50, 481.47]);
    const p = simularProposta(fs, "2026-12-03", R, { ...base, entrada: 481.47 });
    expect([p.entradaMin, p.maxParcelas, p.valorParcela, p.erro]).toEqual([481.47, 1, 481.46, null]);
  });

  it("Caso G — 4 mensalidades de R$ 139,90 de 2026 (03/12/2026)", () => {
    const fs = calcularFaturas([mens("1", "2026-11-10"), mens("2", "2026-10-13"), mens("3", "2026-09-10"), mens("4", "2026-08-10")], "2026-12-03", R);
    expect(fs.map((f) => [f.dias, f.juros, f.multa, f.total])).toEqual([
      [115, 5.36, 2.8, 148.06],
      [84, 3.92, 2.8, 146.62],
      [51, 2.38, 2.8, 145.08],
      [23, 1.07, 2.8, 143.77],
    ]);
    expect([somar(fs, "valor"), somar(fs, "juros"), somar(fs, "multa"), somar(fs, "total")]).toEqual([559.6, 12.73, 11.2, 583.53]);
    const d = descontoAVista(fs, R);
    expect([d.pctTabela, d.valor]).toEqual([10, 525.18]);
    const p = simularProposta(fs, "2026-12-03", R, { ...base, entrada: 291.77 });
    expect([p.entradaMin, p.valorParcela, p.erro]).toEqual([291.77, 291.76, null]);
    // Contrato ativado em 10/03/2026: 8 meses cumpridos, faltam 4 → 4 × 139,90 × 40%.
    const ct = { numero: "21980", ativacao: "2026-03-10", fidelidadeMeses: 12, mensalidade: 139.9 };
    expect(multaFidelidade(ct, "2026-12-03", R).valor).toBe(223.84);
  });

  it("Caso E — parcela de acordo em atraso", () => {
    expect(valorAtualizadoParcela({ valor: 97.48, vencimento: "2026-11-25", pagoEm: null }, H, R)).toBe(99.66);
  });

  it("equipamento: quantidade × valor, sem encargos e sem desconto", () => {
    const e = cobrancaEquipamento("e", { contrato: "24018", descricao: "ONU", qtd: 2, valorUnitario: 540 }, H);
    expect(e).toMatchObject({ valor: 1080, tipo: "Equipamento", qtd: 2 });
    const fs = calcularFaturas([mens("a", "2026-09-10"), e], H, R);
    expect(fs.find((f) => f.id === "e")).toMatchObject({ juros: 0, multa: 0, total: 1080 });
    const d = descontoAVista(fs, R);
    expect(d.valor).toBe(r2(146.57 * 0.9 + 1080));
    expect(composicao(fs)).toBe("1 Mensalidade, 2 Equipamentos");
  });
});
