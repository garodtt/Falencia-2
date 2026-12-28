import { A } from '../../game/actions.ts';
import { podeForja } from '../../game/baralho.ts';
import { COR, RAR } from '../../game/data/base.ts';
import {
  CARIMBOS,
  CBK,
  FERREIRO,
  TALHA_COLAR,
  TALHA_PARTIR,
  TINTA,
} from '../../game/data/baralho.ts';
import type { Card } from '../../game/types.ts';
import { paperOf } from './cards/cardBase.ts';
import { INK, PAPER } from './variants.ts';

// v25: ferramentas da Forja de goblins (Ferreiro, Tinturaria, Talhador e Carimbos) para as cartas
// marcadas. O botão desligado diz no balão por que não dá.
export function ForjaFerramentas({ cs }: { cs: Card[] }) {
  const g = cs.length === 1 ? cs[0] : null;
  const btn = (
    label: string,
    e: string | null,
    on: () => void,
    tone = PAPER,
    style?: React.CSSProperties,
  ) => (
    <button
      type="button"
      className={`${tone} min-h-8 text-small`}
      disabled={!!e}
      title={e || undefined}
      style={style}
      onClick={on}
    >
      {label}
    </button>
  );
  return (
    <div data-forja className="grid gap-2.5 rounded-print border-2 border-line p-3">
      <b>
        {g
          ? `Na bigorna: ${g.v} ${COR[g.c]} ${RAR[g.r]}${g.cb ? ` · carimbo de ${CARIMBOS[g.cb].n}` : ''}`
          : cs.length === 2
            ? `Na bigorna: ${cs[0].v} e ${cs[1].v}`
            : 'Marque 1 goblin para o Ferreiro, a Tinturaria, o Talhador ou um Carimbo (ou 2 para colar).'}
      </b>
      {g ? (
        <>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-small">Ferreiro ({FERREIRO[g.r]} ouro):</span>
            {btn('−1', podeForja('ferreiro', cs, -1), () => A.forja1('ferreiro:-1'))}
            {btn('+1', podeForja('ferreiro', cs, 1), () => A.forja1('ferreiro:1'))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-small">Tinturaria ({TINTA[g.r]} ouro):</span>
            {COR.map((c, i) =>
              btn(c, podeForja('tinta', cs, i), () => A.forja1(`tinta:${i}`), `${PAPER} print`, {
                background: paperOf(i),
              }),
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-small">Talhador ({TALHA_PARTIR} ouro):</span>
            {btn('Partir em dois', podeForja('partir', cs), () => A.forja1('partir'), INK)}
            <span className="text-note text-muted">cada metade sai uma raridade abaixo</span>
          </div>
          <div className="grid gap-1.5">
            <span className="text-small">Carimbo (um por goblin, fica para sempre):</span>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {CBK.map((k) => (
                <div key={k} className="flex items-start gap-2">
                  {btn(`${CARIMBOS[k].n} · ${CARIMBOS[k].p}`, podeForja('carimbo', cs, k), () =>
                    A.forja1(`carimbo:${k}`),
                  )}
                  <span className="text-note text-muted">{CARIMBOS[k].t}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : cs.length === 2 ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-small">Talhador ({TALHA_COLAR} ouro):</span>
          {btn(
            `Colar em um ${cs[0].v + cs[1].v}`,
            podeForja('colar', cs),
            () => A.forjaColar(),
            INK,
          )}
          <span className="text-note text-muted">
            fica com a cor e o carimbo do primeiro marcado e a maior raridade
          </span>
        </div>
      ) : null}
    </div>
  );
}
