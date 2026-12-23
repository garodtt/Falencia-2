import type { ReactNode } from 'react';
import { A } from '../../game/actions.ts';
import { Icon } from './Icon.tsx';
import { H2, PAPER } from './variants.ts';

// cabeçalho das telas do balcão: voltar + título (+ algo à direita)
export function BackHead({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className={`${PAPER} min-h-9 text-small`}
        onClick={() => A.go('inicio')}
      >
        <Icon name="back" /> Voltar
      </button>
      <h2 className={`${H2} flex-1 text-[clamp(28px,4vw,40px)]`}>{title}</h2>
      {right}
    </div>
  );
}
