import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { mesAtual, mesDaUrl, painelDoAtendente, rotuloMes } from "@/lib/servidor/meu-painel";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { ABAS, type Aba, AbasPainel } from "./abas";
import { AbaAprovacoes } from "./aba-aprovacoes";
import { AbaClientes } from "./aba-clientes";
import { AbaVisaoGeral } from "./aba-visao";
import { CardsKpi } from "./cards-kpi";
import { SeletorMes } from "./seletor-mes";

export const metadata: Metadata = { title: "Meu painel" };

const primeiro = (valor: string | string[] | undefined) => (Array.isArray(valor) ? valor[0] : valor);

export default async function PaginaMeuPainel({ searchParams }: PageProps<"/meu-painel">) {
  const usuario = await usuarioAtual();
  const sp = await searchParams;
  const mes = mesDaUrl(primeiro(sp.mes), mesAtual());
  const aba: Aba = ABAS.find((a) => a.chave === primeiro(sp.aba))?.chave ?? "visao";
  const painel = await painelDoAtendente(usuario.id, mes);

  return (
    <>
      <PageTitle
        titulo="Meu painel"
        sub={`Seus acordos e clientes em ${rotuloMes(mes)}. Aqui aparecem só os dados criados por você.`}
      >
        <SeletorMes mes={mes} aba={aba} />
      </PageTitle>

      <CardsKpi kpis={painel.kpis} />

      <AbasPainel mes={mes} atual={aba} />

      {aba === "visao" && <AbaVisaoGeral painel={painel} />}
      {aba === "clientes" && (
        <AbaClientes
          linhas={painel.clientes}
          mes={mes}
          busca={primeiro(sp.q) ?? ""}
          filtro={primeiro(sp.situacao) ?? "todos"}
          pagina={primeiro(sp.pagina)}
        />
      )}
      {aba === "aprovacoes" && <AbaAprovacoes linhas={painel.aprovacoes} />}
    </>
  );
}
