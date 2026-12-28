// Tudo que o jogador pode fazer. A tela chama A.nome(valor); janelas guardam escolhas como
// { a: 'nome', v: 'valor' } e a tela chama A[a](v). Cada ação muda o estado e chama render().
import { COR, RAR, SACR, TRN, FORJA, CH, MA, GORJ_CUSTO, GORJ_PARTIDA } from './data/base.ts';
import { CHAOS, CK } from './data/caos.ts';
import { ITEMS, IT, ehEquip, ib, icg, ilv } from './data/itens.ts';
import { MAG, MK } from './data/magias.ts';
import { KINGS } from './data/reis.ts';
import { KSK, TSK, UPS } from './data/arvores.ts';
import {
  deckOf,
  desbloqueado,
  extraTrait,
  hasM,
  mkCard,
  newMonsters,
  rollItem,
  slotsOf,
  slotsUsados,
  starterPacks,
  traits,
} from './cards.ts';
import { COMBOS, cmbSlots } from './combos.ts';
import { endMatch, newRound, resolve, startMatch } from './match.ts';
import {
  bolsaCap,
  canBuy,
  equipSlots,
  deckLimit,
  discMax,
  ks,
  mochCap,
  mochUsed,
  priceOf,
  refundOf,
  sellBlock,
  stInc,
  tl,
  usesLeft,
} from './meta.ts';
import { calcular, disparar } from './efeitos.ts';
import { copiaTemp, ESCOLHE, USAR } from './itensFx.ts';
import './rivalFx.ts';
import './caosFx.ts';
import './magiaFx.ts';
import './arvoreFx.ts';
import {
  abrirFeira,
  capaLiberada,
  carimbar,
  colar,
  espolioLevar,
  feiraLevar,
  feiraMarca,
  ferreiro,
  partir,
  podeForja,
  tinta,
} from './baralho.ts';
import { CAPAS } from './data/baralho.ts';
import { ATIVAS } from './arvoreFx.ts';
import {
  conta,
  itemUsado,
  magiaEquipada,
  novo,
  pendentes,
  recorde,
  resgatar,
  versoLiberado,
} from './conquistas.ts';
import { unlock } from './missoes.ts';
import { pick, rnd, shuf, uid } from './rng.ts';
import {
  nextChaos,
  rasteiraRival,
  restaRival,
  rivalChoose,
  rivalCompra,
  rivalItems,
  saiDaDupla,
  sinoRival,
  valeDupla,
} from './rival.ts';
import { discTotal, maxPlay, minPlay, pw } from './rules.ts';
import {
  darItem,
  doEvent,
  barraca,
  equipRunModal,
  precoBruxa,
  finishRun,
  isStop,
  mkShop,
  placeNew,
  startRun,
  swapModal,
  toBet,
} from './run.ts';
import {
  M,
  R,
  S,
  freshFlow,
  fresh,
  hooks,
  render,
  save,
  setM,
  setR,
  setS,
  toast,
} from './state.ts';
import type { Card, Choice, Modal } from './types.ts';

export type Act = (v?: string) => void;

// ---------- ajudantes ----------

const escolha = (t: string, choices: Choice[], text?: string[], note?: string): Modal => ({
  kind: 'escolha',
  t,
  choices,
  text,
  note,
});
const pickMod = (t: string, ds: number[]) => {
  S.modal = escolha(
    t,
    ds.map((d) => ({ a: 'ajuste', v: String(d), label: `${d > 0 ? '+' : ''}${d}` })),
  );
};
const rangeD = (lo: number, hi: number) => {
  const o: number[] = [];
  for (let d = lo; d <= hi; d++) if (d) o.push(d);
  return o;
};
const doneModal = () => {
  const f = S.modalAfter;
  S.modal = null;
  S.modalAfter = null;
  if (f) f();
  render();
};
// v24: 1 Gorjeta por rodada (2 com a Pechincha) e no máximo GORJ_PARTIDA por partida (+1 com ela)
export const gorjMax = () => Math.min(ks('do_pech') ? 2 : 1, (R ? R.gorj || 0 : 0) + gorjResta()),
  gorjResta = () => Math.max(0, GORJ_PARTIDA + (ks('do_pech') ? 1 : 0) - ((R && R.gorjP) || 0)),
  gorjCost = () => (R && R.gorjFree && !(R.gorj > 0) ? 0 : GORJ_CUSTO),
  gorjVal = () =>
    (ks('do_prop') || tl('y_ouro') ? 2 : 1) +
    (R && R.gorjFree && !(R.gorj > 0) && tl('y_apos') >= 3 ? 1 : 0);
// goblins selecionados que contam no limite (o Fantasma não conta)
export const selN = () =>
  S.sel.filter((id) => {
    const g = R.hand.find((x) => x.uid === id);
    return !(g && hasM(g, 'fantasma'));
  }).length;
const usedCount = (k: string) => {
  let n = 0;
  for (const id in M.equip)
    (M.equip[id] || []).forEach((x) => {
      if (x === k) n++;
    });
  return n;
};
export const galFree = (k: string) => (M.gal[k] || 0) - usedCount(k);
// tira Magias de quem saiu do baralho e o que passou do que existe na Galeria
export function cleanEquip() {
  for (const id in M.equip) {
    if (!M.deck.includes(id) || !M.cards.find((g) => g.id === id)) delete M.equip[id];
  }
  for (const k of MK) {
    let over = usedCount(k) - (M.gal[k] || 0);
    for (const id in M.equip) {
      while (over > 0 && M.equip[id].includes(k)) {
        M.equip[id].splice(M.equip[id].indexOf(k), 1);
        over--;
      }
    }
  }
  save();
}
// depois de devolver pontos: o que estava levado e passou do novo limite fica guardado
function fitCaps() {
  M.kit = M.kit.slice(0, bolsaCap());
  M.cmbEq = M.cmbEq.slice(0, cmbSlots());
}
function showMapa() {
  const l = tl('a_mapa');
  const top3 = R.pile.slice(0, 3);
  const sel = S.sel.length === 1 ? R.hand.find((g) => g.uid === S.sel[0]) : null;
  const choices: Choice[] = [];
  top3.forEach((g, i) => {
    choices.push({ a: 'close', v: '', card: g, off: true });
    if (l >= 2 && i > 0)
      choices.push({ a: 'mapaTop', v: String(i), label: 'Pôr no topo', tone: 'ghost' });
    if (l >= 3 && sel)
      choices.push({ a: 'mapaSwap', v: String(i), label: `Trocar pelo ${sel.v}`, tone: 'magic' });
  });
  choices.push({ a: 'close', v: '', label: 'Fechar', tone: 'ghost' });
  S.modal = escolha(
    'Mapa Estelar: topo do seu monte',
    choices,
    top3.length ? undefined : ['O monte está vazio.'],
    l >= 3 && !sel ? 'Para trocar uma carta, selecione 1 carta da mão antes de usar.' : undefined,
  );
}
function equipModal(id: string) {
  const g = M.cards.find((x) => x.id === id)!;
  const eq = M.equip[g.id] || [];
  const free = slotsOf(g) - eq.length;
  const av = MK.filter((k) => galFree(k) > 0);
  S.modal = {
    kind: 'equipar',
    t: `${g.v} ${COR[g.c]} · ${RAR[g.r]} · ${eq.length}/${slotsOf(g)} Magias`,
    cardId: g.id,
    note:
      free > 0
        ? av.length
          ? undefined
          : 'Nenhuma Magia livre na Galeria. Elas caem nos pacotes da run.'
        : 'Todos os slots estão ocupados.',
    choices: [
      ...eq.map((m, i) => ({
        a: 'unequip' as const,
        v: `${g.id}:${i}`,
        label: `Tirar ${MAG[m].n}`,
        tone: 'magic' as const,
      })),
      ...(free > 0
        ? av.map((k) => ({
            a: 'equip' as const,
            v: `${g.id}:${k}`,
            mag: k,
            label: `${MAG[k].n} ×${galFree(k)}`,
          }))
        : []),
      { a: 'close', v: '', label: 'Fechar', tone: 'ghost' },
    ],
  };
}

// ---------- as ações ----------

export const A = {
  // ----- começo do jogo -----
  king(v = ''): void {
    S.kingPick = +v;
    render();
  },
  kingNav(v = ''): void {
    S.kingPick = (S.kingPick + +v + KINGS.length) % KINGS.length;
    render();
  },
  newGame(): void {
    const k = S.kingPick;
    M.cards = [];
    M.deck = [];
    M.rei = k;
    if (!M.reis.includes(k)) M.reis.push(k);
    S.starter = { packs: starterPacks(), i: 0, open: false };
    S.scr = 'pacotesIniciais';
    save();
    render();
  },
  openStarter(): void {
    hooks.sfx('pack');
    S.starter!.open = true;
    render();
  },
  nextStarter(): void {
    const st = S.starter!;
    M.cards.push(...st.packs[st.i]);
    st.i++;
    st.open = false;
    if (st.i >= 4) {
      M.deck = M.cards.map((g) => g.id);
      M.started = true;
      S.starter = null;
      M.ars = [];
      M.forja = {};
      M.arsV = 2;
      M.kit = ['bornal'];
      M.mis = {};
      M.st = {};
      S.scr = 'inicio';
      toast(
        'Seus 20 goblins formam o primeiro baralho. O Bornal vai na vaga de equipável; os outros itens você acha pelo caminho.',
      );
    }
    save();
    render();
  },
  go(v = ''): void {
    S.scr = v as typeof S.scr;
    S.fsel = [];
    render();
  },
  tab(v = ''): void {
    S.colTab = v as typeof S.colTab;
    S.fsel = [];
    render();
  },
  prep(): void {
    if (deckOf().length < 10) {
      toast('Monte um baralho com pelo menos 10 goblins.');
      return;
    }
    cleanEquip();
    S.scr = 'preparar';
    render();
  },
  start(): void {
    startRun();
  },

  // ----- aposta -----
  betAmt(v = ''): void {
    R.bet.v = Math.max(0, Math.min(R.maxBet, R.coins, R.bet.v + +v));
    render();
  },
  betCond(v = ''): void {
    R.bet.c[v] = !R.bet.c[v];
    render();
  },
  fight(): void {
    R.coins -= R.bet.v;
    startMatch();
  },

  // ----- mesa -----
  sel(v = ''): void {
    if (R.ph !== 'dormindo') return;
    hooks.sfx('tick');
    const i = S.sel.indexOf(v);
    if (i >= 0) S.sel.splice(i, 1);
    else S.sel.push(v);
    render();
  },
  discard(): void {
    const n = S.sel.length;
    if (!n || n > discMax() || R.discUsed >= discTotal() || R.pile.length < n) return;
    hooks.sfx('play');
    const out = S.sel.map((id) => {
      const i = R.hand.findIndex((g) => g.uid === id);
      return R.hand.splice(i, 1)[0];
    });
    for (let i = 0; i < n; i++) R.hand.push(R.pile.shift()!);
    let bottom = ks('mp_comp') >= 3 ? n : ks('mp_comp') ? 1 : 0;
    let back = 0;
    {
      const ec = out.filter((g) => hasM(g, 'eco')).length;
      for (let i = 0; i < ec && R.pile.length; i++) R.hand.push(R.pile.shift()!);
    }
    R.discCards = (R.discCards || 0) + n;
    if (R.discCards >= 20) unlock('eco');
    out.forEach((g) => {
      if (hasM(g, 'raiz')) {
        R.pile.push(g);
        back++;
      } else if (bottom > 0) {
        bottom--;
        R.pile.push(g);
        back++;
      } else R.grave.push(g);
    });
    R.discUsed++;
    R.discTot = (R.discTot || 0) + 1;
    disparar('descartou', { lado: 'me', cartas: out });
    R.log.unshift(
      `Você descartou ${n} carta(s) e comprou ${n} do monte.${back ? ` ${back} voltou(aram) para o monte.` : ''}`,
    );
    S.sel = [];
    render();
  },
  item(v = ''): void {
    const k = R.items[+v];
    if (!k) return;
    const it = IT(k),
      b = ib(k),
      l = ilv(k);
    if (it.w === 'R') {
      toast('Item de reação: ele age sozinho quando o rival fizer a jogada.');
      return;
    }
    if (it.w === 'D' && R.ph !== 'dormindo') return;
    if (it.w === 'A' && R.ph !== 'acordado') return;
    if (it.w === 'P' && S.scr !== 'aposta') return;
    const consume = (keep?: boolean) => {
      stInc('itens');
      itemUsado(k);
      // item com cargas: gasta uma carga e só some quando acabar
      const c = icg(k);
      if (c > 1 && !keep) R.items[+v] = `${b}:${l}:${c - 1}`;
      else if (!keep) R.items.splice(+v, 1);
      if (R.log)
        R.log.unshift(
          `Você usou ${it.n}${keep ? ' (e ele não sumiu)' : c > 1 ? ` (${c - 1} carga(s) restantes)` : ''}.`,
        );
    };
    // v18: Monges, Pisadeira, Travesseiro de Pedra... e a Rasteira do rival
    if (S.scr === 'mesa' && calcular('semItens', { lado: 'me' }, 0)) {
      toast('Você não pode usar itens nesta rodada.');
      return;
    }
    if (S.scr === 'mesa' && R.rv.items.some((x) => ib(x) === 'nao')) {
      consume();
      rasteiraRival(k);
      render();
      return;
    }
    // itens novos (v17): o efeito está em itensFx.ts
    const novo = USAR[b];
    if (novo) {
      if (novo(l, consume) !== false) render();
      return;
    }
    const need = (tr: number, nm: string) => {
      const c = R.play.filter((g) => traits(g) & tr).length;
      if (!c) toast(`Você não jogou goblin com ${nm}.`);
      return c;
    };
    if (b === 'luneta' && R.chaos === 'nevoa') {
      toast('A Névoa do Pântano não deixa ver o monstro.');
      return;
    }
    if (b === 'luneta') {
      R.use.peek = true;
      sinoRival();
      stInc('esp');
      consume();
    } else if (b === 'tambor') {
      R.use.tambor = l >= 2 ? 5 : 4;
      consume(l >= 3 && Math.random() < 0.5);
    } else if (b === 'saco') {
      R.disc += [2, 3, 4][l - 1];
      consume();
    } else if (b === 'selo') {
      if (!R.chaos) {
        toast('Não há Caos nesta rodada.');
        return;
      }
      R.log.unshift(`Selo Real: o Caos ${CHAOS[R.chaos].n} foi cancelado.`);
      R.chaos = null;
      R.festa = null;
      consume();
    } else if (b === 'pancada') {
      R.use.pancada = true;
      consume();
    } else if (b === 'mordaca') {
      R.silenced = true;
      consume();
    } else if (b === 'reforco') {
      R.nextHand = [5, 7, 10][l - 1];
      consume();
      toast(`Reforços: a próxima partida começa com ${R.nextHand} cartas a mais na mão.`);
    } else if (b === 'sacomoedas') {
      const c = [5, 8, 12][l - 1];
      R.coins += c;
      consume();
      toast(`Saco de Cobres: +${c} cobres.`);
    } else if (b === 'bandeira') {
      S.modal = escolha(
        'Bandeira: escolha a cor',
        COR.map((c, i) => ({ a: 'band', v: String(i), label: c, color: i })),
      );
      S.modalAfter = consume;
    } else if (b === 'disfarce') {
      S.modal = escolha(
        'Disfarce: escolha a característica',
        Object.keys(TRN).map((t) => ({ a: 'disf', v: t, label: TRN[+t], tone: 'ghost' })),
        undefined,
        'Cuidado: se o monstro anular essa característica, seus goblins valem 0.',
      );
      S.modalAfter = consume;
    } else if (b === 'profecia') {
      S.modal = escolha(
        'Bola de Cristal: escolha o Caos da próxima rodada',
        CK.map((c) => ({ a: 'prof', v: c, label: CHAOS[c].n, sub: CHAOS[c].t, tone: 'ghost' })),
      );
      S.modalAfter = consume;
    } else if (b === 'pa') {
      if (!R.grave.length) {
        toast('Seu cemitério está vazio.');
        return;
      }
      S.modal = escolha(
        'Pá de Coveiro: escolha uma carta',
        R.grave.map((g) => ({ a: 'paPick', v: g.uid!, card: g })),
      );
      S.modalAfter = consume;
    } else if (b === 'ladrao') {
      if (!R.rv.grave.length) {
        toast('O cemitério do rival está vazio.');
        return;
      }
      let c = 0;
      for (let i = 0; i < l && R.rv.grave.length; i++) {
        R.hand.push(R.rv.grave.splice(rnd(R.rv.grave.length), 1)[0]);
        c++;
      }
      consume();
      R.log.unshift(`Ladrão de Túmulos: você puxou ${c} carta(s) do cemitério do rival.`);
    } else if (b === 'maoleve') {
      if (!R.rv.items.length) {
        toast('O rival não tem itens.');
        return;
      }
      const x = R.rv.items.splice(rnd(R.rv.items.length), 1)[0];
      R.items.splice(+v, 1, x);
      R.log.unshift(`Mão Leve: você roubou ${IT(x).n}.`);
    } else if (b === 'isca') {
      if (!R.mons.length) R.mons = newMonsters();
      R.mon = R.mons.pop()!;
      consume();
      R.log.unshift(`Isca de Monstro: chegou outro monstro (${R.mon.v}).`);
    } else if (b === 'chapeu') {
      if (!need(CH, 'Chapéu')) return;
      pickMod('Chapéu Pontudo', rangeD(1, l + 1));
      S.modalAfter = consume;
    } else if (b === 'pocao') {
      const c = need(MA, 'Maluco');
      if (!c) return;
      if (l === 1) {
        R.use.delta -= c;
        consume();
      } else if (l === 2) {
        R.use.delta -= 2 * c;
        consume();
      } else {
        pickMod('Poção Maluca', [2 * c, -2 * c]);
        S.modalAfter = consume;
      }
    } else if (b === 'porrete') {
      R.use.delta += l + 1;
      consume();
    } else if (b === 'pe') {
      R.use.delta -= l + 1;
      consume();
    } else if (b === 'ajuste') {
      pickMod('Ajuste Fino', rangeD(-(l + 2), l + 2));
      S.modalAfter = consume;
    } else if (b === 'grito') {
      const g = l + 1;
      S.modal = escolha('Grito de Guerra', [
        { a: 'grito', v: String(g), label: `Monstro +${g}` },
        { a: 'grito', v: `-${g}`, label: `Monstro −${g}` },
      ]);
      S.modalAfter = consume;
    } else if (b === 'escudo') {
      R.use.escudo = true;
      consume();
    } else if (b === 'amuleto') {
      R.use.amuleto = true;
      consume();
    } else if (b === 'fuga') {
      R.use.fuga = [1, 2, 99][l - 1];
      consume();
    }
    render();
  },
  gorjeta(v = ''): void {
    if (
      !R ||
      M.rei !== 3 ||
      R.ph !== 'acordado' ||
      (R.gorj || 0) >= gorjMax() ||
      R.coins < gorjCost()
    )
      return;
    R.coins -= gorjCost();
    R.gorj = (R.gorj || 0) + 1;
    R.gorjP = (R.gorjP || 0) + 1;
    const d = (+v > 0 ? 1 : -1) * gorjVal();
    R.use.delta += d;
    R.log.unshift(
      `Gorjeta: você pagou ${gorjCost()} cobre(s) e mudou sua soma em ${d > 0 ? '+' : ''}${d}.`,
    );
    render();
  },
  disf(v = ''): void {
    R.use.disf = +v;
    doneModal();
  },
  prof(v = ''): void {
    R.forceNext = v;
    R.log.unshift(`Bola de Cristal: o próximo Caos será ${CHAOS[v].n}.`);
    doneModal();
  },
  skill(v = ''): void {
    if (R.ph !== 'dormindo' || usesLeft(v) <= 0) return;
    const gastar = () => {
      R.uses[v] = (R.uses[v] || 0) + 1;
    };
    const nm = (KSK[v] || TSK[v] || UPS[v]).n;
    // v22: ativas novas das árvores (modelo 'ativa')
    const ea = (KSK[v] || TSK[v] || UPS[v]).ef?.find((x) => x[0] === 'ativa');
    if (ea) {
      if (!ATIVAS[String(ea[1])](nm)) return toast('Não dá para usar agora.');
      gastar();
      R.log.unshift(`Você usou ${nm}.`);
      render();
      return;
    }
    if ((v === 'a_lupa' || v === 'ov_prev') && R.chaos === 'nevoa') {
      toast('A Névoa do Pântano não deixa ver o monstro.');
      return;
    }
    if (v === 'a_lupa') {
      if (R.use.peek) {
        toast('Você já vê o monstro.');
        return;
      }
      R.use.peek = true;
      gastar();
      R.log.unshift('Clarão: você viu o monstro.');
    } else if (v === 'ov_prev') {
      R.use.peek = true;
      gastar();
      R.log.unshift('Previsão: você viu o monstro.');
      if (ks('ov_prev') >= 3) {
        R.forceNext = R.forceNext || nextChaos();
        R.log.unshift(`Previsão: o próximo Caos será ${CHAOS[R.forceNext].n}.`);
      }
    } else if (v === 'ov_clin') {
      if (!R.rvPre) {
        rivalChoose();
        R.rvPre = true;
      }
      const hid = R.rvPlay.filter((g) => !(R.clinS || []).includes(g.uid!));
      if (hid.length) {
        const pk = shuf(hid).slice(0, ks('ov_clin') >= 3 ? 2 : 1);
        R.clinS = (R.clinS || []).concat(pk.map((g) => g.uid!));
        R.clin = R.clinS[0];
        gastar();
        R.log.unshift('Olho Clínico: você viu 1 goblin que o rival vai jogar.');
      }
    } else if (v === 'do_subo') {
      const cst = ks('do_subo') >= 2 ? 1 : 3;
      if (R.coins < cst || !R.chaos) {
        toast(R.chaos ? `Precisa de ${cst} cobres.` : 'Não há Caos nesta rodada.');
        return;
      }
      R.coins -= cst;
      R.log.unshift(`Suborno: o Caos ${CHAOS[R.chaos].n} foi cancelado.`);
      R.chaos = null;
      gastar();
    } else if (v === 'mp_raiz' || v === 'mp_espo' || v === 'g_brot') {
      if (!R.grave.length) {
        toast('Seu cemitério está vazio.');
        return;
      }
      S.modal = escolha(
        `${nm}: escolha uma carta do cemitério`,
        R.grave.map((g) => ({ a: 'skillPick', v: v + ':' + g.uid, card: g })),
      );
      S.modalAfter = () => {};
    } else if (v === 'a_mapa') {
      gastar();
      showMapa();
    } else if (v === 'qc_rugido') {
      if (R.use.rugido) {
        toast('O Rugido já está ativo nesta rodada.');
        return;
      }
      R.use.rugido = true;
      gastar();
      if (R.rvPre) {
        R.rv.hand.push(...R.rvPlay);
        R.rvPlay = [];
        rivalChoose();
      }
      R.log.unshift('Rugido: o rival vai jogar no máximo 2 goblins nesta rodada.');
    } else if (v === 'ov_marca') {
      if (R.use.marca) {
        toast('Você já marcou um número nesta rodada.');
        return;
      }
      S.modal = escolha(
        'Marcar: escolha um número',
        Array.from({ length: 20 }, (_, i) => ({
          a: 'marca' as const,
          v: String(i + 1),
          label: String(i + 1),
          tone: 'ghost' as const,
        })),
        ['Se o rival jogar um goblin com esse número nesta rodada, ele vale 0.'],
      );
    } else if (v === 'do_leilao') {
      const cst = ks('do_leilao') >= 2 ? 2 : 4;
      if (S.sel.length !== 1) {
        toast('Selecione 1 carta da mão para leiloar.');
        return;
      }
      if (R.coins < cst) {
        toast(`Precisa de ${cst} cobres.`);
        return;
      }
      if (!R.rv.hand.length) return;
      const hi = R.hand.findIndex((g) => g.uid === S.sel[0]);
      const ri = rnd(R.rv.hand.length);
      const mine = R.hand[hi],
        theirs = R.rv.hand[ri];
      R.hand[hi] = theirs;
      R.rv.hand[ri] = mine;
      R.coins -= cst;
      S.sel = [];
      gastar();
      R.log.unshift(
        `Pregão: você trocou o ${mine.v} ${COR[mine.c]} pelo ${theirs.v} ${COR[theirs.c]} do rival.`,
      );
    }
    render();
  },
  skillPick(v = ''): void {
    const [k, u] = v.split(':');
    const i = R.grave.findIndex((g) => g.uid === u);
    if (i < 0) return;
    const g = R.grave.splice(i, 1)[0];
    R.hand.push(g);
    R.uses[k] = (R.uses[k] || 0) + 1;
    if (k === 'mp_espo' && ks('mp_espo') >= 2 && R.rv.hand.length > 1) {
      R.rv.grave.push(R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0]);
      R.log.unshift(`${KSK[k].n}: o rival perdeu 1 carta.`);
    }
    if (k === 'mp_espo' && S.sel.length < maxPlay()) S.sel.push(g.uid!);
    if (k === 'mp_raiz' && ks('mp_raiz') >= 3) R.coins += 2;
    if (k === 'g_brot' && tl('g_brot') >= 3 && R.rv.hand.length > 1) {
      R.rv.grave.push(R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0]);
      R.log.unshift('Brotos: as raízes tiraram 1 carta do rival.');
    }
    R.log.unshift(`${(KSK[k] || TSK[k]).n}: ${g.v} ${COR[g.c]} voltou para a mão.`);
    S.modal = null;
    S.modalAfter = null;
    render();
  },
  mapaTop(v = ''): void {
    const g = R.pile.splice(+v, 1)[0];
    R.pile.unshift(g);
    showMapa();
    render();
  },
  mapaSwap(v = ''): void {
    const h = R.hand.findIndex((g) => g.uid === S.sel[0]);
    if (h < 0) return;
    const top = R.pile[+v];
    R.pile[+v] = R.hand[h];
    R.hand[h] = top;
    S.sel = [];
    S.modal = null;
    R.log.unshift('Mapa Estelar: você trocou 1 carta da mão com o monte.');
    render();
  },
  band(v = ''): void {
    R.use.band = +v;
    doneModal();
  },
  marca(v = ''): void {
    R.use.marca = +v;
    R.uses.ov_marca = (R.uses.ov_marca || 0) + 1;
    S.modal = null;
    R.log.unshift(`Marcar: o número ${v} foi marcado.`);
    render();
  },
  paPick(v = ''): void {
    const i = R.grave.findIndex((g) => g.uid === v);
    R.hand.push(R.grave.splice(i, 1)[0]);
    doneModal();
  },
  // v23: escolha na janela de um item novo ('peneira:uid')
  itemEsc(v = ''): void {
    const i = v.indexOf(':');
    ESCOLHE[v.slice(0, i)]?.(v.slice(i + 1));
    doneModal();
  },
  ajuste(v = ''): void {
    R.use.delta += +v;
    doneModal();
  },
  // Boneco de Barro: copia o goblin escolhido
  boneco(v = ''): void {
    copiaTemp(v);
    doneModal();
  },
  // Ferradura: o monstro escolhido fica, o outro volta para o monte de monstros
  ferra(v = ''): void {
    if (!R.ferra) return;
    const [a, b] = R.ferra;
    R.mon = v === '1' ? b : a;
    R.mons.push(v === '1' ? a : b);
    R.ferra = null;
    R.log.unshift(`Ferradura: o monstro ${R.mon.v} ficou.`);
    doneModal();
  },
  // Fita da Sorte: o Caos escolhido vale na próxima rodada
  // v19: escolha entre 2 Caos para a próxima rodada
  escolheCaos(v = ''): void {
    if (CHAOS[v]) R.next = v;
    conta('caosEsc');
    S.modal = null;
    render();
  },
  fita(v = ''): void {
    R.forceNext = v;
    R.log.unshift(`Fita da Sorte: o próximo Caos será ${CHAOS[v].n}.`);
    doneModal();
  },
  // vagas de equipável cheias: troca um equipável pelo novo (ou deixa o novo para trás)
  trocaEquip(v = ''): void {
    const k = R.equipNovo;
    if (k && v !== 'nao' && R.equip[+v]) {
      R.log.unshift(`Você trocou ${IT(R.equip[+v]).n} por ${IT(k).n}.`);
      R.equip[+v] = k;
    }
    R.equipNovo = null;
    doneModal();
  },
  grito(v = ''): void {
    R.use.grito += +v;
    doneModal();
  },
  close(): void {
    S.modal = null;
    S.modalAfter = null;
    render();
  },
  play(): void {
    const n = S.sel.length;
    if (n < minPlay() || selN() > maxPlay()) return;
    hooks.sfx('play');
    R.play = S.sel.map((id) => {
      const i = R.hand.findIndex((g) => g.uid === id);
      return R.hand.splice(i, 1)[0];
    });
    S.sel = [];
    if (R.play.some((g) => hasM(g, 'ampulh')) && R.chaos) {
      R.log.unshift(`Ampulheta: o Caos ${CHAOS[R.chaos].n} foi cancelado.`);
      R.chaos = null;
      R.festa = null;
    }
    disparar('jogou', { lado: 'me', cartas: R.play });
    if (!R.rvPre) rivalChoose();
    R.mutAdj = R.chaos === 'mutante' ? (Math.random() < 0.5 ? 5 : -5) : 0;
    R.bruxa = pw('bruxa') ? pick([-3, 3]) : 0;
    if (R.mutAdj) R.log.unshift(`Mutante: o monstro vale ${R.mutAdj > 0 ? '+' : ''}${R.mutAdj}.`);
    if (R.bruxa)
      R.log.unshift(`Feitiço da Bruxa: o monstro vale ${R.bruxa > 0 ? '+' : ''}${R.bruxa}.`);
    if (R.mon.curse) R.log.unshift(`Passiva do monstro: goblins com ${TRN[R.mon.curse]} valem 0.`);
    R.ph = 'acordado';
    valeDupla();
    disparar('revelou', { lado: 'me' });
    rivalItems();
    render();
  },
  resolve(): void {
    resolve();
  },
  next(): void {
    if (!R.hand.length) return endMatch(false);
    // v18: o chefe sem mão compra do monte; numa dupla, o outro segue sozinho
    if (!R.rv.hand.length && restaRival()) rivalCompra(3, ': a mão tinha acabado');
    if (!R.rv.hand.length) saiDaDupla();
    else if (R.rv.par && !R.rv.par.hand.length) saiDaDupla();
    if (!R.rv.hand.length) return endMatch(true);
    newRound();
  },

  // ----- pacotes e cartas ganhas -----
  packOpen(): void {
    if (S.pack) {
      hooks.sfx('pack');
      S.pack.opened = true;
      render();
    }
  },
  packPick(v = ''): void {
    S.pack!.chosen = S.pack!.chosen === v ? null : v;
    render();
  },
  packSkip(): void {
    S.pack = null;
    render();
  },
  packTake(): void {
    const o = S.pack!.opts.find((x) => x.id === S.pack!.chosen);
    if (!o) return;
    if (o.kind === 'm') {
      M.gal[o.k!] = (M.gal[o.k!] || 0) + 1;
      save();
      S.pending = { kind: 'm', k: o.k! };
      S.pack = null;
      S.modal = equipRunModal(o.k!);
      render();
      return;
    }
    S.pending = { kind: 'g', g: o.g! };
    S.pack = null;
    S.modal = swapModal(o.g!);
    render();
  },
  swapOut(v = ''): void {
    const p = S.pending;
    if (!p || p.kind !== 'g') return;
    const g = p.g;
    const x = R.deck.find((c) => c.uid === v);
    if (!x) return;
    x.out = true;
    const n: Card = { ...g, uid: uid(), own: 1, mg: [], fresh: 1 };
    R.deck.push(n);
    R.won.push(g);
    S.pending = null;
    S.modal = null;
    toast(`O ${g.v} ${COR[g.c]} entrou no baralho da run.`);
    render();
  },
  swapNo(): void {
    S.pending = null;
    S.modal = null;
    render();
  },
  equipRun(v = ''): void {
    const p = S.pending;
    if (!p || p.kind !== 'm') return;
    const k = p.k;
    const x = R.deck.find((c) => c.uid === v);
    if (!x) return;
    x.mg = x.mg || [];
    // v20: a mesma Magia de nível no mesmo goblin sobe de nível (até III) em vez de ocupar slot
    if (MAG[k].nivel && x.mg.includes(k) && ((x.mgLv && x.mgLv[k]) || 1) < 3) {
      x.mgLv = x.mgLv || {};
      x.mgLv[k] = ((x.mgLv[k] as number) || 1) + 1;
      S.pending = null;
      S.modal = null;
      toast(`${MAG[k].n} subiu para o nível ${['', 'I', 'II', 'III'][x.mgLv[k]]}.`);
      magiaEquipada(k, x.mgLv[k]);
      render();
      return;
    }
    if (slotsUsados(x.mg) + (MAG[k].slots || 1) <= slotsOf(x)) {
      x.mg.push(k);
      S.pending = null;
      S.modal = null;
      magiaEquipada(k);
      toast(`${MAG[k].n} equipada.`);
      render();
      return;
    }
    S.modal = escolha('Substituir qual Magia?', [
      ...x.mg.map((m, i) => ({
        a: 'replaceRun' as const,
        v: `${x.uid}:${i}`,
        label: MAG[m].n,
        tone: 'magic' as const,
      })),
      { a: 'equipBack', v: '', label: 'Voltar', tone: 'ghost' },
    ]);
    render();
  },
  replaceRun(v = ''): void {
    const p = S.pending;
    if (!p || p.kind !== 'm') return;
    const [u, i] = v.split(':');
    const x = R.deck.find((c) => c.uid === u)!;
    const saiu = x.mg![+i];
    x.mg![+i] = p.k;
    magiaEquipada(p.k);
    if (x.mgLv) delete x.mgLv[saiu];
    // Magia grande que não cabe: sai também outra Magia do goblin
    while (slotsUsados(x.mg) > slotsOf(x) && x.mg!.length > 1) {
      const j = x.mg!.findIndex((m, ix) => ix !== +i && m !== p.k);
      x.mg!.splice(j < 0 ? x.mg!.length - 1 : j, 1);
    }
    S.pending = null;
    S.modal = null;
    toast('Magia substituída.');
    render();
  },
  equipBack(): void {
    const p = S.pending;
    if (p && p.kind === 'm') S.modal = equipRunModal(p.k);
    render();
  },
  equipKeep(): void {
    S.pending = null;
    S.modal = null;
    render();
  },
  stealSwap(v = ''): void {
    const g = R.stolenWait![+v];
    if (!g) return;
    S.modal = escolha(
      `Ficar com o ${g.v} ${COR[g.c]} roubado?`,
      [
        ...R.deck
          .filter((x) => !x.out)
          .map((x) => ({ a: 'stealGo' as const, v: v + ':' + x.uid, card: x })),
        { a: 'close', v: '', label: 'Voltar', tone: 'ghost' },
      ],
      [
        'Escolha a carta que sai do baralho da run. Ela fica fora até o fim da run e depois volta normalmente.',
      ],
    );
    render();
  },
  stealGo(v = ''): void {
    const [i, u] = v.split(':');
    const g = R.stolenWait![+i];
    const x = R.deck.find((c) => c.uid === u);
    if (!g || !x) return;
    x.out = true;
    R.deck.push(g);
    R.stolenWait!.splice(+i, 1);
    S.modal = null;
    toast(`O ${g.v} ${COR[g.c]} roubado entrou no lugar do ${x.v} ${COR[x.c]}.`);
    save();
    render();
  },
  stealDrop(v = ''): void {
    R.stolenWait!.splice(+v, 1);
    render();
  },

  // ----- trilha -----
  trail(): void {
    R.stolenWait = [];
    if (!isStop(R.n - 1)) {
      toBet();
      return;
    }
    S.scr = 'trilha';
    R.nodes = shuf(['loja', 'evento', 'descanso', 'bruxa']).slice(0, 2);
    render();
  },
  node(v = ''): void {
    R.trail = (R.trail || []).concat(v);
    if (v === 'loja') {
      novo('item');
      R.shop = mkShop();
      S.scr = 'lojaRun';
    } else if (v === 'evento') {
      R.ev = doEvent();
      S.scr = 'evento';
    } else if (v === 'descanso') {
      S.scr = 'descanso';
    } else if (v === 'bruxa') {
      novo('bruxa');
      R.barraca = barraca();
      S.scr = 'bruxa';
    } else toBet();
    render();
  },
  toBet(): void {
    toBet();
  },
  // v21: verso de carta escolhido na Galeria de Conquistas
  verso(v = ''): void {
    if (!versoLiberado(v)) return;
    M.verso = v;
    save();
    render();
  },
  // v23.1: resgata a recompensa de uma conquista feita (ou todas, com v = '')
  resgatar(v = ''): void {
    const ids = v ? [v] : pendentes().slice();
    const msgs = ids.map(resgatar).filter((x): x is string => !!x);
    if (!msgs.length) return;
    hooks.sfx('coin');
    toast(msgs.length === 1 ? msgs[0] : `${msgs.length} recompensas resgatadas.`);
    save();
    render();
  },
  // v21: fecha o cartão "Novo!"
  fecharNovo(): void {
    S.novo = null;
    render();
  },
  // v20: Barraca da Bruxa: comprar uma Magia (vai para o equipar de sempre)
  bruxaCompra(v = ''): void {
    const b = R.barraca;
    const k = b && b.of[+v];
    if (!b || !k || b.feitas >= 2) return;
    const p = precoBruxa(k);
    if (R.coins < p) return toast(`Faltam cobres: a ${MAG[k].n} custa ${p}.`);
    R.coins -= p;
    b.of.splice(+v, 1);
    b.feitas++;
    conta('bruxa');
    S.pending = { kind: 'm', k };
    S.modal = equipRunModal(k);
    render();
  },
  // trocar: escolhe qual Magia sua sai para a oferta entrar no lugar (de graça)
  bruxaTroca(v = ''): void {
    const b = R.barraca;
    const k = b && b.of[+v];
    if (!b || !k || b.feitas >= 2) return;
    const tem = R.deck.filter((x) => !x.out && (x.mg || []).length);
    if (!tem.length) return toast('Nenhum goblin seu tem Magia para trocar.');
    S.modal = escolha(
      `Trocar por ${MAG[k].n}: qual Magia sai?`,
      [
        ...tem.flatMap((x) =>
          x.mg!.map((m, i) => ({
            a: 'bruxaEntrega' as const,
            v: `${x.uid}:${i}:${v}`,
            label: `${MAG[m].n} (do ${x.v} ${COR[x.c]})`,
            tone: 'magic' as const,
          })),
        ),
        { a: 'close', v: '', label: 'Voltar', tone: 'ghost' },
      ],
      undefined,
      'A Magia entregue fica com a Bruxa. Se a nova for grande e não couber, sai mais uma.',
    );
    render();
  },
  bruxaEntrega(v = ''): void {
    const [u, i, o] = v.split(':');
    const b = R.barraca;
    const x = R.deck.find((c) => c.uid === u);
    const k = b && b.of[+o];
    if (!b || !x || !x.mg || !k) return;
    const saiu = x.mg[+i];
    x.mg[+i] = k;
    if (x.mgLv) delete x.mgLv[saiu];
    while (slotsUsados(x.mg) > slotsOf(x) && x.mg.length > 1) {
      const j = x.mg.findIndex((m, ix) => ix !== +i);
      x.mg.splice(j, 1);
    }
    b.of.splice(+o, 1);
    b.feitas++;
    conta('bruxa');
    magiaEquipada(k);
    S.modal = null;
    toast(`${MAG[saiu].n} ficou com a Bruxa; ${MAG[k].n} entrou no lugar.`);
    render();
  },
  buyIt(v = ''): void {
    const s = R.shop!.its[+v];
    if (!s || R.coins < s.p) return;
    if (!ehEquip(s.k) && R.items.length >= bolsaCap()) {
      toast('Bolsa cheia. Descarte um item da Bolsa para abrir vaga.');
      return;
    }
    hooks.sfx('coin');
    R.coins -= s.p;
    darItem(s.k);
    if (s.k === 'luneta') R.lunetas = (R.lunetas || 0) + 1;
    R.shop!.its.splice(+v, 1);
    render();
  },
  // joga fora um item da Bolsa (fora da partida), para abrir vaga para outro
  dropIt(v = ''): void {
    if (!R || S.scr === 'mesa' || !R.items[+v]) return;
    const k = R.items.splice(+v, 1)[0];
    toast(`${IT(k).n} ficou para trás.`);
    render();
  },
  remove(v = ''): void {
    if (R.coins < R.shop!.rem || R.deck.filter((g) => !g.out).length <= 10) return;
    const x = R.deck.find((g) => g.uid === v);
    if (!x) return;
    R.coins -= R.shop!.rem;
    x.out = true;
    R.shop!.rem += 2;
    render();
  },
  rest(v = ''): void {
    if (v === 'item') {
      darItem(rollItem(0.15));
      R.coins += 2;
    }
    if (v === 'coins') R.coins += 6;
    toBet();
  },
  quit(): void {
    S.modal = escolha(
      'Desistir da run?',
      [
        { a: 'quitYes', v: '', label: 'Desistir' },
        { a: 'close', v: '', label: 'Voltar', tone: 'ghost' },
      ],
      ['Você leva o ouro como se tivesse perdido.'],
    );
    render();
  },
  quitYes(): void {
    S.modal = null;
    finishRun();
  },
  newSac(v = ''): void {
    const i = M.cards.findIndex((g) => g.id === v);
    if (i < 0 || M.deck.includes(v)) return;
    const g = M.cards.splice(i, 1)[0];
    M.ouro += SACR[g.r];
    placeNew();
    toast(`Sacrificado: +${SACR[g.r]} ouro.`);
    render();
  },
  newDrop(): void {
    R.pendingNew!.shift();
    placeNew();
    render();
  },
  home(): void {
    setR(null);
    S.scr = 'inicio';
    render();
  },

  // ----- loja do início -----
  buyKing(v = ''): void {
    if (M.ouro < 60 || M.reis.includes(+v)) return;
    M.ouro -= 60;
    M.reis.push(+v);
    save();
    render();
  },
  escolherRei(v = ''): void {
    if (!M.reis.includes(+v)) return;
    M.rei = +v;
    save();
    render();
  },
  buyNode(v = ''): void {
    if (!canBuy(v)) return;
    M.ouro -= priceOf(v);
    if (UPS[v]) M.up[v] = (M.up[v] || 0) + 1;
    else M.ks[v] = (M.ks[v] || 0) + 1;
    // o maior número de pontos que você já teve montado (comprar e devolver não conta de novo)
    recorde(
      'arv',
      [...Object.values(M.up), ...Object.values(M.ks)].reduce((a, b) => a + (b || 0), 0),
    );
    save();
    render();
  },
  // fecha o aviso de que as árvores mudaram e o ouro voltou
  vistoDevolvido(): void {
    delete M.devolvido;
    save();
    render();
  },
  // devolve o último nível comprado de um nó, com o ouro de volta, para testar outro caminho
  sellNode(v = ''): void {
    const why = sellBlock(v);
    if (why) {
      toast(why);
      return;
    }
    M.ouro += refundOf(v);
    if (UPS[v]) M.up[v] = (M.up[v] || 0) - 1;
    else M.ks[v] = (M.ks[v] || 0) - 1;
    fitCaps();
    save();
    render();
  },
  // devolve tudo o que dá numa árvore (os ids vêm separados por vírgula), dos galhos para a raiz
  sellTree(v = ''): void {
    if (R) {
      toast('Termine a run antes de devolver pontos.');
      return;
    }
    const ids = v.split(',').filter(Boolean);
    let back = 0,
      moved = true;
    while (moved) {
      moved = false;
      for (const id of ids)
        if (!sellBlock(id)) {
          const r = refundOf(id);
          back += r;
          M.ouro += r;
          if (UPS[id]) M.up[id] -= 1;
          else M.ks[id] -= 1;
          moved = true;
        }
    }
    fitCaps();
    save();
    toast(back ? `${back} de ouro de volta.` : 'Nada para devolver nesta árvore.');
    render();
  },
  treeSel(v = ''): void {
    S.treeSel = v;
    render();
  },
  shopTab(v = ''): void {
    S.shopTab = v as typeof S.shopTab;
    S.treeSel = null;
    render();
  },
  // ----- v25: Feira de pacotes (loja do início) -----
  // v = 'pacote' ou 'pacote:escolha' (cor ou característica)
  feira(v = ''): void {
    const [k, x] = v.split(':');
    const e = abrirFeira(k, x == null || x === '' ? undefined : +x);
    if (e) toast(e);
    else hooks.sfx('pack');
    render();
  },
  feiraMarca(v = ''): void {
    feiraMarca(v);
    render();
  },
  feiraLevar(): void {
    toast(feiraLevar());
    render();
  },
  // ----- v25: Forja de goblins (Baú) -----
  forja1(v = ''): void {
    // v = 'op:valor' para a carta marcada (ferreiro:+1, tinta:2, carimbo:vidro, partir)
    const [op, x] = v.split(':') as ['ferreiro' | 'tinta' | 'partir' | 'carimbo', string];
    const cs = fselCards();
    const e = podeForja(op, cs, op === 'carimbo' ? x : +x);
    if (e) {
      toast(e);
      return;
    }
    const g = cs[0];
    if (op === 'partir') {
      S.modal = escolha(
        `Partir o ${g.v} ${COR[g.c]}`,
        [
          ...Array.from({ length: Math.floor(g.v / 2) }, (_, i) => ({
            a: 'forjaPartir' as const,
            v: `${g.id}:${i + 1}`,
            label: `${i + 1} e ${g.v - i - 1}`,
          })),
          { a: 'close', v: '', label: 'Cancelar', tone: 'ghost' },
        ],
        [
          `Cada metade sai ${g.r ? RAR[g.r - 1] : RAR[0]}, da mesma cor. Magias e carimbo não passam para as metades.`,
        ],
      );
      render();
      return;
    }
    const msg =
      op === 'ferreiro' ? ferreiro(g.id, +x) : op === 'tinta' ? tinta(g.id, +x) : carimbar(g.id, x);
    hooks.sfx('coin');
    toast(msg);
    render();
  },
  forjaPartir(v = ''): void {
    const [id, a] = v.split(':');
    S.modal = null;
    S.fsel = [];
    toast(partir(id, +a));
    render();
  },
  forjaColar(): void {
    const cs = fselCards();
    const e = podeForja('colar', cs);
    if (e) {
      toast(e);
      return;
    }
    toast(colar(S.fsel.slice()));
    S.fsel = [];
    render();
  },
  // ----- v25: Espólio do rival -----
  espolio(v = ''): void {
    const g = S.espolio && S.espolio.opts.find((x) => x.id === v);
    const r = espolioLevar(v);
    if (!r || !g) return;
    if (r === 'troca') {
      S.pending = { kind: 'g', g };
      S.modal = swapModal(g);
    } else if (r === 'espera')
      toast('O baralho está cheio: troque a carta do Espólio por uma sua logo abaixo.');
    else toast(`O ${g.v} ${COR[g.c]} entrou no baralho da run.`);
    render();
  },
  espolioDeixar(): void {
    S.espolio = null;
    render();
  },
  // ----- v25: capa do baralho -----
  capa(v = ''): void {
    if (v && !capaLiberada(v)) return;
    M.capa = v || undefined;
    save();
    toast(v ? `${CAPAS[v].n} escolhida para a próxima run.` : 'Sem capa na próxima run.');
    render();
  },
  buyCmb(v = ''): void {
    const c = COMBOS[v];
    if (M.cmb[v] || M.ouro < c.p) return;
    M.ouro -= c.p;
    M.cmb[v] = 1;
    if (M.cmbEq.length < cmbSlots()) M.cmbEq.push(v);
    save();
    render();
  },
  eqCmb(v = ''): void {
    const i = M.cmbEq.indexOf(v);
    if (i >= 0) M.cmbEq.splice(i, 1);
    else {
      if (M.cmbEq.length >= cmbSlots()) {
        toast(`Só ${cmbSlots()} combos ativos. Tire um antes.`);
        return;
      }
      M.cmbEq.push(v);
    }
    save();
    render();
  },

  // ----- Arsenal -----
  // escolhe um equipável desbloqueado para começar a próxima run
  kitAdd(v = ''): void {
    if (!ehEquip(v) || !desbloqueado(v) || M.kit.includes(v)) return;
    if (M.kit.length >= equipSlots()) {
      toast(
        `Você tem ${equipSlots()} vaga(s) de equipável. O Cinto de Ferramentas, na árvore do Reino, dá mais.`,
      );
      return;
    }
    M.kit.push(v);
    save();
    render();
  },
  kitDel(v = ''): void {
    const i = M.kit.indexOf(v);
    if (i >= 0) M.kit.splice(i, 1);
    save();
    render();
  },
  // forja: o item passa a aparecer (ou, se equipável, a começar a run) um nível acima
  forja(v = ''): void {
    const b = ib(v);
    const f = (M.forja ||= {});
    const l = f[b] || 1;
    if (!desbloqueado(b) || !ITEMS[b].lv || l >= ITEMS[b].lv!.length) return;
    const c = FORJA[l];
    if (M.ouro < c) {
      toast(`A forja custa ${c} ouro.`);
      return;
    }
    M.ouro -= c;
    f[b] = l + 1;
    conta('forja');
    save();
    toast(`${IT(`${b}:${l + 1}`).n} forjado.`);
    render();
  },

  // ----- Mochila e baralho -----
  toggleDeck(v = ''): void {
    const i = M.deck.indexOf(v);
    if (i >= 0) {
      if (mochUsed() >= mochCap()) {
        toast('Mochila cheia: funda ou sacrifique cartas antes.');
        return;
      }
      M.deck.splice(i, 1);
    } else if (M.deck.length < deckLimit()) M.deck.push(v);
    else toast(`Baralho no limite de ${deckLimit()}.`);
    save();
    render();
  },
  multi(): void {
    S.multi = !S.multi;
    S.msel = [];
    render();
  },
  msel(v = ''): void {
    hooks.sfx('tick');
    const i = S.msel.indexOf(v);
    if (i >= 0) S.msel.splice(i, 1);
    else S.msel.push(v);
    render();
  },
  mAll(): void {
    const inD = new Set(M.deck);
    S.msel = M.cards.filter((g) => !inD.has(g.id)).map((g) => g.id);
    render();
  },
  mMove(v = ''): void {
    const ms = S.msel;
    let moved = 0,
      skip = 0;
    if (v === 'moch') {
      for (const id of ms) {
        const i = M.deck.indexOf(id);
        if (i < 0) continue;
        if (mochUsed() >= mochCap()) {
          skip++;
          continue;
        }
        M.deck.splice(i, 1);
        moved++;
      }
    } else {
      for (const id of ms) {
        if (M.deck.includes(id)) continue;
        if (M.deck.length >= deckLimit()) {
          skip++;
          continue;
        }
        M.deck.push(id);
        moved++;
      }
    }
    S.msel = [];
    save();
    toast(`${moved} carta(s) movida(s)${skip ? `; ${skip} não couberam` : ''}.`);
    render();
  },
  fsel(v = ''): void {
    const i = S.fsel.indexOf(v);
    if (i >= 0) S.fsel.splice(i, 1);
    else S.fsel.push(v);
    render();
  },
  fuse(): void {
    const cs = fselCards();
    if (cs.length < 2) return;
    if (new Set(cs.map((g) => g.r)).size > 1) {
      toast('Só dá para fundir cartas da mesma raridade.');
      return;
    }
    const v = Math.ceil(cs.reduce((s, g) => s + g.v, 0) / cs.length);
    const r = cs[0].r;
    const up = cs.length >= 5;
    S.modal = escolha(
      `Fundir ${cs.length} cartas`,
      [
        ...COR.map((c, i) => ({ a: 'fuseGo' as const, v: String(i), label: c, color: i })),
        { a: 'close', v: '', label: 'Cancelar', tone: 'ghost' },
      ],
      [
        `Resultado: goblin ${v}, ${up && r < 4 ? `${RAR[r + 1]} (subiu de raridade)` : RAR[r] + (up && r === 4 ? ' com 1 característica a mais' : '')}. Escolha o território:`,
      ],
    );
    render();
  },
  fuseGo(v = ''): void {
    const cs = fselCards();
    const val = Math.ceil(cs.reduce((s, g) => s + g.v, 0) / cs.length);
    const r = cs[0].r;
    const up = cs.length >= 5;
    const g = mkCard(val, +v, up && r < 4 ? r + 1 : r);
    if (up && r === 4) g.xt |= extraTrait(g);
    const wasDeck = cs.some((c) => M.deck.includes(c.id));
    cs.forEach((c) => {
      M.cards.splice(M.cards.indexOf(c), 1);
      M.deck = M.deck.filter((id) => id !== c.id);
      delete M.equip[c.id];
    });
    M.cards.push(g);
    if (wasDeck && M.deck.length < deckLimit()) M.deck.push(g.id);
    S.fsel = [];
    S.modal = null;
    save();
    toast(`Fusão: ${g.v} ${COR[g.c]} ${RAR[g.r]}.`);
    render();
  },
  sacrifice(): void {
    const cs = fselCards();
    if (!cs.length) return;
    if (M.cards.length - cs.length < 10) {
      toast('Fique com pelo menos 10 goblins.');
      return;
    }
    let gold = 0;
    cs.forEach((c) => {
      gold += SACR[c.r];
      M.cards.splice(M.cards.indexOf(c), 1);
      M.deck = M.deck.filter((id) => id !== c.id);
      delete M.equip[c.id];
    });
    M.ouro += gold;
    S.fsel = [];
    save();
    toast(`Sacrifício: +${gold} ouro.`);
    render();
  },
  cardInfo(v = ''): void {
    const g = M.cards.find((x) => x.id === v);
    if (!g) return;
    S.modal = {
      kind: 'carta',
      t: `${g.v} ${COR[g.c]} · ${RAR[g.r]}`,
      cardId: g.id,
      choices: [
        {
          a: 'molde',
          v: g.id,
          label: 'Fazer cópia Básica · 12 ouro',
          tone: 'magic',
          off: !(M.ouro >= 12 && mochUsed() < mochCap()),
        },
        { a: 'close', v: '', label: 'Fechar', tone: 'ghost' },
      ],
    };
    render();
  },
  molde(v = ''): void {
    const g = M.cards.find((x) => x.id === v);
    if (!g || M.ouro < 12) return;
    if (mochUsed() >= mochCap()) {
      toast('Mochila cheia.');
      return;
    }
    M.ouro -= 12;
    const c = mkCard(g.v, g.c, 0);
    M.cards.push(c);
    save();
    S.modal = null;
    toast(`Cópia feita: ${c.v} ${COR[c.c]} Básica na Mochila.`);
    render();
  },

  // ----- Magias antes da run -----
  equipPick(v = ''): void {
    const g = M.cards.find((x) => x.id === v);
    if (!g || !slotsOf(g)) return;
    equipModal(g.id);
    render();
  },
  equip(v = ''): void {
    const [id, k] = v.split(':');
    const g = M.cards.find((x) => x.id === id);
    if (!g) return;
    const eq = (M.equip[id] = M.equip[id] || []);
    if (eq.length >= slotsOf(g) || galFree(k) <= 0) return;
    eq.push(k);
    save();
    A.equipPick(id);
  },
  unequip(v = ''): void {
    const [id, i] = v.split(':');
    M.equip[id].splice(+i, 1);
    save();
    A.equipPick(id);
  },
  clearEquip(): void {
    M.equip = {};
    save();
    render();
  },
  savePreset(v = ''): void {
    const i = +v;
    M.presets[i] = { name: `Predefinição ${i + 1}`, equip: JSON.parse(JSON.stringify(M.equip)) };
    save();
    toast(`Predefinição ${i + 1} salva.`);
    render();
  },
  loadPreset(v = ''): void {
    const p = M.presets[+v];
    if (!p) return;
    M.equip = JSON.parse(JSON.stringify(p.equip));
    cleanEquip();
    toast('Predefinição carregada (o que faltava na Galeria ou no baralho ficou de fora).');
    render();
  },

  // ----- janelas de informação e ajustes -----
  rules(): void {
    S.modal = {
      kind: 'regras',
      t: 'Como jogar',
      choices: [{ a: 'close', v: '', label: 'Entendi' }],
    };
    render();
  },
  som(): void {
    M.som = M.som === false;
    save();
    render();
    hooks.sfx('tick');
  },
  reset(): void {
    S.modal = escolha(
      'Apagar progresso?',
      [
        { a: 'resetYes', v: '', label: 'Apagar tudo' },
        { a: 'close', v: '', label: 'Voltar', tone: 'ghost' },
      ],
      ['Some o ouro, a Mochila, a Galeria, os reis e as melhorias.'],
    );
    render();
  },
  resetYes(): void {
    setM(fresh());
    save();
    setS(freshFlow());
    setR(null);
    render();
  },
};

export type ActName = keyof typeof A;

const fselCards = () => S.fsel.map((id) => M.cards.find((g) => g.id === id)).filter((g) => !!g);
