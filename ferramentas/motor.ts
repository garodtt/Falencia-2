// Adaptador do robô para o motor novo (src/game). Roda no node e no navegador (sandbox).
import { A, gorjCost, gorjMax, gorjVal, spyCost } from '../src/game/actions.ts';
import { mkCard } from '../src/game/cards.ts';
import { CMK, COMBOS } from '../src/game/combos.ts';
import { KSK, TSK, UPS } from '../src/game/data/arvores.ts';
import { IT, ib, ilv } from '../src/game/data/itens.ts';
import { KINGS } from '../src/game/data/reis.ts';
import { bolsaCap, deckLimit } from '../src/game/meta.ts';
import { resetUid } from '../src/game/rng.ts';
import { evalBoth, maxPlay } from '../src/game/rules.ts';
import { M, R, S, fresh, freshFlow, setM, setR, setS } from '../src/game/state.ts';
import type { Adaptador } from './robo.ts';

// motor novo, do zero (Mochila vazia)
export function motorNovo(): Adaptador {
  setM(fresh());
  setR(null);
  setS(freshFlow());
  resetUid();
  return {
    A: A as unknown as Adaptador['A'],
    R: () => R,
    S: () => S,
    M: () => M,
    evalBoth,
    spyCost,
    maxPlay,
    bolsaCap,
    deckLimit,
    gorjMax,
    gorjCost,
    gorjVal,
    ib,
    ilv,
    itemW: (k) => IT(k).w,
    mkCard,
    KINGS,
    KSK,
    TSK,
    UPS,
    CMK,
    comboOk: (k, d) => COMBOS[k].ok(d),
    escolhas: () => (S.modal ? S.modal.choices.filter((c) => c.a !== 'close' && !c.off) : []),
    clicar: (e) => (A as unknown as Adaptador['A'])[e.a](e.v),
  };
}
