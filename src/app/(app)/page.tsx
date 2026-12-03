import { redirect } from "next/navigation";
import { usuarioAtual } from "@/lib/servidor/usuario";

/** Tela inicial: o financeiro cai no painel; o atendimento, nos avisos do dia. */
export default async function Inicio() {
  const u = await usuarioAtual();
  redirect(u.papel === "FINANCEIRO" ? "/painel" : "/avisos");
}
