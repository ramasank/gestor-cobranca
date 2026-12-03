export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div aria-hidden="true" className="grid size-10 place-items-center rounded-[10px] bg-blue-700 text-sm font-extrabold text-white">
        TRI
      </div>
      <div>
        <div className="text-base font-bold leading-tight">Tri Telecom</div>
        <div className="text-[10px] tracking-[0.08em] text-slate-500">GESTOR DE COBRANÇA</div>
      </div>
    </div>
  );
}
