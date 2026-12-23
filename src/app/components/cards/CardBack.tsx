import { CARD } from './cardBase.ts';

// verso de carta (a mão do rival, o monte): kraft com o F de Falência
export function CardBack({ className = '' }: { className?: string }) {
  return (
    <div
      data-card="verso"
      className={`${CARD} grid place-items-center border-2 border-ink bg-kraft-2 shadow-[inset_0_0_0_3px_var(--color-kraft-2),inset_0_0_0_4.5px_var(--color-ink)] ${className}`}
    >
      <span className="grid size-[48%] place-items-center rounded-full bg-ink font-display text-[calc(var(--cw)*0.3)] leading-none font-black text-kraft">
        F
      </span>
    </div>
  );
}
