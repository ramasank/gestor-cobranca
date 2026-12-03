import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Card({ className, ...p }: ComponentProps<"section">) {
  return <section className={cx("rounded-xl border border-slate-200 bg-white", className)} {...p} />;
}

export function CardHeader({ titulo, sub, acoes }: { titulo: ReactNode; sub?: ReactNode; acoes?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
      <div>
        <h2 className="text-[15px] font-semibold">{titulo}</h2>
        {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
      </div>
      {acoes}
    </div>
  );
}

export function PageTitle({ titulo, sub, children }: { titulo: string; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold">{titulo}</h1>
        {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

type Variante = "primario" | "secundario" | "sucesso" | "alerta" | "perigo";
const VAR: Record<Variante, string> = {
  primario: "bg-blue-700 text-white hover:bg-blue-800",
  secundario: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
  sucesso: "bg-emerald-700 text-white hover:bg-emerald-800",
  alerta: "bg-orange-700 text-white hover:bg-orange-800",
  perigo: "border border-rose-200 bg-white text-rose-800 hover:bg-rose-50",
};

export function botao(v: Variante = "primario", extra?: string) {
  return cx(
    "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600",
    VAR[v],
    extra,
  );
}

export function Botao({ variante = "primario", className, ...p }: ComponentProps<"button"> & { variante?: Variante }) {
  return <button className={botao(variante, className)} {...p} />;
}

export const campo =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50";

export function Campo({ rotulo, children, dica }: { rotulo: ReactNode; children: ReactNode; dica?: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-slate-600">
      {rotulo}
      {children}
      {dica && <span className="font-normal text-slate-500">{dica}</span>}
    </label>
  );
}

const STATUS_COR: Record<string, string> = {
  "Aguardando aprovação": "bg-orange-100 text-orange-800",
  Ativo: "bg-blue-100 text-blue-900",
  Quitado: "bg-emerald-100 text-emerald-800",
  "Em atraso": "bg-rose-100 text-rose-800",
  Expirada: "bg-yellow-100 text-yellow-800",
  Recusado: "bg-pink-100 text-pink-800",
  Cancelado: "bg-slate-200 text-slate-700",
};

export function StatusBadge({ status }: { status: string }) {
  return <Badge className={STATUS_COR[status] ?? "bg-slate-100 text-slate-700"}>{status}</Badge>;
}

const TIPO_COR: Record<string, string> = {
  Mensalidade: "bg-indigo-100 text-indigo-800",
  "TX de Serviço": "bg-amber-100 text-amber-800",
  "Acordo anterior": "bg-pink-100 text-pink-800",
  Equipamento: "bg-cyan-100 text-cyan-800",
  "Multa fidelidade": "bg-violet-100 text-violet-800",
};

export function TipoBadge({ tipo }: { tipo: string }) {
  return <Badge className={TIPO_COR[tipo] ?? "bg-slate-100 text-slate-700"}>{tipo}</Badge>;
}

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span className={cx("inline-flex h-6 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-semibold", className)}>
      {children}
    </span>
  );
}

export function Aviso({ tipo = "info", children, className }: { tipo?: "info" | "alerta" | "ok" | "erro"; children: ReactNode; className?: string }) {
  const cor = {
    info: "border-blue-100 bg-blue-50 text-blue-950",
    alerta: "border-orange-200 bg-orange-50 text-orange-900",
    ok: "border-emerald-200 bg-emerald-50 text-emerald-900",
    erro: "border-rose-200 bg-rose-50 text-rose-900",
  }[tipo];
  return (
    <div role={tipo === "erro" ? "alert" : undefined} className={cx("rounded-lg border px-3.5 py-2.5 text-[13px] leading-relaxed", cor, className)}>
      {children}
    </div>
  );
}

export function Vazio({ children }: { children: ReactNode }) {
  return <p className="px-5 py-10 text-center text-sm text-slate-500">{children}</p>;
}
