import { Badge } from "@/components/ui";
import type { Situacao } from "@/lib/servidor/meu-painel";
import { SITUACAO_VISUAL } from "./cores";

export function SituacaoBadge({ situacao, status }: { situacao: Situacao | null; status?: string }) {
  if (!situacao) {
    return <Badge className="bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">{status}</Badge>;
  }
  const visual = SITUACAO_VISUAL[situacao];
  return <Badge className={visual.classe}>{visual.rotulo}</Badge>;
}
