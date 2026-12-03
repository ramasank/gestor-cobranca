import type { Fatura } from "@/lib/regras/calculo";

export interface ContratoIxc {
  numero: string;
  plano: string;
  /** Apelido do endereço: "Residência", "Matriz"... */
  local: string;
  /** Data de ativação AAAA-MM-DD */
  ativacao: string;
  fidelidadeMeses: number;
  mensalidade: number;
}

export interface ClienteIxc {
  id: string;
  nome: string;
  /** CPF ou CNPJ formatado */
  documento: string;
  telefone: string;
  contratos: ContratoIxc[];
  /** Acesso bloqueado por inadimplência */
  bloqueado: boolean;
}

/** Fatura em aberto, já no formato das regras de cálculo. */
export type FaturaIxc = Fatura;

export interface CobrancaGerada {
  /** Id da cobrança no IXC, quando a integração real gerou */
  ixcId: string | null;
  simulado: boolean;
}

/**
 * Tudo o que o gestor precisa do IXC. Existe uma versão de demonstração
 * (dados do protótipo) e a versão real, que só roda no servidor.
 */
export interface Ixc {
  readonly modo: "demo" | "real";
  /** Busca por CPF/CNPJ (só dígitos). null = não encontrado. */
  buscarCliente(documento: string): Promise<ClienteIxc | null>;
  clientePorId(id: string): Promise<ClienteIxc | null>;
  faturasAbertas(clienteId: string): Promise<FaturaIxc[]>;
  /** Clientes com fatura vencida em aberto, com essas faturas (fila de inadimplentes). */
  listarDevedores(hoje: string): Promise<{ cliente: ClienteIxc; faturas: FaturaIxc[] }[]>;
  gerarCobranca(dados: {
    clienteId: string;
    valor: number;
    vencimento: string;
    forma: "PIX" | "Boleto";
    descricao: string;
  }): Promise<CobrancaGerada>;
  liberarAcesso(clienteId: string): Promise<{ simulado: boolean }>;
}

export class IxcErro extends Error {}
