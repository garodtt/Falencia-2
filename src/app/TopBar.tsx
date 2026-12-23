import type { CSSProperties } from 'react';
import { A } from '../game/actions.ts';
import { regiao } from '../game/data/base.ts';
import { KINGS } from '../game/data/reis.ts';
import { M, R, S } from '../game/state.ts';
import { ResPill } from './components/Coin.tsx';
import { Icon } from './components/Icon.tsx';
import { Xilo } from './components/Xilo.tsx';
import { paperOf } from './components/cards/cardBase.ts';
import { useTick } from './store.ts';
import { TemaMenu } from './components/TemaMenu.tsx';

// barra de cima: marca, progresso da run, moedas, rei, som e regras
export function TopBar() {
  useTick();
  const bare = S.scr === 'inicio' && M.started && !R;
  const k = M.rei != null ? KINGS[M.rei] : null;
  const btn = `inline-flex min-h-9 items-center gap-1.5 rounded-print border-2 px-2.5 text-small font-bold border-page-line`;
  return (
    <header
      className={`${bare ? 'relative' : 'sticky top-0'} z-top flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 px-safe py-1.5 ${bare ? 'text-page-ink' : 'bg-top text-page-ink'}`}
    >
      {!bare ? (
        <span className="font-display text-2xl font-black tracking-wide max-sm:text-xl">
          Falência
        </span>
      ) : null}
      {R ? (
        <span className="grid min-w-[150px] flex-1 gap-1 max-sm:order-9 max-sm:basis-full">
          <b className="text-small font-bold whitespace-nowrap">
            Partida {R.n} de 50, {regiao(R.n)[1]}
          </b>
          <span className="block h-[5px] bg-page-line">
            <i
              className="block h-full bg-page-ink"
              style={{ width: `${Math.min(100, ((R.n - 1) / 50) * 100)}%` }}
            />
          </span>
        </span>
      ) : (
        <span className="flex-1" />
      )}
      {R ? <ResPill run value={R.coins} label="cobres" /> : null}
      <ResPill value={M.ouro} label="ouro" />
      {k && !bare ? (
        <span
          title={k.nome}
          style={{ '--pp': paperOf(k.cor) } as CSSProperties}
          className="print size-[38px] border-2 border-page-line bg-(--pp) p-0.5 text-ink max-sm:hidden"
        >
          <Xilo seed={'rei' + M.rei} tr={k.tr} crown />
        </span>
      ) : null}
      <TemaMenu className={btn} />
      <button
        type="button"
        className={`${btn} w-10 justify-center px-0`}
        onClick={() => A.som()}
        aria-pressed={M.som !== false}
        aria-label={M.som === false ? 'Ligar o som' : 'Desligar o som'}
      >
        <Icon name={M.som === false ? 'mute' : 'snd'} />
      </button>
      <button type="button" className={btn} onClick={() => A.rules()} aria-label="Regras">
        <Icon name="book" />
        <span className="max-sm:hidden">Regras</span>
      </button>
    </header>
  );
}
