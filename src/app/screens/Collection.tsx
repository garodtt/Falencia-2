import { Tabs } from 'radix-ui';
import { A } from '../../game/actions.ts';
import { COR, SACR } from '../../game/data/base.ts';
import { COMBOS, cmbActive } from '../../game/combos.ts';
import { deckLimit, mochCap } from '../../game/meta.ts';
import { M, S } from '../../game/state.ts';
import type { Card } from '../../game/types.ts';
import { BackHead } from '../components/BackHead.tsx';
import { ForjaFerramentas } from '../components/ForjaFerramentas.tsx';
import { Icon } from '../components/Icon.tsx';
import { GobCard } from '../components/cards/GobCard.tsx';
import { paperOf } from '../components/cards/cardBase.ts';
import { BOX, INK, PAPER, WRAP } from '../components/variants.ts';

function Grid({ arr, mode }: { arr: Card[]; mode: 'deck' | 'f' }) {
  const inDeck = new Set(M.deck);
  if (!arr.length) return <p className="m-0 text-muted">Vazio.</p>;
  return (
    <div className="flex flex-wrap gap-2.5 [--cw:84px]">
      {arr.map((g) => {
        const act =
          mode === 'f' ? () => A.fsel(g.id) : S.multi ? () => A.msel(g.id) : () => A.cardInfo(g.id);
        const sel = mode === 'f' ? S.fsel.includes(g.id) : S.multi && S.msel.includes(g.id);
        return (
          <div key={g.id} className="grid justify-items-center gap-1.5">
            <GobCard g={{ ...g, mg: M.equip[g.id] }} sel={sel} onClick={act} />
            {mode === 'f' || S.multi ? null : (
              <button
                type="button"
                className={`${PAPER} min-h-7 px-2 py-0.5 text-note`}
                onClick={() => A.toggleDeck(g.id)}
              >
                {inDeck.has(g.id) ? '→ Mochila' : '→ Baralho'}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Baú: baralho e Mochila (mover cartas) e a Forja (fundir, sacrificar, Ferreiro, Tinturaria,
// Talhador e Carimbos)
export function Collection() {
  const inDeck = new Set(M.deck);
  const deck = M.cards.filter((g) => inDeck.has(g.id)).sort((a, b) => a.c - b.c || a.v - b.v);
  const moch = M.cards.filter((g) => !inDeck.has(g.id)).sort((a, b) => b.r - a.r || a.v - b.v);
  const cnt = [0, 0, 0, 0];
  deck.forEach((g) => cnt[g.c]++);
  const ms = S.msel;
  const fsc = S.fsel.map((id) => M.cards.find((g) => g.id === id)).filter((g) => !!g);
  const fv = fsc.length ? Math.ceil(fsc.reduce((s, g) => s + g.v, 0) / fsc.length) : 0;
  const act = cmbActive();
  return (
    <div data-screen className={`${WRAP} grid gap-3`}>
      <BackHead title="Mochila e baralho" />
      <Tabs.Root value={S.colTab} onValueChange={(v) => A.tab(v)} className="grid gap-3">
        <Tabs.List className="flex gap-1 border-b-2 border-page-line">
          {[
            ['baralho', 'Baralho e Mochila'],
            ['fusao', 'Forja'],
          ].map(([id, n]) => (
            <Tabs.Trigger
              key={id}
              value={id}
              className="rounded-t-print border-2 border-b-0 border-line bg-paper px-3 py-1.5 text-ink text-small font-bold data-[state=active]:bg-ink data-[state=active]:text-paper"
            >
              {n}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Tabs.Content value="baralho" className="grid gap-3">
          <div className={`${BOX} flex flex-wrap items-center justify-between gap-2 p-3`}>
            <span className="text-small">
              {S.multi ? (
                <>
                  <b>{ms.length}</b> selecionado(s). Clique nas cartas para marcar.
                </>
              ) : (
                'Mova várias cartas de uma vez com a seleção múltipla.'
              )}
            </span>
            <span className="flex flex-wrap gap-1.5">
              {S.multi ? (
                <>
                  <button
                    type="button"
                    className={`${INK} min-h-9 text-small`}
                    disabled={!ms.some((id) => inDeck.has(id))}
                    onClick={() => A.mMove('moch')}
                  >
                    → Mochila ({ms.filter((id) => inDeck.has(id)).length})
                  </button>
                  <button
                    type="button"
                    className={`${INK} min-h-9 text-small`}
                    disabled={!ms.some((id) => !inDeck.has(id))}
                    onClick={() => A.mMove('deck')}
                  >
                    → Baralho ({ms.filter((id) => !inDeck.has(id)).length})
                  </button>
                  <button
                    type="button"
                    className={`${PAPER} min-h-9 text-small`}
                    onClick={() => A.mAll()}
                  >
                    Marcar Mochila toda
                  </button>
                </>
              ) : null}
              <button
                type="button"
                className={`${PAPER} min-h-9 text-small`}
                onClick={() => A.multi()}
              >
                {S.multi ? 'Concluir' : 'Selecionar vários'}
              </button>
            </span>
          </div>
          <div className={`${BOX} grid gap-2.5 p-4`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="m-0 flex items-center gap-2 text-xl font-black">
                <Icon name="cards" /> Baralho {deck.length}/{deckLimit()}
              </h3>
              <span className="flex gap-3">
                {COR.map((c, i) => (
                  <span key={c} className="inline-flex items-center gap-1" title={c}>
                    <i
                      className="block size-3 border border-line"
                      style={{ background: paperOf(i) }}
                    />
                    <b>{cnt[i]}</b>
                  </span>
                ))}
              </span>
            </div>
            <p className="m-0 text-small text-muted">
              Combos ativos:{' '}
              {M.cmbEq.length
                ? M.cmbEq.map((k) => COMBOS[k].n + (act[k] ? ' ✓' : ' (sem condição)')).join(', ')
                : 'nenhum'}{' '}
              (compre e escolha na Barraca do Reino).
            </p>
            <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-small text-muted">
              <span>
                <i className="print mr-1 inline-block size-2.5 rotate-45 border-[1.5px] border-line bg-paper" />
                slot de Magia vazio
              </span>
              <span>
                <i className="mr-1 inline-block size-2.5 rotate-45 border-[1.5px] border-line bg-magic" />
                slot com Magia
              </span>
              <span>
                Básica 0 · Escassa 1 · Rara 2 · Épica 3 · Lendária 5. As características ficam no
                rodapé da carta.
              </span>
            </p>
            <Grid arr={deck} mode="deck" />
          </div>
          <div className={`${BOX} grid gap-2.5 p-4`}>
            <h3 className="m-0 flex items-center gap-2 text-xl font-black">
              <Icon name="bag" /> Mochila {moch.length}/{mochCap()}
            </h3>
            <Grid arr={moch} mode="deck" />
          </div>
        </Tabs.Content>
        <Tabs.Content value="fusao" className={`${BOX} grid gap-3 p-4`}>
          <p className="m-0 text-small">
            <b>Fundir:</b> 2 a 4 goblins da mesma raridade viram um goblin dessa raridade, com o
            número igual à média (arredondada para cima) e o território que você escolher. 5 de uma
            vez sobem uma raridade (Básica → Escassa → Rara → Épica → Lendária). Fundir 5 Lendárias
            dá uma Lendária com 1 característica a mais. O <b>ápice</b> é uma Lendária com as 6
            características. <b>Sacrificar:</b> vira ouro (Básica 2, Escassa 5, Rara 10, Épica 20,
            Lendária 40). <b>Molde:</b> no detalhe de um goblin, faça uma cópia Básica dele por 12
            ouro. <b>Ferreiro, Tinturaria, Talhador e Carimbos:</b> marque o goblin e escolha
            abaixo; tudo é pago com ouro e vale para sempre.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={INK}
              disabled={!(fsc.length >= 2 && new Set(fsc.map((g) => g.r)).size === 1)}
              onClick={() => A.fuse()}
            >
              Fundir {fsc.length || ''}
              {fsc.length >= 2 ? ` → ${fv}` : ''}
            </button>
            <button
              type="button"
              className={PAPER}
              disabled={!fsc.length}
              onClick={() => A.sacrifice()}
            >
              Sacrificar {fsc.length || ''} (+{fsc.reduce((s, g) => s + SACR[g.r], 0)} ouro)
            </button>
          </div>
          <ForjaFerramentas cs={fsc} />
          <Grid arr={M.cards.slice().sort((a, b) => b.r - a.r || a.v - b.v)} mode="f" />
        </Tabs.Content>
      </Tabs.Root>
    </div>
  );
}
