"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/components/ui";

export function Menu({ itens }: { itens: { href: string; rotulo: string }[] }) {
  const atual = usePathname();
  return (
    <nav aria-label="Principal" className="flex flex-wrap gap-1 text-[13px] md:flex-col">
      {itens.map((i) => {
        const ativo = atual === i.href || atual.startsWith(i.href + "/");
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={ativo ? "page" : undefined}
            className={cx(
              "rounded-lg px-3 py-2.5",
              ativo ? "bg-blue-50 font-semibold text-blue-700" : "font-medium text-slate-600 hover:bg-slate-50",
            )}
          >
            {i.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
