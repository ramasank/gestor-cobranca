export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <div aria-hidden="true" className="grid size-10 place-items-center rounded-xl bg-blue-700 text-sm font-extrabold text-white dark:bg-blue-600">
        TRI
      </div>
      <div>
        <div className="text-base font-bold leading-tight text-ink">Tri Telecom</div>
        <div className="text-[10px] tracking-[0.08em] text-ink-faint">GESTOR DE COBRANÇA</div>
      </div>
    </div>
  );
}
