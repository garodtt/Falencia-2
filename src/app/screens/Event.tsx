import { A } from '../../game/actions.ts';
import { R, S } from '../../game/state.ts';
import { PackView } from '../components/PackView.tsx';
import { H2, KICKER, STAMP, WRAP } from '../components/variants.ts';

import { Scene } from '../components/Scene.tsx';

// evento na estrada: o texto do que aconteceu (e às vezes um pacote)
export function Event() {
  return (
    <div data-screen className={`${WRAP} grid gap-4`}>
      <Scene
        cor={3}
        art={
          <svg viewBox="0 0 360 230" aria-hidden="true" className="h-auto w-full">
            <g fill="currentColor">
              <path d="M50 30a16 16 0 1 0 12 26a13 13 0 1 1 -12 -26z" />
              <path d="M0 150c60-22 120-26 180-14s120 8 180-10v104H0z" />
              <rect x="246" y="86" width="10" height="112" />
              <path d="M212 94h76l14 13l-14 13h-76z" />
              <path d="M290 128h-68l-12 12l12 12h68z" />
              <path d="M84 200c-8-30 6-46 20-56c-2 18 10 26 8 56z" />
            </g>
            <path d="M120 230C150 200 176 172 186 146h10c6 26 26 56 64 84z" fill="var(--pp)" />
            <path d="M190 160v8M188 184v10M184 208v14" stroke="currentColor" strokeWidth="3" />
            <g fill="var(--pp)" fontSize="13" fontWeight="900" className="font-display">
              <text x="224" y="112">
                TRONO
              </text>
              <text x="230" y="145">
                CASA
              </text>
            </g>
          </svg>
        }
      >
        <p className={KICKER}>Na estrada</p>
        <h2 className={H2}>Algo no caminho</h2>
        <div className="rounded-print border-2 border-ink bg-paper p-4 text-md">{R.ev}</div>
        {S.pack ? null : (
          <button
            type="button"
            className={`${STAMP} justify-self-start px-6 text-xl`}
            onClick={() => A.toBet()}
          >
            Seguir para a partida {R.n}
          </button>
        )}
      </Scene>
      {S.pack ? <PackView /> : null}
    </div>
  );
}
