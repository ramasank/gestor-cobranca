import type { Metadata } from "next";
import { Card, CardHeader, PageTitle, Vazio } from "@/components/ui";
import { brHora } from "@/lib/regras/datas";
import { db } from "@/lib/servidor/db";
import { obterRegras } from "@/lib/servidor/regras";
import { usuarioAtual } from "@/lib/servidor/usuario";
import { FormRegras } from "./form";

export const metadata: Metadata = { title: "Configurações" };

export default async function PaginaConfiguracoes() {
  const usuario = await usuarioAtual();
  const [regras, mudancas] = await Promise.all([
    obterRegras(),
    db.evento.findMany({
      where: { referencia: "Configurações" },
      orderBy: { id: "desc" },
      take: 20,
      include: { usuario: { select: { nome: true } } },
    }),
  ]);
  const podeEditar = usuario.papel === "FINANCEIRO";

  return (
    <>
      <PageTitle
        titulo="Configurações"
        sub={podeEditar ? "Regras de negociação. Toda alteração fica registrada com seu nome." : "Regras de negociação em vigor. Só o financeiro altera."}
      />
      <FormRegras regras={regras} podeEditar={podeEditar} />
      <Card className="overflow-hidden">
        <CardHeader titulo="Últimas mudanças de regras" />
        {mudancas.length === 0 ? (
          <Vazio>Nenhuma mudança registrada ainda.</Vazio>
        ) : (
          <ol className="divide-y divide-slate-100 text-[13px]">
            {mudancas.map((e) => (
              <li key={e.id} className="flex flex-wrap gap-x-3 gap-y-1 px-5 py-2.5">
                <span className="tabular w-32 shrink-0 text-slate-500">{brHora(e.quando)}</span>
                <span className="w-36 shrink-0 font-medium">{e.usuario?.nome ?? "Sistema"}</span>
                <span className="min-w-0 flex-1">{e.detalhe}</span>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </>
  );
}
