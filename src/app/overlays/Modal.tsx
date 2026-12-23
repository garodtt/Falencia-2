import { Dialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { A } from '../../game/actions.ts';
import { COR, RAR, SACR, TRN } from '../../game/data/base.ts';
import { MAG } from '../../game/data/magias.ts';
import { slotsOf, traitList } from '../../game/cards.ts';
import { M, S } from '../../game/state.ts';
import type { Choice, Modal as ModalT } from '../../game/types.ts';
import { GobCard } from '../components/cards/GobCard.tsx';
import { MagicCard } from '../components/cards/TextCard.tsx';
import { paperOf } from '../components/cards/cardBase.ts';
import { DIALOG, INK, MAGIC, PAPER, SCRIM } from '../components/variants.ts';
import { useTick } from '../store.ts';
import { Estante } from './Estante.tsx';
import { Glossario } from './Glossario.tsx';
import { Regras } from './Regras.tsx';

const run = (c: Choice) => A[c.a](c.v);

// um botão de escolha (cor do território, Magia, papel ou tinta)
export function ChoiceButton({ c }: { c: Choice }) {
  const cls = c.tone === 'ghost' ? PAPER : c.tone === 'magic' ? MAGIC : INK;
  return (
    <button
      type="button"
      disabled={c.off}
      onClick={() => run(c)}
      style={c.color != null ? { background: paperOf(c.color) } : undefined}
      className={`${c.color != null ? `${PAPER} print` : cls} ${c.sub ? 'grid justify-items-start text-left' : ''} text-small`}
    >
      <span className="font-bold">{c.label}</span>
      {c.sub ? <span className="text-note font-medium opacity-80">{c.sub}</span> : null}
    </button>
  );
}

// escolhas de carta (goblin/Magia) num leque que quebra linha; o resto vira botões embaixo
function Choices({ m }: { m: ModalT }) {
  const cards = m.choices.filter((c) => c.card || c.mag);
  const btns = m.choices.filter((c) => !c.card && !c.mag);
  // Mapa Estelar: a carta e os botões dela ficam juntos
  const mapa = m.choices.some((c) => c.a === 'mapaTop' || c.a === 'mapaSwap');
  if (mapa) {
    const groups: Choice[][] = [];
    m.choices.forEach((c) => {
      if (c.card) groups.push([c]);
      else if (groups.length && c.label !== 'Fechar') groups[groups.length - 1].push(c);
    });
    return (
      <>
        <div className="flex flex-wrap justify-center gap-4 [--cw:88px]">
          {groups.map((g, i) => (
            <div key={i} className="grid justify-items-center gap-1.5">
              <GobCard g={g[0].card!} />
              {g.slice(1).map((c, j) => (
                <ChoiceButton key={j} c={c} />
              ))}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <ChoiceButton c={{ a: 'close', v: '', label: 'Fechar', tone: 'ghost' }} />
        </div>
      </>
    );
  }
  return (
    <>
      {cards.length ? (
        <div className="flex max-h-[52dvh] flex-wrap justify-center gap-2.5 overflow-y-auto p-1 [--cw:76px]">
          {cards.map((c, i) =>
            c.card ? (
              <GobCard key={i} g={c.card} onClick={c.off ? undefined : () => run(c)} />
            ) : (
              <MagicCard key={i} k={c.mag!} onClick={() => run(c)} />
            ),
          )}
        </div>
      ) : null}
      {btns.length ? (
        <div
          className={`flex flex-wrap gap-2 ${btns.length > 6 ? 'justify-center' : 'justify-end'}`}
        >
          {btns.map((c, i) => (
            <ChoiceButton key={i} c={c} />
          ))}
        </div>
      ) : null}
    </>
  );
}

// detalhe de um goblin da coleção
function CardInfo({ id }: { id: string }) {
  const g = M.cards.find((x) => x.id === id);
  if (!g) return null;
  const ns = slotsOf(g);
  const eq = M.equip[g.id] || [];
  const apex = g.r === 4 && traitList(g).length === 6;
  return (
    <div className="flex flex-wrap items-start gap-4 [--cw:120px]">
      <GobCard g={{ ...g, mg: eq }} tip={false} />
      <div className="grid min-w-[220px] flex-1 gap-2 text-small">
        <p className="m-0">
          <b>Características:</b>{' '}
          {traitList(g)
            .map((t) => TRN[t])
            .join(', ') || 'nenhuma'}
        </p>
        <p className="m-0">
          <b>Slots de Magia:</b> {ns}
          {ns ? '' : ' (Básicas não têm slot)'}. Sacrifício vale {SACR[g.r]} ouro.
        </p>
        {Array.from({ length: ns }, (_, i) => (
          <span
            key={i}
            className={`rounded-print border-[1.5px] px-2 py-1 ${eq[i] ? 'print border-magic bg-magic-paper' : 'border-dashed border-muted'}`}
          >
            Slot {i + 1}:{' '}
            {eq[i] ? (
              <>
                <b>{MAG[eq[i]].n}</b> · {MAG[eq[i]].t}
              </>
            ) : (
              'vazio'
            )}
          </span>
        ))}
        {apex ? (
          <p className="m-0 font-bold text-stamp">
            Ápice: esta carta já tem tudo. Fundir agora só muda número e território.
          </p>
        ) : null}
      </div>
    </div>
  );
}

// equipar Magias antes da run: a carta à esquerda, as Magias da Galeria à direita
function Equip({ m }: { m: ModalT }) {
  const g = M.cards.find((x) => x.id === m.cardId);
  if (!g) return null;
  const eq = M.equip[g.id] || [];
  const tirar = m.choices.filter((c) => c.a === 'unequip');
  const por = m.choices.filter((c) => c.a === 'equip');
  return (
    <div className="flex flex-wrap items-start gap-4">
      <div className="[--cw:120px]">
        <GobCard g={g} mg={eq} tip={false} />
      </div>
      <div className="grid min-w-[240px] flex-1 gap-2">
        <p className="m-0 text-small">
          {g.v} {COR[g.c]}, {RAR[g.r]}: {eq.length} de {slotsOf(g)} Magias.
        </p>
        {tirar.length ? (
          <div className="flex flex-wrap gap-1.5">
            {tirar.map((c, i) => (
              <ChoiceButton key={i} c={c} />
            ))}
          </div>
        ) : null}
        {por.length ? (
          <>
            <p className="m-0 text-small font-bold">Disponíveis no Livro de Magias:</p>
            <div className="grid max-h-[46dvh] gap-1.5 overflow-y-auto">
              {por.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => run(c)}
                  className="grid gap-0.5 rounded-print border-2 border-line bg-paper px-2.5 py-1.5 text-left hover:bg-paper-2"
                >
                  <b className="text-small">{c.label}</b>
                  <span className="text-note">{MAG[c.mag!].t}</span>
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

// a janela aberta (S.modal). Fechar pelo X, Esc ou clicando fora = A.close()
export function Modal() {
  useTick();
  const m = S.modal;
  let body: ReactNode = null;
  if (m) {
    if (m.kind === 'regras') body = <Regras />;
    else if (m.kind === 'glossario') body = <Glossario />;
    else if (m.kind === 'estante') body = <Estante />;
    else if (m.kind === 'carta') body = <CardInfo id={m.cardId!} />;
    else if (m.kind === 'equipar') body = <Equip m={m} />;
  }
  const close = m
    ? m.choices.filter((c) => c.a === 'close' && c.label && m.kind !== 'escolha')
    : [];
  const wide = m && ['regras', 'estante', 'equipar', 'carta'].includes(m.kind);
  return (
    <Dialog.Root open={!!m} onOpenChange={(o) => (o ? null : A.close())}>
      <Dialog.Portal>
        <Dialog.Overlay className={`fixed inset-0 z-modal ${SCRIM}`} />
        <Dialog.Content
          aria-describedby={undefined}
          className={`fixed top-1/2 left-1/2 z-modal grid max-h-[92dvh] -translate-1/2 gap-3 overflow-y-auto p-5 ${DIALOG} ${wide ? 'w-[min(94vw,820px)]' : 'w-[min(94vw,560px)]'}`}
        >
          {m ? (
            <>
              <Dialog.Title className="m-0 text-title leading-tight font-black">{m.t}</Dialog.Title>
              {(m.text || []).map((t, i) => (
                <p key={i} className="m-0 text-small">
                  {t}
                </p>
              ))}
              {body}
              {m.kind === 'escolha' ? <Choices m={m} /> : null}
              {m.note ? <p className="m-0 text-small text-muted">{m.note}</p> : null}
              {m.kind === 'escolha' && S.modalAfter ? (
                <div className="flex justify-end">
                  <ChoiceButton c={{ a: 'close', v: '', label: 'Cancelar', tone: 'ghost' }} />
                </div>
              ) : null}
              {close.length || (m.kind !== 'escolha' && m.kind !== 'equipar') ? (
                <div className="flex flex-wrap justify-end gap-2">
                  {(m.kind === 'carta' ? m.choices : close).map((c, i) => (
                    <ChoiceButton key={i} c={c} />
                  ))}
                </div>
              ) : null}
              {m.kind === 'equipar' ? (
                <div className="flex justify-end">
                  <ChoiceButton c={{ a: 'close', v: '', label: 'Fechar', tone: 'ghost' }} />
                </div>
              ) : null}
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
