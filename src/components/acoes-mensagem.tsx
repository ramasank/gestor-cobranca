"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { salvarContato } from "@/app/(app)/contatos-actions";
import type { Resultado } from "@/lib/regras/contato";
import { soDigitos } from "@/lib/regras/dinheiro";
import { botao } from "./ui";

/** Copia um texto e mostra a confirmação por alguns segundos. */
export function BotaoCopiar({ texto, rotulo = "Copiar", aviso = "Copiado." }: { texto: string; rotulo?: string; aviso?: string }) {
  const [msg, setMsg] = useState("");
  return (
    <button
      type="button"
      className={botao("secundario", "h-9 px-3 text-xs")}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(texto);
          setMsg(aviso);
        } catch {
          setMsg("Não foi possível copiar.");
        }
        setTimeout(() => setMsg(""), 3000);
      }}
    >
      <span aria-live="polite">{msg || rotulo}</span>
    </button>
  );
}

export function linkWhatsApp(fone: string, texto: string): string | null {
  const d = soDigitos(fone);
  if (d.length < 10) return null;
  return `https://wa.me/55${d}?text=${encodeURIComponent(texto)}`;
}

/**
 * Abre o WhatsApp com a mensagem pronta e registra o contato
 * (o envio em si é manual, pelo WhatsApp do atendente).
 */
export function BotaoWhatsApp({
  fone,
  texto,
  clienteId,
  clienteNome,
  resultado,
  nota,
  rotulo = "WhatsApp",
}: {
  fone: string;
  texto: string;
  clienteId: string;
  clienteNome: string;
  resultado: Resultado;
  nota: string;
  rotulo?: string;
}) {
  const router = useRouter();
  const href = linkWhatsApp(fone, texto);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={botao("secundario", "h-9 px-3 text-xs")}
      onClick={() => {
        salvarContato({ clienteIxcId: clienteId, clienteNome, canal: "WhatsApp", resultado, nota }).then(() => router.refresh());
      }}
    >
      {rotulo}
    </a>
  );
}
