"use server";
import { revalidatePath } from "next/cache";
import { REGRAS_PADRAO, RegrasSchema } from "@/lib/regras/config";
import { lerValor } from "@/lib/regras/dinheiro";
import { salvarRegras } from "@/lib/servidor/regras";
import { SemPermissao, exigirFinanceiro } from "@/lib/servidor/usuario";

export type EstadoRegras = { erro?: string; ok?: string } | undefined;

const BOOLEANOS = ["libAuto", "histBloq"];
const TEXTOS = ["modo"];

export async function acaoSalvarRegras(_: EstadoRegras, form: FormData): Promise<EstadoRegras> {
  let usuario;
  try {
    usuario = await exigirFinanceiro();
  } catch (e) {
    if (e instanceof SemPermissao) return { erro: e.message };
    throw e;
  }
  if (form.get("acao") === "padrao") {
    const m = await salvarRegras(REGRAS_PADRAO, usuario);
    revalidatePath("/configuracoes");
    return { ok: m.length ? `Regras restauradas ao padrão: ${m.join("; ")}.` : "As regras já estão no padrão." };
  }
  const bruto: Record<string, unknown> = {};
  for (const k of Object.keys(RegrasSchema.shape)) {
    if (BOOLEANOS.includes(k)) bruto[k] = form.get(k) === "on";
    else if (TEXTOS.includes(k)) bruto[k] = form.get(k);
    else bruto[k] = lerValor(String(form.get(k) ?? ""));
  }
  const r = RegrasSchema.safeParse(bruto);
  if (!r.success) {
    const i = r.error.issues[0];
    return { erro: `Valor inválido em "${String(i.path[0])}": ${i.message}` };
  }
  const mudancas = await salvarRegras(r.data, usuario);
  revalidatePath("/configuracoes");
  return mudancas.length ? { ok: `Regras salvas e registradas: ${mudancas.join("; ")}.` } : { ok: "Nenhuma alteração para salvar." };
}
