import { COR, RAR, TRN } from '../../../game/data/base.ts';
import { MAG } from '../../../game/data/magias.ts';
import { CARIMBOS, marcasPara } from '../../../game/data/baralho.ts';
import { slotsOf, traitList } from '../../../game/cards.ts';
import type { Card } from '../../../game/types.ts';
import { Icon, TRAIT_ICON } from '../Icon.tsx';

// o balão de um goblin: todas as características por extenso e cada slot de Magia
export function GobTip({ g, mg }: { g: Card; mg: string[] }) {
  const trs = traitList(g);
  const ns = slotsOf(g);
  return (
    <div className="grid gap-1.5 p-3">
      <b className="text-md font-black">
        {g.v} {COR[g.c]}, {RAR[g.r]}
      </b>
      <div className="flex flex-wrap gap-1">
        {trs.length ? (
          trs.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 rounded-print px-1.5 py-0.5 inset-ring-[1.5px] inset-ring-ink"
            >
              <Icon name={TRAIT_ICON[t]} />
              {TRN[t]}
            </span>
          ))
        ) : (
          <span>sem características</span>
        )}
      </div>
      {g.cb && CARIMBOS[g.cb] ? (
        <span data-tip-carimbo className="text-small">
          <b>Carimbo de {CARIMBOS[g.cb].n}:</b> {CARIMBOS[g.cb].t}
        </span>
      ) : null}
      {g.r < 4 && !g.tmp && (g.own || !g.uid) ? (
        <small className="text-muted">
          Veterano: {g.mk || 0} de {marcasPara(g.r)} cravadas para subir para {RAR[g.r + 1]}.
        </small>
      ) : null}
      {g.tmp ? (
        <b className="text-small text-stamp">
          Roubado do rival: fica no seu baralho só até o fim desta run.
        </b>
      ) : null}
      <small className="text-muted">
        Se o monstro amaldiçoar uma característica (ex.: “Chapéu = 0”), quem a tem vale 0 nessa
        rodada.
      </small>
      {ns ? (
        <div className="grid gap-1">
          {Array.from({ length: ns }, (_, i) =>
            mg[i] ? (
              <span
                key={i}
                className="print rounded-print border border-magic bg-magic-paper px-2 py-0.5"
              >
                ◆ <b>{MAG[mg[i]].n}</b>: {MAG[mg[i]].t}
              </span>
            ) : (
              <span key={i} className="rounded-print border border-dashed border-muted px-2 py-0.5">
                ◇ slot de Magia vazio
              </span>
            ),
          )}
        </div>
      ) : (
        <small className="text-muted">Sem slot de Magia (só Escassa ou melhor tem).</small>
      )}
    </div>
  );
}
