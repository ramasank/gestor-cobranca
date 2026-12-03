import "server-only";
/**
 * Integração com a API do IXC Soft (webservice v1). Só roda no servidor:
 * o token nunca vai para o navegador.
 *
 * ATENÇÃO: os nomes de campos abaixo seguem a documentação pública do IXC,
 * mas ainda precisam ser conferidos na base da Tri antes de ligar IXC_MODO=real.
 * Por segurança, só as LEITURAS estão implementadas. Gerar cobrança e liberar
 * acesso de verdade continuam bloqueados até serem testados com o financeiro.
 */
import { soDigitos } from "@/lib/regras/dinheiro";
import type { TipoDebito } from "@/lib/regras/status";
import { type ClienteIxc, type ContratoIxc, type FaturaIxc, type Ixc, IxcErro } from "./tipos";

interface Registro {
  [campo: string]: string | undefined;
}

function config() {
  const url = process.env.IXC_URL?.replace(/\/+$/, "");
  const token = process.env.IXC_TOKEN;
  if (!url || !token) throw new IxcErro("Integração com o IXC não configurada (IXC_URL e IXC_TOKEN).");
  return { url, token };
}

async function listar(tabela: string, qtype: string, query: string, oper = "=", rp = 200): Promise<Registro[]> {
  const { url, token } = config();
  const resp = await fetch(`${url}/webservice/v1/${tabela}`, {
    method: "POST",
    headers: {
      Authorization: "Basic " + Buffer.from(token).toString("base64"),
      "Content-Type": "application/json",
      ixcsoft: "listar",
    },
    body: JSON.stringify({ qtype, query, oper, page: "1", rp: String(rp), sortname: qtype, sortorder: "asc" }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!resp.ok) throw new IxcErro(`IXC respondeu ${resp.status} ao consultar ${tabela}.`);
  const json = (await resp.json()) as { registros?: Registro[]; type?: string; message?: string };
  if (json.type === "error") throw new IxcErro(`IXC: ${json.message ?? "erro ao consultar " + tabela}`);
  return json.registros ?? [];
}

function formatarDoc(d: string): string {
  if (d.length === 11) return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  if (d.length === 14) return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  return d;
}

/** status_internet do contrato: A = ativo; CM/CA/FA = bloqueado. */
const BLOQUEADO = new Set(["CM", "CA", "FA"]);

async function montarCliente(r: Registro): Promise<ClienteIxc> {
  const contratos = await listar("cliente_contrato", "cliente_contrato.id_cliente", r.id ?? "");
  return {
    id: r.id ?? "",
    nome: r.razao ?? r.fantasia ?? "",
    documento: r.cnpj_cpf ?? "",
    telefone: r.telefone_celular || r.fone || r.whatsapp || "",
    bloqueado: contratos.some((c) => BLOQUEADO.has(c.status_internet ?? "")),
    contratos: contratos.map(
      (c): ContratoIxc => ({
        numero: c.id ?? "",
        plano: c.contrato ?? "",
        local: c.endereco ?? "",
        ativacao: c.data_ativacao ?? "",
        fidelidadeMeses: Number(c.fidelidade ?? 0) || 0,
        mensalidade: Number(c.valor_unitario ?? c.taxa_instalacao ?? 0) || 0,
      }),
    ),
  };
}

function tipoDaFatura(r: Registro): TipoDebito {
  const t = `${r.obs ?? ""} ${r.tipo_recebimento ?? ""}`.toLowerCase();
  if (t.includes("acordo")) return "Acordo anterior";
  if (t.includes("taxa") || t.includes("serviço") || t.includes("servico")) return "TX de Serviço";
  return "Mensalidade";
}

function paraFatura(r: Registro): FaturaIxc {
  return {
    id: r.id ?? "",
    vencimento: r.data_vencimento ?? "",
    valor: Number(r.valor_aberto ?? r.valor ?? 0),
    tipo: tipoDaFatura(r),
    contrato: r.id_contrato && r.id_contrato !== "0" ? r.id_contrato : null,
    descricao: r.obs || `Fatura ${r.id}`,
  };
}

export const ixcReal: Ixc = {
  modo: "real",
  async buscarCliente(documento) {
    const d = soDigitos(documento);
    // A base guarda o documento com pontuação na maioria dos cadastros; tenta os dois formatos.
    let regs = await listar("cliente", "cliente.cnpj_cpf", formatarDoc(d));
    if (!regs.length) regs = await listar("cliente", "cliente.cnpj_cpf", d);
    const r = regs.find((x) => soDigitos(x.cnpj_cpf ?? "") === d);
    return r ? montarCliente(r) : null;
  },
  async clientePorId(id) {
    const regs = await listar("cliente", "cliente.id", id);
    return regs[0] ? montarCliente(regs[0]) : null;
  },
  async faturasAbertas(clienteId): Promise<FaturaIxc[]> {
    const regs = await listar("fn_areceber", "fn_areceber.id_cliente", clienteId);
    return regs.filter((r) => r.status === "A").map(paraFatura);
  },
  async listarDevedores(hoje) {
    // Faturas em aberto já vencidas, agrupadas por cliente. Limitado a 1000
    // faturas e 200 clientes por consulta: conferir volume na base da Tri.
    const regs = await listar("fn_areceber", "fn_areceber.data_vencimento", hoje, "<", 1000);
    const porCliente = new Map<string, FaturaIxc[]>();
    for (const r of regs) {
      if (r.status !== "A" || !r.id_cliente) continue;
      const l = porCliente.get(r.id_cliente) ?? [];
      l.push(paraFatura(r));
      porCliente.set(r.id_cliente, l);
    }
    const ids = [...porCliente.keys()].slice(0, 200);
    const clientes = await Promise.all(ids.map((id) => this.clientePorId(id)));
    return clientes.flatMap((c) => (c ? [{ cliente: c, faturas: porCliente.get(c.id) ?? [] }] : []));
  },
  async gerarCobranca() {
    throw new IxcErro("Gerar cobrança no IXC real ainda não foi liberado. Use IXC_MODO=demo até a homologação.");
  },
  async liberarAcesso() {
    throw new IxcErro("Liberar acesso no IXC real ainda não foi liberado. Use IXC_MODO=demo até a homologação.");
  },
};
