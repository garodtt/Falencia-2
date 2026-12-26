import { A } from '../../game/actions.ts';
import { CHAOS } from '../../game/data/caos.ts';
import { IT, ib, icg } from '../../game/data/itens.ts';
import { chT } from '../../game/match.ts';
import { bolsaCap } from '../../game/meta.ts';
import { R, S } from '../../game/state.ts';
import { Icon } from '../components/Icon.tsx';
import { whenIcon } from '../components/cards/TextCard.tsx';
import { ItemTip } from '../components/tips/ItemTip.tsx';
import { Tooltip } from '../components/tooltip/Tooltip.tsx';
import { INK, PAPER } from '../components/variants.ts';
import { useUi } from '../store.ts';
import { Board } from './Board.tsx';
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
          className={`${PAPER} min-w-[120px]`}
          disabled={!canDiscard()}
          onClick={() => A.discard()}
        >
          <Icon name="rotate" /> Descartar{n ? ' ' + n : ''}
        </button>
        <button
          type="button"
          className={`${INK} min-w-[170px]`}
          disabled={!canPlay()}
          onClick={() => A.play()}
        >
          Jogar{n ? ' ' + n : ''} goblin{n === 1 ? '' : 's'}
        </button>
      </>
    );
  if (R.ph === 'acordado')
    return (
      <button type="button" className={`${INK} min-w-[170px]`} onClick={() => A.resolve()}>
        <Icon name="sun" /> Resolver rodada
      </button>
    );
  return (
    <button type="button" className={`${INK} min-w-[170px]`} onClick={() => A.next()}>
      {!R.hand.length || !R.rv.hand.length ? 'Ver resultado' : 'Próxima rodada'}
    </button>
  );
}

// itens da Bolsa (lua: antes de jogar; sol: depois da revelação)
function Bolsa() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      <span className="inline-flex items-center gap-1 text-small font-bold text-page-ink">
        <Icon name="bag" /> Bolsa {R.items.length}/{bolsaCap()}
      </span>
      {R.items.length ? (
        R.items.map((k, i) => {
          const it = IT(k);
          const ok = (it.w === 'D' && R.ph === 'dormindo') || (it.w === 'A' && R.ph === 'acordado');
          const why = ok
            ? undefined
            : it.w === 'P'
              ? 'Use na tela da aposta, antes da partida.'
              : it.w === 'R'
                ? 'Funciona sozinho, na hora certa.'
                : it.w === 'D'
                  ? 'Só com o monstro dormindo, antes de jogar.'
                  : 'Só com o monstro acordado, depois de jogar.';
          return (
            // aria-disabled (e não disabled) para o balão abrir mesmo quando não dá para usar
            <Tooltip key={i} content={() => <ItemTip k={k} why={why} />}>
              <button
                type="button"
                data-item={k}
                aria-disabled={!ok}
                onClick={ok ? () => A.item(String(i)) : undefined}
                className={`inline-flex min-h-8 items-center gap-1 print rounded-print border-2 border-line bg-item-paper px-2 text-small font-bold text-ink aria-disabled:opacity-45 ${it.rare ? 'outline-2 outline-stamp' : ''}`}
              >
                <Icon name={whenIcon(it.w)} />
                {it.n}
                {icg(k) ? <span className="font-normal">({icg(k)})</span> : null}
              </button>
            </Tooltip>
          );
        })
      ) : (
        <span className="text-small text-page-ink-2">vazia</span>
      )}
      {R.equip.length ? (
        <span data-equipados className="inline-flex flex-wrap items-center gap-1.5">
          <span className="ml-2 text-small font-bold text-page-ink">Equipados</span>
          {R.equip.map((k, i) => (
            <Tooltip key={i} content={() => <ItemTip k={k} />}>
              <span
                tabIndex={0}
                data-equip={k}
                className={`inline-flex min-h-8 items-center gap-1 print rounded-print border-2 border-dashed border-line bg-paper px-2 text-small font-bold text-ink ${IT(k).rare === 2 ? 'outline-2 outline-gold' : IT(k).maldito ? 'outline-2 outline-stamp' : ''}`}
              >
                {IT(k).n}
                {ib(k) === 'bussola' && R.bussola ? (
                  <span className="font-normal">: {R.bussola}</span>
                ) : null}
              </span>
            </Tooltip>
          ))}
        </span>
      ) : null}
    </div>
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
        className="relative flex min-h-0 flex-col items-center justify-between gap-2 overflow-hidden rounded-[4px] border-8 border-table-frame bg-table px-[clamp(8px,2vw,20px)] pt-2.5 pb-2 text-page-ink [--cw:clamp(50px,min(7vw,calc((100dvh-350px)/3.75)),120px)] narrow:h-[calc(100dvh-96px)] narrow:flex-none narrow:border-[5px] narrow:[--cw:clamp(46px,min(18vw,calc((100dvh-380px)/4)),96px)] land:h-auto land:min-h-[calc(100dvh-60px)] land:[--cw:58px]"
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
        <div className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <div className="flex gap-2">
            <Actions />
          </div>
          <Bolsa />
        </div>
      </section>
    </div>
  );
}
