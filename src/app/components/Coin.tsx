// moeda: ouro (fica entre as runs) ou cobre (só da run)
export function Coin({ run, className = 'size-[18px]' }: { run?: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block flex-none rounded-full inset-ring-2 inset-ring-ink ${run ? 'bg-copper' : 'bg-gold'} ${className}`}
    />
  );
}

// contador de moedas da barra de cima (as moedas voam até ele)
export function ResPill({ run, value, label }: { run?: boolean; value: number; label: string }) {
  return (
    <span
      data-pill={run ? 'cobre' : 'ouro'}
      title={run ? 'Cobres da run' : 'Ouro (fica entre as runs)'}
      className="inline-flex items-center gap-1.5 px-1 text-md font-black whitespace-nowrap"
    >
      <Coin run={run} />
      {value}
      <small className="text-small font-medium opacity-80 max-sm:hidden">{label}</small>
    </span>
  );
}
