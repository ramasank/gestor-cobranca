import type { Metadata } from "next";
import { br, hoje } from "@/lib/regras/datas";
import { ixc } from "@/lib/ixc";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { NovaNegociacao } from "./nova-negociacao";

export const metadata: Metadata = { title: "Nova negociação" };

/**
 * ?doc=CPF/CNPJ ou ?cliente=id do IXC (vindo de Inadimplentes, Avisos ou de
 * "Refazer negociação") abre a tela já com o cliente buscado.
 */
export default async function PaginaNova({ searchParams }: PageProps<"/nova">) {
  await usuarioAtual();
  const sp = await searchParams;
  let doc = typeof sp.doc === "string" ? sp.doc : "";
  if (!doc && typeof sp.cliente === "string") {
    const c = await ixc()
      .clientePorId(sp.cliente)
      .catch(() => null);
    doc = c?.documento ?? "";
  }
  return <NovaNegociacao key={doc} docInicial={doc} demonstracao={process.env.IXC_MODO !== "real"} dataDemonstracao={br(hoje())} />;
}
