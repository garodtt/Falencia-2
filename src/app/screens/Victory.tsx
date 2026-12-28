import { A } from '../../game/actions.ts';
import { regiao } from '../../game/data/base.ts';
import { deckLimit } from '../../game/meta.ts';
import { isStop } from '../../game/run.ts';
import { R, S } from '../../game/state.ts';
import { EspolioView } from '../components/EspolioView.tsx';
import { PackView } from '../components/PackView.tsx';
import { GobCard } from '../components/cards/GobCard.tsx';
import { BOX, INK, PAPER, WRAP } from '../components/variants.ts';

// partida vencida: recompensa, roubados que não couberam, o Espólio do rival e o pacote (se caiu)
export function Victory() {
  const won = R.n - 1;
  const stop = isStop(won);
  return (
    <div data-screen className={`${WRAP} grid gap-4`}>
      <div className="grid gap-1 rounded-print border-[3px] border-line bg-paper p-5 text-ink">
        <h2 className="m-0 font-display text-[clamp(28px,4vw,40px)] leading-tight font-black text-good">
          Partida {won} vencida!
        </h2>
        <p className="m-0">
          {regiao(won)[1]} · faltam {50 - won} partidas até o Trono
        </p>
      </div>
      <div data-bill className={`${BOX} grid gap-1 p-4`}>
        {(R.endMsg || []).map((m, i) => (
          <span key={i}>{m}</span>
        ))}
        <span className="text-small text-muted">
          Baralho da run: {R.deck.filter((g) => !g.out).length} goblins · Cobres: {R.coins}
        </span>
      </div>
      {(R.stolenWait || []).length ? (
        <div className={`${BOX} grid gap-2 p-4`}>
          <h3 className="m-0 text-xl font-black">Roubados sem espaço</h3>
          <span className="text-small text-muted">
            O baralho está cheio ({deckLimit()}). Para ficar com um roubado até o fim da run,
            escolha uma carta sua para sair. A carta que sai não se perde: ela volta para a coleção
            no fim da run.
          </span>
          <div className="flex flex-wrap gap-3 [--cw:84px]">
            {R.stolenWait!.map((g, i) => (
              <div key={g.uid} className="grid justify-items-center gap-1.5">
                <GobCard g={g} />
                <button
                  type="button"
                  className={`${INK} min-h-8 text-small`}
                  onClick={() => A.stealSwap(String(i))}
                >
                  Trocar (só nesta run)
                </button>
                <button
                  type="button"
                  className={`${PAPER} min-h-8 text-small`}
                  onClick={() => A.stealDrop(String(i))}
                >
                  Deixar
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      <EspolioView />
      {S.pack ? (
        <PackView />
      ) : (
        <p className="m-0 flex flex-wrap items-center gap-3">
          <button type="button" className={`${INK} text-md`} onClick={() => A.trail()}>
            {stop ? 'Seguir pela trilha' : `Seguir para a partida ${R.n}`}
          </button>
          {!stop ? (
            <span className="text-small text-page-ink-2">
              Próxima parada na trilha: depois da partida{' '}
              {[1, 2, 3, 4, 5].map((d) => won + d).find(isStop)}
            </span>
          ) : null}
        </p>
      )}
    </div>
  );
}
