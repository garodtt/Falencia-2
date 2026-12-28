// Contas que dependem do que você comprou na loja do início: níveis das árvores, preços,
// capacidades (baralho, Mochila, Bolsa) e usos das habilidades ativas.
import { BOLSA } from './data/base.ts';
import { calcular } from './efeitos.ts';
import { KSK, PTS_REINO, PTS_TERR, TSK, UPS, XP_REI } from './data/arvores.ts';
import { nv } from './data/arvoreTpl.ts';
import { KINGS } from './data/reis.ts';
import { M, R } from './state.ts';
import type { FxKey, SkillNode } from './types.ts';

export const NODE = (id: string): SkillNode => KSK[id] || TSK[id] || UPS[id];
export const lvOf = (id: string) => (UPS[id] ? M.up[id] || 0 : M.ks[id] || 0);
export const maxOf = (id: string) => (TSK[id] ? TSK[id].lv!.length : NODE(id).max || 1);
export const reqPass = (r: string) => {
  const [id, l] = r.split(':');
  return lvOf(id) >= (+l || 1);
};
export const reqName = (r: string) => {
  const [id, l] = r.split(':');
  return NODE(id).n + (+l > 1 ? ' Nv' + l : '');
};
// os preços das tabelas são multiplicados por PRICE_MULT e arredondados de 5 em 5
export const PRICE_MULT = 0.8;
export const rp = (v: number) => Math.max(5, Math.round((v * PRICE_MULT) / 5) * 5);
export const priceOf = (id: string) => {
  const n = NODE(id),
    l = lvOf(id);
  return rp(Array.isArray(n.p) ? n.p[l] : n.p!);
};
// os nós da mesma árvore (o mesmo rei, o mesmo território ou o Reino)
export const treeOf = (id: string): string[] => {
  if (UPS[id]) return Object.keys(UPS);
  if (KSK[id]) return Object.keys(KSK).filter((x) => KSK[x].k === KSK[id].k);
  return Object.keys(TSK).filter((x) => TSK[x].c === TSK[id].c);
};
// pontos (níveis) gastos numa árvore, e quantos o andar deste nó pede
export const treePts = (id: string) => treeOf(id).reduce((a, x) => a + lvOf(x), 0);
export const tierPts = (id: string) =>
  KSK[id] ? 0 : (UPS[id] ? PTS_REINO : PTS_TERR)[NODE(id).tier || 1] || 0;
// v22: maestria do rei (partidas jogadas com ele) e a que o andar do nó pede
export const xpRei = (k: number) => (M.xp && M.xp[k]) || 0;
export const xpPede = (id: string) => (KSK[id] ? XP_REI[NODE(id).tier || 1] || 0 : 0);
// a maestria em andares: o último andar aberto, quanto ele pediu e quanto pede o próximo
// (prox = null quando a árvore do rei já está toda aberta)
export function maestria(xp: number) {
  let andar = 1;
  while (andar + 1 < XP_REI.length && xp >= XP_REI[andar + 1]) andar++;
  const prox = andar + 1 < XP_REI.length ? XP_REI[andar + 1] : null;
  return { andar, de: XP_REI[andar], prox };
}
export const reqOk = (id: string) => {
  const n = NODE(id);
  // árvore de rei: a maestria abre os andares; território e Reino: pontos gastos na árvore
  if (KSK[id]) {
    if (xpRei(KSK[id].k!) < xpPede(id)) return false;
  } else if (treePts(id) - lvOf(id) < tierPts(id)) return false;
  if (n.req && !n.req.every(reqPass)) return false;
  if (n.reqAny && !n.reqAny.some(reqPass)) return false;
  return true;
};
// o nó final que bloqueia este (escolha 1 de 2), se você já comprou o outro
export const exBy = (id: string): string | null => {
  const n = NODE(id);
  if (!n.ex) return null;
  const all: Record<string, SkillNode> = { ...KSK, ...TSK, ...UPS };
  return Object.keys(all).find((x) => x !== id && all[x].ex === n.ex && lvOf(x) > 0) || null;
};
export const canBuy = (id: string) =>
  lvOf(id) < maxOf(id) && reqOk(id) && !exBy(id) && M.ouro >= priceOf(id);

// muda o nível guardado de um nó (o Reino fica em M.up, rei e território em M.ks)
const setLv = (id: string, l: number) => {
  if (UPS[id]) M.up[id] = l;
  else M.ks[id] = l;
};
// ouro que volta ao devolver o último nível comprado: o mesmo que ele custou
export const refundOf = (id: string) => {
  const l = lvOf(id);
  if (!l) return 0;
  setLv(id, l - 1);
  const p = priceOf(id);
  setLv(id, l);
  return p;
};
// por que não dá para devolver um nível deste nó agora (null = dá)
export const sellBlock = (id: string): string | null => {
  const l = lvOf(id);
  if (!l) return 'Nada comprado aqui.';
  if (R) return 'Termine a run antes de devolver pontos.';
  setLv(id, l - 1);
  const all: Record<string, SkillNode> = { ...KSK, ...TSK, ...UPS };
  const dep = Object.keys(all).find((x) => x !== id && lvOf(x) > 0 && !reqOk(x));
  const mochOk = M.cards.length - M.deck.length <= mochCap();
  const deckOk = M.deck.length <= deckLimit();
  setLv(id, l);
  if (dep) return `Antes, devolva ${all[dep].n}: ela depende desta.`;
  if (!mochOk) return 'A Mochila ficaria pequena para os seus goblins. Venda alguns antes.';
  if (!deckOk) return 'O baralho passaria do limite. Tire cartas dele antes.';
  return null;
};

// nível de uma habilidade do rei atual (0 se for de outro rei)
export const ks = (k: string) => (KSK[k] && KSK[k].k === M.rei ? M.ks[k] || 0 : 0);
// nível de uma habilidade do território do rei atual
export const tl = (k: string) =>
  TSK[k] && M.rei != null && TSK[k].c === KINGS[M.rei].cor ? M.ks[k] || 0 : 0;

// v22: ativa nova (modelo 'ativa' em `ef`): usos por partida pelo nível
const usosEf = (k: string) => {
  const n = KSK[k] || TSK[k] || UPS[k];
  const e = n && n.ef && n.ef.find((x) => x[0] === 'ativa');
  if (!e) return 0;
  const l = UPS[k] ? M.up[k] || 0 : KSK[k] ? ks(k) : tl(k);
  return l ? nv(e[2], l - 1) : 0;
};
export const usesMax = (k: string) =>
  usosEf(k) ||
  (!(KSK[k] ? ks(k) : tl(k))
    ? 0
    : k === 'a_lupa'
      ? tl(k)
      : k === 'g_brot'
        ? [0, 1, 2, 2][tl(k)]
        : k === 'ov_prev'
          ? Math.min(2, ks(k))
          : k === 'mp_espo' || k === 'do_subo' || k === 'do_leilao'
            ? ks(k) >= 3
              ? 2
              : 1
            : ['ov_clin', 'mp_raiz', 'ov_marca'].includes(k)
              ? ks(k) >= 2
                ? 2
                : 1
              : 1);
export const usesLeft = (k: string) => (R && R.uses ? usesMax(k) - (R.uses[k] || 0) : 0);

export const deckLimit = () => 20 + 2 * ((M && M.up && M.up.baralho) || 0);
export const mochCap = () => 20 + 10 * M.up.mochila;
export const bolsaCap = () => {
  const b = ks('do_bolsa');
  return b >= 3
    ? 99
    : calcular(
        'bolsa',
        { lado: 'me' },
        BOLSA[M.up.bolsa] +
          (M.rei === 3 ? 2 : 0) +
          (b === 1 ? 2 : b === 2 ? 5 : 0) +
          (tl('y_contra') ? 2 : 0),
      );
};
// vagas de equipável: 1, mais 1 por nível do Cinto de Ferramentas (árvore do Reino), até 4
export const equipSlots = () => 1 + (M.up.r_cinto || 0);
export const discMax = () => 2;
export const mochUsed = () => M.cards.length - M.deck.length;
// quem quiser saber quando um contador muda (a Galeria de Conquistas) liga aqui
export const aoContar: { f?: () => void } = {};
export const stInc = (k: string, n = 1) => {
  M.st[k] = (M.st[k] || 0) + n;
  if (aoContar.f) aoContar.f();
};

// teto de cada efeito somado de todas as árvores (para não empilhar sem fim)
export const FX_TETO: Partial<Record<FxKey, number>> = {
  mao: 2,
  desc: 2,
  rvIni: 1,
  perde: 2,
  escudo: 2,
  cura: 2,
  cobreV: 3,
};
// soma de um efeito simples (fx) de tudo o que vale agora: Reino, árvore do rei atual e do
// território dele. O valor de cada nó é o do nível comprado.
export const fxSum = (k: FxKey) => {
  let t = 0;
  const add = (n: SkillNode, l: number) => {
    const v = n.fx && n.fx[k];
    if (v && l > 0) t += v[Math.min(l, v.length) - 1];
  };
  for (const id in UPS) add(UPS[id], M.up[id] || 0);
  for (const id in KSK) add(KSK[id], ks(id));
  for (const id in TSK) add(TSK[id], tl(id));
  return Math.min(t, FX_TETO[k] ?? 99);
};
