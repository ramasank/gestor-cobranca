"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { money } from "@/lib/regras/dinheiro";
import type { ChaveFatia } from "@/lib/servidor/meu-painel";
import { FATIAS } from "./cores";

const COR_FEITOS = "var(--focus)";
const COR_PAGOS = "var(--success)";

const estiloTooltip = {
  contentStyle: {
    background: "var(--color-surface)",
    border: "1px solid var(--color-line)",
    borderRadius: 8,
    color: "var(--color-ink)",
  },
  labelStyle: { color: "var(--color-ink)" },
  itemStyle: { color: "var(--color-ink-soft)" },
};

interface SemanaGrafico {
  rotulo: string;
  feitos: number;
  pagos: number;
}

export function GraficoSemanas({ dados }: { dados: SemanaGrafico[] }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="h-64 text-ink-soft">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={dados} barGap={4} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.12} />
            <XAxis dataKey="rotulo" tickLine={false} axisLine={false} tick={{ fill: "currentColor", fontSize: 12 }} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "currentColor", fontSize: 12 }} />
            <Tooltip {...estiloTooltip} cursor={{ fill: "currentColor", fillOpacity: 0.06 }} />
            <Bar dataKey="feitos" name="Acordos feitos" fill={COR_FEITOS} radius={[4, 4, 0, 0]} />
            <Bar dataKey="pagos" name="Parcelas pagas" fill={COR_PAGOS} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex flex-wrap gap-4 text-xs text-ink-soft">
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ backgroundColor: COR_FEITOS }} />
          Acordos feitos
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ backgroundColor: COR_PAGOS }} />
          Parcelas pagas
        </li>
      </ul>
    </div>
  );
}

interface SituacaoGrafico {
  chave: ChaveFatia;
  valor: number;
  qtd: number;
}

export function GraficoSituacoes({ dados }: { dados: SituacaoGrafico[] }) {
  const linhas = FATIAS.map((f) => {
    const d = dados.find((x) => x.chave === f.chave);
    return { ...f, valor: d?.valor ?? 0, qtd: d?.qtd ?? 0 };
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={linhas}
              dataKey="valor"
              nameKey="rotulo"
              innerRadius="60%"
              outerRadius="90%"
              paddingAngle={2}
              stroke="none"
              isAnimationActive={false}
            >
              {linhas.map((l) => (
                <Cell key={l.chave} fill={l.cor} />
              ))}
            </Pie>
            <Tooltip {...estiloTooltip} formatter={(v) => money(Number(v))} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="flex flex-col gap-2.5 text-sm">
        {linhas.map((l) => (
          <li key={l.chave} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-ink-soft">
              <span aria-hidden="true" className="size-2.5 rounded-full" style={{ backgroundColor: l.cor }} />
              {l.rotulo}
            </span>
            <span className="text-right">
              <span className="font-semibold text-ink tabular-nums">{money(l.valor)}</span>
              <span className="ml-2 text-xs text-ink-faint">
                {l.qtd} {l.qtd === 1 ? "acordo" : "acordos"}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
