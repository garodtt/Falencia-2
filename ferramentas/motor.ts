// Adaptador do robô para o motor novo (src/game). Roda no node e no navegador (sandbox).
import { A, gorjCost, gorjMax, gorjVal } from '../src/game/actions.ts';
import { mkCard } from '../src/game/cards.ts';
import { CMK, COMBOS } from '../src/game/combos.ts';
import { KSK, TSK, UPS } from '../src/game/data/arvores.ts';
import { IT, ib, ilv } from '../src/game/data/itens.ts';
import { KINGS } from '../src/game/data/reis.ts';
import { bolsaCap, canBuy, deckLimit, priceOf } from '../src/game/meta.ts';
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
    // gasta `ouro` nas árvores do rei atual, do território e do Reino, sempre no nó mais barato
    comprar: (ouro) => {
      M.ouro = ouro;
      const cor = KINGS[M.rei!].cor;
      const ids = [
        ...Object.keys(KSK).filter((x) => KSK[x].k === M.rei),
        ...Object.keys(TSK).filter((x) => TSK[x].c === cor),
        ...Object.keys(UPS),
      ];
      for (;;) {
        const ok = ids.filter(canBuy).sort((a, b) => priceOf(a) - priceOf(b));
        if (!ok.length) break;
        A.buyNode(ok[0]);
      }
      M.ouro = 0;
    },
  };
}
