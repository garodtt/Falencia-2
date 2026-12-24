import { A } from '../../game/actions.ts';
import { CONDS, regiao } from '../../game/data/base.ts';
import { IT, itemTxt } from '../../game/data/itens.ts';
import { KINGS } from '../../game/data/reis.ts';
import { nextBoss } from '../../game/run.ts';
import { M, R } from '../../game/state.ts';
import { hsh, Xilo } from '../components/Xilo.tsx';
import { KICKER, PAPER, STAMP, WRAP } from '../components/variants.ts';

// Antes de cada partida: o cartaz do rival (procura-se) e a nota promissória da aposta.
export function Bet() {
  const rv = R.rv;
  const nC = Object.values(R.bet.c).filter(Boolean).length;
  const pre = R.items.map((k, i) => [k, i] as const).filter(([k]) => IT(k).w === 'P');
  const rg = regiao(R.n);
  const kg = KINGS[M.rei!];
  const nb = nextBoss();
  return (
    <div data-screen className={`${WRAP} grid gap-5`}>
      {R.n >= 21 && rg[0] !== regiao(R.n - 1)[0] ? (
        <div className="grid gap-1 rounded-print bg-ink p-4 text-paper">
          <b className="text-2xl font-black">Você entrou em {rg[1]}</b>
          <span className="text-small">
            {R.n === 50
              ? 'O Rei Falido espera no Trono. Vencê-lo conclui a jornada.'
              : 'Daqui em diante os rivais ficam mais duros. A jornada termina no Trono, na partida 50.'}
          </span>
        </div>
      ) : null}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-[clamp(18px,3vw,40px)] narrow:grid-cols-1">
        <div className="grid content-start gap-4">
          <div
            className={`grid -rotate-1 justify-items-center gap-1.5 border-[3px] border-line p-5 text-center text-ink ${rv.boss ? 'print bg-boss-paper' : 'bg-paper'}`}
          >
            <p className={`${KICKER} text-xl tracking-[.14em]`}>
              {rv.boss ? (rv.final ? 'Chefe final' : 'Procura-se: chefe') : 'Procura-se'}
            </p>
            <div className="print size-[150px] border-2 border-line bg-paper-2 p-1.5 [--pp:var(--color-paper-2)]">
              <Xilo seed={'rv' + rv.n} tr={hsh(rv.n) % 64} crown={!!rv.boss} />
            </div>
            <h2 className="m-0 text-title leading-tight font-black">{rv.n}</h2>
            <p className="m-0 text-small">{rv.pow}</p>
            <p className="m-0 text-small font-bold">
              {rv.hand.length} cartas na mão, {rv.items.length} itens.
              {rv.boss && rv.decks
                ? ` Tem ${rv.decks.length} baralhos possíveis e ${(rv.phases || []).length} fase(s) escondida(s).`
                : ''}{' '}
              Recompensa: {R.reward} cobres.
            </p>
          </div>
          <p className="m-0 text-body font-bold">
            Partida {R.n} de 50, em {rg[1]}.
            {nb ? (
              <>
                {' '}
                O chefe da partida {nb.n} será <b>{nb.b.n}</b>.
              </>
            ) : null}
          </p>
          {pre.length ? (
            <div className="flex flex-wrap gap-2">
              {pre.map(([k, i]) => (
                <button
                  key={i}
                  type="button"
                  className={`${PAPER} text-small`}
                  onClick={() => A.item(String(i))}
                >
                  {IT(k).n}: {itemTxt(k)}
                </button>
              ))}
            </div>
          ) : null}
          {R.nextHand ? (
            <p className="m-0 text-small">Reforços ativos: começa com {R.nextHand} cartas.</p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={`${STAMP} min-h-14 px-7 text-xl`}
              onClick={() => A.fight()}
            >
              Entrar na partida
            </button>
            <button type="button" className={PAPER} onClick={() => A.quit()}>
              Desistir da run
            </button>
          </div>
        </div>
        <div className="grid gap-2.5 rounded-print border-2 border-line bg-paper px-5 py-5 text-ink">
          <p className={KICKER}>Nota promissória nº {R.n}</p>
          <p className="m-0 text-md">Eu, {kg.nome}, aposto</p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className={`${PAPER} size-11 p-0 text-xl`}
              onClick={() => A.betAmt('-1')}
              aria-label="Menos"
            >
              −
            </button>
            <span
              data-bet
              className="min-w-[1.4em] text-center font-display text-5xl leading-none font-black text-stamp"
            >
              {R.bet.v}
            </span>
            <button
              type="button"
              className={`${PAPER} size-11 p-0 text-xl`}
              onClick={() => A.betAmt('1')}
              aria-label="Mais"
            >
              +
            </button>
            <span className="text-small">
              cobres (até {R.maxBet}; você tem {R.coins})
            </span>
          </div>
          <p className="m-0 text-md">contra {rv.n}, e prometo também:</p>
          <div className="grid">
            {Object.keys(CONDS).map((k) => (
              <label
                key={k}
                className="flex cursor-pointer items-center gap-2.5 border-b-[1.5px] border-dashed border-line-2 px-0.5 py-2 text-body font-bold"
              >
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={!!R.bet.c[k]}
                  onChange={() => A.betCond(k)}
                />
                <span className="grid size-6 flex-none place-items-center border-2 border-line text-lg leading-none font-black text-stamp peer-focus-visible:outline-3 peer-focus-visible:outline-stamp">
                  {R.bet.c[k] ? '✕' : ''}
                </span>
                {CONDS[k]}
              </label>
            ))}
          </div>
          <p className="m-0 text-small">
            {R.bet.v
              ? `Vencendo e cumprindo tudo: recebo a aposta de volta e mais ${R.bet.v * 2 + nC}. Falhando: perco ${R.bet.v + nC}.`
              : 'Sem aposta, a partida vale só a recompensa. Cada condição marcada soma 1 no ganho e 1 na perda.'}
          </p>
          <p className="m-0 justify-self-end border-b-[1.5px] border-line px-3 pb-0.5 text-xl font-bold italic">
            {kg.nome}
          </p>
          <details className="text-small">
            <summary className="cursor-pointer">Como a aposta funciona</summary>
            Os cobres apostados saem da sua mão quando a partida começa. Se você vencer e cumprir
            todas as condições marcadas, recebe a aposta de volta, mais o dobro dela, mais 1 por
            condição. Se vencer mas falhar uma condição, perde a aposta e paga mais 1 por condição.
          </details>
        </div>
      </div>
    </div>
  );
}
