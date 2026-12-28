import type { CSSProperties } from 'react';
import { hsh, Xilo } from '../components/Xilo.tsx';
import { CardBack } from '../components/cards/CardBack.tsx';
import { GobCard } from '../components/cards/GobCard.tsx';
import { MonsterCard } from '../components/cards/MonsterCard.tsx';
import { Icon } from '../components/Icon.tsx';
import { tl } from '../../game/meta.ts';
import { evalBoth, pw, target } from '../../game/rules.ts';
import type { SideEval } from '../../game/rules.ts';
import { R } from '../../game/state.ts';
import type { Card } from '../../game/types.ts';
import { selSum } from './view.ts';

// placar de um lado: soma grande, a conta ("16 + 8 − 2") e a distância até o alvo
function Score({
  who,
  e,
  win,
  lose,
  idle,
  nota,
}: {
  who: string;
  e?: SideEval;
  win?: boolean;
  lose?: boolean;
  idle?: { big: string; sub: string };
  nota?: string; // um aviso embaixo da distância (ex.: margem anulada pelo rival)
}) {
  const eq = e
    ? `${(e.xs || []).join(' + ') || '0'}${e.delta ? ` ${e.delta > 0 ? '+' : '−'} ${Math.abs(e.delta)}` : ''}`
    : '';
  return (
    <div
      data-sum={e ? e.sum : undefined}
      className={`grid min-w-[96px] max-w-full justify-items-center rounded-print border-2 bg-paper px-3 py-1.5 text-center text-ink max-sm:min-w-0 max-sm:px-1.5 max-sm:py-1 ${win ? 'border-good' : 'border-line'}`}
    >
      <small className="max-w-[14ch] truncate text-small font-bold text-ink-2">{who}</small>
      <b
        className={`font-display text-sum leading-none font-black max-sm:text-3xl ${win ? 'text-good' : lose ? 'text-stamp' : ''}`}
      >
        {e ? e.sum : idle!.big}
      </b>
      {e ? <span className="text-small font-bold">{eq}</span> : null}
      <em className="text-note text-ink-2 not-italic">
        {e ? `a ${e.dist} do alvo${e.margin ? `, margem ${e.margin}` : ''}` : idle!.sub}
      </em>
      {nota ? (
        <em data-nota className="max-w-[16ch] text-note font-bold text-stamp not-italic">
          {nota}
        </em>
      ) : null}
    </div>
  );
}

// cartas jogadas por um lado (pequenas, encavaladas se não couberem)
function Played({
  cards,
  xs,
  hidden,
}: {
  cards: Card[];
  xs?: number[];
  hidden?: (g: Card) => boolean;
}) {
  return (
    <div className="flex min-h-[calc(var(--ch)*0.72)] justify-center [--cw:calc(var(--cw-board)*0.72)] *:not-first:-ml-[calc(var(--cw)*0.28)] max-sm:*:not-first:-ml-[calc(var(--cw)*0.45)]">
      {cards.map((g, i) =>
        hidden && hidden(g) ? (
          <CardBack key={g.uid} />
        ) : (
          <GobCard key={g.uid} g={g} eff={xs ? xs[i] : null} />
        ),
      )}
    </div>
  );
}

// o que se sabe da mão do rival antes da jogada (Estudo do território Azul)
function Study() {
  const rv = R.rv;
  if (tl('a_estu') >= 3 && R.round === 1)
    return (
      <div className="flex flex-wrap justify-center gap-[3px] [--cw:26px]">
        {rv.hand.map((g) => (
          <GobCard key={g.uid} g={g} mini />
        ))}
      </div>
    );
  const seen = rv.hand.filter((g) => R.studied.includes(g.uid!));
  return (
    <div className="grid justify-items-center gap-1">
      {R.study ? (
        <span className="text-note text-page-ink">
          Estudo: {R.study.min} a {R.study.max}
        </span>
      ) : null}
      <div
        className="flex max-w-[160px] flex-wrap justify-center gap-[3px] [--cw:22px]"
        aria-label={`Mão do rival: ${rv.hand.length} cartas`}
      >
        {seen.map((g) => (
          <GobCard key={g.uid} g={g} mini />
        ))}
        {Array.from({ length: Math.min(rv.hand.length - seen.length, 14) }, (_, i) => (
          <i key={i} className="block h-6 w-4 rounded-print border-[1.5px] border-line bg-back" />
        ))}
      </div>
    </div>
  );
}

// O centro da mesa: você à esquerda, o monstro no meio, o rival à direita.
export function Board() {
  const rv = R.rv;
  const awake = R.ph !== 'dormindo';
  const ev = awake ? evalBoth() : null;
  const w = ev ? ev.me.dist < ev.rv.dist : false,
    l = ev ? ev.me.dist > ev.rv.dist : false;
  const sel = selSum();
  const mood =
    R.ph === 'fim' && R.out ? (R.out.win === 'rv' ? 'smug' : R.out.win === 'me' ? 'sad' : '') : '';
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-[clamp(6px,2.4vw,32px)] [--cw-board:var(--cw)]">
      <div className="grid justify-items-end gap-2 max-sm:justify-items-center">
        {ev ? (
          <Score
            who="Você"
            e={ev.me}
            win={w}
            lose={l}
            // as Visagens anulam a sua margem: sem o aviso parece que a Magia não funcionou
            nota={pw('visagem') ? 'sua margem não vale (Assombração)' : undefined}
          />
        ) : (
          <Score
            who="Sua seleção"
            idle={{
              big: sel.n ? String(sel.s) : '–',
              sub: sel.n ? `${sel.n} carta${sel.n > 1 ? 's' : ''}` : 'escolha na mão',
            }}
          />
        )}
        <Played cards={R.play} xs={ev ? ev.me.xs : undefined} />
      </div>
      <div className="grid justify-items-center gap-1.5">
        <span
          className={`inline-flex items-center gap-1.5 rounded-print bg-ink px-2 py-0.5 text-note font-bold whitespace-nowrap text-paper`}
        >
          <Icon name={R.ph === 'dormindo' ? 'moon' : R.ph === 'acordado' ? 'sun' : 'info'} />
          Rodada {R.round}:{' '}
          {R.ph === 'dormindo' ? 'dormindo' : R.ph === 'acordado' ? 'acordado' : 'resultado'}
        </span>
        <div className="[--cw:calc(var(--cw-board)*1.22)]">
          <MonsterCard
            m={R.mon}
            awake={awake}
            peek={R.use.peek}
            target={awake ? target() : undefined}
          />
        </div>
        {awake && target() !== R.mon.v ? (
          <span data-alvo className="text-small font-bold text-page-ink">
            Alvo {target()}: monstro {R.mon.v} {target() > R.mon.v ? '+' : '−'}{' '}
            {Math.abs(target() - R.mon.v)}
          </span>
        ) : null}
      </div>
      <div className="grid justify-items-start gap-2 max-sm:justify-items-center">
        <div className="flex max-w-full items-center gap-2">
          <span
            style={{ '--pp': 'var(--color-paper-2)' } as CSSProperties}
            className="print size-11 flex-none border-2 border-line bg-paper-2 p-0.5 text-ink max-sm:size-9"
          >
            <Xilo seed={'rv' + rv.n} tr={hsh(rv.n) % 64} crown={!!rv.boss} mood={mood} />
          </span>
          <span className="min-w-0 text-md leading-tight font-black text-page-ink max-sm:hidden">
            {rv.n}
          </span>
        </div>
        {ev ? (
          <Score who={rv.n} e={ev.rv} win={l} lose={w} />
        ) : (
          <Score who={rv.n} idle={{ big: '?', sub: R.rvPre ? 'já escolheu' : 'pensando' }} />
        )}
        {awake ? (
          <Played cards={R.rvPlay} xs={ev!.rv.xs} />
        ) : R.rvPre ? (
          <Played cards={R.rvPlay} hidden={(g) => !(R.clinS || []).includes(g.uid!)} />
        ) : (
          <Study />
        )}
        {rv.par ? (
          <div
            data-parceiro-jogada
            className="grid justify-items-start gap-1 max-sm:justify-items-center"
          >
            <span className="text-note font-bold text-page-ink-2">
              {rv.par.n}
              {awake
                ? R.parPlay && R.parPlay.length
                  ? ': não valeu'
                  : ': não jogou'
                : ': jogando junto'}
            </span>
            {awake && R.parPlay && R.parPlay.length ? (
              <div className="opacity-60 [--cw-board:calc(var(--cw)*0.7)]">
                <Played cards={R.parPlay} />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
