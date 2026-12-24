// Contas que dependem do que você comprou na loja do início: níveis das árvores, preços,
// capacidades (baralho, Mochila, Bolsa) e usos das habilidades ativas.
import { BOLSA, TP } from './data/base.ts';
import { KSK, TSK, UPS } from './data/arvores.ts';
import { KINGS } from './data/reis.ts';
import { M, R } from './state.ts';
import type { SkillNode } from './types.ts';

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
// os preços das tabelas são multiplicados por 0,6 e arredondados de 5 em 5
export const PRICE_MULT = 0.6;
export const rp = (v: number) => Math.max(5, Math.round((v * PRICE_MULT) / 5) * 5);
export const priceOf = (id: string) => {
  const n = NODE(id),
    l = lvOf(id);
  if (TSK[id] && !n.p) return rp(TP[l]);
  return rp(Array.isArray(n.p) ? n.p[l] : n.p!);
};
export const reqOk = (id: string) => {
  const n = NODE(id);
  if (TSK[id] && n.cap)
    return (
      Object.keys(TSK).filter((x) => TSK[x].c === n.c && !TSK[x].cap && (M.ks[x] || 0) >= 2)
        .length >= 2
    );
  return !n.req || n.req.some(reqPass);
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

export const usesMax = (k: string) =>
  !(KSK[k] ? ks(k) : tl(k))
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
              : 1;
export const usesLeft = (k: string) => (R && R.uses ? usesMax(k) - (R.uses[k] || 0) : 0);

export const deckLimit = () => 20 + 2 * ((M && M.up && M.up.baralho) || 0);
export const mochCap = () => 20 + 10 * M.up.mochila;
export const bolsaCap = () => {
  const b = ks('do_bolsa');
  return b >= 3
    ? 99
    : BOLSA[M.up.bolsa] +
        (M.rei === 3 ? 2 : 0) +
        (b === 1 ? 2 : b === 2 ? 5 : 0) +
        (tl('y_contra') ? 2 : 0);
};
export const discMax = () => 2;
export const mochUsed = () => M.cards.length - M.deck.length;
export const stInc = (k: string, n = 1) => {
  M.st[k] = (M.st[k] || 0) + n;
};
