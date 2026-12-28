// Goblins, monstros e sorteios de carta, Magia e item.
import { CURSE, SLOTS, TR, TRAITS, XTR } from './data/base.ts';
import { IK, ITEMS, ITENS_BASE, LEND_P } from './data/itens.ts';
import { MAG, MK } from './data/magias.ts';
import { KINGS } from './data/reis.ts';
import { pick, rnd, shuf, uid } from './rng.ts';
import { M, R } from './state.ts';
import type { Card, Monster } from './types.ts';

// v24: Noite Sem Feitiço (Caos): nesta rodada nenhuma Magia vale, dos dois lados
export const semFeitico = () => !!R && (R.chaos === 'semfeitico' || R.chaos2 === 'semfeitico');
// v24: Quebra-Feitiço na sua jogada: as Magias dos goblins do rival não valem
const quebrado = (g: Card) =>
  !!R &&
  !!R.play &&
  !!R.rv &&
  (R.play.some((x) => !!x.mg && x.mg.includes('cabecudo')) ||
    (!!R.fxRodada && R.fxRodada.includes('ar_quebra'))) &&
  (R.rvPlay.includes(g) || R.rv.hand.includes(g) || (!!R.parPlay && R.parPlay.includes(g)));
export const hasM = (g: Card, k: string) =>
  !!(g.mg && g.mg.includes(k)) && !semFeitico() && !quebrado(g);
// as Magias que valem agora (vazio na Noite Sem Feitiço)
export const mgsDe = (g: Card) => (semFeitico() || quebrado(g) ? [] : g.mg || []);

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
// v20: slots ocupados (Magia grande ocupa 2)
export const slotsUsados = (mg: string[] | undefined) =>
  (mg || []).reduce((a, k) => a + ((MAG[k] && MAG[k].slots) || 1), 0);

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
// v20: lendária única só aparece se ainda não estiver no baralho da run
const jaTem = (k: string) =>
  !!MAG[k].unica && !!R && !!R.deck && R.deck.some((g) => (g.mg || []).includes(k));
export function rollMagia(r: number) {
  let pool = MK.filter((k) => MAG[k].r === r && magAvail(k) && !jaTem(k));
  let rr = r;
  while (!pool.length && rr > 0) {
    rr--;
    pool = MK.filter((k) => MAG[k].r === rr && magAvail(k) && !jaTem(k));
  }
  return pick(pool);
}
// item com nível conforme a partida (os fortes ficam comuns mais para a frente)
// o item já entrou no jogo para este jogador? (os básicos e os que o Arsenal desbloqueou)
export const desbloqueado = (k: string) => ITENS_BASE.includes(k) || (M.ars || []).includes(k);

// sorteia um item para o jogador: só entre os desbloqueados; raro com chance `rareP`; lendário
// com chance LEND_P. A forja do Arsenal garante o nível mínimo. Com `semEquip`, só itens da Bolsa.
export function rollItem(rareP: number, semEquip = false) {
  const pool = (r: number) =>
    IK.filter(
      (k) =>
        (ITEMS[k].rare || 0) === r && desbloqueado(k) && !(semEquip && ITEMS[k].tipo === 'equip'),
    );
  const lend = pool(2),
    raros = pool(1),
    comuns = pool(0);
  let k: string;
  if (lend.length && Math.random() < LEND_P) k = pick(lend);
  else if (raros.length && Math.random() < rareP) k = pick(raros);
  else k = pick(comuns.length ? comuns : raros);
  return comNivel(k);
}

// a chave do item com o nível sorteado (e com as cargas, se tiver)
export function comNivel(k: string) {
  const it = ITEMS[k];
  let l = 1;
  if (it.lv) {
    const n = R ? R.n : 1,
      x = Math.random();
    l = n < 10 ? (x < 0.15 ? 2 : 1) : n < 20 ? (x < 0.5 ? 2 : x < 0.65 ? 3 : 1) : x < 0.45 ? 3 : 2;
    l = Math.min(it.lv.length, Math.max(l, (M.forja || {})[k] || 1));
  }
  const c = it.cargas ? it.cargas[Math.min(l, it.cargas.length) - 1] : 0;
  return c ? `${k}:${l}:${c}` : l > 1 ? `${k}:${l}` : k;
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
