// A partida: começo (mão, monte, efeitos de árvore), cada rodada, a resolução (quem chegou mais
// perto, cravar, roubar, eliminar) e o fim (recompensa, aposta, roubados, pacote).
import { mkEspolio } from './baralho.ts';
import { ESPOLIO_CHANCE } from './data/baralho.ts';
import { COR, PHASE, TRN, CN, TETO_CRAVA, TETO_PERTO, folgaMao } from './data/base.ts';
import { CHAOS } from './data/caos.ts';
import { IT, ib, ilv } from './data/itens.ts';
import {
  bumpRar,
  hasM,
  mkCard,
  newMonsters,
  rollItem,
  rollMagia,
  rollRar,
  traits,
} from './cards.ts';
import { cmbActive, cmbOn } from './combos.ts';
import { bolsaCap, deckLimit, fxSum, ks, stInc, tl } from './meta.ts';
import { bossLoot, misCheck, unlock } from './missoes.ts';
import { pick, rnd, shuf, uid } from './rng.ts';
import {
  bossRound,
  buildRival,
  fimRodadaDupla,
  itemRival,
  nextChaos,
  nextChaos2,
  rivalChoose,
  rivalPreItems,
  valeDupla,
} from './rival.ts';
import { KINGS } from './data/reis.ts';
import { ajustarResultado, calcular, disparar } from './efeitos.ts';
import { conta, encontro, facanha, novo } from './conquistas.ts';
import { efValor } from './arvoreFx.ts';
import { combo, ctxNow, evalBoth, evalSide, pw, target } from './rules.ts';
import { finishRun } from './run.ts';
import { M, R, S, render, save, toast, toastQuiet } from './state.ts';
import type { Card, Outcome, Pack, PackOpt } from './types.ts';

export function startMatch() {
  R.cmbAct = cmbActive();
  const hsize =
    R.rv.start +
    folgaMao(R.n) +
    (R.nextHand || 0) +
    M.up.mao +
    (M.up.guerr ? 1 : 0) +
    (cmbOn('familia') ? 1 : 0) +
    (ks('mp_adubo') ? 1 : 0) +
    (ks('do_juros') >= 3 && R.coins >= 20 ? 1 : 0) +
    fxSum('mao');
  const hsizeF = calcular('mao', { lado: 'me' }, hsize);
  R.nextHand = 0;
  const d = shuf(R.deck.filter((g) => !g.out));
  R.hand = d.slice(0, hsizeF);
  R.pile = d.slice(hsizeF);
  R.grave = [];
  R.uses = {};
  R.cocoon = [];
  R.ritualBroken = 0;
  R.gorjP = 0;
  R.head = null;
  R.lastMySum = 0;
  R.elimRv = 0;
  R.lostPrev = false;
  R.study = null;
  R.studied = [];
  {
    const l = tl('v_recr');
    for (let i = 0; i < [0, 1, 2, 3][l]; i++)
      R.hand.push({ ...mkCard(1 + rnd(20), 0, 0), uid: uid(), own: 1, mg: [], temp: 1 });
  }
  {
    const l = tl('y_pom');
    for (let i = 0; i < [0, 1, 1, 2][l]; i++) {
      const k =
        Math.random() < (l >= 2 ? 0.3 : 0)
          ? rollItem(1)
          : pick(['porrete', 'pe', 'ajuste', 'grito']);
      if (R.items.length < bolsaCap()) {
        R.items.push(k);
        R.tempItems = (R.tempItems || []).concat(k);
      }
    }
  }
  if (tl('g_selva'))
    for (let i = 0; i < 3; i++)
      R.hand.push({ ...mkCard(1 + rnd(20), 1, 0), uid: uid(), own: 1, mg: [], temp: 1 });
  {
    // Terror e os nós de "o rival começa com N cartas a menos" (nunca abaixo de 4)
    const n = (ks('qc_terr') ? 2 : 0) + fxSum('rvIni');
    for (let i = 0; i < n && R.rv.hand.length > 4; i++)
      R.rv.grave.push(R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0]);
  }
  {
    const cor = KINGS[M.rei!].cor;
    for (let i = 0; i < fxSum('monte'); i++)
      R.pile.splice(rnd(R.pile.length + 1), 0, {
        ...mkCard(1 + rnd(20), cor, 0),
        uid: uid(),
        own: 1,
        mg: [],
        temp: 1,
      });
  }
  {
    const l = tl('g_raiz');
    for (let i = 0; i < l; i++)
      R.pile.splice(rnd(R.pile.length + 1), 0, {
        ...mkCard(1 + rnd(20), 1, 0),
        uid: uid(),
        own: 1,
        mg: [],
        temp: 1,
      });
  }
  {
    const l = tl('a_estu');
    const h = R.rv.hand;
    if (l === 1 && h.length)
      R.study = { min: Math.min(...h.map((g) => g.v)), max: Math.max(...h.map((g) => g.v)) };
    if (l === 2)
      R.studied = shuf(h)
        .slice(0, 3)
        .map((g) => g.uid!);
  }
  const cnt = combo();
  R.disc =
    2 +
    M.up.descarte +
    (M.up.afin && cnt.some((x) => x >= 14) ? 1 : 0) +
    (cmbOn('quatro') ? 1 : 0) +
    (ks('mp_comp') >= 2 ? 1 : 0) +
    (ks('mp_adubo') >= 2 ? 1 : 0) +
    (tl('g_pvivo') ? 2 : 0) +
    (M.up.guerr ? 1 : 0) +
    fxSum('desc');
  R.disc = calcular('desc', { lado: 'me' }, R.disc);
  R.rvEsc = false;
  R.rvEscN = 0;
  R.minhasSomas = [];
  R.parPlay = [];
  R.rvVi = false;
  R.forceNext = null;
  R.discUsed = 0;
  R.round = 0;
  R.exacts = 0;
  R.streak = 0;
  R.lost = 0;
  R.lostRival = 0;
  R.chaos = null;
  R.chaos2 = null;
  R.next2 = null;
  R.next = null;
  R.guard = false;
  R.rvGuard = false;
  R.silenced = false;
  // itens da partida anterior que ficaram pendurados
  R.fxRodada = [];
  R.fxPartida = R.fxProx || [];
  R.fxProx = [];
  R.presos = [];
  R.mandinga = false;
  R.cofre = false;
  R.ferra = null;
  R.log = [`Partida ${R.n}: ${R.rv.n}. ${R.rv.pow}`];
  S.scr = 'mesa';
  disparar('inicioPartida', { lado: 'me' });
  encontro(); // v21: o bestiário anota o rival
  newRound();
}

export function newRound() {
  R.round++;
  R.fxRodada = []; // itens usados na rodada anterior deixam de agir
  R.bussola = null;
  R.caosV = {};
  R.caosTxt = {};
  if (R.cacaRodada) {
    R.cacaRodada = false;
    R.silenced = false;
  }
  // v24: carta presa pela Algema que ficou para trás volta para o rival
  if (R.algema && R.algema.length) {
    R.rv.hand.push(...R.algema);
    R.algema = [];
  }
  R.chaos = R.next;
  R.next = null;
  R.chaos2 = R.next2 || null;
  R.next2 = null;
  R.mon2 = 0;
  if (!R.mons.length) R.mons = newMonsters();
  R.mon = R.mons.pop()!;
  R.ph = 'dormindo';
  S.sel = [];
  R.use = {
    peek: false,
    tambor: false,
    band: null,
    delta: 0,
    escudo: false,
    amuleto: false,
    grito: 0,
    pancada: false,
  };
  R.rvUse = { delta: 0, escudo: false, peek: false, grito: 0 };
  R.rvPlay = [];
  R.parPlay = [];
  R.play = [];
  R.out = null;
  R.stun = M.rei === 0 && R.round % 3 === 0;
  if (R.stun && ks('qc_dupla') >= 2 && R.pile.length) R.hand.push(R.pile.shift()!);
  R.rvPre = false;
  R.clin = null;
  R.clinS = [];
  R.gorj = 0;
  {
    const l = tl('g_louc');
    if (l && R.round % [0, 4, 3, 2][l] === 0 && R.pile.length && R.hand.length < R.rv.hand.length) {
      R.hand.push(R.pile.shift()!);
      R.log.unshift('Fotossíntese: você comprou 1 carta do monte.');
    }
  }
  R.festa = R.chaos === 'festa' ? rnd(4) : null;
  if (R.festa != null) R.log.unshift(`Festa do Território: goblins ${COR[R.festa]}s valem +3.`);
  if (R.chaos === 'lua') R.use.peek = true;
  if (R.chaos === 'nevoa') {
    R.use.peek = false;
    R.rvUse.peek = false;
  }
  R.gorjFree = !!(tl('y_apos') && R.round % [0, 2, 1, 1][tl('y_apos')] === 0);
  R.cnt = { me: R.hand.length, rv: R.rv.hand.length };
  if (
    M.rei === 1 &&
    R.round % (ks('mp_brotar') ? 2 : 3) === 0 &&
    R.hand.length < R.rv.hand.length &&
    R.grave.length
  ) {
    const gi =
      ks('mp_brotar') >= 2
        ? R.grave.indexOf(R.grave.reduce((a, b) => (b.v > a.v ? b : a)))
        : rnd(R.grave.length);
    const g = R.grave.splice(gi, 1)[0];
    R.hand.push(g);
    if (ks('mp_brotar') >= 3 && R.grave.length)
      R.hand.push(R.grave.splice(rnd(R.grave.length), 1)[0]);
    R.log.unshift(`Brotar: ${g.v} ${COR[g.c]} voltou do cemitério.`);
  }
  if (pw('coveiro') && R.rv.hand.length < R.hand.length && R.rv.grave.length) {
    R.rv.hand.push(R.rv.grave.splice(rnd(R.rv.grave.length), 1)[0]);
    R.log.unshift('O Coveiro recuperou 1 carta do cemitério.');
  }
  if ((pw('cobrador') && Math.random() < 0.25) || (pw('magocaos') && Math.random() < 0.35))
    R.rvUse.peek = true;
  if (pw('lichrei') && !(R.ritualBroken >= R.round) && R.round % 3 === 0 && R.rv.grave.length) {
    let c = 0;
    while (c < 2 && R.rv.grave.length) {
      R.rv.hand.push(R.rv.grave.splice(rnd(R.rv.grave.length), 1)[0]);
      c++;
    }
    R.log.unshift(`Rei Lich: ${c} carta(s) voltaram do cemitério dele.`);
  }
  if (R.stun && ks('qc_dupla')) {
    let c = 0;
    while (c < 1 && R.rv.hand.length > 1) {
      R.rv.grave.push(R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0]);
      c++;
    }
    if (c) R.log.unshift(`Cabeçada: o rival atordoado perdeu ${c} carta(s).`);
  }
  R.intim = !!(ks('qc_zumb') && R.rv.hand.length < R.hand.length);
  if (R.intim && R.rvUse.peek) {
    R.rvUse.peek = false;
    R.log.unshift('Intimidar: o rival ficou com medo de espiar o monstro.');
  }
  {
    const l = ks('mp_flor');
    if (l && R.round % (l >= 2 ? 3 : 4) === 0 && R.rv.hand.length > 1) {
      R.rv.grave.push(R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0]);
      R.log.unshift('Praga Verde: o rival perdeu 1 carta.');
    }
  }
  if (ks('mp_ciclo') && R.round % 2 === 0 && R.grave.length >= 5) {
    const g = R.grave.splice(rnd(R.grave.length), 1)[0];
    R.hand.push(g);
    let lost = '';
    if (R.rv.hand.length > 1) {
      R.rv.grave.push(R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0]);
      lost = ' O rival perdeu 1 carta.';
    }
    R.log.unshift(`Ciclo Eterno: ${g.v} ${COR[g.c]} voltou do cemitério.${lost}`);
  }
  if (ks('ov_onis') && R.round % 4 === 1 && R.chaos !== 'nevoa') {
    R.use.peek = true;
    R.log.unshift('Onisciência: você vê o monstro desta rodada.');
  }
  R.cnt = { me: R.hand.length, rv: R.rv.hand.length };
  if (pw('olheiro') && !R.rvUse.peek && R.chaos !== 'nevoa' && Math.random() < 0.25)
    R.rvUse.peek = true;
  bossRound();
  rivalPreItems();
  if (R.stun) R.log.unshift('Atordoar: o rival está atordoado nesta rodada.');
  if (ks('ov_leit')) {
    rivalChoose();
    R.rvPre = true;
    const sm = evalSide(R.rvPlay, [], ctxNow(), 0, 'rv').sum;
    const off = rnd(7) - 3;
    R.leit = { n: R.rvPlay.length, lo: sm + off - 3, hi: sm + off + 3 };
  } else R.leit = null;
  disparar('inicioRodada', { lado: 'me' });
  sinoDeAlarme();
  render();
}

// Sino de Alarme: o rival espiou, você vê também. Confere no fim do começo da rodada, depois de
// tudo o que faz o rival espiar (poderes, chefes, itens dele, efeitos com gatilho)
export function sinoDeAlarme() {
  const si = R.items.findIndex((x) => ib(x) === 'sino');
  if (si < 0 || !R.rvUse.peek || R.use.peek || R.chaos === 'nevoa') return;
  R.items.splice(si, 1);
  R.use.peek = true;
  R.log.unshift('Sino de Alarme: o rival espiou, e você viu o monstro também.');
  toastQuiet('Sino de Alarme: o rival espiou, e você viu o monstro também.');
}

// ---------- resolver a rodada ----------

export function resolve() {
  valeDupla();
  const { me, rv } = evalBoth();
  let win: Outcome['win'],
    exact = false,
    txt = '';
  if (R.chaos === 'maior') win = me.sum > rv.sum ? 'me' : rv.sum > me.sum ? 'rv' : 'tie';
  else if (R.chaos === 'menor') win = me.sum < rv.sum ? 'me' : rv.sum < me.sum ? 'rv' : 'tie';
  else if (R.chaos === 'inverso') win = me.raw > rv.raw ? 'me' : rv.raw > me.raw ? 'rv' : 'tie';
  else {
    let md = me.dist,
      rd = rv.dist;
    if (R.chaos === 'zona') {
      if (me.sum >= 20 && me.sum <= 30) md = 1e9;
      if (rv.sum >= 20 && rv.sum <= 30) rd = 1e9;
    }
    if (R.chaos === 'iguais' && me.sum === rv.sum) md = rd = 1e9;
    const lead =
      R.chaos === 'caca' ? (R.cnt.me > R.cnt.rv ? 'me' : R.cnt.rv > R.cnt.me ? 'rv' : null) : null;
    if (lead === 'me' && md < 1e9) md = me.raw;
    if (lead === 'rv' && rd < 1e9) rd = rv.raw;
    if (md >= 1e9 && rd >= 1e9) win = 'none';
    else win = md < rd ? 'me' : rd < md ? 'rv' : lead ? (lead === 'me' ? 'rv' : 'me') : 'tie';
    if (lead && md === rd && md < 1e9) txt += 'Caça ao Líder: o líder perdeu o empate. ';
    exact = (win === 'me' && md === 0) || (win === 'rv' && rd === 0);
  }
  if (win === 'tie' && ks('qc_ferro') && R.stun) {
    win = 'me';
    exact = false;
    txt += 'Cabeça de Aríete: o empate virou vitória sua. ';
  } else if (win === 'tie' && ks('qc_ferro') >= 2) {
    R.aries = true;
  }
  ({ win, exact, txt } = ajustarResultado({ win, exact, txt }));
  apply(win, exact, txt);
}

// tira n cartas da mão de um lado: 'steal' (roubo) ou 'elim' (eliminação), respeitando proteções
export function take(side: 'me' | 'rv', n: number, mode: 'steal' | 'elim') {
  const hand = side === 'me' ? R.hand : R.rv.hand;
  // teto da rodada: ao vencer, você tira no máximo TETO_CRAVA (cravando) ou TETO_PERTO cartas
  if (side === 'rv' && R.teto != null) {
    const ok = Math.max(0, Math.min(n, R.teto - (R.tirados || 0)));
    if (ok < n) R.tetoBateu = true;
    n = ok;
    R.tirados = (R.tirados || 0) + n;
  }
  if (side === 'rv' && mode === 'steal' && pw('guardioes')) return [];
  // v18: Caipora e Comadre Fulozinha ignoram as 2 primeiras eliminações da partida
  while (side === 'rv' && mode === 'elim' && n > 0 && pw('caipora') && (R.rvEscN || 0) < 2) {
    R.rvEscN = (R.rvEscN || 0) + 1;
    n--;
    R.log.unshift(`Guardiã da Mata: a eliminação não atingiu ${R.rv.n}.`);
  }
  if (side === 'rv' && mode === 'elim' && n > 0 && pw('escudeiros') && !R.rvEsc) {
    R.rvEsc = true;
    n--;
    R.log.unshift('Escudo dos Escudeiros: a 1ª eliminação da partida foi ignorada.');
  }
  if (
    side === 'me' &&
    mode === 'elim' &&
    n > 0 &&
    ks('qc_cranio') &&
    (R.uses.qc_cranio || 0) < Math.min(2, ks('qc_cranio'))
  ) {
    R.uses.qc_cranio = (R.uses.qc_cranio || 0) + 1;
    n--;
    if (ks('qc_cranio') >= 3) R.coins++;
    R.log.unshift('Crânio Duro: você perdeu 1 carta a menos.');
  }
  if (
    side === 'me' &&
    mode === 'elim' &&
    n > 0 &&
    R.perto &&
    (R.uses.fxPerde || 0) < calcular('perde', { lado: 'me' }, fxSum('perde'))
  ) {
    R.uses.fxPerde = (R.uses.fxPerde || 0) + 1;
    n--;
    R.log.unshift('Defesa: você perdeu 1 carta a menos.');
  }
  const pool = hand.filter(
    (g) =>
      !hasM(g, 'imortal') &&
      !(mode === 'steal' && hasM(g, 'bolso')) &&
      !(mode === 'steal' && side === 'me' && g.cb === 'couro') &&
      !(mode === 'elim' && (hasM(g, 'casca') || hasM(g, 'dragao'))),
  );
  const out: Card[] = [];
  for (let i = 0; i < n && pool.length; i++) {
    if (mode === 'elim') {
      const mine = side === 'me';
      if (!(mine ? R.guard : R.rvGuard) && hand.some((g) => hasM(g, 'guarda'))) {
        if (mine) R.guard = true;
        else R.rvGuard = true;
        R.log.unshift('Guarda-costas: a eliminação foi ignorada.');
        facanha('escudo');
        continue;
      }
      // v20: Muralha (Magia grande) ignora as 2 primeiras eliminações da partida
      if (mine && (R.uses.muralha || 0) < 2 && hand.some((g) => hasM(g, 'muralha'))) {
        R.uses.muralha = (R.uses.muralha || 0) + 1;
        R.log.unshift('Muralha: a eliminação foi ignorada.');
        facanha('escudo');
        continue;
      }
    }
    const g = pool.splice(rnd(pool.length), 1)[0];
    if (side === 'me' && mode === 'elim' && (R.uses.v_cica || 0) < tl('v_cica')) {
      R.uses.v_cica = (R.uses.v_cica || 0) + 1;
      R.log.unshift(`Pele Grossa: o ${g.v} ${COR[g.c]} ficou na mão.`);
      facanha('escudo');
      continue;
    }
    hand.splice(hand.indexOf(g), 1);
    out.push(g);
  }
  if (side === 'rv' && mode === 'elim' && out.length && ks('qc_sang')) {
    R.coins += out.length;
    const b = Math.floor(((R.elimRv || 0) + out.length) / 4) - Math.floor((R.elimRv || 0) / 4);
    R.elimRv = (R.elimRv || 0) + out.length;
    if (ks('qc_sang') >= 2 && b > 0) R.disc += b;
  }
  if (side === 'rv' && mode === 'elim' && out.length) conta('elim', out.length);
  return out;
}

export function giveItem(who: 'me' | 'rv', why?: string) {
  const cap = who === 'me' ? bolsaCap() : 3;
  const arr = who === 'me' ? R.items : R.rv.items;
  if (arr.length < cap) {
    const k = who === 'me' ? rollItem(0.1) : itemRival(R.n, R.rv.itens);
    arr.push(k);
    if (who === 'me') R.log.unshift(`Você ganhou ${IT(k).n}${why ? ' (' + why + ')' : ''}.`);
  }
}

export function apply(win: Outcome['win'], exact: boolean, txt: string) {
  // teto da rodada (só vale enquanto a rodada se resolve) e se o rival venceu por aproximação
  R.teto =
    win === 'me'
      ? exact
        ? TETO_CRAVA + (tl('a_const') ? 1 : 0) - (R.n >= 21 ? 1 : 0)
        : TETO_PERTO + (ks('qc_carn') ? 1 : 0) - (R.n >= 21 ? 1 : 0)
      : null;
  R.tirados = 0;
  R.tetoBateu = false;
  R.perto = win === 'rv' && !exact;
  try {
    applyRound(win, exact, txt);
  } finally {
    R.teto = null;
    R.perto = false;
  }
}

function applyRound(win: Outcome['win'], exact: boolean, txt: string) {
  const myMargin = evalBoth().me.margin;
  const loseCards = (who: 'me' | 'rv') => {
    const played = who === 'me' ? R.play : R.rvPlay;
    const hand = who === 'me' ? R.hand : R.rv.hand;
    const grave = who === 'me' ? R.grave : R.rv.grave;
    const keep = played.filter((g) => hasM(g, 'teimoso') || (who === 'me' && R.use.amuleto));
    const gone = played.filter((g) => !keep.includes(g));
    if (who === 'me' && gone.length && (R.uses.fxCura || 0) < fxSum('cura')) {
      R.uses.fxCura = (R.uses.fxCura || 0) + 1;
      const g = gone.reduce((a, b) => (b.v > a.v ? b : a));
      gone.splice(gone.indexOf(g), 1);
      keep.push(g);
      R.log.unshift(`Defesa: o ${g.v} ${COR[g.c]} voltou para a mão.`);
    }
    if (who === 'me' && (R.use.fuga || cmbOn('fedor'))) {
      let f = (R.use.fuga || 0) + (cmbOn('fedor') ? 1 : 0);
      for (const g of gone.slice())
        if (f > 0 && traits(g) & CN) {
          gone.splice(gone.indexOf(g), 1);
          keep.push(g);
          f--;
        }
    }
    if (who === 'rv' && pw('necro') && gone.length > 1) {
      keep.push(...gone.splice(0, Math.floor(gone.length / 2)));
      R.log.unshift('Morte-vida: metade das cartas do rival voltou para a mão dele.');
    }
    if (who === 'rv' && pw('golem') && R.round <= 3) {
      keep.push(...gone.splice(0));
    }
    hand.push(...keep);
    if (R.chaos === 'banquete') (who === 'me' ? R.rv.hand : R.hand).push(...gone);
    else grave.push(...gone);
    if (who === 'me') {
      R.lost += gone.length;
      if (played.length >= 3) giveItem('me', 'Pressa não Compensa');
    }
  };
  const winBack = (who: 'me' | 'rv') => {
    (who === 'me' ? R.hand : R.rv.hand).push(...(who === 'me' ? R.play : R.rvPlay));
  };
  const winnerExtras = (who: 'me' | 'rv') => {
    const played = who === 'me' ? R.play : R.rvPlay;
    const hand = who === 'me' ? R.hand : R.rv.hand;
    const grave = who === 'me' ? R.grave : R.rv.grave;
    played.forEach((g) => {
      if (hasM(g, 'ressur') && grave.length) {
        hand.push(grave.splice(rnd(grave.length), 1)[0]);
        if (who === 'me') R.log.unshift('Ressurreição: 1 carta voltou do cemitério.');
      }
      if (who === 'me' && hasM(g, 'sortudo') && Math.random() < 0.25) giveItem('me', 'Sortudo');
    });
  };
  const steal = (thief: 'me' | 'rv', n: number) => {
    const victim = thief === 'me' ? 'rv' : 'me';
    const st = take(victim, n, 'steal');
    (thief === 'me' ? R.hand : R.rv.hand).push(...st);
    if (thief === 'me') stInc('roubo', st.length);
    st.forEach((g) => {
      if (hasM(g, 'espinho')) {
        const l = take(thief, 1, 'elim');
        (thief === 'me' ? R.grave : R.rv.grave).push(...l);
        if (thief === 'me') R.lost += l.length;
        R.log.unshift('Espinho: quem roubou perdeu 1 carta.');
      }
    });
    return st;
  };
  const golem = pw('golem') && R.round <= 3;
  const redPlayed = R.play.some((g) => g.c === 0);
  const bonusEl = () =>
    (ks('qc_carn') ? 1 : 0) +
    (tl('v_furia') && redPlayed ? 1 : 0) +
    (R.gorj && (ks('do_magn') || tl('y_ouro') >= 2) ? 1 : 0);
  if (R.chaos === 'tregua' && (win === 'me' || win === 'rv')) {
    R.streak = 0;
    winBack(win);
    loseCards(win === 'me' ? 'rv' : 'me');
    txt +=
      win === 'me'
        ? 'Trégua: você venceu a rodada, sem roubar nem eliminar.'
        : 'Trégua: o rival venceu a rodada, sem roubar nem eliminar.';
    if (win === 'me') giveItem('me', 'vitória da rodada');
  } else if (win === 'me') {
    winBack('me');
    loseCards('rv');
    winnerExtras('me');
    if (golem) {
      txt += 'O Golem de Pedra não perde cartas nas 3 primeiras rodadas. ';
      if (exact) {
        R.exacts++;
        R.streak++;
      }
    } else if (exact) {
      R.exacts++;
      R.streak++;
      stInc('crav');
      if (pw('lichrei')) {
        R.ritualBroken = R.round + 3;
        txt += 'Você interrompeu o ritual do Rei Lich por 3 rodadas! ';
      }
      unlock('sombra');
      {
        const cf = R.play.filter((g) => hasM(g, 'cofre')).length;
        if (cf) {
          R.coins += 3 * cf;
          txt += `Cofrinho de Goblin: +${3 * cf} cobres. `;
        }
      }
      const n0 =
        2 +
        (R.play.some((g) => hasM(g, 'ceifador')) ? 2 : 0) +
        (tl('a_frio') >= 2 ? 1 : 0) +
        (tl('v_sacr') >= 3 ? 1 : 0) +
        (R.gorj && (ks('do_prop') || tl('y_ouro') >= 3) ? 1 : 0) +
        (ks('ov_garra') ? 1 : 0) +
        (ks('ov_clar') && R.use.peek ? 1 : 0) +
        (ks('ov_lente') && R.mon.ts.length >= 2 ? 1 : 0) +
        (tl('a_const') ? 1 : 0) +
        (cmbOn('elite') && R.play.some((g) => g.r >= 2) ? 1 : 0);
      const n = calcular('roubo', { lado: 'me', exato: true }, n0);
      if (pw('guardioes')) {
        const el = R.rvUse.escudo ? [] : take('rv', 2, 'elim');
        R.rv.grave.push(...el);
        txt += `Você CRAVOU, mas os Guardiões de Pedra não podem ser roubados: ${el.length} carta(s) eliminada(s).`;
      } else {
        const st = R.rvUse.escudo ? [] : steal('me', n);
        txt += `Você CRAVOU e roubou ${st.length} carta(s).`;
      }
      const ex = (ks('qc_ira') ? 1 : 0) + bonusEl();
      if (ex && !R.rvUse.escudo) {
        const el = take('rv', ex, 'elim');
        R.rv.grave.push(...el);
        if (el.length) txt += ` +${el.length} eliminada(s).`;
      }
      if (tl('a_const')) {
        R.coins += 3;
        txt += ' Constelação: +3 cobres.';
      }
      if (ks('ov_lente') >= 2) {
        R.coins += 2;
        txt += ' Lente Polida: +2 cobres.';
      }
      if (R.gorj && ks('do_prop') >= 2) {
        R.coins += 2;
        txt += ' Propina: +2 cobres.';
      }
      if (tl('a_frio')) {
        const c = tl('a_frio') >= 3 ? 4 : 2;
        R.coins += c;
        txt += ` Território Frio: +${c} cobres.`;
      }
      if (ks('ov_foco') && myMargin >= 2 && R.rv.items.length && R.items.length < bolsaCap()) {
        R.items.push(R.rv.items.pop()!);
        txt += ' Foco roubou 1 item.';
      }
      if (R.play.some((g) => hasM(g, 'ladino')) && R.rv.items.length) {
        if (R.items.length < bolsaCap()) R.items.push(R.rv.items.pop()!);
        txt += ' Ladino roubou 1 item.';
      }
      if (R.streak >= 3) unlock('coringa');
    } else if (R.chaos === 'saque' && !R.rvUse.escudo) {
      R.streak = 0;
      const st = steal('me', 1);
      txt += `Noite de Saque: você roubou ${st.length} carta(s).`;
    } else {
      R.streak = 0;
      const el = R.rvUse.escudo
        ? []
        : take(
            'rv',
            calcular(
              'elim',
              { lado: 'me' },
              (ks('qc_furia') ? 2 : 1) +
                bonusEl() +
                (tl('v_sacr') >= 2 ? 1 : 0) +
                (cmbOn('pesados') && R.play.filter((g) => g.v >= 15).length >= 2 ? 1 : 0),
            ),
            'elim',
          );
      if ((ks('mp_colh') && Math.random() < 0.5) || R.play.some((g) => hasM(g, 'sangue'))) {
        R.hand.push(...el);
        txt += `Você chegou mais perto e colheu ${el.length} carta(s) para a sua mão.`;
      } else {
        R.rv.grave.push(...el);
        txt += `Você chegou mais perto e eliminou ${el.length} carta(s).`;
      }
    }
    if (R.use.rugido && ks('qc_rugido') >= 3 && !R.rvUse.escudo) {
      const st = steal('me', 1);
      if (st.length) txt += ' Rugido: você roubou 1 carta.';
    }
    if (R.use.marca && ks('ov_marca') >= 3 && R.rvPlay.some((g) => g.v === R.use.marca)) {
      const el = take('rv', 1, 'elim');
      R.rv.grave.push(...el);
      if (el.length) txt += ' Marcar: o rival perdeu 1 carta.';
    }
    if (tl('v_sacr')) R.coins++;
    R.coins += fxSum('cobreV');
    giveItem('me', 'vitória da rodada');
  } else if (win === 'rv') {
    R.streak = 0;
    winBack('rv');
    loseCards('me');
    winnerExtras('rv');
    let lostN = R.play.length - R.play.filter((g) => R.hand.includes(g)).length;
    if (exact) {
      let n = calcular(
        'roubo',
        { lado: 'rv', exato: true },
        (pw('assassinos') ? 3 : 2) + (R.rvPlay.some((g) => hasM(g, 'ceifador')) ? 2 : 0),
      );
      if (!R.use.escudo && (R.uses.fxEsc || 0) < fxSum('escudo')) {
        R.uses.fxEsc = (R.uses.fxEsc || 0) + 1;
        n--;
        txt += 'Defesa: o rival rouba 1 carta a menos. ';
      }
      const st = R.use.escudo ? [] : steal('rv', n);
      lostN += st.length;
      R.lost += st.length;
      R.lostRival += st.length;
      txt += `O rival CRAVOU e roubou ${st.length} carta(s) suas.`;
      if (ks('mp_prof') >= 2) {
        const el = take('rv', 1, 'elim');
        R.rv.grave.push(...el);
        if (el.length) txt += ' Espinheiro: o rival perdeu 1 carta.';
      }
      if (pw('ratos') && R.items.length) {
        R.items.splice(rnd(R.items.length), 1);
        txt += ' Os ratos levaram 1 item.';
      }
    } else if (tl('v_mura') && !R.uses.v_mura) {
      R.uses.v_mura = 1;
      txt += 'O rival chegou mais perto, mas a Paliçada segurou: você não perdeu cartas da mão.';
    } else if ((pw('saqueadores') || R.chaos === 'saque') && !R.use.escudo) {
      const st = steal('rv', 1);
      lostN += st.length;
      R.lost += st.length;
      R.lostRival += st.length;
      txt += `O rival chegou mais perto e saqueou ${st.length} carta(s) suas.`;
    } else {
      const el = R.use.escudo
        ? []
        : take(
            'me',
            Math.max(
              0,
              calcular(
                'elim',
                { lado: 'rv' },
                (pw('bando') || (pw('hidra') && (R.head === 'Veneno' || R.rv.fx.veneno)) ? 2 : 1) +
                  (R.rv.fx.execucao && R.coins === 0 ? 1 : 0),
              ) - (R.play.some((g) => hasM(g, 'broquel')) ? 1 : 0),
            ),
            'elim',
          );
      const mm = [0, 0.15, 0.25, 0.35][tl('g_pant')];
      el.forEach((g) => {
        if (Math.random() < mm) {
          R.pile.push(g);
          R.log.unshift(`Musgo Macio: o ${g.v} ${COR[g.c]} foi para o fundo do monte.`);
        } else R.grave.push(g);
      });
      lostN += el.length;
      R.lost += el.length;
      R.lostRival += el.length;
      txt += `O rival chegou mais perto e eliminou ${el.length} carta(s) suas.`;
    }
    if (!exact && ks('mp_prof') && R.rv.hand.length > 1 && Math.random() < 0.5) {
      const el = take('rv', 1, 'elim');
      R.rv.grave.push(...el);
      if (el.length) txt += ' Espinheiro: o rival se feriu e perdeu 1 carta.';
    }
    if (R.rv.fx.penhora && R.items.length) {
      const x = R.items.splice(rnd(R.items.length), 1)[0];
      txt += ` Penhora: o Cobrador levou ${IT(x).n}.`;
    }
    if (pw('reirato') && R.items.length) {
      const x = R.items.splice(rnd(R.items.length), 1)[0];
      txt += ` O Rei Rato levou ${IT(x).n}.`;
    }
    const ai = R.items.findIndex((x) => ib(x) === 'armadilha');
    if (ai >= 0 && lostN > 0) {
      const al = ilv(R.items[ai]);
      R.items.splice(ai, 1);
      const el = take('rv', al >= 2 ? 2 : 1, 'elim');
      R.rv.grave.push(...el);
      txt += ` Armadilha: o rival perdeu ${el.length} carta(s).`;
      if (al >= 3 && R.grave.length) {
        R.hand.push(R.grave.pop()!);
        txt += ' Você recuperou 1 carta.';
      }
    }
    if (R.rv.items.length < 3 && Math.random() < 0.5) R.rv.items.push(itemRival(R.n, R.rv.itens));
  } else if (R.aries) {
    R.aries = false;
    R.streak = 0;
    winBack('me');
    R.rv.grave.push(...R.rvPlay);
    txt += 'Empate, mas a Cabeça de Aríete quebrou as cartas jogadas pelo rival.';
  } else {
    R.streak = 0;
    winBack('me');
    winBack('rv');
    txt += win === 'none' ? 'Ninguém venceu a rodada.' : 'Empate: ninguém perde cartas.';
  }
  if (win !== 'me' && pw('cobrador') && R.coins > 0) {
    R.coins--;
    txt += ' O Cobrador levou 1 cobre.';
  }
  if (R.chaos === 'feira') {
    giveItem('me', 'Mercado Ambulante');
    giveItem('rv');
  }
  if (R.chaos === 'tesouro' && win === 'me') {
    R.coins += 3;
    txt += ' Tesouro no Covil: +3 cobres.';
  }
  if (R.chaos === 'coletor') {
    if (win === 'me') {
      R.coins += 2;
      txt += ' Cobrador de Impostos: o rival pagou 2 cobres.';
    } else if (win === 'rv') {
      R.coins = Math.max(0, R.coins - 2);
      txt += ' Cobrador de Impostos: você pagou 2 cobres.';
    }
  }
  if (R.chaos === 'peste') {
    if (win === 'me') {
      const el = take('rv', 1, 'elim');
      R.rv.grave.push(...el);
      if (el.length) txt += ' Peste Goblin: o rival perdeu mais 1 carta.';
    } else if (win === 'rv') {
      const el = take('me', 1, 'elim');
      R.grave.push(...el);
      R.lost += el.length;
      if (el.length) txt += ' Peste Goblin: você perdeu mais 1 carta.';
    }
  }
  if (win === 'me') {
    if (R.play.length >= 4) unlock('maestro');
    if (R.chaos && CHAOS[R.chaos] && CHAOS[R.chaos].tier === 3) {
      stInc('caosP');
      R.caosPrun = (R.caosPrun || 0) + 1;
      if (R.caosPrun >= 5) unlock('ampulh');
    }
    let tu = 0;
    R.play.forEach((g) => (tu |= traits(g)));
    let tc = 0;
    for (let b = 1; b < 64; b *= 2) if (tu & b) tc++;
    misCheck({
      fedor: R.play.filter((g) => traits(g) & CN).length >= 3,
      big: target() >= 40,
      traits3: tc >= 3,
    });
  }
  R.lastMySum = evalBoth().me.sum;
  R.minhasSomas = (R.minhasSomas || []).concat(R.lastMySum).slice(-6);
  // efeitos com gatilho (equipáveis, Magias, Caos, rivais novos): ainda dentro do teto da rodada
  // v23.2: o que esses efeitos escrevem no histórico entra também no texto do resultado, para o
  // jogador ver (Brasa Viva, Mealheiro, Caos de espólio...)
  const nLog = R.log.length;
  if (win === 'me' || win === 'rv') {
    const perdedor = win === 'me' ? 'rv' : 'me';
    disparar('venceu', { lado: win, exato: exact });
    if (exact) disparar('cravou', { lado: win, exato: true });
    disparar('perdeu', { lado: perdedor, exato: exact });
  }
  disparar('fimRodada', { lado: 'me', exato: exact });
  if (R.log.length > nLog)
    txt +=
      ' ' +
      R.log
        .splice(0, R.log.length - nLog)
        .reverse()
        .join(' ');
  R.lostPrev = win === 'rv';
  if (R.tetoBateu) txt += ` (Teto da rodada: no máximo ${R.teto} cartas.)`;
  fimRodadaDupla();
  R.out = { win, exact, txt };
  R.ph = 'fim';
  R.log.unshift(txt);
  proximoCaos();
  render();
}

// v19: às vezes saem 2 Caos e alguém escolhe a próxima rodada: você, ou o rival quando ele está
// na frente nas cartas (ele fica com o mais pesado). Com Dois Caos, sai também o segundo.
function proximoCaos() {
  const forcado = R.forceNext;
  R.forceNext = null;
  R.next = forcado || nextChaos();
  const escolhe = efValor('escolheCaos') > 0; // v22: habilidade das árvores
  // v24: Dono do Caos: quem venceu a rodada escolhe entre 2
  const dono = R.caosLivre;
  R.caosLivre = null;
  if (
    !forcado &&
    (dono ||
      (R.n >= 4 && !pw('feiticeiras') && !pw('magocaos') && Math.random() < (escolhe ? 0.4 : 0.25)))
  ) {
    let b = nextChaos();
    for (let i = 0; b === R.next && i < 5; i++) b = nextChaos();
    if (b !== R.next) {
      const op = [R.next, b];
      if (dono === 'rv' || (!dono && R.rv.hand.length > R.hand.length && !escolhe)) {
        R.next = CHAOS[op[1]].tier > CHAOS[op[0]].tier ? op[1] : op[0];
        R.log.unshift(
          dono === 'rv'
            ? `Dono do Caos: ${R.rv.n} venceu a rodada e escolheu o próximo: ${CHAOS[R.next].n}.`
            : `Saíram 2 Caos e ${R.rv.n}, na frente nas cartas, escolheu: ${CHAOS[R.next].n}.`,
        );
      } else {
        S.modal = {
          kind: 'escolha',
          t: 'Saíram 2 Caos: qual vale na próxima rodada?',
          choices: op.map((c) => ({
            a: 'escolheCaos',
            v: c,
            label: CHAOS[c].n,
            sub: CHAOS[c].t,
            tone: 'ghost' as const,
          })),
          note:
            dono === 'me'
              ? 'Dono do Caos: você venceu a rodada, então a escolha é sua.'
              : 'Você não está atrás nas cartas, então a escolha é sua.',
        };
        novo('escolhacaos');
      }
    }
  }
  R.next2 = nextChaos2(R.next);
}

// ---------- fim da partida ----------

export function endMatch(won: boolean) {
  disparar('fimPartida', { lado: 'me', venceu: won });
  if (!won && M.up.folego && !R.folegoUsed) {
    R.folegoUsed = 1;
    R.rv = buildRival(R.n);
    startMatch();
    R.log.unshift('Segundo Fôlego: a partida recomeçou contra um rival novo.');
    toast('Segundo Fôlego! A partida recomeçou.');
    return;
  }
  if (!won) {
    finishRun();
    return;
  }
  R.wins++;
  const msg: string[] = [];
  let pay =
    R.reward +
    (M.rei === 3 ? 2 : 0) +
    2 * R.deck.filter((g) => !g.out && hasM(g, 'merc')).length +
    Math.min(5, ks('do_juros') ? Math.floor(R.coins / [0, 5, 4, 3][ks('do_juros')]) : 0) +
    (ks('do_magn') ? 3 : 0);
  if (R.bet.v) {
    const nC = Object.values(R.bet.c).filter(Boolean).length;
    const ok =
      (!R.bet.c.c3 || R.lost <= 3) &&
      (!R.bet.c.c2 || R.exacts >= 2) &&
      (!R.bet.c.c8 || R.round <= 8) &&
      (!R.bet.c.cd || R.discUsed === 0);
    if (ok) {
      if (nC) stInc('apost');
      pay += R.bet.v * 2 + R.bet.v + nC + (ks('do_comp') >= 2 ? R.bet.v : 0);
      if (R.cofre) {
        pay += R.bet.v * 2;
        msg.push(`Cofre Furado: +${R.bet.v * 2} a mais.`);
      }
      msg.push(`Aposta ganha: +${R.bet.v * 2 + nC} além da aposta devolvida.`);
    } else {
      pay -= nC + (R.cofre ? R.bet.v : 0);
      msg.push(`Aposta perdida: −${R.bet.v + nC + (R.cofre ? R.bet.v : 0)}.`);
    }
  }
  R.coins = Math.max(0, R.coins + pay);
  msg.unshift(`Recompensa: +${pay} cobres.`);
  const stolen = [...R.hand, ...R.pile, ...R.grave].filter((g) => !g.own);
  const room = deckLimit() - R.deck.filter((g) => !g.out).length;
  const keep = stolen.slice(0, Math.max(0, room));
  R.stolenWait = stolen.slice(Math.max(0, room)).map((g) => ({ ...g, own: 1, tmp: 1 }));
  if (R.stolenWait.length)
    msg.push(
      `${R.stolenWait.length} goblin(s) roubado(s) não cabem no baralho. Você pode trocar cada um por uma carta do baralho logo abaixo.`,
    );
  R.deck = R.deck.concat(keep.map((g) => ({ ...g, own: 1, tmp: 1 })));
  if (keep.length)
    msg.push(`${keep.length} goblin(s) roubado(s) do rival ficam no seu baralho até o fim da run.`);
  R.items = R.items.filter((k) => !IT(k).temp);
  (R.tempItems || []).forEach((k) => {
    const i = R.items.indexOf(k);
    if (i >= 0) R.items.splice(i, 1);
  });
  R.tempItems = [];
  if (R.round >= 3 && R.exacts === R.round) unlock('miraP');
  if (R.lostRival === 0) {
    M.clean = (M.clean || 0) + 1;
    if (M.clean >= 10) unlock('imortal');
  }
  if (R.mono && R.wins >= 5) unlock('arco');
  if (R.rv.boss === 2) unlock('praga');
  if (R.rv.boss) R.bosses++;
  unlock('faisca');
  if (R.bosses >= 3) unlock('dragao');
  const chance = R.rv.boss ? 1 : [0, 0.05, 0.1, 0.15][M.up.pacote];
  S.pack = Math.random() < chance ? mkPack(R.n, R.rv.boss) : null;
  // Espólio do chefe (v26): só contra chefe (10%) ou complexo (25%), nunca na final
  const ce = R.rv.final ? 0 : ESPOLIO_CHANCE[R.rv.boss || 0] || 0;
  S.espolio = ce && Math.random() < ce ? mkEspolio() : null;
  if (M.rei === 3) giveItem('me', 'Mercadora');
  if (ks('do_pech') >= 2) giveItem('me', 'Caixinha');
  {
    const lk = bossLoot();
    if (lk) msg.push(`Espólio do chefe: ${IT(lk).n} foi para o seu Arsenal (permanente).`);
  }
  if (R.rv.final) {
    R.victory = true;
    R.trail = (R.trail || []).concat('p' + R.n);
    M.conq = (M.conq || 0) + 1;
    misCheck({ win: true });
    S.pack = null;
    finishRun();
    return;
  }
  R.trail = (R.trail || []).concat('p' + R.n);
  R.endMsg = msg;
  R.n++;
  misCheck({ win: true });
  S.scr = 'vitoria';
  save();
  render();
}

// pacote: 3 opções (goblins, Magias ou misto), raridade conforme a fase da run
export function mkPack(n: number, boss?: number): Pack {
  let idx = n < 10 ? 0 : n < 20 ? 1 : n < 30 ? 2 : 3;
  if (boss === 2) idx = Math.min(3, idx + 1);
  const type = pick(['goblins', 'magias', 'misto']);
  const opts: PackOpt[] = [];
  for (let i = 0; i < 3; i++) {
    const kind = type === 'goblins' ? 'g' : type === 'magias' ? 'm' : pick(['g', 'm'] as const);
    const r = bumpRar(rollRar(PHASE[idx]));
    if (kind === 'g') {
      const g = mkCard(1 + rnd(20), rnd(4), r);
      opts.push({ kind: 'g', g, id: g.id });
    } else {
      const k = rollMagia(r);
      opts.push({ kind: 'm', k, id: uid() });
    }
  }
  return { type, opts, chosen: null, idx };
}

// texto do Caos com a cor sorteada da Festa
export const chT = (k: string) => CHAOS[k].t + chExtra(k);
// o que o Caos sorteou nesta rodada (cor, algarismo, dezena do monstro)
function chExtra(k: string): string {
  if (!R) return '';
  const v = (R.caosV || {})[k];
  if (k === 'festa' && R.festa != null) return ` Cor: ${COR[R.festa]}.`;
  if (k === 'corproibida' && R.caosCor != null) return ` Cor: ${COR[R.caosCor]}.`;
  const tx = (R.caosTxt || {})[k];
  if (k === 'antecipa' && tx) return ` O rival vai jogar: ${tx}.`;
  if (k === 'cartasmesa' && tx) return ` Mão do rival: ${tx}.`;
  if (v == null) return '';
  if (k === 'hasteada') return ` Cor: ${COR[v]}.`;
  if (k === 'ordem') return ` Nesta rodada: ${v} goblin(s).`;
  if (k === 'mongob') return ` Alvo: ${v}.`;
  if (k === 'amanha') return ` Próximo monstro: ${v}.`;
  if (k === 'meialuz') return ` O monstro está entre ${v} e ${v + 9}.`;
  return '';
}
// passiva do monstro, em palavras
export const curseTxt = (c: number) => (c ? `${TRN[c]} = 0` : '');
