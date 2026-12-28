// v25: o baralho como ponto forte. Feira de pacotes (loja do início), Forja de goblins (Ferreiro,
// Talhador, Tinturaria, Carimbos), Espólio do rival, capas do baralho, estandartes por número,
// baralho enxuto e goblin veterano. As regras na mesa entram como efeitos com gatilho.
import {
  CAPAS,
  CARIMBOS,
  ENXUTO,
  FEIRA,
  FEIRA_CARTAS,
  FEIRA_FICA,
  FERREIRO,
  TALHA_COLAR,
  TALHA_PARTIR,
  TINTA,
  VIDRO_QUEBRA,
  marcasPara,
} from './data/baralho.ts';
import { COR, RAR, TR, TRAITS, TRN, XTR } from './data/base.ts';
import { CONQ } from './data/conquistas.ts';
import { extraTrait, mkCard, rollRar } from './cards.ts';
import { cmbOn } from './combos.ts';
import { registrarFonte } from './efeitos.ts';
import type { Efeito } from './efeitos.ts';
import { deckLimit, mochCap, mochUsed } from './meta.ts';
import { target } from './rules.ts';
import { pick, rnd, shuf, uid } from './rng.ts';
import { M, R, S, save, toast } from './state.ts';
import type { Card } from './types.ts';

const log = (t: string) => R.log.unshift(t);
const carta = (id: string) => M.cards.find((g) => g.id === id);

// ----- Feira -----
// o pacote cabe? (as cartas que você leva vão para a Mochila)
export const feiraCabe = () => mochCap() - mochUsed() >= FEIRA_FICA;

// as cartas de um pacote da Feira (cor ou característica fixas nos pacotes que escolhem)
export function cartasFeira(k: string, x?: number): Card[] {
  const f = FEIRA[k];
  const nums = Array.from({ length: 20 }, (_, i) => i + 1);
  const comTrait = x != null && f.escolhe === 'trait' ? nums.filter((v) => TR(v) & x) : nums;
  return Array.from({ length: FEIRA_CARTAS }, () =>
    mkCard(pick(comTrait), f.escolhe === 'cor' && x != null ? x : rnd(4), rollRar(f.rar)),
  );
}

export function abrirFeira(k: string, x?: number): string | null {
  const f = FEIRA[k];
  if (!f) return 'Pacote desconhecido.';
  if (f.escolhe && x == null) return 'Escolha a cor ou a característica.';
  if (M.ouro < f.p) return 'Ouro insuficiente.';
  if (!feiraCabe()) return `A Mochila precisa de ${FEIRA_FICA} vagas livres.`;
  M.ouro -= f.p;
  S.feira = { k, cards: cartasFeira(k, x), keep: [] };
  save();
  return null;
}
export function feiraMarca(id: string) {
  const f = S.feira;
  if (!f) return;
  const i = f.keep.indexOf(id);
  if (i >= 0) f.keep.splice(i, 1);
  else if (f.keep.length < FEIRA_FICA) f.keep.push(id);
}
export function feiraLevar(): string {
  const f = S.feira!;
  const ks = f.cards.filter((g) => f.keep.includes(g.id));
  M.cards.push(...ks);
  S.feira = null;
  save();
  return ks.length
    ? `${ks.map((g) => `${g.v} ${COR[g.c]} ${RAR[g.r]}`).join(' e ')} na Mochila.`
    : 'Você não ficou com nenhuma carta.';
}
// nome da escolha de um pacote (cor ou característica)
export const escolhaFeira = (k: string, x: number) =>
  FEIRA[k].escolhe === 'cor' ? COR[x] : FEIRA[k].escolhe === 'trait' ? TRN[x] : '';
export const ESCOLHAS_TRAIT = TRAITS;

// ----- Forja de goblins -----
// o que a Forja pode fazer com as cartas marcadas; null = pode, texto = por que não
export function podeForja(
  op: 'ferreiro' | 'tinta' | 'partir' | 'colar' | 'carimbo',
  cs: Card[],
  x?: number | string,
): string | null {
  if (op === 'colar') {
    if (cs.length !== 2) return 'Marque 2 goblins.';
    if (cs[0].v + cs[1].v > 20) return 'A soma passa de 20.';
    return M.ouro < TALHA_COLAR ? 'Ouro insuficiente.' : null;
  }
  if (cs.length !== 1) return 'Marque 1 goblin.';
  const g = cs[0];
  if (op === 'ferreiro') {
    const v = g.v + Number(x);
    if (v < 1 || v > 20) return 'O número fica entre 1 e 20.';
    return M.ouro < FERREIRO[g.r] ? 'Ouro insuficiente.' : null;
  }
  if (op === 'tinta') {
    if (Number(x) === g.c) return 'Ele já é dessa cor.';
    return M.ouro < TINTA[g.r] ? 'Ouro insuficiente.' : null;
  }
  if (op === 'partir') {
    if (g.v < 2) return 'O 1 não parte.';
    if (mochUsed() >= mochCap()) return 'A Mochila precisa de 1 vaga livre.';
    return M.ouro < TALHA_PARTIR ? 'Ouro insuficiente.' : null;
  }
  const c = CARIMBOS[String(x)];
  if (!c) return 'Carimbo desconhecido.';
  if (g.cb === x) return 'Ele já tem esse carimbo.';
  return M.ouro < c.p ? 'Ouro insuficiente.' : null;
}
// troca a carta antiga pela nova na coleção, no baralho e nas Magias equipadas (que voltam ao Livro)
function substitui(velhas: Card[], novas: Card[]) {
  const noDeck = velhas.some((c) => M.deck.includes(c.id));
  for (const c of velhas) {
    M.cards.splice(M.cards.indexOf(c), 1);
    M.deck = M.deck.filter((id) => id !== c.id);
    delete M.equip[c.id];
  }
  M.cards.push(...novas);
  if (noDeck && M.deck.length < deckLimit()) M.deck.push(novas[0].id);
}
export function ferreiro(id: string, d: number) {
  const g = carta(id)!;
  M.ouro -= FERREIRO[g.r];
  g.v += d;
  save();
  return `Ferreiro: agora é ${g.v} ${COR[g.c]} (as características impressas são as do ${g.v}).`;
}
export function tinta(id: string, c: number) {
  const g = carta(id)!;
  M.ouro -= TINTA[g.r];
  g.c = c;
  save();
  return `Tinturaria: o ${g.v} agora é ${COR[c]}.`;
}
// cada metade sai uma raridade abaixo; o carimbo e as Magias não passam para as metades
export function partir(id: string, a: number) {
  const g = carta(id)!;
  M.ouro -= TALHA_PARTIR;
  const r = Math.max(0, g.r - 1);
  const p1 = mkCard(a, g.c, r),
    p2 = mkCard(g.v - a, g.c, r);
  substitui([g], [p1, p2]);
  save();
  return `Talhador: o ${g.v} virou ${p1.v} e ${p2.v} (${RAR[r]}).`;
}
// a nova fica com a cor e o carimbo da primeira marcada e com a maior raridade das duas
export function colar(ids: string[]) {
  const [a, b] = ids.map((i) => carta(i)!);
  M.ouro -= TALHA_COLAR;
  const n = mkCard(a.v + b.v, a.c, Math.max(a.r, b.r));
  if (a.cb) n.cb = a.cb;
  substitui([a, b], [n]);
  save();
  return `Talhador: ${a.v} e ${b.v} viraram um ${n.v} ${COR[n.c]} ${RAR[n.r]}.`;
}
export function carimbar(id: string, k: string) {
  const g = carta(id)!;
  M.ouro -= CARIMBOS[k].p;
  g.cb = k;
  save();
  return `Carimbo de ${CARIMBOS[k].n} no ${g.v} ${COR[g.c]}.`;
}

// ----- Espólio do rival: depois de vencer, 1 de 3 cartas do baralho dele -----
export function mkEspolio() {
  const rv = R.rv;
  const todas = [
    ...rv.hand,
    ...rv.grave,
    ...(rv.pile || []),
    ...(rv.par ? [...rv.par.hand, ...rv.par.grave] : []),
  ].filter((g) => !g.own);
  const vistas = new Set<string>();
  const unicas = todas.filter((g) => {
    const k = `${g.v}:${g.c}:${g.r}:${g.xt}`;
    if (vistas.has(k)) return false;
    vistas.add(k);
    return true;
  });
  if (!unicas.length) return null;
  // as cartas do rival não trazem as Magias nem carimbos dele
  const opts = shuf(unicas)
    .slice(0, 3)
    .map((g): Card => ({ id: uid(), v: g.v, c: g.c, r: g.r, xt: g.xt || 0 }));
  return { opts, boss: rv.boss ? 1 : 0 };
}
// leva a carta do Espólio: de rival comum fica só na run; de chefe fica para sempre (vai para a
// Mochila no fim). Baralho cheio: comum espera a troca como um roubado; de chefe abre a troca
export function espolioLevar(id: string): 'deck' | 'espera' | 'troca' | null {
  const e = S.espolio;
  const g = e && e.opts.find((x) => x.id === id);
  if (!e || !g) return null;
  S.espolio = null;
  const cheio = R.deck.filter((x) => !x.out).length >= deckLimit();
  if (e.boss) {
    if (cheio) return 'troca';
    R.deck.push({ ...g, uid: uid(), own: 1, mg: [], fresh: 1 });
    R.won.push(g);
    return 'deck';
  }
  const n: Card = { ...g, uid: uid(), own: 1, mg: [], tmp: 1 };
  if (cheio) {
    R.stolenWait = (R.stolenWait || []).concat(n);
    return 'espera';
  }
  R.deck.push(n);
  return 'deck';
}

// ----- capas do baralho -----
// (a conquista feita e com a recompensa resgatada; conta aqui para não importar conquistas.ts,
// que fecharia um ciclo de imports)
export const capaLiberada = (k: string) =>
  !!CAPAS[k] && !!(M.cq && M.cq[CAPAS[k].cq]) && !(M.cqPend || []).includes(CAPAS[k].cq);
export const capaConquista = (k: string) => CONQ.find((c) => c.id === CAPAS[k].cq);
// o baralho cumpre a condição da capa?
export function capaOk(k: string, d: Card[]): boolean {
  if (k === 'escadinha') return new Set(d.map((g) => g.v)).size === d.length;
  if (k === 'enxuta') return d.length <= 15;
  if (k === 'tropa') return [0, 1, 2, 3].some((c) => d.filter((g) => g.c === c).length >= 12);
  return !!CAPAS[k];
}
export const capaOn = (k: string) => !!R && R.capa === k;
const corDominante = () => {
  const n = [0, 1, 2, 3].map((c) => R.deck.filter((g) => !g.out && g.c === c).length);
  return n.indexOf(Math.max(...n));
};
const deckAtivo = () => (R.deck || []).filter((g) => !g.out).length;
// cartas em sequência (7, 8, 9...): 2 ou mais, sem repetir
const sequencia = (cs: Card[]) => {
  if (cs.length < 2) return false;
  const v = cs.map((g) => g.v).sort((a, b) => a - b);
  return v.every((x, i) => i === 0 || x === v[i - 1] + 1);
};

// ----- goblin veterano -----
// marca uma cravada no goblin (e na cópia dele na coleção); com marcas bastantes sobe de raridade
function marcar(g: Card) {
  const c = carta(g.id);
  if (!c || g.tmp || g.temp || c.r >= 4) return;
  c.mk = (c.mk || 0) + 1;
  if (c.mk >= marcasPara(c.r)) {
    c.mk = 0;
    c.r++;
    for (let i = XTR[c.r - 1]; i < XTR[c.r]; i++) c.xt |= extraTrait(c);
    log(`Veterano: o ${c.v} ${COR[c.c]} subiu para ${RAR[c.r]} (vale para sempre).`);
    toast(`Veterano: o ${c.v} ${COR[c.c]} subiu para ${RAR[c.r]}!`);
  }
  g.mk = c.mk;
  g.r = c.r;
  g.xt = c.xt;
}

const tem = (k: string) => (R.play || []).filter((g) => g.cb === k);

const EF: Efeito = {
  id: 'baralho',
  nome: 'Baralho',
  dono: 'me',
  quando: {
    inicioPartida: () => {
      if (capaOn('feirante')) {
        R.coins += 3;
        log('Capa do Feirante: +3 cobres.');
      }
    },
    inicioRodada: () => {
      if (cmbOn('pares')) log(`Só Pares: o monstro é ${target() % 2 ? 'ímpar' : 'par'}.`);
    },
    cravou: (c) => {
      if (c.lado !== 'me') return;
      const ouro = tem('ouro').length;
      if (ouro) {
        R.coins += ouro;
        log(`Carimbo de Ouro: +${ouro} cobre(s).`);
      }
      for (const g of R.play) if (g.own) marcar(g);
    },
    perdeu: (c) => {
      if (c.lado !== 'me') return;
      const fe = tem('ferro').filter((g) => R.grave.includes(g));
      for (const g of fe) {
        R.grave.splice(R.grave.indexOf(g), 1);
        R.pile.push(g);
      }
      if (fe.length) log(`Carimbo de Ferro: ${fe.length} goblin(s) foram para o fundo do monte.`);
      if (capaOn('tropa') && R.play.length && R.play.every((g) => g.c === corDominante())) {
        const vs = R.play.filter((g) => R.grave.includes(g));
        if (vs.length) {
          const g = vs[rnd(vs.length)];
          R.grave.splice(R.grave.indexOf(g), 1);
          R.hand.push(g);
          log(`Capa da Tropa: o ${g.v} ${COR[g.c]} voltou para a mão.`);
        }
      }
    },
    fimRodada: () => {
      for (const g of tem('vidro')) {
        if (Math.random() >= VIDRO_QUEBRA) continue;
        for (const z of [R.hand, R.grave, R.pile]) if (z.includes(g)) z.splice(z.indexOf(g), 1);
        const d = R.deck.find((x) => x.uid === g.uid);
        if (d) d.out = true;
        const c = carta(g.id);
        if (c) delete c.cb;
        log(`Carimbo de Vidro: o ${g.v} ${COR[g.c]} quebrou e saiu da run.`);
      }
    },
  },
  calc: {
    desc: (c, b) =>
      c.lado !== 'me'
        ? b
        : Math.max(0, b + (deckAtivo() <= ENXUTO ? 1 : 0) - (capaOn('feirante') ? 1 : 0)),
    mao: (c, b) => (c.lado === 'me' && capaOn('enxuta') ? b + 1 : b),
    margem: (c, b) => {
      if (c.lado !== 'me' || !c.cartas) return b;
      if (capaOn('escadinha') && sequencia(c.cartas)) b += 1;
      if (cmbOn('gigantes') && c.cartas.length === 1) b = Math.max(b, 2);
      return b;
    },
  },
};
registrarFonte(() => (R ? [EF] : []));
