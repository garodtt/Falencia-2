// A run: começo, aposta antes de cada partida, trilha entre partidas (loja, evento,
// acampamento), troca de cartas ganhas e o fim (ouro, folheto de cordel).
import { capaLiberada, capaOk } from './baralho.ts';
import { COR, LUNETAS, OURO_COBRE_MAX, OURO_COBRE_VITORIA, RAR } from './data/base.ts';
import { IT, ITEMS, ehEquip, ib, ilv, itemTxt } from './data/itens.ts';
import { MAG } from './data/magias.ts';
import { KINGS, isQueen } from './data/reis.ts';
import { deckOf, newMonsters, rollItem, rollMagia, slotsOf } from './cards.ts';
import { mkPack } from './match.ts';
import { KSK, TSK, UPS } from './data/arvores.ts';
import { bolsaCap, equipSlots, fxSum, ks, lvOf, mochCap, mochUsed, tl, xpRei } from './meta.ts';
import { cleanKit, misCheck } from './missoes.ts';
import { pick, rnd, uid } from './rng.ts';
import { buildRival, rivalFor, sortearChefes } from './rival.ts';
import { conta, itemUsado, novo, recorde } from './conquistas.ts';
import { efValor } from './arvoreFx.ts';
import { calcular } from './efeitos.ts';
import { M, R, S, VERSAO, hooks, render, save, setR, toast } from './state.ts';
import type { ResumoRun } from './state.ts';
import type { Card, GoldParts, Modal, Run } from './types.ts';

// entrega um item ganho: equipável vai para uma vaga (com as vagas cheias, abre a troca); os
// outros vão para a Bolsa, se couber
export function darItem(k: string): 'bolsa' | 'equip' | 'troca' | 'cheia' {
  novo(ehEquip(k) ? 'equip' : 'item');
  if (ehEquip(k)) {
    if (R.equip.length < equipSlots()) {
      R.equip.push(k);
      itemUsado(k);
      return 'equip';
    }
    R.equipNovo = k;
    S.modal = {
      kind: 'escolha',
      t: 'Vagas de equipável cheias',
      text: [`${IT(k).n}: ${itemTxt(k)}`, 'Qual equipável sai para ele entrar?'],
      choices: [
        ...R.equip.map((x, i) => ({
          a: 'trocaEquip' as const,
          v: String(i),
          label: `Tirar ${IT(x).n}`,
        })),
        { a: 'trocaEquip' as const, v: 'nao', label: `Deixar ${IT(k).n}`, tone: 'ghost' as const },
      ],
    };
    return 'troca';
  }
  if (R.items.length >= bolsaCap()) return 'cheia';
  R.items.push(k);
  return 'bolsa';
}

export function startRun() {
  if (M.runs >= 1) novo('galeria');
  const deck = deckOf();
  if (deck.length < 10) {
    toast('Monte um baralho com pelo menos 10 goblins na Mochila.');
    return;
  }
  M.runs++;
  save();
  cleanKit();
  // v17: a Bolsa começa vazia (só os itens da Bolsa de viagem); os equipáveis escolhidos no Arsenal
  // vão para as vagas, no nível da forja
  const ini: string[] = [];
  for (let i = 0; i < (M.up.bolsaIni || 0) && ini.length < bolsaCap(); i++)
    ini.push(rollItem(0.15, true));
  // v22: o Ferreiro (árvores) faz os equipáveis começarem 1 nível acima
  const mais = efValor('equipNivel') ? 1 : 0;
  const equip = M.kit.map((k) => {
    const l = Math.min(((M.forja || {})[k] || 1) + mais, (ITEMS[k].lv || [k]).length);
    return l > 1 ? `${k}:${l}` : k;
  });
  // o resto da run (rival, aposta, mão...) entra em prepMatch e startMatch
  const run: Partial<Run> = {
    n: 1,
    wins: 0,
    bosses: 0,
    coins: 5 * (M.up.carteira || 0) + (ks('do_magn') ? 15 : 0) + fxSum('cobreIni'),
    items: ini,
    deck: deck.map((g) => ({ ...g, uid: uid(), own: 1, mg: (M.equip[g.id] || []).slice() })),
    log: [],
    mons: newMonsters(),
    won: [],
    unlocked: [],
    mono: new Set(deck.map((g) => g.c)).size === 1,
    nextHand: 0,
    discTot: 0,
    lunetas: 0,
    equip,
    fxRodada: [],
    ordemChefes: sortearChefes(),
    xpIni: xpRei(M.rei!),
    // v25: a capa escolhida vale se estiver liberada e o baralho cumprir a condição
    capa: M.capa && capaLiberada(M.capa) && capaOk(M.capa, deck) ? M.capa : null,
  };
  setR(run as Run);
  S.scr = 'aposta';
  prepMatch();
  render();
}

export function prepMatch() {
  R.rv = buildRival(R.n);
  R.reward = 4 + R.n + (R.rv.boss ? 6 * R.rv.boss : 0);
  R.maxBet = 2 + Math.floor(R.n / 2) + (R.rv.boss ? 3 : 0) + (ks('do_comp') ? 3 : 0);
  R.bet = { v: 0, c: {} };
}

// paradas da trilha: depois das partidas 2 e 4 de cada bloco de 5
export const isStop = (won: number) => won % 5 === 2 || won % 5 === 4;
// o próximo chefe (null se a partida atual já é de chefe)
export function nextBoss() {
  const nb = Math.ceil(R.n / 5) * 5;
  return nb === R.n ? null : { n: nb, b: rivalFor(nb) };
}

export function toBet() {
  prepMatch();
  S.scr = 'aposta';
  render();
}

export const itemPrice = (k: string) => Math.ceil(IT(k).p * (1 + 0.5 * (ilv(k) - 1)));
// Nota Promissória: na loja, o agiota cobra antes de tudo. Faltando cobre, leva o item mais caro da
// Bolsa; sem item, 1 goblin do baralho até o fim da run.
export function cobrarDivida(): string | null {
  const d = R.divida || 0;
  if (!d) return null;
  R.divida = 0;
  if (R.coins >= d) {
    R.coins -= d;
    return `O agiota cobrou a Nota Promissória: −${d} cobres.`;
  }
  R.coins = 0;
  if (R.items.length) {
    let i = 0;
    R.items.forEach((x, j) => {
      if ((ITEMS[ib(x)]?.p || 0) > (ITEMS[ib(R.items[i])]?.p || 0)) i = j;
    });
    const k = R.items.splice(i, 1)[0];
    return `Faltou cobre para a Nota Promissória: o agiota levou ${IT(k).n}.`;
  }
  const pool = R.deck.filter((g) => !g.out);
  if (pool.length > 10) {
    const g = pick(pool);
    g.out = true;
    return `Faltou cobre para a Nota Promissória: o agiota levou o ${g.v} ${COR[g.c]} até o fim da run.`;
  }
  return 'Faltou cobre para a Nota Promissória, mas o agiota não achou nada para levar.';
}

export function mkShop() {
  const divida = cobrarDivida();
  if (divida) {
    R.log.unshift(divida);
    toast(divida);
  }
  const disc =
    (M.rei === 3 ? 0.8 : 1) * (1 - 0.1 * (M.up.desconto || 0)) * (tl('y_contra') ? 0.6 : 1);
  const rareP = Math.min(0.75, 0.1 + 0.02 * R.n + (M.up.merc ? 0.25 : 0));
  const its: { k: string; p: number; free?: number }[] = [];
  const nI = 4 + (M.up.merc ? 1 : 0) + (ks('do_mercd') ? 2 : 0);
  for (let i = 0; i < nI; i++) {
    const k = rollItem(i === 0 && ks('do_mercd') ? 1 : rareP);
    its.push({
      k,
      p: Math.max(1, calcular('precoLoja', { lado: 'me' }, Math.ceil(itemPrice(k) * disc))),
    });
  }
  const ml = tl('y_merc');
  if (ml) its.unshift({ k: rollItem(ml === 1 ? 0 : ml === 2 ? 0.5 : 1), p: 0, free: 1 });
  // a Luneta (espiar) só se compra aqui: uma por loja, até LUNETAS na run
  if ((R.lunetas || 0) < LUNETAS)
    its.push({ k: 'luneta', p: Math.max(1, Math.ceil(itemPrice('luneta') * disc)) });
  return { its, rem: Math.ceil(4 * Math.min(1, disc + 0.2)) };
}

export function doEvent() {
  const e = rnd(5);
  if (e === 0) {
    R.coins += 5;
    return 'Taverna dos Afogados: você ganhou 5 cobres numa queda de braço.';
  }
  if (e === 1) {
    S.pack = mkPack(R.n, 0);
    return 'Você encontrou um pacote esquecido na beira da estrada.';
  }
  if (e === 2) {
    const pool = R.deck.filter((g) => !g.out);
    if (pool.length > 10) {
      const g = pick(pool);
      g.out = true;
      return `Ladrões na estrada! Você perdeu o ${g.v} ${COR[g.c]} até o fim da run.`;
    }
    return 'Ladrões na estrada, mas você correu mais rápido.';
  }
  if (e === 3) {
    const k = rollItem(0.25);
    if (darItem(k) !== 'cheia') return `Baú abandonado: ${IT(k).n}.`;
    R.coins += 3;
    return 'Baú abandonado com 3 cobres.';
  }
  if (R.coins >= 4) {
    if (Math.random() < 0.5) {
      R.coins += 4;
      return 'Dados viciados: você apostou 4 e dobrou.';
    }
    R.coins -= 4;
    return 'Dados viciados: você apostou 4 e perdeu.';
  }
  return 'Um goblin oferece dados, mas você não tem 4 cobres.';
}

// o ouro do fim da run e a conta dele (cada parte aparece no folheto do fim)
export function goldOf(): { parts: GoldParts; gain: number } {
  // v16.1: cobres que sobram valem 1 de ouro a cada 4, até 100 (antes era 1 por 1, sem teto, e
  // uma run longa rendia milhares de ouro)
  // v23.1: e até 3 por partida vencida, para quem perde cedo não sair com muito ouro
  const c = Math.min(OURO_COBRE_MAX, OURO_COBRE_VITORIA * R.wins, Math.floor(R.coins / 4));
  const parts: GoldParts = {
    v: R.victory ? 150 : 0,
    c,
    d: M.rei === 3 ? Math.min(c, 30) : 0,
    w: 6 * R.wins,
    b: 20 * R.bosses,
    m: Math.round((0.1 * (M.up.tesouro || 0) + (tl('y_cofre') ? 0.5 : 0)) * 100),
    h: calcular('ouroFim', { lado: 'me' }, 0),
  };
  const gain = Math.round(
    (parts.v + parts.c + parts.d + parts.w + parts.b + (parts.h || 0)) * (1 + parts.m / 100),
  );
  return { parts, gain };
}

// o que vai para o registro anônimo das runs
function resumoRun(gain: number): ResumoRun {
  const soma = (ids: string[]) => ids.reduce((a, id) => a + lvOf(id), 0);
  const cor = KINGS[M.rei!].cor;
  return {
    versao: VERSAO,
    rei: M.rei!,
    venceuJornada: !!R.victory,
    partidasVencidas: R.wins,
    ultimaPartida: R.n,
    chefes: R.bosses,
    ouroGanho: gain,
    perdeuPara: R.victory ? null : R.rv?.n || null,
    baralho: R.deck.length,
    pontosRei: soma(Object.keys(KSK).filter((x) => KSK[x].k === M.rei)),
    pontosTerritorio: soma(Object.keys(TSK).filter((x) => TSK[x].c === cor)),
    pontosReino: soma(Object.keys(UPS)),
    combos: M.cmbEq.slice(),
    runsAntes: M.runs || 0,
  };
}

export function finishRun() {
  const { parts, gain } = goldOf();
  R.goldParts = parts;
  M.ouro += gain;
  M.best = Math.max(M.best, R.wins);
  R.gain = gain;
  if (M.rei != null) recorde(`best_${M.rei}`, R.wins);
  conta('ouro', gain);
  novo('fimrun');
  misCheck({});
  hooks.fimRun(resumoRun(gain));
  R.pendingNew = R.won.slice();
  R.won = [];
  placeNew();
  R.verso = versos();
  S.scr = 'fim';
  S.pack = null;
  S.espolio = null;
  save();
  render();
}

// goblins ganhos na run vão para a Mochila enquanto houver vaga
export function placeNew() {
  while (R.pendingNew!.length && mochUsed() < mochCap()) {
    const g = R.pendingNew!.shift()!;
    M.cards.push({ ...g, id: uid() });
  }
  save();
}

// ---------- janelas de troca ----------

export function swapModal(g: Card): Modal {
  return {
    kind: 'escolha',
    t: `Pegar o ${g.v} ${COR[g.c]} (${RAR[g.r]})?`,
    text: [
      'Para entrar no baralho da run, escolha um goblin para sair. Ele vai para a Mochila e fica fora até o fim da run. O goblin novo é seu e vai para a Mochila no fim da run.',
    ],
    choices: [
      ...R.deck
        .filter((x) => !x.out && !x.tmp)
        .map((x) => ({ a: 'swapOut' as const, v: x.uid!, card: x })),
      { a: 'swapNo', v: '', label: 'Não pegar', tone: 'ghost' },
    ],
  };
}
export function equipRunModal(k: string): Modal {
  const cards = R.deck.filter((x) => !x.out && slotsOf(x) > 0);
  return {
    kind: 'escolha',
    t: `Magia ${MAG[k].n}: equipar`,
    text: [
      `${MAG[k].t} Escolha um goblin com slot livre, ou um cheio para substituir uma Magia (a que sai volta para a Galeria).`,
    ],
    note: cards.length ? undefined : 'Nenhum goblin do baralho tem slot.',
    choices: [
      ...cards.map((x) => ({ a: 'equipRun' as const, v: x.uid!, card: x })),
      { a: 'equipKeep', v: '', label: 'Só guardar na Galeria', tone: 'ghost' },
    ],
  };
}

// v20: Barraca da Bruxa: 3 Magias à venda (ou para trocar por uma sua); até 2 negócios por visita
export function barraca() {
  const of: string[] = [];
  for (let i = 0; i < 3; i++) {
    const r = Math.min(4, rnd(3) + (R.n >= 20 ? 1 : 0) + (Math.random() < 0.1 ? 1 : 0));
    let k = rollMagia(r);
    for (let t = 0; t < 5 && of.includes(k); t++) k = rollMagia(r);
    of.push(k);
  }
  return { of, feitas: 0 };
}
export const precoBruxa = (k: string) => calcular('precoBruxa', { lado: 'me' }, 6 + 4 * MAG[k].r);

// ---------- o folheto de cordel do fim da run ----------

export function versos() {
  const kg = KINGS[M.rei!];
  const fem = isQueen(kg);
  const a = fem ? 'da' : 'do',
    f = fem ? 'falida' : 'falido',
    el = fem ? 'dela' : 'dele';
  const nome = kg.nome,
    rv = R.rv ? R.rv.n : 'o rival',
    w = R.wins,
    n = R.n;
  if (R.victory)
    return {
      t: `A vitória ${a} ${nome} no Trono`,
      v: [
        'Acabou-se a grande peleja,',
        'o Trono enfim caiu;',
        `${nome} venceu ${w} vezes`,
        'e o Rei Falido sumiu;',
        'as Terras distantes são ' + el,
        'do jeito que ninguém viu.',
      ],
    };
  const T = [
    [
      'Vou contar uma peleja',
      `${a} ${nome} sem vintém,`,
      `que derrubou ${w} rival${w === 1 ? '' : 'es'}`,
      'e não parou por ninguém,',
      `até que na partida ${n}`,
      'faliu e ficou sem ninguém.',
    ],
    [
      'No reino dos goblins pobres',
      `${nome} jogou com fé;`,
      'cravou, roubou e apostou,',
      'lutou de cabeça em pé,',
      `mas ${rv}, na partida ${n},`,
      'levou até o seu boné.',
    ],
    [
      'Quem aposta contra o monstro',
      'precisa ter coração;',
      `${nome} venceu ${w} vez${w === 1 ? '' : 'es'}`,
      'com cobre na palma da mão,',
      `mas caiu na partida ${n},`,
      `${f}, sem um tostão.`,
    ],
  ];
  return { t: `A peleja ${a} ${nome} contra ${rv}`, v: T[(M.runs + n) % T.length] };
}
