/**
 * IXC de demonstração: os mesmos clientes do protótipo aprovado.
 * Serve para treinar a equipe e testar sem tocar na base real.
 */
import type { TipoDebito } from "@/lib/regras/status";
import { soDigitos } from "@/lib/regras/dinheiro";
import type { ClienteIxc, FaturaIxc, Ixc } from "./tipos";

type F = [venc: string, valor: number, tipo: TipoDebito, contrato: string | null, descricao: string];

const M: TipoDebito = "Mensalidade";
const TX: TipoDebito = "TX de Serviço";
const AC: TipoDebito = "Acordo anterior";

const ct = (numero: string, ativacao: string, mensalidade: number, plano: string, local: string) => ({
  numero,
  ativacao,
  fidelidadeMeses: 12,
  mensalidade,
  plano,
  local,
});

const BASE: { cliente: ClienteIxc; faturas: F[] }[] = [
  {
    cliente: {
      id: "c1", nome: "Ana Souza", documento: "123.456.789-09", telefone: "(51) 99812-3401", bloqueado: false,
      contratos: [ct("24018", "2025-09-15", 139.9, "Fibra 600 Mega", "Residência"), ct("24390", "2026-05-10", 99.9, "Fibra 300 Mega", "Casa de praia")],
    },
    faturas: [
      ["2026-09-10", 139.9, M, "24018", "Mensalidade set/2026"],
      ["2026-10-10", 139.9, M, "24018", "Mensalidade out/2026"],
      ["2026-11-10", 139.9, M, "24018", "Mensalidade nov/2026"],
      ["2026-10-20", 80, TX, "24390", "Mudança de endereço"],
      ["2026-11-10", 99.9, M, "24390", "Mensalidade nov/2026"],
      ["2026-08-31", 120, AC, null, "Parcela 2/3 do acordo NG-2026-0611"],
    ],
  },
  {
    cliente: {
      id: "c2", nome: "Carlos Lima", documento: "987.654.321-00", telefone: "(51) 98455-2210", bloqueado: true,
      contratos: [ct("24102", "2026-02-01", 99.9, "Fibra 400 Mega", "Residência")],
    },
    faturas: [
      ["2026-10-15", 99.9, M, "24102", "Mensalidade out/2026"],
      ["2026-11-15", 99.9, M, "24102", "Mensalidade nov/2026"],
      ["2026-11-05", 60, TX, null, "Visita técnica improcedente"],
    ],
  },
  {
    cliente: {
      id: "c3", nome: "Empresa Exemplo Ltda", documento: "12.345.678/0001-90", telefone: "(51) 3344-9000", bloqueado: false,
      contratos: [ct("30077", "2025-03-01", 450, "Link dedicado 200 Mega", "Matriz"), ct("30078", "2026-01-10", 189.9, "PABX virtual", "Matriz")],
    },
    faturas: [
      ["2026-08-05", 450, M, "30077", "Mensalidade ago/2026"],
      ["2026-09-05", 450, M, "30077", "Mensalidade set/2026"],
      ["2026-09-05", 150, TX, "30077", "Configuração de IP fixo"],
      ["2026-10-05", 450, M, "30077", "Mensalidade out/2026"],
      ["2026-11-05", 450, M, "30077", "Mensalidade nov/2026"],
      ["2026-10-05", 189.9, M, "30078", "Mensalidade out/2026"],
      ["2026-11-05", 189.9, M, "30078", "Mensalidade nov/2026"],
    ],
  },
  {
    cliente: {
      id: "c4", nome: "Marcos Pereira", documento: "111.444.777-35", telefone: "(51) 99123-7788", bloqueado: true,
      contratos: [ct("21533", "2023-08-20", 139.9, "Fibra 300 Mega", "Residência")],
    },
    faturas: [
      ["2024-11-10", 119.9, M, "21533", "Mensalidade nov/2024"],
      ["2025-06-10", 119.9, M, "21533", "Mensalidade jun/2025"],
      ["2025-12-10", 129.9, M, "21533", "Mensalidade dez/2025"],
      ["2026-07-10", 139.9, M, "21533", "Mensalidade jul/2026"],
      ["2025-03-31", 200, AC, null, "Parcela 3/4 do acordo NG-2025-0217"],
    ],
  },
  {
    cliente: {
      id: "c5", nome: "Joana Ribeiro", documento: "222.333.444-05", telefone: "(51) 98777-1203", bloqueado: true,
      contratos: [ct("22810", "2026-03-05", 119.9, "Fibra 500 Mega", "Residência")],
    },
    faturas: [
      ["2026-06-15", 119.9, M, "22810", "Mensalidade jun/2026"],
      ["2026-07-15", 119.9, M, "22810", "Mensalidade jul/2026"],
      ["2026-08-15", 119.9, M, "22810", "Mensalidade ago/2026"],
    ],
  },
  {
    cliente: {
      id: "c6", nome: "Padaria Sol Nascente ME", documento: "23.456.789/0001-01", telefone: "(51) 3221-4455", bloqueado: false,
      contratos: [ct("31204", "2025-12-15", 249.9, "Fibra Empresa 300 Mega + IP fixo", "Loja")],
    },
    faturas: [
      ["2026-10-20", 249.9, M, "31204", "Mensalidade out/2026"],
      ["2026-11-20", 249.9, M, "31204", "Mensalidade nov/2026"],
      ["2026-11-12", 120, TX, "31204", "Troca de roteador (mau uso)"],
    ],
  },
  {
    cliente: {
      id: "c7", nome: "Pedro Henrique Alves", documento: "333.222.111-00", telefone: "(51) 99654-3321", bloqueado: false,
      contratos: [ct("25507", "2025-04-02", 139.9, "Fibra 600 Mega", "Residência")],
    },
    faturas: [["2026-11-20", 139.9, M, "25507", "Mensalidade nov/2026"]],
  },
  {
    cliente: {
      id: "c8", nome: "Condomínio Jardim das Flores", documento: "34.567.890/0001-12", telefone: "(51) 3366-1020", bloqueado: false,
      contratos: [ct("30455", "2026-06-01", 299.9, "Link dedicado 100 Mega", "Portaria")],
    },
    faturas: [
      ["2026-09-01", 299.9, M, "30455", "Mensalidade set/2026"],
      ["2026-10-01", 299.9, M, "30455", "Mensalidade out/2026"],
      ["2026-11-01", 299.9, M, "30455", "Mensalidade nov/2026"],
    ],
  },
  {
    // Mesmos débitos da simulação da planilha de 03/12/2026 (5 faturas de 2022 → desconto de 50%).
    cliente: {
      id: "c9", nome: "Cliente Teste Planilha", documento: "444.555.666-77", telefone: "(51) 99000-2022", bloqueado: true,
      contratos: [ct("20314", "2021-03-15", 119.9, "Fibra 300 Mega", "Residência")],
    },
    faturas: [
      ["2022-07-15", 119.9, M, "20314", "Mensalidade jul/2022"],
      ["2022-08-15", 119.9, M, "20314", "Mensalidade ago/2022"],
      ["2022-09-15", 119.9, M, "20314", "Mensalidade set/2022"],
      ["2022-10-17", 19.97, TX, null, "Taxa de serviço"],
      ["2022-11-27", 250, TX, "20314", "Taxa de serviço"],
    ],
  },
  {
    // 4 mensalidades de R$ 139,90 de 2026 (desconto à vista de 10%).
    cliente: {
      id: "c10", nome: "Cliente Teste Mensalidades", documento: "555.666.777-88", telefone: "(51) 99000-2026", bloqueado: false,
      contratos: [ct("21980", "2026-03-10", 139.9, "Fibra 600 Mega", "Residência")],
    },
    faturas: [
      ["2026-08-10", 139.9, M, "21980", "Mensalidade ago/2026"],
      ["2026-09-10", 139.9, M, "21980", "Mensalidade set/2026"],
      ["2026-10-13", 139.9, M, "21980", "Mensalidade out/2026"],
      ["2026-11-10", 139.9, M, "21980", "Mensalidade nov/2026"],
    ],
  },
];

function faturasDe(b: (typeof BASE)[number]): FaturaIxc[] {
  return b.faturas.map(([vencimento, valor, tipo, contrato, descricao], i) => ({
    id: `${b.cliente.id}-${i}`,
    vencimento,
    valor,
    tipo,
    contrato,
    descricao,
  }));
}

export const ixcDemo: Ixc = {
  modo: "demo",
  async buscarCliente(documento) {
    const d = soDigitos(documento);
    return BASE.find((b) => soDigitos(b.cliente.documento) === d)?.cliente ?? null;
  },
  async clientePorId(id) {
    return BASE.find((b) => b.cliente.id === id)?.cliente ?? null;
  },
  async faturasAbertas(clienteId): Promise<FaturaIxc[]> {
    const b = BASE.find((x) => x.cliente.id === clienteId);
    return b ? faturasDe(b) : [];
  },
  async listarDevedores(hoje) {
    return BASE.map((b) => ({ cliente: b.cliente, faturas: faturasDe(b).filter((f) => f.vencimento < hoje) })).filter(
      (x) => x.faturas.length > 0,
    );
  },
  async gerarCobranca() {
    return { ixcId: null, simulado: true };
  },
  async liberarAcesso() {
    return { simulado: true };
  },
};
