"use server";
import { revalidatePath } from "next/cache";
import { ErroAcordo, marcarLiberado } from "@/lib/servidor/acordos";
import { usuarioAtual } from "@/lib/servidor/usuario";

export type EstadoLiberar = { erro?: string } | undefined;

export async function acaoLiberar(_: EstadoLiberar, form: FormData): Promise<EstadoLiberar> {
  const usuario = await usuarioAtual();
  try {
    await marcarLiberado(Number(form.get("acordoId")), usuario);
  } catch (e) {
    if (e instanceof ErroAcordo) return { erro: e.message };
    throw e;
  }
  revalidatePath("/", "layout");
  return undefined;
}
