// As contas da rodada: alvo (o monstro com Caos e itens), quanto cada goblin pode valer, margem e
// a melhor soma de cada lado. Nada aqui sorteia: dá para chamar quantas vezes quiser.
import { cmbOn } from './combos.ts';
import { hasM, mgsDe, traits } from './cards.ts';
import { calcular } from './efeitos.ts';
import { fxSum, ks, tl } from './meta.ts';
import { M, R } from './state.ts';
import type { Card } from './types.ts';

// o rival tem esse poder (e não está amordaçado)?
export const pw = (k: string) => !!(R && R.rv && R.rv.pows && R.rv.pows.includes(k) && !R.silenced);

// goblins de cada cor no baralho da run
export function combo() {
  const cnt = [0, 0, 0, 0];
  R.deck.forEach((g) => cnt[g.c]++);
  return cnt;
}

export const maxPlay = () => {
  let m = R.use.tambor || 3;
  if (cmbOn('miudos')) m = Math.max(m, 4);
  if (cmbOn('baixinhos')) m = Math.max(m, 5);
  if (R.chaos === 'horda') m = Math.max(m, 4);
  if (pw('aranha')) m = Math.min(m, 2);
  if (R.chaos === 'solitario') m = 1;
  return Math.max(1, calcular('maxJogar', { lado: 'me' }, m));
};
export const minPlay = () =>
  Math.min(
    R.hand.length,
    maxPlay(),
    Math.max(R.chaos === 'menor' ? 2 : 1, calcular('minJogar', { lado: 'me' }, 1)),
  );

// v19: descartes da partida, com o que o Caos da rodada soma ou tira
export const discTotal = () => calcular('descRodada', { lado: 'me' }, R.disc);

export function baseTarget() {
  let t = R.mon.v;
  if (R.chaos === 'gigante') t += 10;
  if (R.chaos === 'anao') t = Math.max(1, t - 6);
  // v19: Caos que mexem no monstro (Monstro Âncora, Dois Monstros...)
  return Math.max(1, calcular('alvo', { lado: 'me' }, t));
}
export function target() {
  return Math.max(
    1,
    baseTarget() +
      (R.mutAdj || 0) +
      (R.bruxa || 0) +
      R.use.grito +
      (R.rvUse.grito || 0) +
      (R.chaos === 'faminto' && R.ph !== 'dormindo' ? R.play.length + R.rvPlay.length : 0),
  );
}

// o que o lado sabe na hora de contar: alvo, cores e passiva do monstro, Caos
export interface Ctx {
  T: number;
  ts: number[];
  curse: number;
  chaos: string | null;
  minmax: boolean;
  side?: 'me' | 'rv';
}

// todos os valores que um goblin pode ter nesta rodada (Gêmeo, Espelho, Ajustável e Coringa dão
// opções; o jogo escolhe a melhor combinação)
export function options(g: Card, ctx: Ctx, anul: Set<Card>) {
  if (anul.has(g)) return [0];
  if (ctx.side === 'rv' && R && R.use && R.use.marca === g.v && R.ph !== 'dormindo') return [0];
  if (ctx.curse && traits(g) & ctx.curse) return [0];
  const b = ctx.minmax ? 21 - g.v : g.v;
  let o = [b];
  if (hasM(g, 'gemeo')) o.push(b > 10 ? b - 10 : b + 10);
  if (hasM(g, 'espelho')) o.push(21 - b);
  if (hasM(g, 'ajust')) o = [...new Set(o.flatMap((x) => [x - 2, x - 1, x, x + 1, x + 2]))];
  if (hasM(g, 'coringa')) o = Array.from({ length: 20 }, (_, i) => i + 1);
  // v25: Coringa Miúdo vale de 1 a 10; Espantalho vale 0; carimbo de Vidro dobra o número
  else if (hasM(g, 'coringam')) o = Array.from({ length: 10 }, (_, i) => i + 1);
  if (hasM(g, 'espantalho')) return [0];
  if (g.cb === 'vidro') o = o.map((x) => x * 2);
  // v20: Força e Leveza sobem de nível (v24: a Sombra deixou de mexer no valor)
  const lv = (x: string) => (g.mgLv && g.mgLv[x]) || 1;
  let m = mgsDe(g).reduce(
    (s, x) => s + (x === 'forca' ? 2 * lv(x) : x === 'leveza' ? -2 * lv(x) : 0),
    0,
  );
  if (ctx.chaos === 'festa' && g.c === R.festa) m += 3;
  return o.map((x) => x + m);
}

// v23.2: o bônus ±N de um goblin (Magias e habilidades que antes eram só +N): o jogo usa +N ou
// −N na soma, o que deixar mais perto do alvo. Goblin que vale 0 (anulado, amaldiçoado) não dá.
export function flexCarta(g: Card, ctx: Ctx, anul: Set<Card>) {
  if (anul.has(g)) return 0;
  if (ctx.side === 'rv' && R && R.use && R.use.marca === g.v && R.ph !== 'dormindo') return 0;
  if (ctx.curse && traits(g) & ctx.curse) return 0;
  let f = 0;
  if (hasM(g, 'faisca') && R && R.round === 1) f += 3;
  if (hasM(g, 'dragao')) f += 5;
  if (hasM(g, 'tocha') && ctx.ts && ctx.ts.includes(g.c)) f += 2;
  if (hasM(g, 'pavio') && ctx.side === 'me' && R.lostPrev) f += 3;
  if (ctx.side === 'me' && g.c === 0) {
    const l = tl('v_sang');
    if (l === 1 && R.lostPrev) f += 1;
    if (l === 2) f += 1;
    if (l === 3) f += R.lostPrev ? 2 : 1;
  }
  return f;
}

// quanto a soma pode errar e ainda contar como exata
export function marginOf(cards: Card[], ctx: Ctx, side: 'me' | 'rv') {
  let m = 0;
  const ts = ctx.ts;
  const own = side === 'me';
  if (cards.some((g) => ts.includes(g.c) || hasM(g, 'arco'))) m = 1;
  if (own && R.use.band != null && ts.includes(R.use.band)) m = Math.max(m, 1);
  if (own && M.rei === 2) m = Math.max(m, ts.includes(2) ? 3 : 1);
  if (!own && pw('trolls')) m = Math.max(m, 1);
  if (own && tl('a_mare')) m = Math.max(m, 1);
  if (own && R.round === 1 && fxSum('marg1')) m = Math.max(m, 1);
  if (own && R.stun && ks('qc_dupla') >= 3) m += 1;
  if (own && ks('ov_mira')) m = Math.max(m, ts.includes(2) || ts.includes(1) ? 2 : 1);
  cards.forEach((g) => {
    if (hasM(g, 'faro')) m = Math.max(m, 1);
    if (hasM(g, 'mira')) m = Math.max(m, 2);
    if (hasM(g, 'miraP')) m = Math.max(m, 4);
  });
  if (own) {
    const cnt = combo();
    ts.forEach((t) => {
      if (cmbOn('exercito') && cnt[t] >= 20) m = Math.max(m, 2);
      else if (cmbOn('bando_cor') && cnt[t] >= 12) m = Math.max(m, 1);
    });
  }
  m = calcular('margem', { lado: side, cartas: cards }, m);
  return m;
}

export interface SideEval {
  sum: number; // a soma escolhida
  raw: number; // distância crua até o alvo
  margin: number;
  dist: number; // distância depois da margem (0 = cravou)
  xs: number[]; // quanto valeu cada goblin, na ordem jogada
  delta: number; // itens e bônus somados fora dos goblins
}

// a melhor soma de um lado (a que fica mais perto do alvo, ou a maior/menor nos Caos de disputa)
export function evalSide(
  cards: Card[],
  other: Card[],
  ctx: Ctx,
  delta: number,
  side: 'me' | 'rv',
): SideEval {
  const anul = new Set<Card>();
  cards.forEach((g) => {
    if (hasM(g, 'anular'))
      other.forEach((h) => {
        if (h.v === g.v) anul.add(g);
      });
  });
  other.forEach((h) => {
    if (hasM(h, 'anular'))
      cards.forEach((g) => {
        if (g.v === h.v) anul.add(g);
      });
  });
  const opts = cards.map((g) => options(g, { ...ctx, side }, anul));
  // v25: Papagaio também pode valer o número de outro goblin da jogada
  cards.forEach((g, i) => {
    if (cards.length > 1 && !anul.has(g) && hasM(g, 'papagaio'))
      opts[i] = [...new Set([...opts[i], ...cards.filter((h) => h !== g).map((h) => h.v)])];
  });
  const T = ctx.T;
  const margin = marginOf(cards, ctx, side);
  // v23.2: os bônus ±N de todo mundo (Magias, árvores, combos, equipáveis) somados num só
  let flex = 0;
  cards.forEach((g) => {
    if (!anul.has(g) && !(ctx.curse && traits(g) & ctx.curse)) {
      if (hasM(g, 'bando')) flex += cards.filter((h) => h !== g && h.c === g.c).length;
      if (hasM(g, 'parp') && cards.some((h) => h !== g && h.v === g.v)) flex += 3;
      flex += cards.filter((h) => h !== g && hasM(h, 'maestro')).length;
    }
    flex += flexCarta(g, { ...ctx, side }, anul);
  });
  if (side === 'me' && cmbOn('gemeos') && new Set(cards.map((g) => g.v)).size < cards.length)
    flex += 2;
  flex = Math.max(0, calcular('flex', { lado: side, cartas: cards }, flex));
  const score = (s: number) => {
    if (ctx.chaos === 'maior') return -s;
    if (ctx.chaos === 'menor') return s;
    const raw = Math.abs(s - T);
    if (ctx.chaos === 'inverso') return -raw;
    let d = Math.max(0, raw - margin);
    if (ctx.chaos === 'zona' && s >= 20 && s <= 30) d += 1000;
    if (ctx.chaos === 'ima' && s >= 20 && s <= 30) d += 3;
    return d;
  };
  let combos: number[][] = [[]];
  for (const o of opts) {
    const nx: number[][] = [];
    for (const c of combos) {
      for (const x of o) {
        nx.push(c.concat(x));
        if (nx.length > 4000) break;
      }
      if (nx.length > 4000) break;
    }
    combos = nx;
  }
  let best: { sc: number; s: number; xs: number[] } | null = null;
  for (const vals of combos) {
    let s = 0;
    const xs: number[] = [];
    vals.forEach((v, i) => {
      let x = v;
      const g = cards[i];
      if (hasM(g, 'solit') && cards.length === 1) x *= 2;
      xs.push(x);
      s += x;
    });
    s += delta;
    s = calcular('soma', { lado: side, cartas: cards }, s);
    for (const f of flex ? [s + flex, s - flex] : [s]) {
      const sc = score(f);
      if (!best || sc < best.sc) best = { sc, s: f, xs };
    }
  }
  const b = best || { sc: 0, s: delta, xs: [] };
  const raw = Math.abs(b.s - T);
  let dist = Math.max(0, raw - margin);
  if (ctx.chaos === 'ima' && b.s >= 20 && b.s <= 30) dist += 3;
  return {
    sum: b.s,
    raw,
    margin,
    dist,
    xs: b.xs,
    delta: b.s - (b.xs || []).reduce((a, x) => a + x, 0),
  };
}

export function ctxNow(): Ctx {
  return {
    T: target(),
    ts: R.mon.ts,
    curse: R.mon.curse,
    chaos: R.chaos,
    minmax: R.chaos === 'minmax',
  };
}
// Peso Morto: −2 na soma do outro lado por goblin com a Magia

export function evalBoth() {
  const ctx = ctxNow();
  const me = evalSide(R.play, R.rvPlay, ctx, R.use.delta, 'me');
  const rv = evalSide(
    R.rvPlay,
    R.play,
    ctx,
    R.rvUse.delta + (pw('xamas') && R.chaos ? R.rvPlay.length : 0),
    'rv',
  );
  if (R.play.some((g) => hasM(g, 'praga'))) rv.dist *= 2;
  if (R.rvPlay.some((g) => hasM(g, 'praga'))) me.dist *= 2;
  return { me, rv, ctx };
}
