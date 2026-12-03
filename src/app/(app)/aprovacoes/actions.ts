"use server";
import { revalidatePath } from "next/cache";
import { ErroAcordo, aprovar, recusar } from "@/lib/servidor/acordos";
import { obterRegras } from "@/lib/servidor/regras";
import { SemPermissao, exigirFinanceiro } from "@/lib/servidor/usuario";

export type EstadoDecisao = { erro?: string } | undefined;

export async function decidir(_: EstadoDecisao, form: FormData): Promise<EstadoDecisao> {
  try {
    const usuario = await exigirFinanceiro();
    const acordoId = Number(form.get("acordoId"));
    const obs = String(form.get("obs") ?? "");
    if (form.get("decisao") === "aprovar") await aprovar(acordoId, obs, usuario, await obterRegras());
    else await recusar(acordoId, obs, usuario);
  } catch (e) {
    if (e instanceof ErroAcordo || e instanceof SemPermissao) return { erro: e.message };
    throw e;
  }
  revalidatePath("/", "layout");
  return undefined;
}
