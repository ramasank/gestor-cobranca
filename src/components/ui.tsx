import type { ComponentProps, ReactNode } from "react";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/** "Ana Paula Lima" → "AP" */
export function iniciais(nome: string) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();
}

export function Card({ className, ...p }: ComponentProps<"section">) {
  return <section className={cx("card-raised rounded-2xl border border-line bg-surface", className)} {...p} />;
}

export function CardHeader({ titulo, sub, acoes }: { titulo: ReactNode; sub?: ReactNode; acoes?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
      <div>
        <h2 className="text-sm font-semibold text-ink">{titulo}</h2>
        {sub && <p className="mt-1 text-xs text-ink-soft">{sub}</p>}
      </div>
      {acoes}
    </div>
  );
}

const BREADCRUMBS: Record<string, string> = {
  "Meu painel": "Operação / Meu painel",
  Avisos: "Operação / Avisos",
  Inadimplentes: "Operação / Inadimplentes",
  "Nova negociação": "Operação / Nova negociação",
  "Histórico de negociações": "Operação / Histórico",
  "Aprovações do financeiro": "Gestão / Aprovações",
  "Painel do financeiro": "Gestão / Painel",
  "Registro de atividades": "Gestão / Registro",
  Configurações: "Gestão / Configurações",
};

export function PageTitle({ titulo, sub, children }: { titulo: string; sub?: ReactNode; children?: ReactNode }) {
  const breadcrumb = BREADCRUMBS[titulo] ?? "Operação / Histórico";
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="mb-1.5 text-xs font-medium text-ink-faint">{breadcrumb}</p>
        <h1 className="text-[30px] font-semibold leading-tight tracking-tight text-ink text-balance">{titulo}</h1>
        {sub && <p className="mt-1.5 max-w-3xl text-sm text-ink-soft">{sub}</p>}
      </div>
      {children}
    </header>
  );
}

type Variante = "primario" | "secundario" | "sucesso" | "alerta" | "perigo";
const VAR: Record<Variante, string> = {
  primario: "bg-primary text-primary-foreground hover:brightness-95",
  secundario: "border border-line-strong bg-surface text-ink hover:bg-surface-muted",
  sucesso: "bg-emerald-100 text-emerald-800 hover:brightness-95",
  alerta: "bg-orange-100 text-orange-900 hover:brightness-95",
  perigo: "border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100",
};

export function botao(v: Variante = "primario", extra?: string) {
  return cx(
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-100 disabled:bg-surface-muted disabled:text-ink-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    VAR[v],
    extra,
  );
}

export function Botao({ variante = "primario", className, ...p }: ComponentProps<"button"> & { variante?: Variante }) {
  return <button className={botao(variante, className)} {...p} />;
}

export const campo =
  "h-11 w-full rounded-xl border border-line-strong bg-surface-muted px-3 text-sm text-ink placeholder:text-ink-faint focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20 disabled:bg-surface";

export function Campo({ rotulo, children, dica }: { rotulo: ReactNode; children: ReactNode; dica?: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 text-xs font-medium text-ink-soft">
      {rotulo}
      {children}
      {dica && <span className="font-normal text-ink-faint">{dica}</span>}
    </label>
  );
}

const STATUS_COR: Record<string, string> = {
  "Aguardando aprovação": "bg-orange-100 text-orange-900",
  Ativo: "bg-emerald-100 text-emerald-800",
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
  Mensalidade: "bg-slate-100 text-slate-700",
  "TX de Serviço": "bg-amber-100 text-amber-800",
  "Acordo anterior": "bg-pink-100 text-pink-800",
  Equipamento: "bg-slate-100 text-slate-700",
  "Multa fidelidade": "bg-violet-100 text-violet-800",
};

export function TipoBadge({ tipo }: { tipo: string }) {
  return <Badge className={TIPO_COR[tipo] ?? "bg-slate-100 text-slate-700"}>{tipo}</Badge>;
}

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cx("inline-flex min-h-6 items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", className)}>{children}</span>;
}

export function Aviso({ tipo = "info", children, className }: { tipo?: "info" | "alerta" | "ok" | "erro"; children: ReactNode; className?: string }) {
  const cor = {
    info: "border-line bg-surface-muted text-ink-soft",
    alerta: "border-orange-200 bg-orange-50 text-orange-900",
    ok: "border-emerald-200 bg-emerald-50 text-emerald-900",
    erro: "border-rose-200 bg-rose-50 text-rose-900",
  }[tipo];
  return <div role={tipo === "erro" ? "alert" : undefined} className={cx("rounded-lg border px-3.5 py-2.5 text-[13px] leading-relaxed", cor, className)}>{children}</div>;
}

export function Vazio({ children }: { children: ReactNode }) {
  return <p className="px-5 py-10 text-center text-sm text-ink-soft">{children}</p>;
}
