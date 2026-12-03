/**
 * Datas de calendário como texto "AAAA-MM-DD" (tipo Dia).
 *
 * Todas as contas são feitas em UTC sobre o dia "puro", para que o resultado
 * não dependa do fuso do servidor. O "hoje" é sempre o de Porto Alegre.
 */

export type Dia = string;

const RE_DIA = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_DIA = 86_400_000;

export function ehDia(s: unknown): s is Dia {
  if (typeof s !== "string") return false;
  const m = RE_DIA.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

function partes(d: Dia): [number, number, number] {
  const m = RE_DIA.exec(d);
  if (!m) throw new Error(`Data inválida: "${d}" (esperado AAAA-MM-DD)`);
  return [+m[1], +m[2] - 1, +m[3]];
}

function deUTC(ms: number): Dia {
  const d = new Date(ms);
  return (
    d.getUTCFullYear() +
    "-" +
    String(d.getUTCMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getUTCDate()).padStart(2, "0")
  );
}

function ms(d: Dia): number {
  const [a, m, dia] = partes(d);
  return Date.UTC(a, m, dia);
}

/** Monta um Dia a partir de ano, mês (0 = janeiro) e dia; aceita "transbordo" como o Date. */
export function dia(ano: number, mes0: number, d: number): Dia {
  return deUTC(Date.UTC(ano, mes0, d));
}

export function ano(d: Dia): number {
  return partes(d)[0];
}

/** Mês de 0 (janeiro) a 11 (dezembro). */
export function mes(d: Dia): number {
  return partes(d)[1];
}

export function addDias(d: Dia, n: number): Dia {
  return deUTC(ms(d) + n * MS_DIA);
}

/** Quantos dias `a` está depois de `b` (negativo se antes). */
export function diffDias(a: Dia, b: Dia): number {
  return Math.round((ms(a) - ms(b)) / MS_DIA);
}

/** Último dia do mês (mes0 pode passar de 11: vira o ano seguinte). */
export function fimDoMes(anoN: number, mes0: number): Dia {
  return deUTC(Date.UTC(anoN, mes0 + 1, 0));
}

/** "dd/mm/aaaa" */
export function br(d: Dia): string {
  const [a, m, dd] = partes(d);
  return String(dd).padStart(2, "0") + "/" + String(m + 1).padStart(2, "0") + "/" + a;
}

/** Dia de hoje em Porto Alegre. Em desenvolvimento, DATA_HOJE=AAAA-MM-DD fixa a data. */
export function hoje(): Dia {
  const fixo = process.env.DATA_HOJE;
  if (fixo && process.env.NODE_ENV !== "production") {
    if (!ehDia(fixo)) throw new Error(`DATA_HOJE inválida: "${fixo}"`);
    return fixo;
  }
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Momento exato formatado em Porto Alegre: "dd/mm/aaaa hh:mm". */
export function brHora(d: Date): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(d)
    .replace(",", "");
}
