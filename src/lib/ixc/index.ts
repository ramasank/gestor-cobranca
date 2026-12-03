import "server-only";
import { ixcDemo } from "./demo";
import { ixcReal } from "./real";
import type { Ixc } from "./tipos";

export type { ClienteIxc, ContratoIxc, FaturaIxc, Ixc } from "./tipos";
export { IxcErro } from "./tipos";

/** IXC_MODO=real usa a API de verdade; qualquer outro valor usa a demonstração. */
export function ixc(): Ixc {
  return process.env.IXC_MODO === "real" ? ixcReal : ixcDemo;
}
