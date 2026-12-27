// Adaptador do robô para o motor novo (src/game). Roda no node e no navegador (sandbox).
import { A, gorjCost, gorjMax, gorjVal } from '../src/game/actions.ts';
import { desbloqueado, mkCard } from '../src/game/cards.ts';
import { CMK, COMBOS } from '../src/game/combos.ts';
import { KSK, TSK, UPS } from '../src/game/data/arvores.ts';
import { IT, ITEMS, ib, ilv } from '../src/game/data/itens.ts';
import { KINGS } from '../src/game/data/reis.ts';
import { bolsaCap, canBuy, deckLimit, equipSlots, priceOf, usesLeft } from '../src/game/meta.ts';
import { calcular } from '../src/game/efeitos.ts';
import { resetUid } from '../src/game/rng.ts';
import { evalBoth, maxPlay, minPlay, target } from '../src/game/rules.ts';
import { precoBruxa } from '../src/game/run.ts';
import { M, R, S, fresh, freshFlow, setM, setR, setS } from '../src/game/state.ts';
import { seeded } from './robo.ts';
import type { Adaptador } from './robo.ts';
import type { Flow, Run } from '../src/game/types.ts';

// valor de uma mesa para quem joga: suas cartas contra as do rival (acabar a partida vale muito)
const valor = (r: Run) =>
  (r.hand.length === 0 ? -30 : 0) +
  (r.rv.hand.length === 0 ? 30 : 0) +
  r.hand.length -
  1.2 * r.rv.hand.length;

// verdadeiro enquanto uma simulação roda (para quem mede não contar as rodadas de teste)
export let simulando = false;
// joga a rodada `n` vezes numa cópia da mesa, com o monstro sorteado entre `ms` e a mão do rival
// sorteada dentro da faixa dele (o que uma pessoa não vê fica escondido), e devolve o ganho médio.
// Depois tudo volta como estava: run, fluxo, Mochila e o sorteio do jogo.
function simular(sel: string[], n: number, ms: number[], semente: number): number {
  const R0 = R as Run,
    S0 = S as Flow,
    rnd0 = Math.random,
    mm = M as unknown as Record<string, unknown>,
    // a Mochila fica a mesma (o baralho da run aponta para as cartas dela); só os números voltam
    chaves = Object.keys(mm).filter((k) => k !== 'cards' && k !== 'deck'),
    m0 = JSON.stringify(chaves.map((k) => mm[k]));
  const base = valor(R0);
  // mesma semente para todas as jogadas da mesma decisão: cada uma enfrenta os mesmos monstros e
  // as mesmas mãos do rival, e a comparação fica justa
  const rng = seeded(semente);
  Math.random = rng;
  let tot = 0;
  simulando = true;
  const log0 = R0.log;
  try {
    for (let i = 0; i < n; i++) {
      R0.log = []; // o histórico não entra na cópia (só pesa)
      const r = structuredClone(R0);
      R0.log = log0;
      const s = { ...S0, sel: sel.slice(), modal: null, modalAfter: null } as Flow;
      setR(r);
      setS(s);
      if (!r.use.peek) {
        const v = ms[Math.floor(rng() * ms.length)];
        r.mon = { ...r.mon, v };
      }
      const lo = r.rv.lo || 1,
        hi = r.rv.hi || 20;
      r.rv.hand.forEach((g) => (g.v = lo + Math.floor(rng() * (hi - lo + 1))));
      A.play();
      if (r.ph === 'acordado') A.resolve();
      tot += valor(r) - base;
    }
  } finally {
    simulando = false;
    R0.log = log0;
    setR(R0);
    setS(S0);
    const vs = JSON.parse(m0) as unknown[];
    chaves.forEach((k, i) => (mm[k] = vs[i]));
    Math.random = rnd0;
  }
  return tot / n;
}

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
    target,
    maxPlay,
    minPlay,
    precoBruxa,
    ativasNovas: () =>
      [...Object.keys(KSK), ...Object.keys(TSK), ...Object.keys(UPS)].filter(
        (id) =>
          (KSK[id] || TSK[id] || UPS[id]).ef?.some((e) => e[0] === 'ativa') && usesLeft(id) > 0,
      ),
    ajusteSoma: (cards) => calcular('soma', { lado: 'me', cartas: cards }, 0),
    bolsaCap,
    deckLimit,
    gorjMax,
    gorjCost,
    gorjVal,
    ib,
    ilv,
    itemW: (k) => IT(k).w,
    ITEMS,
    desbloqueado,
    equipSlots,
    mkCard,
    KINGS,
    KSK,
    TSK,
    UPS,
    CMK,
    comboOk: (k, d) => COMBOS[k].ok(d),
    escolhas: () => (S.modal ? S.modal.choices.filter((c) => c.a !== 'close' && !c.off) : []),
    clicar: (e) => (A as unknown as Adaptador['A'])[e.a](e.v),
    simular,
    // gasta `ouro` nas árvores do rei atual, do território e do Reino, sempre no nó mais barato
    // sem `ouro`, gasta o que a Mochila tem e guarda o troco; devolve os nós comprados
    comprar: (ouro) => {
      if (ouro != null) M.ouro = ouro;
      const feitos: string[] = [];
      const cor = KINGS[M.rei!].cor;
      const ids = [
        ...Object.keys(KSK).filter((x) => KSK[x].k === M.rei),
        ...Object.keys(TSK).filter((x) => TSK[x].c === cor),
        ...Object.keys(UPS),
      ];
      for (;;) {
        // rei primeiro, depois território, depois Reino (sem o que o robô não usa)
        const peso = (x: string) => (KSK[x] ? 1 : TSK[x] ? 1.2 : 1.5);
        const ok = ids
          .filter((x) => !['presets', 'mesa', 'sorte'].includes(x) && canBuy(x))
          .sort((a, b) => priceOf(a) * peso(a) - priceOf(b) * peso(b));
        if (!ok.length) break;
        A.buyNode(ok[0]);
        feitos.push(ok[0]);
      }
      if (ouro != null) M.ouro = 0;
      return feitos;
    },
  };
}
