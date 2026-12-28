// O que as Magias novas (v20) fazem, como efeitos com gatilho (efeitos.ts).
// As de valor (calc soma, margem...) leem os goblins da jogada em c.cartas e valem para os dois
// lados (o rival também tem goblins com Magia). As de gatilho (venceu, perdeu, descartou...) e as de
// mão leem a sua jogada (R.play) e a sua mão (R.hand).
import { COR } from './data/base.ts';
import { IT } from './data/itens.ts';
import { MAG } from './data/magias.ts';
import { hasM, rollItem } from './cards.ts';
import type { Contexto, Efeito, Lado } from './efeitos.ts';
import { calcular, registrarFonte } from './efeitos.ts';
import { conta } from './conquistas.ts';
import { darItem } from './run.ts';
import { rnd } from './rng.ts';
import { R } from './state.ts';
import type { Card } from './types.ts';

const log = (t: string) => R.log.unshift(t);
const lv = (g: Card, k: string) => (g.mgLv && g.mgLv[k]) || 1;
const cr = (g: Card, k: string) => (g.cresce && g.cresce[k]) || 0;
const outra = (l: Lado) => (l === 'me' ? R.rvPlay : R.play) || [];
const minhaMao = (l: Lado) => (l === 'me' ? R.hand : R.rv && R.rv.hand) || [];
const comM = (cs: Card[] | undefined, k: string) => (cs || []).filter((g) => hasM(g, k));
const jogo = () => R.play || [];
const cresce = (g: Card, k: string, d: number, max: number) => {
  g.cresce = g.cresce || {};
  const antes = g.cresce[k] || 0;
  d = calcular('cresce', { lado: 'me' }, d);
  g.cresce[k] = max ? Math.min(max, antes + d) : antes + d;
  if (g.cresce[k] !== antes) conta('cresc');
  return g.cresce[k] !== antes;
};
// valor "de rodada" do Dado Viciado: o mesmo durante a rodada inteira (o cálculo tem que ser puro)
const dado = (g: Card) => {
  let h = R.n * 131 + R.round * 31;
  for (const ch of g.uid || g.id) h = (h * 33 + ch.charCodeAt(0)) % 1000003;
  return 1 + (h % 20);
};

// quanto cada goblin com Magia nova soma ao próprio valor (ou à jogada) nesta jogada
function bonusSoma(c: Contexto): number {
  const cs = c.cartas || [];
  if (!cs.length) return 0;
  const l = c.lado;
  let b = 0;
  const maior = Math.max(...cs.map((g) => g.v));
  for (const g of cs) {
    for (const k of g.mg || []) {
      if (!MAG[k] || !MAG[k].fx) continue;
      switch (k) {
        case 'crescente':
        case 'fome':
        case 'veterano':
        case 'gigante':
          b += cr(g, k);
          break;
        case 'semente':
          b += cr(g, k) - 2;
          break;
        case 'espelhoq': {
          const o = outra(l);
          if (o.length) b += Math.max(...o.map((x) => x.v)) - g.v;
          break;
        }
        case 'avesso':
          b += 21 - 2 * g.v;
          break;
        case 'dado':
          b += dado(g) - g.v;
          break;
        case 'metamorfo':
          if (cs.length > 1) b += maior - g.v;
          break;
        case 'colosso':
          b += 20 - g.v;
          break;
        case 'dobradinha':
          if (cs.some((x) => x !== g && x.v === g.v)) b += 2 * g.v;
          break;
        case 'egoista':
          b += g.v - cs.filter((x) => x !== g).reduce((a, x) => a + x.v, 0);
          break;
      }
    }
  }
  // Magias da outra jogada que tiram da sua soma
  for (const g of outra(l)) {
    if (hasM(g, 'pedra')) b -= cs.length * lv(g, 'pedra');
    if (hasM(g, 'tempestade')) b -= 2;
  }
  if (outra(l).some((g) => hasM(g, 'tropeco'))) b -= Math.ceil(maior / 2);
  return b;
}

// v23.2: as Magias de bônus fixo (+N) viraram ±N: o jogo usa +N ou −N, o que deixar mais perto
// do alvo (calc 'flex', resolvido em rules.ts)
function flexSoma(c: Contexto): number {
  const cs = c.cartas || [];
  if (!cs.length) return 0;
  const l = c.lado;
  let b = 0;
  const nCaos = R.chaos ? 1 : 0;
  const maior = Math.max(...cs.map((g) => g.v));
  for (const g of cs) {
    for (const k of g.mg || []) {
      if (!MAG[k] || !MAG[k].fx) continue;
      const L = lv(g, k);
      switch (k) {
        case 'saideira':
          if (l === 'me' && R.hand.length === 0) b += 5;
          break;
        case 'gemeas':
          if (comM(cs, 'gemeas').length > 1) b += 3 * L;
          break;
        case 'trinca':
          if (cs.length >= 3 && cs.every((x) => x.c === g.c)) b += 4;
          break;
        case 'escadinha': {
          const vs = cs.map((x) => x.v).sort((a, z) => a - z);
          if (vs.length > 1 && vs.every((v, i) => i === 0 || v === vs[i - 1] + 1)) b += 3;
          break;
        }
        case 'contraste':
          if (cs.length > 1 && new Set(cs.map((x) => x.c)).size === cs.length) b += 3;
          break;
        case 'tempestade':
          b += 4;
          break;
        case 'firme':
          if (g.v === maior) b += 2 * L;
          break;
        case 'sanguefrio':
          if (minhaMao(l).length > minhaMao(l === 'me' ? 'rv' : 'me').length) b += 2 * L;
          break;
        case 'cabecudo':
          if (minhaMao(l).length < minhaMao(l === 'me' ? 'rv' : 'me').length) b += 2 * L;
          break;
        case 'noturno':
          if (nCaos) b += 2 * L;
          break;
        case 'diurno':
          if (!nCaos) b += 2 * L;
          break;
        case 'cacula':
          if (g.v <= 5) b += 3 * L;
          break;
        case 'barrigudo':
          if (l === 'me') b += Math.min(4, Math.floor(R.coins / 10));
          break;
        case 'tesoureiro':
          if (l === 'me' && R.items.length >= 3) b += 3;
          break;
        case 'nomade':
          if (!((R.mon && R.mon.ts) || []).includes(g.c)) b += 2 * L;
          break;
        case 'cacachefe':
          if (l === 'me' && R.rv.boss) b += 3 * L;
          break;
        case 'duelista':
          if (outra(l).length === cs.length) b += 3;
          break;
        case 'contador':
          b += Math.min(4, Math.max(0, R.round - 1));
          break;
        case 'pacto':
          b += 5;
          break;
        case 'ganancia':
        case 'fragil':
          b += 4;
          break;
        case 'barulhento':
          b += 3;
          break;
        case 'coroa':
          b += 5;
          break;
      }
    }
  }
  // Mascote na mão: toda jogada ganha ±1 (até ±2)
  if (l === 'me') b += Math.min(2, comM(R.hand, 'mascote').length);
  return b;
}

const MAGIAS: Efeito = {
  id: 'magias',
  nome: 'Magias',
  dono: 'mesa',
  calc: {
    soma: (c, b) => b + bonusSoma(c),
    flex: (c, b) => b + flexSoma(c),
    margem: (c, b) => {
      if (outra(c.lado).some((g) => hasM(g, 'confusao'))) return 0;
      if ((c.cartas || []).some((g) => hasM(g, 'coroa'))) return Math.max(b, 1);
      return b;
    },
    rvMaxJogar: (_c, b) => (jogo().some((g) => hasM(g, 'intimida')) ? Math.min(b, 2) : b),
    roubo: (c, b) =>
      c.lado === 'rv' && jogo().some((g) => hasM(g, 'reflexo')) ? Math.max(0, b - 2) : b,
    semItens: (c, b) =>
      c.lado === 'rv' && R.ph === 'acordado' && jogo().some((g) => hasM(g, 'medo')) ? 1 : b,
    mao: (c, b) =>
      c.lado === 'me'
        ? b + Math.min(2, (R.deck || []).filter((g) => !g.out && hasM(g, 'reserva')).length)
        : b,
  },
  resultado: (r) =>
    r.win === 'rv' && r.exact && jogo().some((g) => hasM(g, 'bichopapao'))
      ? { ...r, exact: false, txt: r.txt + 'Bicho-Papão: o rival acertou, mas não cravou. ' }
      : r,
  quando: {
    jogou: () => {
      // Barulhento: o rival espia; Ganância: custa 1 cobre por goblin com ela
      if (R.play.some((g) => hasM(g, 'barulhento')) && R.chaos !== 'nevoa') {
        R.rvUse.peek = true;
        log('Barulhento: o rival ouviu e espiou o monstro.');
      }
      const gan = comM(R.play, 'ganancia').length;
      if (gan) {
        const p = Math.min(gan, R.coins);
        R.coins -= p;
        log(`Ganância: você pagou ${p} cobre(s).`);
      }
      for (const g of comM(R.play, 'estrategista'))
        if (!(g.usou && g.usou.estrategista === R.n)) {
          g.usou = { ...g.usou, estrategista: R.n };
          R.disc++;
          log('Estrategista: +1 descarte nesta partida.');
        }
      // Semente e Gigante Adormecido crescem quando jogados
      for (const g of R.play) {
        if (hasM(g, 'semente')) cresce(g, 'semente', 1, 5);
        if (hasM(g, 'gigante')) cresce(g, 'gigante', 1, 0);
      }
    },
    venceu: (c) => {
      if (c.lado !== 'me') return;
      for (const g of R.play) {
        if (hasM(g, 'brasaviva')) {
          const n = 2 * lv(g, 'brasaviva');
          R.coins += n;
          log(`Brasa Viva: +${n} cobres.`);
        }
        if (hasM(g, 'crescente') && cresce(g, 'crescente', 1, 5))
          log(`Crescente: o ${g.v} ${COR[g.c]} cresceu (+${cr(g, 'crescente')}).`);
        if (hasM(g, 'agouro') && R.rv.items.length) {
          const x = R.rv.items.splice(rnd(R.rv.items.length), 1)[0];
          log(`Mau Agouro: o rival perdeu ${IT(x).n}.`);
        }
        if (hasM(g, 'midas')) {
          R.coins += 5;
          log('Toque de Midas: +5 cobres.');
          if (c.exato) {
            const k = rollItem(0.2, true);
            if (darItem(k) !== 'cheia') log(`Toque de Midas: ${IT(k).n}.`);
          }
        }
      }
    },
    cravou: (c) => {
      if (c.lado !== 'me') return;
      for (const g of R.play)
        if (hasM(g, 'fome') && cresce(g, 'fome', 2, 6))
          log(`Fome de Monstro: o ${g.v} ${COR[g.c]} cresceu (+${cr(g, 'fome')}).`);
    },
    perdeu: (c) => {
      if (c.lado !== 'me') return;
      for (const g of R.play) {
        if (hasM(g, 'troco')) {
          const n = 3 * lv(g, 'troco');
          R.coins += n;
          log(`Troco: +${n} cobres.`);
        }
        if (hasM(g, 'pacto') && R.hand.length > 1) {
          R.grave.push(R.hand.splice(rnd(R.hand.length), 1)[0]);
          log('Pacto de Sangue: você perdeu 1 carta a mais.');
        }
        if (hasM(g, 'fragil') && R.grave.includes(g)) {
          R.grave.splice(R.grave.indexOf(g), 1);
          const d = R.deck.find((x) => x.uid === g.uid);
          if (d) d.out = true;
          log(`Frágil: o ${g.v} ${COR[g.c]} saiu da run.`);
        }
        if (hasM(g, 'herdeiro')) {
          const outros = R.grave.filter((x) => x !== g);
          if (outros.length) {
            const h = outros[rnd(outros.length)];
            R.grave.splice(R.grave.indexOf(h), 1);
            R.hand.push(h);
            log(`Herdeiro: o ${h.v} ${COR[h.c]} voltou do cemitério.`);
          }
        }
      }
      // Fênix: volta para a mão (uma vez por partida)
      for (const g of R.grave.filter((x) => hasM(x, 'fenix')))
        if (!(g.usou && g.usou.fenix === R.n)) {
          g.usou = { ...g.usou, fenix: R.n };
          R.grave.splice(R.grave.indexOf(g), 1);
          R.hand.push(g);
          log('Fênix: voltou das cinzas para a mão.');
        }
    },
    fimRodada: () => {
      const n = Math.min(comM(R.play, 'chamariz').length, R.pile.length);
      if (n) {
        R.hand.push(...R.pile.splice(0, n));
        log(`Chamariz: você comprou ${n} carta(s).`);
      }
    },
    inicioRodada: () => {
      if (R.hand.some((g) => hasM(g, 'vidente')))
        log(
          `Vidente: o monstro é ${R.mon.v > 25 ? 'maior' : R.mon.v < 25 ? 'menor' : 'igual a'} 25.`,
        );
      if (R.hand.some((g) => hasM(g, 'sonar')))
        log(`Sonar: o monstro está na casa dos ${Math.floor(R.mon.v / 10) * 10}.`);
      if (R.hand.some((g) => hasM(g, 'olhodelince')))
        log(`Olho de Lince: o monstro é ${R.mon.v % 2 ? 'ímpar' : 'par'}.`);
      if (R.hand.some((g) => hasM(g, 'rastreador')) && R.mons.length) {
        const p = R.mons[R.mons.length - 1];
        log(`Rastreador: o próximo monstro é ${p.ts.map((t) => COR[t]).join(' e ') || 'sem cor'}.`);
      }
    },
    inicioPartida: () => {
      if (R.hand.some((g) => hasM(g, 'vigia'))) {
        R.rvVi = true;
        log('Vigia: você vê os itens do rival nesta partida.');
      }
    },
    fimPartida: (c) => {
      if (!c.venceu) return;
      for (const g of R.deck || []) if (!g.out && hasM(g, 'veterano')) cresce(g, 'veterano', 1, 4);
    },
    descartou: (c) => {
      const n = comM(c.cartas || [], 'garimpo').length;
      if (n) {
        R.coins += 2 * n;
        log(`Garimpo: +${2 * n} cobres.`);
      }
    },
  },
};

registrarFonte(() => (R ? [MAGIAS] : []));
