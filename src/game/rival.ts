// O rival: quem aparece em cada partida, o baralho dele, como escolhe a jogada e usa itens, e as
// fases e estratégias dos chefes. Também sorteia o Caos da próxima rodada.
import { COR, GENTLE, SLOTS, regiao } from './data/base.ts';
import { BADCH, CHAOS, CK } from './data/caos.ts';
import { IT, ib } from './data/itens.ts';
import { BOSSB, BOSSC, EXTRA, FINAL, RIV } from './data/rivais.ts';
import { mkCard, rollMagia } from './cards.ts';
import { ks } from './meta.ts';
import { calcular } from './efeitos.ts';
import { pick, rnd, shuf, uid } from './rng.ts';
import { baseTarget, evalBoth, evalSide, pw } from './rules.ts';
import { R, toastQuiet } from './state.ts';
import type { Card, Rival, RivalDef } from './types.ts';

export function nextChaos(): string {
  if (R && R.rv && R.rv.fx && R.rv.fx.inversao && R.round % 2 === 1) return 'inverso';
  if (R && (pw('feiticeiras') || pw('magocaos'))) return pick(BADCH);
  const n = R ? R.n : 1;
  if (n <= 3) return pick(GENTLE);
  const mx = n <= 5 ? 1 : n <= 14 ? 2 : 3;
  return pick(CK.filter((k) => CHAOS[k].tier <= mx));
}

// quem é o rival da partida n (chefe a cada 5, chefe complexo a cada 10, o Rei Falido na 50)
export function rivalFor(n: number): RivalDef {
  if (n >= 50) return FINAL;
  if (n % 10 === 0) return BOSSC[(n / 10 - 1) % BOSSC.length];
  if (n % 5 === 0) return BOSSB[((n - 5) / 10) % BOSSB.length];
  const tiers = n <= 4 ? [0] : n <= 9 ? [0, 1, 1] : n <= 19 ? [1, 2, 2] : [2, 3, 3];
  const t = pick(tiers);
  return pick(RIV.filter((r) => r.tier === t));
}

export function buildRival(n: number): Rival {
  const t0 = rivalFor(n);
  const dv = t0.decks ? pick(t0.decks) : null;
  const t: RivalDef & { deckName?: string; cw?: number[] } = dv
    ? { ...t0, lo: dv.lo, hi: dv.hi, deckName: dv.d, cw: dv.cw }
    : t0;
  // v16: rivais com mais cartas (eram 5 no começo e 12 antes da partida 20)
  const size =
    n <= 3
      ? 7
      : n <= 5 && !t.boss
        ? 9
        : Math.max(
            7,
            (n >= 20
              ? Math.min(32, 18 + Math.floor((n - 20) / 2))
              : Math.min(16, 10 + Math.floor(n / 3))) +
              (t.boss ? 4 : 0) +
              (t.size || 0),
          );
  const pows = t.pows.slice();
  let extra = '';
  if (n >= 25 && !t.boss) {
    for (let v = 0; v < (n >= 31 ? 2 : 1); v++) {
      const ek = pick(Object.keys(EXTRA).filter((k) => !pows.includes(k)));
      pows.push(ek);
      extra += ` Veterano: ${EXTRA[ek]}.`;
    }
  }
  if (!t.final) {
    const add = (k: string, txt: string) => {
      if (!pows.includes(k)) {
        pows.push(k);
        extra += ` ${regiao(n)[1]}: ${txt}.`;
      }
    };
    // v16: as regiões apertam mais cedo
    if (n >= 16) add('escudeiros', 'a 1ª eliminação da partida é ignorada');
    if (n >= 21) add('trolls', 'margem ±1 sempre');
    if (n >= 26) add('bando', 'elimina 2 ao vencer por aproximação');
    if (n >= 31) add('assassinos', 'rouba 3 ao cravar');
    if (n >= 36) add('feiticeiras', 'o próximo Caos é sempre Pesado');
    if (n >= 41) add('olheiro', 'espia o monstro em 1 de cada 4 rodadas');
  }
  const cards: Card[] = [];
  for (let i = 0; i < size; i++) {
    const r = Math.random() < Math.min(0.5, 0.04 * n) ? Math.min(4, 1 + rnd(t.boss ? 4 : 3)) : 0;
    const cw = t.cw;
    const col = cw
      ? (() => {
          let x = rnd(cw.reduce((a, b) => a + b, 0));
          for (let c = 0; c < 4; c++) {
            if (x < cw[c]) return c;
            x -= cw[c];
          }
          return 0;
        })()
      : rnd(4);
    const g = mkCard(t.lo + rnd(t.hi - t.lo + 1), col, r);
    g.uid = uid();
    g.mg = [];
    for (let s = 0; s < SLOTS[r]; s++)
      if (Math.random() < Math.min(0.6, 0.05 * n)) g.mg.push(rollMagia(Math.min(r, rnd(4))));
    cards.push(g);
  }
  const items: string[] = [];
  const ni =
    Math.min(3, Math.floor(n / 3) + (t.boss ? 1 : 0)) +
    (pows.includes('mercadores') ? 2 : 0) +
    (pows.includes('reirato') ? 2 : 0);
  for (let i = 0; i < ni; i++) items.push(pick(['porrete', 'pe', 'ajuste', 'escudo']));
  return {
    ...t,
    pow: t.pow + extra,
    pows,
    hand: cards,
    grave: [],
    items,
    start: size,
    guard: false,
    phase: 0,
    fx: {},
  };
}

// o rival tem a habilidade de espiar o monstro? (quem não tem nunca espia)
export const rivalEspia = () => pw('cobrador') || pw('magocaos') || pw('hidra') || pw('olheiro');

// ---------- chefes ----------

export function bossGuess(guess: number) {
  const rv = R.rv;
  const st =
    rv.strat === 'cabecas'
      ? R.head === 'Fogo'
        ? 'alto'
        : R.head === 'Gelo'
          ? 'certeiro'
          : 'alto'
      : rv.strat;
  if (st === 'alto') return guess + 3;
  if (st === 'blefe') return guess + (rnd(11) - 5);
  if (st === 'imitador' && R.lastMySum) return Math.round((guess + R.lastMySum) / 2);
  return guess;
}

// começo de cada rodada contra chefe: troca de fase, efeitos de fase e espiada
export function bossRound() {
  const rv = R.rv;
  if (!rv.boss) return;
  if (R.round === 2 && rv.deckName) R.log.unshift(`${rv.n} revelou o baralho: ${rv.deckName}.`);
  const ph = rv.phases || [];
  const nx = ph[rv.phase];
  if (nx && rv.hand.length <= Math.ceil(rv.start * nx.at)) {
    rv.phase++;
    (nx.add || []).forEach((p) => {
      if (!rv.pows.includes(p)) rv.pows.push(p);
    });
    (nx.del || []).forEach((p) => {
      rv.pows = rv.pows.filter((x) => x !== p);
    });
    if (nx.fx) rv.fx[nx.fx] = R.round;
    R.log.unshift(`${rv.n} mudou de fase: ${nx.n}! Agora ${nx.t}.`);
    toastQuiet(`${rv.n}: ${nx.n}! ${nx.t[0].toUpperCase() + nx.t.slice(1)}.`);
    if (nx.fx === 'casulo') {
      R.cocoon = shuf(R.hand).slice(0, Math.min(2, R.hand.length - 1));
      R.cocoon.forEach((g) => R.hand.splice(R.hand.indexOf(g), 1));
      R.cocoonEnd = R.round + 2;
      if (R.cocoon.length)
        R.log.unshift(
          `Casulo: ${R.cocoon.map((g) => g.v + ' ' + COR[g.c]).join(' e ')} ficaram presos por 2 rodadas.`,
        );
    }
  }
  if (R.cocoon && R.cocoon.length && R.round >= R.cocoonEnd!) {
    R.hand.push(...R.cocoon);
    R.log.unshift('Casulo: suas cartas presas voltaram para a mão.');
    R.cocoon = [];
  }
  if (rv.fx.bagunca && R.round % 2 === 0 && R.hand.length) {
    const n = R.hand.length;
    R.pile.push(...R.hand);
    R.hand = [];
    R.pile = shuf(R.pile);
    R.hand = R.pile.splice(0, n);
    R.log.unshift('Bagunça: o Rei Rato embaralhou sua mão no monte.');
  }
  if (rv.fx.pisotear && R.round % 3 === 0 && R.hand.length > 1) {
    const g = R.hand.reduce((a, b) => (b.v > a.v ? b : a));
    R.hand.splice(R.hand.indexOf(g), 1);
    R.grave.push(g);
    R.log.unshift(`Pisotear: o Ogro esmagou seu ${g.v} ${COR[g.c]}.`);
  }
  if (rv.fx.troca && R.round % 2 === 0 && R.hand.length > 2 && rv.hand.length > 2) {
    for (let i = 0; i < 2; i++) {
      const a = rnd(R.hand.length),
        b = rnd(rv.hand.length);
      const x = R.hand[a];
      R.hand[a] = rv.hand[b];
      rv.hand[b] = x;
    }
    R.log.unshift('Troca de Mãos: 2 cartas trocaram de lado.');
  }
  if (rv.strat === 'cabecas') {
    R.head = ['Fogo', 'Gelo', 'Veneno'][R.round % 3];
    if (R.head === 'Gelo' && R.chaos !== 'nevoa') R.rvUse.peek = true;
    R.log.unshift(
      `A Hidra ataca com a cabeça de ${R.head}${rv.fx.veneno && R.head !== 'Veneno' ? ' e a de Veneno' : ''}.`,
    );
  }
  R.cnt = { me: R.hand.length, rv: rv.hand.length };
}

// ---------- a jogada do rival ----------

// escolhe os goblins: chuta o alvo (ou sabe, se espiou) e testa todas as combinações
export function rivalChoose() {
  const h = R.rv.hand;
  let lim = R.use.pancada || R.chaos === 'solitario' || R.stun ? 1 : R.chaos === 'horda' ? 4 : 3;
  if (R.use.rugido) lim = Math.min(lim, 2);
  lim = Math.max(1, calcular('rvMaxJogar', { lado: 'rv' }, lim));
  const maxN = Math.min(Math.max(1, lim - (R.rvUse.peek && R.chaos !== 'lua' ? 1 : 0)), h.length),
    minN = Math.min(
      calcular(
        'rvMinJogar',
        { lado: 'rv' },
        R.chaos === 'menor' ? 2 : pw('forca3') || (pw('hidra') && R.head === 'Fogo') ? 3 : 1,
      ),
      maxN,
    );
  // v16: rivais de regiões mais fundas e chefes erram menos o palpite e jogam com menos ruído
  const esp = R.rv.boss ? 3 : Math.min(3, R.rv.tier || 0);
  const erro = [4, 3, 2, 2][esp];
  let guess = R.rvUse.peek
    ? baseTarget() + rnd(5) - 2
    : baseTarget() - R.mon.v + 22 + rnd(2 * erro + 1) - erro;
  if (R.rv.boss && !R.rvUse.peek) guess = bossGuess(guess);
  if (R.chaos === 'faminto') guess += maxN + 2;
  const ctx = {
    T: guess,
    ts: R.rvUse.peek ? R.mon.ts : [],
    curse: R.rvUse.peek ? R.mon.curse : 0,
    chaos: R.chaos,
    minmax: R.chaos === 'minmax',
  };
  const subs: number[][] = [];
  const rec = (st: number, cur: number[]) => {
    if (cur.length >= minN) subs.push(cur);
    if (cur.length === maxN) return;
    for (let i = st; i < h.length; i++) rec(i + 1, cur.concat(i));
  };
  rec(0, []);
  let best: { sc: number; s: number[] } | null = null;
  for (const s of subs) {
    const cards = s.map((i) => h[i]);
    const e = evalSide(cards, [], ctx, 0, 'rv');
    const sc =
      (R.chaos === 'maior'
        ? -e.sum
        : R.chaos === 'menor'
          ? e.sum
          : R.chaos === 'inverso'
            ? -e.raw
            : e.dist) +
      Math.random() * [3, 2, 1.2, 0.8][esp] +
      cards.length * 0.6 +
      (R.chaos === 'zona' && e.sum >= 20 && e.sum <= 30 ? 50 : 0);
    if (!best || sc < best.sc) best = { sc, s };
  }
  R.rvPlay = best!.s.sort((a, b) => b - a).map((i) => h.splice(i, 1)[0]);
}

// depois da revelação o rival usa itens de soma se eles o deixarem mais perto
export function rivalItems() {
  if (
    R.stun ||
    (R.use.rugido && ks('qc_rugido') >= 2) ||
    (R.intim && ks('qc_zumb') >= 2) ||
    !R.rv.items.length ||
    (ks('ov_clar') >= 2 && R.use.peek)
  )
    return;
  if (['maior', 'menor', 'inverso'].includes(R.chaos || '')) return;
  const times = pw('mercadores') ? 2 : 1;
  for (let t = 0; t < times; t++) {
    const base = evalBoth();
    let bestK: number | null = null,
      bestD = base.rv.dist,
      bestDelta = 0;
    const cur = R.rvUse.delta;
    R.rv.items.forEach((k, i) => {
      const ds =
        k === 'porrete' ? [2] : k === 'pe' ? [-2] : k === 'ajuste' ? [-3, -2, -1, 1, 2, 3] : [];
      ds.forEach((d) => {
        R.rvUse.delta = cur + d;
        const e = evalBoth();
        if (e.rv.dist < bestD - 0.5) {
          bestD = e.rv.dist;
          bestK = i;
          bestDelta = d;
        }
      });
      R.rvUse.delta = cur;
    });
    if (bestK == null) break;
    const k = R.rv.items.splice(bestK, 1)[0];
    const ni = R.items.findIndex((x) => ib(x) === 'nao');
    if (ni >= 0) {
      R.items.splice(ni, 1);
      R.log.unshift(`Rasteira: você derrubou o ${IT(k).n} do rival.`);
      continue;
    }
    if (R.mandinga) {
      // Mandinga: o item do rival vale ao contrário
      R.mandinga = false;
      bestDelta = -bestDelta;
      R.log.unshift(`Mandinga: o ${IT(k).n} do rival virou contra ele.`);
    }
    R.rvUse.delta = cur + bestDelta;
    R.log.unshift(`${R.rv.n} usou ${IT(k).n} (${bestDelta > 0 ? '+' : ''}${bestDelta}).`);
  }
}
