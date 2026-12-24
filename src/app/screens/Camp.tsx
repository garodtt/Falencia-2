import type { CSSProperties } from 'react';
import { A } from '../../game/actions.ts';
import { bolsaCap } from '../../game/meta.ts';
import { R } from '../../game/state.ts';
import { BolsaRun } from '../components/BolsaRun.tsx';
import { Coin } from '../components/Coin.tsx';
import { OBJ } from '../components/Objetos.tsx';
import { H2, KICKER, WRAP } from '../components/variants.ts';

import { Scene } from '../components/Scene.tsx';

// acampamento: 1 item e 2 cobres, ou 6 cobres
export function Camp() {
  const full = R.items.length >= bolsaCap();
  const choice =
    'grid justify-items-start gap-1 rounded-print border-2 border-ink bg-paper p-4 text-left hover:-rotate-1 hover:bg-paper-2';
  return (
    <div data-screen className={WRAP}>
      <Scene
        cor={0}
        art={
          <svg viewBox="0 0 360 230" aria-hidden="true" className="h-auto w-full">
            <g fill="currentColor">
              <path d="M300 30a16 16 0 1 0 12 26a13 13 0 1 1 -12 -26z" />
              <path d="M0 196 Q90 182 180 190 T360 186 V230 H0Z" />
              <path d="M118 206 L240 176 L246 188 L124 218Z" />
              <path d="M118 176 L240 206 L234 218 L112 188Z" />
            </g>
            <g className="origin-[181px_184px] animate-flame">
              <path
                d="M181 184c-34 0-40-30-24-52c6 12 14 14 14 14c-4-22 8-44 26-54c-4 18 6 28 14 40c8 12 10 22 6 32c-4 12-16 20-36 20z"
                fill="currentColor"
              />
              <path
                d="M181 180c-14 0-18-14-10-24c2 6 6 7 6 7c-2-10 4-20 12-24c-2 8 2 12 4 18c4 8 2 14-2 18c-2 3-6 5-10 5z"
                fill="var(--pp)"
              />
            </g>
          </svg>
        }
      >
        <p className={KICKER}>Acampamento</p>
        <h2 className={H2}>Uma pausa ao pé do fogo</h2>
        <p className="m-0">Escolha uma coisa antes de seguir para a partida {R.n}.</p>
        <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
          <button
            type="button"
            className={choice}
            style={{ '--pp': 'var(--color-paper)' } as CSSProperties}
            onClick={() => A.rest('item')}
          >
            <span className="size-12">{OBJ.bau}</span>
            <b className="text-xl font-black">Revirar a bolsa</b>
            <span className="text-small text-ink-2">
              1 item aleatório e 2 cobres{full ? ' (Bolsa cheia: só os cobres)' : ''}
            </span>
          </button>
          <button type="button" className={choice} onClick={() => A.rest('coins')}>
            <Coin run className="size-11" />
            <b className="text-xl font-black">Contar cobres</b>
            <span className="text-small text-ink-2">6 cobres</span>
          </button>
        </div>
      </Scene>
      {full ? (
        <div className="mt-4">
          <BolsaRun />
        </div>
      ) : null}
    </div>
  );
}
