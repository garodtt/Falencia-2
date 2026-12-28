import { A } from '../../game/actions.ts';
import { capaConquista, capaLiberada, capaOk } from '../../game/baralho.ts';
import { deckOf } from '../../game/cards.ts';
import { CAPAS, CPK } from '../../game/data/baralho.ts';
import { M } from '../../game/state.ts';
import { BOX, INK, PAPER } from './variants.ts';

// v25: capa do baralho: uma regra para a run inteira, liberada por façanhas da Galeria
export function CapaPicker() {
  const deck = deckOf();
  return (
    <div data-capas className={`${BOX} grid gap-2 p-3`}>
      <b>Capa do baralho</b>
      <span className="text-small text-muted">
        Uma regra para a run inteira. Só vale se o baralho cumprir a condição quando a run começa.
      </span>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-2">
        {CPK.map((k) => {
          const c = CAPAS[k];
          const lib = capaLiberada(k);
          const eq = M.capa === k;
          const ok = capaOk(k, deck);
          return (
            <div
              key={k}
              data-capa={k}
              className={`grid content-start gap-1 rounded-print border-2 p-2.5 ${eq ? 'border-stamp' : 'border-line'} ${lib ? '' : 'opacity-60'}`}
            >
              <b className="text-small">
                {c.n}
                {eq ? (ok ? ' · vai valer' : ' · sem condição') : ''}
              </b>
              {c.c ? (
                <span className="text-note">
                  <b>Condição:</b> {c.c}
                </span>
              ) : null}
              <span className="text-note">
                <b>Efeito:</b> {c.t}
              </span>
              {lib ? (
                <button
                  type="button"
                  className={`${eq ? PAPER : INK} min-h-8 text-small`}
                  onClick={() => A.capa(eq ? '' : k)}
                >
                  {eq ? 'Tirar' : 'Usar'}
                </button>
              ) : (
                <span className="text-note text-muted">
                  Libera com a façanha {capaConquista(k)?.n} (Galeria de Conquistas).
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
