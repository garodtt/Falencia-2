// O rival: quem aparece em cada partida, o baralho dele, como escolhe a jogada e usa itens, e as
// fases e estratégias dos chefes. Também sorteia o Caos da próxima rodada.
import { COR, GENTLE, SLOTS, regiao } from './data/base.ts';
import { BADCH, CHAOS, CK, CK_FX, caosDoChefe } from './data/caos.ts';
import { IT, ITEMS, ib, ilv } from './data/itens.ts';
import { BOSSB, BOSSC, EXTRA, FINAL, RIV } from './data/rivais.ts';
import { mkCard, rollMagia } from './cards.ts';
import { ks } from './meta.ts';
import { calcular } from './efeitos.ts';
import { faseDoRival, itemDoRival } from './conquistas.ts';
import { pick, rnd, shuf, uid } from './rng.ts';
import { baseTarget, ctxNow, evalBoth, evalSide, marginOf, pw } from './rules.ts';
import { R, toastQuiet } from './state.ts';
import type { Card, Parceiro, Rival, RivalDef } from './types.ts';

export function nextChaos(): string {
  if (R && R.rv && R.rv.fx && R.rv.fx.inversao && R.round % 2 === 1) return 'inverso';
  // v19: chefe complexo tira metade dos Caos da lista dele
  if (R && R.rv && R.rv.boss === 2 && Math.random() < 0.5) {
    const own = caosDoChefe(R.rv.n);
    if (own.length) return pick(own);
  }
  if (R && (pw('feiticeiras') || pw('magocaos'))) return pick(BADCH);
  const n = R ? R.n : 1;
  if (n <= 3) return pick(GENTLE);
  const mx = n <= 5 ? 1 : n <= 14 ? 2 : 3;
  return pick(CK.filter((k) => CHAOS[k].tier <= mx));
}

// v19: o segundo Caos (rivais com Dois Caos e as regiões finais): só dos que são efeitos
export function nextChaos2(primeiro: string | null): string | null {
  if (!R || !R.rv || !pw('doisCaos')) return null;
  const own = R.rv.boss === 2 ? caosDoChefe(R.rv.n) : [];
  const pool = CK_FX.concat(own).filter((k) => k !== primeiro && CHAOS[k].tier <= 2);
  return pick(pool);
}

// quem é o rival da partida n (chefe a cada 5, chefe complexo a cada 10, o Rei Falido na 50).
// v18: a ordem dos chefes é sorteada no começo de cada run (R.ordemChefes)
export function rivalFor(n: number): RivalDef {
  if (n >= 50) return FINAL;
  const o = R && R.ordemChefes;
  if (n % 10 === 0) {
    const i = n / 10 - 1;
    return BOSSC[o ? o.c[i % o.c.length] : i % BOSSC.length];
  }
  if (n % 5 === 0) {
    const i = (n - 5) / 10;
    return BOSSB[o ? o.b[i % o.b.length] : i % BOSSB.length];
  }
  const tiers = n <= 4 ? [0] : n <= 9 ? [0, 1, 1] : n <= 19 ? [1, 2, 2] : [2, 3, 3];
  const t = pick(tiers);
  return pick(RIV.filter((r) => r.tier === t));
}

// a ordem dos chefes de uma run (5 chefes e 4 complexos aparecem até a partida 45)
// O primeiro chefe (partida 5) sai sempre de um dos mais leves, para a run não travar logo no começo.
const LEVES = [
  'Javali Coroado',
  'Rainha das Aranhas',
  'Saci Pererê',
  'Iara',
  'Caipora',
  'Pisadeira',
];
export function sortearChefes() {
  const idx = shuf(BOSSB.map((_, i) => i));
  const p = idx.findIndex((i) => LEVES.includes(BOSSB[i].n));
  const primeiro = idx.splice(p, 1)[0];
  return {
    b: [primeiro, ...idx],
    c: shuf(BOSSC.map((_, i) => i)),
  };
}

// os goblins de um rival: números entre lo e hi, cores pelos pesos cw, raridade e Magias pela partida
function cartasRival(
  t: { lo: number; hi: number; cw?: number[]; boss?: number },
  size: number,
  n: number,
) {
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
  return cards;
}

// v18: um item para o rival, do mesmo catálogo do jogador (os chefes também têm os seus)
const RV_POOL: [number, string[]][] = [
  [1, ['porrete', 'pe', 'funda', 'escudo']],
  [4, ['ajuste', 'grito', 'garrafada', 'apito']],
  [10, ['sinete', 'espantalho', 'velapreta', 'nao']],
  [20, ['caveira', 'sino']],
];
export function itemRival(n: number, own?: string[]): string {
  if (own && own.length && Math.random() < 0.5) return pick(own);
  const pool = RV_POOL.filter(([m]) => n >= m).flatMap(([, ks]) => ks);
  const k = pick(pool);
  const lv = n >= 30 ? 3 : n >= 15 ? 2 : 1;
  return ITEMS[k].lv && lv > 1 ? `${k}:${lv}` : k;
}

// v24: cartas do rival pela complexidade: comuns de nível 0 a 3, chefe, chefe complexo e final
export const MAO_RIVAL = { comum: [5, 7, 8, 9], chefe: 10, complexo: 12 };
export function maoRival(t: RivalDef): number {
  const b =
    t.final || t.boss === 2
      ? MAO_RIVAL.complexo
      : t.boss
        ? MAO_RIVAL.chefe
        : MAO_RIVAL.comum[t.tier || 0];
  return Math.max(3, Math.min(12, b + (t.size || 0)));
}

// v24: poderes que todo rival comum e chefe ganha pela partida (a dificuldade da jornada)
export const PRESSAO: [number, string, string][] = [
  [6, 'escudeiros', 'a 1ª eliminação da partida é ignorada'],
  [11, 'bando', 'elimina 2 ao vencer por aproximação'],
  [16, 'assassinos', 'rouba 3 ao cravar'],
  [21, 'trolls', 'margem ±1 sempre'],
  [26, 'saqueadores', 'rouba em vez de eliminar'],
  [31, 'feiticeiras', 'o próximo Caos é sempre Pesado'],
  [36, 'coveiro', 'recupera cartas do cemitério quando tem menos que você'],
  [41, 'olheiro', 'espia o monstro em 1 de cada 4 rodadas'],
  [46, 'doisCaos', 'valem 2 Caos em cada rodada'],
];
// partidas em que o rival comum ganha um poder de Veterano a mais
export const VETERANO = [12, 22, 32, 42];

export function buildRival(n: number): Rival {
  const t0 = rivalFor(n);
  const dv = t0.decks ? pick(t0.decks) : null;
  const t: RivalDef & { deckName?: string; cw?: number[] } = dv
    ? { ...t0, lo: dv.lo, hi: dv.hi, deckName: dv.d, cw: dv.cw }
    : t0;
  // v24: a mão do rival depende da complexidade dele, não da partida: comuns fáceis têm mãos
  // pequenas e o chefe complexo chega a 12. A run fica longa pela quantidade de rivais, não pelo
  // tempo de cada partida; o que aperta com a partida são os poderes (regiões e Veterano).
  const size = maoRival(t);
  const pows = t.pows.slice();
  let extra = '';
  // v24: o Veterano chega mais cedo e se repete (12, 22, 32 e 42): com mãos menores, a dificuldade
  // vem dos poderes
  if (n >= VETERANO[0] && !t.boss) {
    for (let v = 0; v < VETERANO.filter((x) => n >= x).length; v++) {
      const livres = Object.keys(EXTRA).filter((k) => !pows.includes(k));
      if (!livres.length) break;
      const ek = pick(livres);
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
    // v24: a pressão da jornada: um poder novo a cada 5 partidas, desde a 6ª
    for (const [m, k, txt] of PRESSAO) if (n >= m) add(k, txt);
  }
  // v18: dupla de rivais (da partida 6 em diante, 1 em cada 5 partidas comuns)
  const dupla = !t.boss && n >= 6 && Math.random() < 0.2;
  const tam = dupla ? Math.ceil(size * 0.5) : size;
  const cards = cartasRival(t, tam, n);
  const items: string[] = [];
  const ni =
    Math.min(3, Math.floor(n / 4) + (t.boss && n >= 15 ? 1 : 0)) +
    (pows.includes('mercadores') ? 2 : 0) +
    (pows.includes('reirato') ? 2 : 0);
  for (let i = 0; i < ni; i++) items.push(itemRival(n, t.itens));
  // chefe com item próprio sempre começa com um deles
  if (t.itens && t.itens.length && !items.some((k) => t.itens!.includes(k)))
    items[items.length ? 0 : items.length] = pick(t.itens);
  // v18: chefes têm monte: começam com parte das cartas na mão e compram durante a partida
  let pile: Card[] | undefined;
  if (t.boss) {
    const mao = Math.max(1, cards.length - 2);
    pile = cards.splice(mao);
  }
  let par: Parceiro | null = null;
  if (dupla) {
    const outros = RIV.filter((r) => r.tier === t.tier && r.n !== t.n);
    const d = pick(outros.length ? outros : RIV.filter((r) => r.n !== t.n));
    par = {
      n: d.n,
      pow: d.pow,
      pows: d.pows.slice(),
      tier: d.tier,
      lo: d.lo,
      hi: d.hi,
      estilo: d.estilo,
      hand: cartasRival(d, tam, n),
      grave: [],
      items: n >= 4 ? [itemRival(n)] : [],
    };
  }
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
    pile,
    par,
  };
}

// cartas que ainda restam ao rival (mão e monte)
export const restaRival = () => R.rv.hand.length + (R.rv.pile ? R.rv.pile.length : 0);

// o rival compra do monte dele (só chefes têm monte)
export function rivalCompra(n: number, porque: string) {
  const p = R.rv.pile;
  if (!p || !p.length || n <= 0) return 0;
  const c = p.splice(0, n);
  R.rv.hand.push(...c);
  R.log.unshift(`${R.rv.n} comprou ${c.length} carta(s) do monte${porque}.`);
  return c.length;
}

// o rival tem a habilidade de espiar o monstro? (quem não tem nunca espia)
// (v15: quem não tem a habilidade nunca espia; v18: Fumo de Rolo e Chocalho contam como habilidade)
export const rivalEspia = () =>
  // (o poder conta mesmo calado: a Mordaça pode vir depois de ele já ter espiado)
  ['cobrador', 'magocaos', 'hidra', 'olheiro', 'cacadores', 'cabra', 'boitata', 'matinta'].some(
    (k) => R.rv.pows.includes(k),
  ) ||
  !!R.rv.fx.espiaItem ||
  R.rv.items.some((k) => ['fumo', 'chocalho'].includes(ib(k))) ||
  R.rv.fx.tributo === R.round ||
  R.rv.fx.sino === R.round ||
  (R.equip || []).some((x) => ib(x) === 'olhovidro') ||
  [R.chaos, R.chaos2].some((k) => !!k && CHAOS[k] && CHAOS[k].p === 'espia');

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
  // v18: o chefe compra do monte a cada rodada (Montaria: 2; complexo atrás nas cartas: +1)
  if (R.round > 1 && rv.pile && rv.pile.length) {
    const n =
      1 + (pw('monte2') ? 1 : 0) + (rv.boss === 2 && rv.hand.length < R.hand.length ? 1 : 0);
    rivalCompra(n, '');
  }
  const ph = rv.phases || [];
  const nx = ph[rv.phase];
  if (nx && restaRival() <= Math.ceil(rv.start * nx.at)) {
    rv.phase++;
    (nx.add || []).forEach((p) => {
      if (!rv.pows.includes(p)) rv.pows.push(p);
    });
    (nx.del || []).forEach((p) => {
      rv.pows = rv.pows.filter((x) => x !== p);
    });
    if (nx.fx) rv.fx[nx.fx] = R.round;
    R.log.unshift(`${rv.n} mudou de fase: ${nx.n}! Agora ${nx.t}.`);
    faseDoRival(rv.n, nx.n);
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

// v18: o jeito de jogar muda o peso de cada coisa na escolha:
// cr = quanto vale a chance de cravar, custo = medo de perder as cartas jogadas,
// ruido = erro de cabeça, leitura = usa as suas somas da partida
const PESOS: Record<string, { cr: number; custo: number; ruido: number; leitura: 0 | 1 | 2 }> = {
  cauteloso: { cr: 0.3, custo: 0.25, ruido: 0.03, leitura: 0 },
  agressivo: { cr: 0.9, custo: 0.05, ruido: 0.04, leitura: 0 },
  leitor: { cr: 0.5, custo: 0.15, ruido: 0.03, leitura: 1 },
  imitador: { cr: 0.4, custo: 0.15, ruido: 0.04, leitura: 2 },
  blefador: { cr: 0.5, custo: 0.1, ruido: 0.12, leitura: 0 },
  cacador: { cr: 0.5, custo: 0.15, ruido: 0.03, leitura: 0 },
};
// Caos que mudam o jeito de vencer: o rival usa a conta antiga (chute + combinações)
const CAOS_ANTIGO = ['maior', 'menor', 'inverso', 'zona', 'faminto'];

interface Jogador {
  hand: Card[];
  estilo?: string;
  tier?: number;
  boss?: number;
}

// quantos goblins o rival pode e tem que jogar nesta rodada
function limites(n: number) {
  let lim = R.use.pancada || R.chaos === 'solitario' ? 1 : R.stun ? 2 : R.chaos === 'horda' ? 4 : 3;
  if (R.use.rugido) lim = Math.min(lim, 2);
  lim = Math.max(1, calcular('rvMaxJogar', { lado: 'rv' }, lim));
  const maxN = Math.min(Math.max(1, lim - (R.rvUse.peek && R.chaos !== 'lua' ? 1 : 0)), n),
    minN = Math.min(
      calcular(
        'rvMinJogar',
        { lado: 'rv' },
        R.chaos === 'menor' ? 2 : pw('forca3') || (pw('hidra') && R.head === 'Fogo') ? 3 : 1,
      ),
      maxN,
    );
  return { maxN, minN };
}

function subconjuntos(n: number, minN: number, maxN: number) {
  const subs: number[][] = [];
  const rec = (st: number, cur: number[]) => {
    if (cur.length >= minN) subs.push(cur);
    if (cur.length === maxN) return;
    for (let i = st; i < n; i++) rec(i + 1, cur.concat(i));
  };
  rec(0, []);
  return subs;
}

// a conta antiga (até a v17): chuta um alvo com erro e fica com a combinação mais perto dele.
// Vale para os novatos (rivais do começo) e para os Caos que mudam o jeito de vencer.
function escolhaAntiga(j: Jogador, maxN: number, minN: number): number[] {
  const h = j.hand;
  const esp = j.boss ? 3 : Math.min(3, j.tier || 0);
  const erro = [4, 3, 2, 2][esp];
  let guess = R.rvUse.peek
    ? baseTarget() + rnd(5) - 2
    : baseTarget() - R.mon.v + 22 + rnd(2 * erro + 1) - erro;
  if (j.boss && !R.rvUse.peek) guess = bossGuess(guess);
  if (R.chaos === 'faminto') guess += maxN + 2;
  const ctx = {
    T: guess,
    ts: R.rvUse.peek ? R.mon.ts : [],
    curse: R.rvUse.peek ? R.mon.curse : 0,
    chaos: R.chaos,
    minmax: R.chaos === 'minmax',
  };
  let best: { sc: number; s: number[] } | null = null;
  for (const s of subconjuntos(h.length, minN, maxN)) {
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
  return best ? best.s : [];
}

// v18: os alvos possíveis que o rival enxerga. Os monstros saem de um monte de 10 a 40 que dura a
// run inteira, então quem presta atenção sabe quais ainda faltam (o da rodada está entre eles).
// Rivais de nível 1 ainda não contam os monstros: supõem qualquer um de 10 a 40.
export function alvosRival(conta = true): number[] {
  if (R.rvUse.peek) return [baseTarget() + rnd(5) - 2]; // espiou, mas erra a conta por até 2
  const off = baseTarget() - R.mon.v;
  if (!conta) return Array.from({ length: 31 }, (_, i) => i + 10 + off);
  return (R.mons || []).map((m) => m.v + off).concat(R.mon.v + off);
}

// v18: a escolha nova: para cada combinação, a chance de vencer você e de cravar, olhando todos os
// alvos possíveis e a soma que ele espera de você (depende do jeito de jogar)
function escolhaNova(j: Jogador, maxN: number, minN: number): number[] {
  const h = j.hand;
  const P = PESOS[j.estilo || 'cauteloso'] || PESOS.cauteloso;
  const D = alvosRival(!!j.boss || (j.tier || 0) >= 2);
  const ord = D.slice().sort((a, b) => a - b);
  const med = ord[Math.floor(ord.length / 2)];
  const somas = R.minhasSomas || [];
  const Y =
    P.leitura === 1 && somas.length
      ? somas.slice(-4)
      : P.leitura === 2 && somas.length
        ? [somas[somas.length - 1]]
        : [med];
  const ctx = {
    T: med,
    ts: R.mon.ts,
    curse: R.rvUse.peek ? R.mon.curse : 0,
    chaos: R.chaos,
    minmax: R.chaos === 'minmax',
  };
  // a sua margem (o rei Olho-de-Vidro, por exemplo) é conhecida
  const myMg = marginOf([], { ...ctx, side: 'me' }, 'me');
  // chefe comum do começo da run ainda erra um pouco; complexos e os do fundo, quase nada
  const esp = j.boss
    ? j.boss === 2 || R.n >= 25
      ? 3
      : R.n >= 15
        ? 2
        : 1
    : Math.min(3, j.tier || 0);
  const ruido = P.ruido + [0.3, 0.22, 0.14, 0.07][esp];
  // atrás nas cartas, arrisca mais; muito na frente, guarda cartas
  const minha = R.hand ? R.hand.length : 0;
  const atras = R.rv.hand.length < minha * 0.7;
  const frente = R.rv.hand.length > minha * 1.5;
  const cr = (j.estilo === 'cacador' && R.rvUse.peek ? 2 : P.cr) + (atras ? 0.4 : 0);
  const custo = Math.max(0, P.custo - (atras ? 0.1 : 0) + (frente ? 0.15 : 0));
  const memo = new Map<number, [number, number]>();
  const chances = (s: number, mg: number) => {
    const key = s * 16 + mg;
    const m0 = memo.get(key);
    if (m0) return m0;
    let w = 0,
      c = 0;
    for (const m of D) {
      const dr = Math.max(0, Math.abs(m - s) - mg);
      if (dr === 0) c++;
      for (const y of Y) {
        const dm = Math.max(0, Math.abs(m - y) - myMg);
        w += dr < dm ? 1 : dr === dm ? 0.4 : 0;
      }
    }
    const r: [number, number] = [w / (D.length * Y.length), c / D.length];
    memo.set(key, r);
    return r;
  };
  const cands: { sc: number; s: number[] }[] = [];
  for (const s of subconjuntos(h.length, minN, maxN)) {
    const cards = s.map((i) => h[i]);
    const e = evalSide(cards, [], ctx, 0, 'rv');
    const [pw0, pc] = chances(e.sum, e.margin);
    const sc = pw0 + cr * pc - custo * cards.length * (1 - pw0) * 0.5 + Math.random() * ruido;
    cands.push({ sc, s });
  }
  if (!cands.length) return [];
  cands.sort((a, b) => b.sc - a.sc);
  // o blefador às vezes joga uma das 5 melhores, sem ser a melhor
  if (j.estilo === 'blefador' && Math.random() < 0.25)
    return cands[rnd(Math.min(5, cands.length))].s;
  return cands[0].s;
}

// rivais do começo (sem jeito de jogar próprio): jogam como até a v17
const novato = (j: Jogador) => !j.boss && (j.estilo === 'simples' || !j.estilo || !(j.tier || 0));

function escolher(j: Jogador): number[] {
  const { maxN, minN } = limites(j.hand.length);
  if (!j.hand.length) return [];
  if (novato(j) || CAOS_ANTIGO.includes(R.chaos || '')) return escolhaAntiga(j, maxN, minN);
  return escolhaNova(j, maxN, minN);
}

const tirar = (h: Card[], idx: number[]) =>
  idx
    .slice()
    .sort((a, b) => b - a)
    .map((i) => h.splice(i, 1)[0]);

// escolhe os goblins do rival (e do parceiro, numa dupla)
export function rivalChoose() {
  const rv = R.rv;
  R.rvPlay = tirar(rv.hand, escolher(rv));
  const par = rv.par;
  R.parPlay = par && par.hand.length ? tirar(par.hand, escolher({ ...par })) : [];
}

// ---------- dupla de rivais ----------

const CAMPOS = [
  'n',
  'pow',
  'pows',
  'tier',
  'lo',
  'hi',
  'estilo',
  'hand',
  'grave',
  'items',
] as const;
function trocarMembros() {
  const rv = R.rv as unknown as Record<string, unknown>;
  const par = R.rv.par as unknown as Record<string, unknown>;
  for (const k of CAMPOS) {
    const x = rv[k];
    rv[k] = par[k];
    par[k] = x;
  }
  const p = R.rvPlay;
  R.rvPlay = R.parPlay || [];
  R.parPlay = p;
}

// numa dupla, vale a jogada de quem chegou mais perto: quem vale fica sendo o "rival" da rodada
export function valeDupla() {
  const par = R.rv.par;
  if (!par || !R.parPlay || !R.parPlay.length) return;
  const ctx = ctxNow();
  const a = evalSide(R.rvPlay, R.play, ctx, R.rvUse.delta, 'rv');
  const b = evalSide(R.parPlay, R.play, ctx, R.rvUse.delta, 'rv');
  if (b.dist < a.dist || (b.dist === a.dist && b.sum !== a.sum && Math.random() < 0.5)) {
    trocarMembros();
    R.log.unshift(`Dupla: a jogada de ${R.rv.n} chegou mais perto e é a que vale.`);
  }
}

// fim da rodada numa dupla: o que o outro jogou e não valeu vai para o cemitério dele
export function fimRodadaDupla() {
  const par = R.rv.par;
  if (!par) return;
  if (R.parPlay && R.parPlay.length) par.grave.push(...R.parPlay);
  R.parPlay = [];
}

// a mão de um da dupla acabou: o outro segue sozinho
export function saiDaDupla(): boolean {
  const par = R.rv.par;
  if (!par) return false;
  if (!R.rv.hand.length && par.hand.length) {
    const saiu = R.rv.n;
    trocarMembros();
    R.rv.par = null;
    R.log.unshift(`${saiu} ficou sem cartas: agora é só ${R.rv.n}.`);
    return true;
  }
  if (!par.hand.length) {
    R.log.unshift(`${par.n} ficou sem cartas: agora é só ${R.rv.n}.`);
    R.rv.par = null;
  }
  return false;
}

// ---------- itens do rival ----------

// quanto cada item de soma ou de monstro pode mudar (pelo nível)
function deltasSoma(k: string): number[] {
  const b = ib(k),
    l = ilv(k);
  if (b === 'porrete') return [l + 1];
  if (b === 'pe') return [-(l + 1)];
  if (b === 'ajuste') {
    const m = l + 2;
    return Array.from({ length: 2 * m + 1 }, (_, i) => i - m).filter((d) => d);
  }
  if (b === 'funda') return [1];
  if (b === 'sinete' || b === 'pente') return [1, -1];
  if (b === 'brasa') return [2, -2];
  if (b === 'garra') return [3];
  if (b === 'presa') return [4];
  return [];
}
function deltasMonstro(k: string): number[] {
  const b = ib(k),
    l = ilv(k);
  const faixa = (m: number) => Array.from({ length: 2 * m + 1 }, (_, i) => i - m).filter((d) => d);
  if (b === 'grito') return [l + 1, -(l + 1)];
  if (b === 'cachimbo') return faixa(2);
  if (b === 'tocha') return faixa(3);
  return [];
}

// como está a rodada para o rival: 3 cravando, 2 vencendo, 1 empate, 0 perdendo
function situacao() {
  const e = evalBoth();
  const r = e.rv.dist < e.me.dist ? (e.rv.dist === 0 ? 3 : 2) : e.rv.dist === e.me.dist ? 1 : 0;
  return { r, d: e.rv.dist - e.me.dist };
}

function usou(k: string, extra = '') {
  R.log.unshift(`${R.rv.n} usou ${IT(k).n}${extra}.`);
  itemDoRival(R.rv.n, k); // o bestiário anota
}

// o jogador derrubou o item do rival (Rasteira) ou a Mandinga virou o item contra ele?
function barrado(k: string): number {
  const ni = R.items.findIndex((x) => ib(x) === 'nao');
  if (ni >= 0) {
    R.items.splice(ni, 1);
    R.log.unshift(`Rasteira: você derrubou o ${IT(k).n} do rival.`);
    return 0;
  }
  if (R.mandinga) {
    R.mandinga = false;
    R.log.unshift(`Mandinga: o ${IT(k).n} do rival virou contra ele.`);
    return -1;
  }
  return 1;
}

// depois da revelação o rival usa itens de soma ou de monstro se eles virarem a rodada a favor
// dele (o agressivo e o caçador também gastam para cravar) e, perdendo, o Escudo de Panela
export function rivalItems() {
  if (calcular('semItens', { lado: 'rv' }, 0)) return;
  if (
    R.stun ||
    (R.use.rugido && ks('qc_rugido') >= 2) ||
    (R.intim && ks('qc_zumb') >= 2) ||
    !R.rv.items.length ||
    (ks('ov_clar') >= 2 && R.use.peek)
  )
    return;
  if (['maior', 'menor', 'inverso'].includes(R.chaos || '')) return;
  if (novato(R.rv)) return itensNovato();
  const est = R.rv.estilo || 'cauteloso';
  const times = pw('mercadores') ? 2 : 1;
  for (let t = 0; t < times; t++) {
    const base = situacao();
    const querCravar = est === 'agressivo' || est === 'cacador' || !!R.rv.boss;
    if (base.r >= 3 || (base.r === 2 && !querCravar)) break;
    let best: { i: number; d: number; m: boolean; r: number; dd: number } | null = null;
    R.rv.items.forEach((k, i) => {
      const testa = (d: number, m: boolean) => {
        if (m) R.rvUse.grito = (R.rvUse.grito || 0) + d;
        else R.rvUse.delta += d;
        const x = situacao();
        if (m) R.rvUse.grito = (R.rvUse.grito || 0) - d;
        else R.rvUse.delta -= d;
        if (x.r > base.r && (!best || x.r > best.r || (x.r === best.r && x.d < best.dd)))
          best = { i, d, m, r: x.r, dd: x.d };
      };
      deltasSoma(k).forEach((d) => testa(d, false));
      deltasMonstro(k).forEach((d) => testa(d, true));
    });
    const b = best as { i: number; d: number; m: boolean; r: number; dd: number } | null;
    if (!b) break;
    // o cauteloso só gasta item para não perder
    if (est === 'cauteloso' && base.r >= 1 && b.r < 3) break;
    const k = R.rv.items.splice(b.i, 1)[0];
    const f = barrado(k);
    if (!f) continue;
    const d = b.d * f;
    if (b.m) {
      R.rvUse.grito = (R.rvUse.grito || 0) + d;
      usou(k, ` (monstro ${d > 0 ? '+' : ''}${d})`);
    } else {
      R.rvUse.delta += d;
      usou(k, ` (${d > 0 ? '+' : ''}${d})`);
    }
  }
  // perdendo de qualquer jeito: o Escudo de Panela segura as cartas (novato não lembra dele)
  const ei = R.rv.items.findIndex((k) => ib(k) === 'escudo');
  if (
    ei >= 0 &&
    !novato(R.rv) &&
    !R.rvUse.escudo &&
    situacao().r === 0 &&
    (est === 'cauteloso' || Math.random() < 0.6)
  ) {
    const k = R.rv.items.splice(ei, 1)[0];
    if (barrado(k)) {
      R.rvUse.escudo = true;
      usou(k, ': nesta rodada você não tira cartas dele');
    }
  }
}

// o novato usa itens como até a v17: só os de soma, quando chegam mais perto (mesmo já vencendo)
function itensNovato() {
  const times = pw('mercadores') ? 2 : 1;
  for (let t = 0; t < times; t++) {
    const base = evalBoth();
    let bestK: number | null = null,
      bestD = base.rv.dist,
      bestDelta = 0;
    const cur = R.rvUse.delta;
    R.rv.items.forEach((k, i) => {
      const b = ib(k);
      const ds =
        b === 'porrete' ? [2] : b === 'pe' ? [-2] : b === 'ajuste' ? [-3, -2, -1, 1, 2, 3] : [];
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
    const f = barrado(k);
    if (!f) continue;
    R.rvUse.delta = cur + bestDelta * f;
    usou(k, ` (${bestDelta * f > 0 ? '+' : ''}${bestDelta * f})`);
  }
}

// v18: itens que o rival usa com o monstro dormindo, no começo da rodada
const PRE: Record<string, (est: string) => boolean> = {
  fumo: (est) => espia(est, true),
  chocalho: (est) => espia(est, true),
  apito: () => rodada('rv_apito', 0.3),
  cipo: () => rodada('rv_cipo', 0.4),
  espantalho: () => rodada('rv_espantalho', R.exacts ? 0.5 : 0.2),
  travesseiro: () => rodada('rv_semitens', R.items.length ? 0.4 : 0),
  velapreta: () => {
    if (!R.items.length || Math.random() > 0.4) return false;
    const x = R.items.splice(rnd(R.items.length), 1)[0];
    R.log.unshift(`Vela Preta: você perdeu ${IT(x).n}.`);
    return true;
  },
  gorro: () => {
    if (!R.items.length || Math.random() > 0.5) return false;
    const x = R.items.splice(rnd(R.items.length), 1)[0];
    if (R.rv.items.length < 4) R.rv.items.push(x);
    R.log.unshift(`Gorro Vermelho: o Saci roubou ${IT(x).n}.`);
    return true;
  },
  caveira: () => {
    if (R.rv.hand.length < 4 || R.hand.length < 4 || Math.random() > 0.3) return false;
    for (let i = 0; i < 2; i++) R.grave.push(R.hand.splice(rnd(R.hand.length), 1)[0]);
    R.rv.grave.push(R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0]);
    R.log.unshift('Caveira Risonha: você perdeu 2 cartas e o rival 1.');
    return true;
  },
  colher: () => {
    if (R.hand.length < 3 || Math.random() > 0.4) return false;
    const g = R.hand.splice(rnd(R.hand.length), 1)[0];
    R.grave.push(g);
    R.log.unshift(`Colher de Pau: o seu ${g.v} ${COR[g.c]} foi para o cemitério.`);
    return true;
  },
  perfume: () => {
    if (R.hand.length < 3 || Math.random() > 0.4) return false;
    const g = R.hand.splice(rnd(R.hand.length), 1)[0];
    R.rv.hand.push(g);
    R.log.unshift(`Perfume do Boto: o seu ${g.v} ${COR[g.c]} passou para a mão dele.`);
    return true;
  },
  cuia: () => {
    if (R.hand.length < 2 || R.rv.hand.length < 2 || Math.random() > 0.4) return false;
    const a = rnd(R.hand.length),
      b = rnd(R.rv.hand.length);
    const x = R.hand[a];
    R.hand[a] = R.rv.hand[b];
    R.rv.hand[b] = x;
    R.log.unshift('Cuia Encantada: 1 carta sua trocou com 1 dele.');
    return true;
  },
  garrafada: () => recupera(),
  ossos: () => recupera(),
};
function espia(est: string, item = false) {
  if (R.rvUse.peek || R.chaos === 'nevoa') return false;
  if (Math.random() > (est === 'cacador' ? 0.8 : 0.35)) return false;
  R.rvUse.peek = true;
  if (item) R.rv.fx.espiaItem = 1; // a tela segue mostrando que ele espia
  return true;
}
function rodada(id: string, p: number) {
  if (R.fxRodada.includes(id) || Math.random() > p) return false;
  R.fxRodada.push(id);
  return true;
}
function recupera() {
  if (R.rv.grave.length < 2 || R.rv.hand.length > R.hand.length || Math.random() > 0.6)
    return false;
  for (let i = 0; i < 2; i++) R.rv.hand.push(R.rv.grave.splice(rnd(R.rv.grave.length), 1)[0]);
  return true;
}

export function rivalPreItems() {
  // novato só usa item de soma, depois da revelação
  if (R.stun || !R.rv.items.length || novato(R.rv) || calcular('semItens', { lado: 'rv' }, 0))
    return;
  const est = R.rv.estilo || 'cauteloso';
  const vezes = pw('mercadores') ? 2 : 1;
  let usados = 0;
  for (const k of shuf(R.rv.items.slice())) {
    if (usados >= vezes) break;
    const f = PRE[ib(k)];
    if (!f) continue;
    if (!f(est)) continue;
    R.rv.items.splice(R.rv.items.indexOf(k), 1);
    usados++;
    usou(k);
  }
}

// v18: Rasteira do rival: derruba o item que você ia usar. Devolve true se derrubou.
export function rasteiraRival(k: string): boolean {
  const i = R.rv.items.findIndex((x) => ib(x) === 'nao');
  if (i < 0) return false;
  R.rv.items.splice(i, 1);
  R.log.unshift(`${R.rv.n} usou Rasteira e derrubou o seu ${IT(k).n}.`);
  toastQuiet(`${R.rv.n} derrubou o seu ${IT(k).n} com uma Rasteira!`);
  return true;
}

// v18: Sino de Alarme do rival: quando você espia o monstro, ele vê também
export function sinoRival() {
  const i = R.rv.items.findIndex((x) => ib(x) === 'sino');
  if (i < 0 || R.rvUse.peek) return;
  R.rv.items.splice(i, 1);
  R.rvUse.peek = true;
  R.rv.fx.sino = R.round;
  R.log.unshift(`${R.rv.n} tocou o Sino de Alarme: viu o monstro com você.`);
}
