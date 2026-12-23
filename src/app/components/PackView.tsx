import { A } from '../../game/actions.ts';
import { PHASE, RAR, SLOTS } from '../../game/data/base.ts';
import { M, S } from '../../game/state.ts';
import { Foil } from './Foil.tsx';
import { Icon } from './Icon.tsx';
import { GobCard } from './cards/GobCard.tsx';
import { MagicCard } from './cards/TextCard.tsx';
import { BOX, INK, PAPER } from './variants.ts';

// pacote ganho: fechado (rasgar) ou aberto (escolha 1 de 3)
export function PackView() {
  const P = S.pack;
  if (!P) return null;
  const ph = PHASE[P.idx || 0];
  const odds = RAR.map((r, i) => `${r} ${ph[i]}%`).join(' · ');
  if (!P.opened)
    return (
      <div className={`${BOX} grid justify-items-center gap-3 p-5 text-center`}>
        <h3 className="m-0 flex items-center gap-2 text-xl font-black">
          <Icon name="spark" /> Você ganhou um pacote!
        </h3>
        <Foil label={`Pacote de ${P.type} · clique para rasgar`} onClick={() => A.packOpen()} />
        <span className="text-small text-muted">Chance de cada carta: {odds}</span>
      </div>
    );
  return (
    <div className={`${BOX} grid gap-3 p-5`}>
      <h3 className="m-0 flex items-center gap-2 text-xl font-black">
        <Icon name="spark" /> Pacote de {P.type}: escolha 1 de 3
      </h3>
      <span className="text-small text-muted">
        Chance de cada carta: {odds}
        {M.up.sorte ? ` · Sorte nos pacotes: +${5 * M.up.sorte}% de subir 1 raridade` : ''}
      </span>
      <div className="flex flex-wrap justify-center gap-5 [--cw:128px]">
        {P.opts.map((o) => (
          <div key={o.id} className="grid max-w-[150px] justify-items-center gap-1.5">
            {o.kind === 'g' ? (
              <GobCard g={o.g!} sel={P.chosen === o.id} onClick={() => A.packPick(o.id)} />
            ) : (
              <MagicCard
                k={o.k!}
                id={o.id}
                sel={P.chosen === o.id}
                onClick={() => A.packPick(o.id)}
              />
            )}
            <span className="text-center text-small text-muted">
              {o.kind === 'g'
                ? `Goblin ${RAR[o.g!.r]} · ${SLOTS[o.g!.r]} slot(s)`
                : 'Magia para os slots'}
            </span>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={INK} disabled={!P.chosen} onClick={() => A.packTake()}>
          Pegar
        </button>
        <button type="button" className={PAPER} onClick={() => A.packSkip()}>
          Recusar o pacote
        </button>
      </div>
    </div>
  );
}
