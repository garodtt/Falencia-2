import { useEffect } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { A } from '../../game/actions.ts';
import { COR } from '../../game/data/base.ts';
import { KINGS } from '../../game/data/reis.ts';
import { S } from '../../game/state.ts';
import { Icon } from './Icon.tsx';
import { Xilo } from './Xilo.tsx';
import { paperOf } from './cards/cardBase.ts';

// Escolha de rei: o rei escolhido em destaque, setas dos lados e os 4 retratos embaixo.
// `tag(i)` põe uma etiqueta no rei (comprado, preço...); setas ← → do teclado também trocam.
export function KingPicker({
  tag,
  off,
}: {
  tag?: (i: number) => ReactNode;
  off?: (i: number) => boolean;
}) {
  const k = S.kingPick;
  const x = KINGS[k];
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (S.modal) return;
      if (e.key === 'ArrowLeft') A.kingNav('-1');
      if (e.key === 'ArrowRight') A.kingNav('1');
    };
    addEventListener('keydown', on);
    return () => removeEventListener('keydown', on);
  }, []);
  const arrow =
    'grid size-11 flex-none place-items-center rounded-print border-2 border-line bg-paper text-ink hover:bg-paper-2';
  return (
    <div className="grid justify-items-center gap-3">
      <div className="flex w-full max-w-[560px] items-center gap-2">
        <button
          type="button"
          className={arrow}
          onClick={() => A.kingNav('-1')}
          aria-label="Rei anterior"
        >
          <Icon name="back" />
        </button>
        <div
          data-king={k}
          style={{ '--pp': paperOf(x.cor) } as CSSProperties}
          className={`grid min-w-0 flex-1 grid-cols-[minmax(96px,150px)_minmax(0,1fr)] items-center gap-4 bg-paper p-4 text-ink frame-print [--pp:var(--color-paper)] max-sm:grid-cols-1 max-sm:justify-items-center max-sm:text-center ${off && off(k) ? 'grayscale' : ''}`}
        >
          <div
            style={{ '--pp': paperOf(x.cor) } as CSSProperties}
            className="print aspect-square w-full max-w-[150px] border-2 border-line bg-(--pp) p-1.5"
          >
            <Xilo seed={'rei' + k} tr={x.tr} crown />
          </div>
          <div className="grid min-w-0 gap-1.5">
            <h3 className="m-0 text-2xl leading-tight font-black text-balance">{x.nome}</h3>
            <span className="text-small text-muted">
              Território {COR[x.cor]}, herdeiros {x.heirs[0]} a {x.heirs[1]}
            </span>
            <span className="text-small">
              <b>{x.hab}:</b> {x.txt}
            </span>
            {tag ? <span>{tag(k)}</span> : null}
          </div>
        </div>
        <button
          type="button"
          className={arrow}
          onClick={() => A.kingNav('1')}
          aria-label="Próximo rei"
        >
          <Icon name="next" />
        </button>
      </div>
      <div className="flex gap-2" role="radiogroup" aria-label="Reis">
        {KINGS.map((y, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={i === k}
            aria-label={y.nome}
            onClick={() => A.king(String(i))}
            style={{ '--pp': paperOf(y.cor) } as CSSProperties}
            className={`print size-14 border-2 bg-(--pp) p-1 ${i === k ? 'border-stamp outline-2 outline-stamp' : 'border-page-line opacity-70 hover:opacity-100'} ${off && off(i) ? 'grayscale' : ''}`}
          >
            <Xilo seed={'rei' + i} tr={y.tr} crown />
          </button>
        ))}
      </div>
    </div>
  );
}
