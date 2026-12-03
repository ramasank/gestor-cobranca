"use server";
import { revalidatePath } from "next/cache";
import { IxcErro } from "@/lib/ixc";
import { ErroAcordo, cancelar, registrarPagamento } from "@/lib/servidor/acordos";
import { obterRegras } from "@/lib/servidor/regras";
import { usuarioAtual } from "@/lib/servidor/usuario";

export type EstadoAcao = { erro?: string; ok?: string } | undefined;

export async function acaoPagar(_: EstadoAcao, form: FormData): Promise<EstadoAcao> {
  const usuario = await usuarioAtual();
  const acordoId = Number(form.get("acordoId"));
  const parcelaId = Number(form.get("parcelaId"));
  try {
    await registrarPagamento(acordoId, parcelaId, usuario, await obterRegras());
  } catch (e) {
    if (e instanceof ErroAcordo || e instanceof IxcErro) return { erro: e.message };
    throw e;
  }
  revalidatePath("/", "layout");
  return { ok: "Pagamento registrado." };
}

export async function acaoCancelar(_: EstadoAcao, form: FormData): Promise<EstadoAcao> {
  const usuario = await usuarioAtual();
  const acordoId = Number(form.get("acordoId"));
  try {
    await cancelar(acordoId, String(form.get("motivo") ?? ""), usuario);
  } catch (e) {
    if (e instanceof ErroAcordo) return { erro: e.message };
    throw e;
  }
  revalidatePath("/", "layout");
  return { ok: "Acordo cancelado. Motivo registrado." };
}
