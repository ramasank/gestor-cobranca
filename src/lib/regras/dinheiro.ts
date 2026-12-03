/** Arredonda para centavos. */
export function r2(v: number): number {
  return Math.round((v + Number.EPSILON) * 100) / 100;
}

const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** "R$ 1.234,56" (com espaço comum, para copiar e colar sem surpresa). */
export function money(v: number): string {
  return BRL.format(v).replace(/ /g, " ");
}

/** "12,5%" */
export function pct(v: number): string {
  return String(Math.round(v * 10) / 10).replace(".", ",") + "%";
}

/** Lê número digitado em português ("1.234,56", "150,5", "R$ 100"). Inválido vira NaN. */
export function lerValor(s: string | number): number {
  if (typeof s === "number") return s;
  let t = s.replace(/[R$\s]/g, "");
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  if (t === "") return NaN;
  return Number(t);
}

export function soDigitos(s: string): string {
  return s.replace(/\D/g, "");
}
