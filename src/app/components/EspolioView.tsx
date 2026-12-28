import { A } from '../../game/actions.ts';
import { COR, RAR, SLOTS } from '../../game/data/base.ts';
import { S } from '../../game/state.ts';
import { Icon } from './Icon.tsx';
import { GobCard } from './cards/GobCard.tsx';
import { BOX, PAPER } from './variants.ts';

// v25: Espólio do rival: depois de vencer, leve 1 de 3 cartas do baralho dele
export function EspolioView() {
  const e = S.espolio;
  if (!e) return null;
  return (
    <div data-espolio className={`${BOX} grid gap-3 p-4`}>
      <h3 className="m-0 flex items-center gap-2 text-xl font-black">
        <Icon name="cards" /> Espólio: leve 1 carta do baralho do rival
      </h3>
      <span className="text-small text-muted">
        {e.boss
          ? 'Carta de chefe: entra no baralho da run e, no fim, fica com você para sempre (vai para a Mochila).'
          : 'Carta de rival comum: fica no seu baralho só até o fim desta run.'}{' '}
        Ela vem sem as Magias do rival.
      </span>
      <div className="flex flex-wrap justify-center gap-4 [--cw:108px]">
        {e.opts.map((g) => (
          <div key={g.id} className="grid max-w-[130px] justify-items-center gap-1.5">
            <GobCard g={g} onClick={() => A.espolio(g.id)} />
            <span className="text-center text-small text-muted">
              {g.v} {COR[g.c]} · {RAR[g.r]} · {SLOTS[g.r]} slot(s)
            </span>
          </div>
        ))}
      </div>
      <p className="m-0">
        <button
          type="button"
          className={`${PAPER} min-h-9 text-small`}
          onClick={() => A.espolioDeixar()}
        >
          Não levar nada
        </button>
      </p>
    </div>
  );
}
