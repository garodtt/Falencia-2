import { A } from '../../game/actions.ts';
import { CHAOS } from '../../game/data/caos.ts';
import { chT } from '../../game/match.ts';
import { R, S } from '../../game/state.ts';
import { Icon } from '../components/Icon.tsx';
import { INK, PAPER } from '../components/variants.ts';
import { useUi } from '../store.ts';
import { Board } from './Board.tsx';
import { Bolsa } from './Bolsa.tsx';
import { Hand } from './Hand.tsx';
import { Hint } from './Hint.tsx';
import { Side } from './Side.tsx';
import { canDiscard, canPlay } from './view.ts';

// botões de ação da rodada
function Actions() {
  const n = S.sel.length;
  if (R.ph === 'dormindo')
    return (
      <>
        <button
          type="button"
          className={`${PAPER} min-w-[120px] max-sm:min-w-0 max-sm:px-3 max-sm:text-small`}
          disabled={!canDiscard()}
          onClick={() => A.discard()}
        >
          <Icon name="rotate" /> Descartar{n ? ' ' + n : ''}
        </button>
        <button
          type="button"
          className={`${INK} min-w-[170px] max-sm:min-w-0 max-sm:px-3 max-sm:text-small`}
          disabled={!canPlay()}
          onClick={() => A.play()}
        >
          Jogar{n ? ' ' + n : ''} goblin{n === 1 ? '' : 's'}
        </button>
      </>
    );
  if (R.ph === 'acordado')
    return (
      <button
        type="button"
        className={`${INK} min-w-[170px] max-sm:min-w-0 max-sm:px-3 max-sm:text-small`}
        onClick={() => A.resolve()}
      >
        <Icon name="sun" /> Resolver rodada
      </button>
    );
  return (
    <button
      type="button"
      className={`${INK} min-w-[170px] max-sm:min-w-0 max-sm:px-3 max-sm:text-small`}
      onClick={() => A.next()}
    >
      {!R.hand.length || !R.rv.hand.length ? 'Ver resultado' : 'Próxima rodada'}
    </button>
  );
}

// clarão do resultado em cima da mesa (cor conforme o resultado)
function Flash() {
  const f = useUi((s) => s.flash);
  if (!f) return null;
  const bg = f.tone === 'gold' ? 'bg-gold' : f.tone === 'good' ? 'bg-good' : 'bg-stamp';
  return (
    <div
      key={f.id}
      className={`pointer-events-none absolute inset-0 z-5 opacity-0 ${bg} animate-[flash_.45s_ease-out]`}
      onAnimationEnd={() => useUi.setState({ flash: null })}
    />
  );
}

// A mesa. Ocupa a altura da tela (a mão sempre visível); a carta (--cw) se ajusta à altura.
// No celular, o painel lateral vai para baixo da mesa.
export function Table() {
  return (
    <div
      data-screen
      className="grid min-h-0 flex-1 grid-cols-[270px_minmax(0,1fr)] gap-3 overflow-hidden p-3 narrow:grid-cols-1 narrow:overflow-y-auto narrow:p-2"
    >
      <div className="min-h-0 overflow-y-auto narrow:order-2 narrow:overflow-visible">
        <Side />
      </div>
      <section
        data-felt
        className="relative flex min-h-0 flex-col items-center justify-between gap-2 overflow-hidden rounded-[4px] border-8 border-table-frame bg-table px-[clamp(8px,2vw,20px)] pt-2.5 pb-2 text-page-ink [--cw:clamp(50px,min(7vw,calc((100dvh-350px)/3.75)),120px)] narrow:h-[calc(100dvh-96px)] narrow:flex-none max-sm:h-[calc(100dvh-140px)]! narrow:border-[5px] narrow:[--cw:clamp(46px,min(18vw,calc((100dvh-380px)/4)),96px)] land:h-auto land:min-h-[calc(100dvh-60px)] land:[--cw:58px]"
      >
        <Flash />
        {R.chaos ? (
          <span
            className="print hidden max-w-full rounded-print border-2 border-line bg-chaos-paper px-2 py-0.5 text-center text-note font-bold text-ink narrow:block"
            title={chT(R.chaos)}
          >
            <Icon name="bolt" /> Caos: <b>{CHAOS[R.chaos].n}</b> · {chT(R.chaos)}
            {R.chaos2 ? (
              <>
                {' '}
                + <b>{CHAOS[R.chaos2].n}</b> · {chT(R.chaos2)}
              </>
            ) : null}
          </span>
        ) : null}
        <Board />
        <div
          data-msg
          className="flex min-h-[52px] w-full flex-col items-center justify-center gap-1.5 overflow-y-auto text-center text-body leading-snug font-bold max-sm:text-small"
        >
          <Hint />
        </div>
        <Hand />
        <div className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 max-sm:gap-x-2">
          <div className="flex gap-2">
            <Actions />
          </div>
          <Bolsa />
        </div>
      </section>
    </div>
  );
}
