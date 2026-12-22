"use client";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { cx } from "@/components/ui";

const CHAVE_TEMA = "gc-tema";

function observarTema(aoMudar: () => void) {
  const observador = new MutationObserver(aoMudar);
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observador.disconnect();
}

const estaEscuro = () => document.documentElement.classList.contains("dark");
const escuroNoServidor = () => true;

/** Alterna entre tema claro e escuro. Sem escolha salva, o tema escuro é padrão. */
export function BotaoTema({ className }: { className?: string }) {
  const escuro = useSyncExternalStore(observarTema, estaEscuro, escuroNoServidor);

  function alternar() {
    const proximo = !escuro;
    document.documentElement.classList.toggle("dark", proximo);
    try {
      localStorage.setItem(CHAVE_TEMA, proximo ? "escuro" : "claro");
    } catch {
      /* Armazenamento indisponível (ex.: modo privado): a escolha vale só nesta página. */
    }
  }

  const Icone = escuro ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={escuro ? "Ativar tema claro" : "Ativar tema escuro"}
      className={cx(
        "flex w-full items-center gap-2.5 rounded-lg border border-line-strong px-3 py-2 text-sm font-semibold text-ink-soft transition-colors",
        "hover:bg-surface-muted hover:text-ink",
        className,
      )}
    >
      <Icone aria-hidden="true" className="size-4" />
      <span className="theme-button-label">{escuro ? "Tema claro" : "Tema escuro"}</span>
    </button>
  );
}
