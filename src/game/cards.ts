// Goblins, monstros e sorteios de carta, Magia e item.
import { CURSE, SLOTS, TR, TRAITS, XTR } from './data/base.ts';
import { IKC, IKR, ITEMS } from './data/itens.ts';
import { MAG, MK } from './data/magias.ts';
import { KINGS } from './data/reis.ts';
import { pick, rnd, shuf, uid } from './rng.ts';
import { M, R } from './state.ts';
import type { Card, Monster } from './types.ts';

export const hasM = (g: Card, k: string) => !!(g.mg && g.mg.includes(k));

// características do goblin agora: as impressas pelo número, as extras da raridade, o Camaleão
// (todas) e o Disfarce desta rodada
export const traits = (g: Card): number =>
  hasM(g, 'camaleao')
    ? 63
    : TR(g.v) |
      (g.xt || 0) |
      (R && R.use && R.use.disf && R.play && R.play.includes(g) ? R.use.disf : 0);
export const traitList = (g: Card) => TRAITS.filter((t) => traits(g) & t);

export const slotsOf = (g: Card) => SLOTS[g.r];

export const extraTrait = (g: Card) => {
  const o = TRAITS.filter((t) => !(traits(g) & t));
  return o.length ? pick(o) : 0;
};
export function mkCard(v: number, c: number, r = 0): Card {
  const g: Card = { id: uid(), v, c, r, xt: 0 };
  for (let i = 0; i < XTR[r]; i++) g.xt |= extraTrait(g);
  return g;
}
// herdeiro: goblin da cor de um rei com número dentro da coroa dele
export const crown = (g: Card) => {
  const k = KINGS[g.c];
  return g.v >= k.heirs[0] && g.v <= k.heirs[1] ? k.tr : 0;
};

export function rollRar(o: number[]) {
  let x = Math.random() * 100;
  for (let i = 0; i < 5; i++) {
    if (x < o[i]) return i;
    x -= o[i];
  }
  return 0;
}
export const bumpRar = (r: number) => (r < 4 && Math.random() < 0.05 * M.up.sorte ? r + 1 : r);
export const magAvail = (k: string) => M.unl[k] || !MAG[k].d;
export function rollMagia(r: number) {
  let pool = MK.filter((k) => MAG[k].r === r && magAvail(k));
  let rr = r;
  while (!pool.length && rr > 0) {
    rr--;
    pool = MK.filter((k) => MAG[k].r === rr && magAvail(k));
  }
  return pick(pool);
}
// item com nível conforme a partida (os fortes ficam comuns mais para a frente)
export function rollItem(rareP: number) {
  const k = Math.random() < rareP ? pick(IKR) : pick(IKC);
  if (!ITEMS[k].lv) return k;
  const n = R ? R.n : 1,
    x = Math.random();
  const l =
    n < 10 ? (x < 0.15 ? 2 : 1) : n < 20 ? (x < 0.5 ? 2 : x < 0.65 ? 3 : 1) : x < 0.45 ? 3 : 2;
  return l > 1 ? k + ':' + l : k;
}

// o monte de monstros: um de cada valor, de 10 a 40, embaralhados
export function newMonsters(): Monster[] {
  const out: Monster[] = [];
  // v16.1: as cores são sorteadas; antes saíam do número e entregavam o valor de quem dormia
  for (let v = 10; v <= 40; v++) {
    const t1 = rnd(4),
      ts = [t1];
    if (Math.random() < 1 / 3) ts.push((t1 + 1 + rnd(3)) % 4);
    out.push({ v, ts, curse: CURSE[v] || 0 });
  }
  return shuf(out);
}

// os 4 pacotes iniciais: um goblin de cada número, de 1 a 20, cores sorteadas
export function starterPacks() {
  const nums = shuf(Array.from({ length: 20 }, (_, i) => i + 1));
  const packs: Card[][] = [];
  for (let p = 0; p < 4; p++)
    packs.push(nums.slice(p * 5, p * 5 + 5).map((v) => mkCard(v, rnd(4), 0)));
  return packs;
}

export const deckOf = () => M.deck.map((id) => M.cards.find((g) => g.id === id)).filter((g) => !!g);
