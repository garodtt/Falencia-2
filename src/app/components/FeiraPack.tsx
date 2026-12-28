import { A } from '../../game/actions.ts';
import { COR, RAR, SLOTS } from '../../game/data/base.ts';
import { FEIRA, FEIRA_FICA } from '../../game/data/baralho.ts';
import { S } from '../../game/state.ts';
import { Icon } from './Icon.tsx';
import { GobCard } from './cards/GobCard.tsx';
import { BOX, INK, STAMP } from './variants.ts';

// v25: pacote da Feira aberto: 5 goblins, você marca até 2 para a Mochila
export function FeiraPack() {
  const f = S.feira;
  if (!f) return null;
  const P = FEIRA[f.k];
  const faltam = FEIRA_FICA - f.keep.length;
  return (
    <div data-feira className={`${BOX} grid gap-3 p-5`}>
      <h3 className="m-0 flex items-center gap-2 text-xl font-black">
        <Icon name="spark" /> {P.n}: fique com {FEIRA_FICA} de {f.cards.length}
      </h3>
      <span className="text-small text-muted">
        As cartas que você levar vão para a Mochila; monte o baralho no Baú.
      </span>
      <div className="flex flex-wrap justify-center gap-4 [--cw:116px]">
        {f.cards.map((g) => (
          <div key={g.id} className="grid max-w-[140px] justify-items-center gap-1.5">
            <GobCard g={g} sel={f.keep.includes(g.id)} onClick={() => A.feiraMarca(g.id)} />
            <span className="text-center text-small text-muted">
              {g.v} {COR[g.c]} · {RAR[g.r]} · {SLOTS[g.r]} slot(s)
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className={faltam ? INK : STAMP} onClick={() => A.feiraLevar()}>
          {f.keep.length ? `Levar ${f.keep.length} para a Mochila` : 'Não levar nenhuma'}
        </button>
        {faltam ? (
          <span className="text-small text-muted">Ainda dá para marcar {faltam}.</span>
        ) : null}
      </div>
    </div>
  );
}
