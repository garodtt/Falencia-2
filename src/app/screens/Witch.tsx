import { A } from '../../game/actions.ts';
import { MAG } from '../../game/data/magias.ts';
import { precoBruxa } from '../../game/run.ts';
import { R } from '../../game/state.ts';
import { MagicCard } from '../components/cards/TextCard.tsx';
import { H2, INK, KICKER, MAGIC, STAMP, WRAP } from '../components/variants.ts';
import { Scene } from '../components/Scene.tsx';

// v20: Barraca da Bruxa (parada da trilha): 3 Magias para comprar ou trocar por uma sua
export function Witch() {
  const b = R.barraca;
  const of = b ? b.of : [];
  const acabou = !b || b.feitas >= 2;
  return (
    <div data-screen className={`${WRAP} grid gap-4`}>
      <Scene
        cor={2}
        art={
          <svg viewBox="0 0 360 230" aria-hidden="true" className="h-auto w-full">
            <g fill="currentColor">
              <path d="M300 26a18 18 0 1 0 14 30a15 15 0 1 1 -14 -30z" />
              <path d="M0 204 Q120 192 180 198 T360 196 V230 H0Z" />
              {/* a barraca: lona listrada com a porta aberta */}
              <path d="M70 200 L150 70 L230 200Z" />
              <path d="M150 66v-18M150 48l14 6l-14 6" stroke="currentColor" strokeWidth="3" />
              {/* o caldeirão com fumaça */}
              <path d="M246 170h64a32 30 0 0 1 -64 0z" />
              <rect x="240" y="164" width="76" height="8" rx="2" />
              <path d="M256 200l-8 6M300 200l8 6" stroke="currentColor" strokeWidth="4" />
            </g>
            <g fill="var(--pp)">
              <path d="M150 110 L176 200 H124Z" />
              <path d="M100 176l16-30M200 176l-16-30" stroke="var(--pp)" strokeWidth="4" />
              <circle cx="266" cy="158" r="5" />
              <circle cx="284" cy="152" r="4" />
              <circle cx="296" cy="160" r="3" />
              <path d="M50 70l4 10l10 4l-10 4l-4 10l-4-10l-10-4l10-4z" />
              <path d="M226 40l3 7l7 3l-7 3l-3 7l-3-7l-7-3l7-3z" />
            </g>
            <path
              d="M272 140c-10-14 10-18 0-34M290 136c-8-12 8-16 0-30"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        }
      >
        <p className={KICKER}>Na estrada</p>
        <h2 className={H2}>Barraca da Bruxa</h2>
        <p className="m-0">
          Compre uma Magia ou troque uma Magia sua por uma destas (a sua fica com a Bruxa). Magia
          igual no mesmo goblin sobe de nível. Até 2 negócios por visita.
          {b ? ` Negócios: ${b.feitas} de 2.` : ''}
        </p>
        <div className="flex flex-wrap gap-4 [--cw:150px]">
          {of.map((k, i) => (
            <div key={k + i} data-oferta={k} className="grid justify-items-start gap-2">
              <MagicCard k={k} />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={acabou || R.coins < precoBruxa(k)}
                  className={`${MAGIC} px-3 text-small`}
                  onClick={() => A.bruxaCompra(String(i))}
                >
                  Comprar ({precoBruxa(k)} cobres)
                </button>
                <button
                  type="button"
                  disabled={acabou}
                  className={`${INK} px-3 text-small`}
                  onClick={() => A.bruxaTroca(String(i))}
                >
                  Trocar
                </button>
              </div>
              {MAG[k].slots ? <span className="text-note">Ocupa 2 slots.</span> : null}
            </div>
          ))}
          {!of.length ? <p className="m-0">A Bruxa não tem mais nada para vender.</p> : null}
        </div>
        <button
          type="button"
          className={`${STAMP} justify-self-start px-6 text-xl`}
          onClick={() => A.toBet()}
        >
          Seguir para a partida {R.n}
        </button>
      </Scene>
    </div>
  );
}
