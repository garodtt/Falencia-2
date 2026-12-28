// O que as Magias novas (v20) fazem, como efeitos com gatilho (efeitos.ts).
// As de valor (calc soma, margem...) leem os goblins da jogada em c.cartas e valem para os dois
// lados (o rival também tem goblins com Magia). As de gatilho (venceu, perdeu, descartou...) e as de
// mão leem a sua jogada (R.play) e a sua mão (R.hand).
import { COR } from './data/base.ts';
import { IT } from './data/itens.ts';
import { MAG } from './data/magias.ts';
import { hasM, mgsDe, rollItem } from './cards.ts';
import type { Contexto, Efeito, Lado } from './efeitos.ts';
import { calcular, registrarFonte } from './efeitos.ts';
import { conta } from './conquistas.ts';
import { darItem } from './run.ts';
import { take } from './match.ts';
import { bolsaCap } from './meta.ts';
import { evalBoth } from './rules.ts';
import { pick, rnd, shuf } from './rng.ts';
import { CHAOS, CK } from './data/caos.ts';
import { R } from './state.ts';
import type { Card } from './types.ts';

const log = (t: string) => R.log.unshift(t);
const lv = (g: Card, k: string) => (g.mgLv && g.mgLv[k]) || 1;
const cr = (g: Card, k: string) => (g.cresce && g.cresce[k]) || 0;
const outra = (l: Lado) => (l === 'me' ? R.rvPlay : R.play) || [];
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
    for (const k of mgsDe(g)) {
      if (!MAG[k] || !MAG[k].fx) continue;
      switch (k) {
        case 'crescente':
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
  if (outra(l).some((g) => hasM(g, 'tropeco'))) b -= Math.ceil(maior / 2);
  // v24: Barrigudo engole o menor goblin da outra jogada
  if (outra(l).some((g) => hasM(g, 'barrigudo'))) b -= Math.min(...cs.map((g) => g.v));
  return b;
}

// v23.2: as Magias de bônus fixo (+N) viraram ±N: o jogo usa +N ou −N, o que deixar mais perto
// do alvo (calc 'flex', resolvido em rules.ts)
function flexSoma(c: Contexto): number {
  const cs = c.cartas || [];
  if (!cs.length) return 0;
  const l = c.lado;
  let b = 0;
  for (const g of cs) {
    for (const k of mgsDe(g)) {
      if (!MAG[k] || !MAG[k].fx) continue;
      switch (k) {
        case 'saideira':
          if (l === 'me' && R.hand.length === 0) b += 5;
          break;
        case 'coroa':
          b += 5;
          break;
      }
    }
  }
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
    rvMaxJogar: (_c, b) => {
      if (jogo().some((g) => hasM(g, 'intimida'))) b = Math.min(b, 2);
      if (jogo().some((g) => hasM(g, 'escadinha'))) b = Math.min(b, Math.max(1, jogo().length));
      return b;
    },
    // v24: Pedra no Sapato e Passo Marcado obrigam o rival a jogar mais
    rvMinJogar: (_c, b) => {
      if (jogo().some((g) => hasM(g, 'pedra'))) b = Math.max(b, 2);
      if (jogo().some((g) => hasM(g, 'escadinha'))) b = Math.max(b, jogo().length);
      return b;
    },
    // v24: Sangue Frio: o rival que vence por aproximação não elimina
    // v25: Espantalho na sua jogada: o rival que vence não rouba nem elimina
    elim: (c, b) =>
      c.lado === 'rv' && jogo().some((g) => hasM(g, 'sanguefrio') || hasM(g, 'espantalho')) ? 0 : b,
    roubo: (c, b) =>
      c.lado !== 'rv'
        ? b
        : jogo().some((g) => hasM(g, 'espantalho'))
          ? 0
          : jogo().some((g) => hasM(g, 'reflexo'))
            ? Math.max(0, b - 2)
            : b,
    semItens: (c, b) =>
      c.lado === 'rv' && R.ph === 'acordado' && jogo().some((g) => hasM(g, 'medo')) ? 1 : b,
    mao: (c, b) =>
      c.lado === 'me'
        ? b + Math.min(2, (R.deck || []).filter((g) => !g.out && hasM(g, 'reserva')).length)
        : b,
  },
  resultado: (r) => {
    if (r.win === 'rv' && r.exact && jogo().some((g) => hasM(g, 'bichopapao')))
      return { ...r, exact: false, txt: r.txt + 'Bicho-Papão: o rival acertou, mas não cravou. ' };
    if (r.win === 'tie' && jogo().some((g) => hasM(g, 'duelista')))
      return { win: 'me', exact: false, txt: r.txt + 'Duelista: o empate ficou com você. ' };
    return r;
  },
  quando: {
    jogou: () => {
      // v24: Sombra esconde o monstro do rival; Nômade pinta o monstro; Caça-Chefe cala o chefe
      if (R.play.some((g) => hasM(g, 'sombra')) && R.rvUse.peek && !R.rvPre) {
        R.rvUse.peek = false;
        log('Sombra: o rival não conseguiu espiar o monstro.');
      }
      if (R.play.some((g) => hasM(g, 'pacto')) && R.chaos) {
        log(`Pacto de Sangue: o Caos ${CHAOS[R.chaos].n} foi cancelado; o próximo será Pesado.`);
        R.chaos = null;
        R.festa = null;
        R.forceNext = R.forceNext || pick(CK.filter((k) => CHAOS[k].tier === 3));
      }
      const nom = R.play.find((g) => hasM(g, 'nomade'));
      if (nom && R.mon) {
        R.mon = { ...R.mon, ts: [nom.c] };
        log(`Nômade: o monstro agora é só ${COR[nom.c]}.`);
      }
      if (R.play.some((g) => hasM(g, 'cacachefe')) && R.rv.boss && !R.silenced) {
        R.silenced = true;
        R.cacaRodada = true;
        log('Caça-Chefe: os poderes do chefe não valem nesta rodada.');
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
    // v24: Barulhento embaralha a jogada do rival; Galo troca o monstro se você ficou longe
    revelou: () => {
      if (R.play.some((g) => hasM(g, 'barulhento')) && R.rvPlay.length) {
        const n = R.rvPlay.length;
        R.rv.hand.push(...R.rvPlay);
        R.rvPlay = shuf(R.rv.hand.slice()).slice(0, n);
        for (const g of R.rvPlay) R.rv.hand.splice(R.rv.hand.indexOf(g), 1);
        log(`Barulhento: o rival se atrapalhou e jogou ${R.rvPlay.map((g) => g.v).join(', ')}.`);
      }
      // Peso Morto: o maior do rival volta para a mão dele
      if (R.play.some((g) => hasM(g, 'peso')) && R.rvPlay.length >= 2) {
        const m = R.rvPlay.reduce((a, x) => (x.v > a.v ? x : a));
        R.rvPlay.splice(R.rvPlay.indexOf(m), 1);
        R.rv.hand.push(m);
        log(`Peso Morto: o ${m.v} do rival voltou para a mão dele.`);
      }
      const galo = R.play.find((g) => hasM(g, 'diurno') && !(g.usou && g.usou.galo === R.n));
      if (galo && R.mons.length && evalBoth().me.dist > 5) {
        galo.usou = { ...galo.usou, galo: R.n };
        const antes = R.mon.v;
        R.mons.unshift(R.mon);
        R.mon = R.mons.pop()!;
        log(`Galo: o monstro ${antes} correu; veio o ${R.mon.v}.`);
      }
    },
    venceu: (c) => {
      if (c.lado !== 'me') {
        // Ganância: quem perde com ela perde 1 carta a mais
        if (comM(R.play, 'ganancia').length && R.hand.length > 1) {
          R.grave.push(R.hand.splice(rnd(R.hand.length), 1)[0]);
          log('Ganância: você perdeu 1 carta a mais.');
        }
        return;
      }
      if (comM(R.play, 'ganancia').length && take('rv', 1, 'elim').length)
        log('Ganância: o rival perdeu 1 carta a mais.');
      if (!c.exato && R.play.some((g) => hasM(g, 'tesoureiro')) && R.rv.items.length) {
        if (R.items.length < bolsaCap()) {
          const x = R.rv.items.splice(rnd(R.rv.items.length), 1)[0];
          R.items.push(x);
          log(`Batedor de Bolsa: você roubou ${IT(x).n} do rival.`);
        }
      }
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
      if (R.play.some((g) => hasM(g, 'fome'))) {
        const x = R.rv.items.length ? R.rv.items.splice(rnd(R.rv.items.length), 1)[0] : null;
        const t = take('rv', 1, 'elim');
        if (x || t.length)
          log(
            `Fome de Monstro: o rival perdeu ${[x ? IT(x).n : '', t.length ? '1 carta' : ''].filter(Boolean).join(' e ')}.`,
          );
      }
    },
    perdeu: (c) => {
      if (c.lado !== 'me') return;
      for (const g of R.play) {
        if (hasM(g, 'troco')) {
          const n = 3 * lv(g, 'troco');
          R.coins += n;
          log(`Troco: +${n} cobres.`);
        }
        if (hasM(g, 'fragil')) {
          if (take('rv', 1, 'elim').length)
            log('Frágil: quebrou, mas levou 1 carta do rival junto.');
          if (R.grave.includes(g)) R.grave.splice(R.grave.indexOf(g), 1);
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
      // Pé Firme: os goblins jogados voltam para o fundo do monte
      if (R.play.some((g) => hasM(g, 'firme'))) {
        const vai = R.play.filter((g) => R.grave.includes(g));
        for (const g of vai) R.grave.splice(R.grave.indexOf(g), 1);
        R.pile.push(...vai);
        if (vai.length) log(`Pé Firme: ${vai.length} goblin(s) voltaram para o fundo do monte.`);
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
      const cs = R.play;
      const contraste =
        cs.length > 1 &&
        cs.some((g) => hasM(g, 'contraste')) &&
        new Set(cs.map((x) => x.c)).size === cs.length;
      const n = Math.min(
        comM(cs, 'chamariz').length + 2 * comM(cs, 'corneta').length + (contraste ? 2 : 0),
        R.pile.length,
      );
      if (n) {
        R.hand.push(...R.pile.splice(0, n));
        log(`${contraste ? 'Contraste' : 'Chamariz'}: você comprou ${n} carta(s).`);
      }
      // v24: Almas Gêmeas (em par) e Caçula (5 ou menos) voltam para a mão
      const gem = comM(cs, 'gemeas').length > 1;
      const volta = cs.filter(
        (g) =>
          R.grave.includes(g) && ((gem && hasM(g, 'gemeas')) || (hasM(g, 'cacula') && g.v <= 5)),
      );
      for (const g of volta) {
        R.grave.splice(R.grave.indexOf(g), 1);
        R.hand.push(g);
      }
      if (volta.length) log(`${volta.map((g) => g.v).join(', ')} voltou para a mão (Magia).`);
      // Trinca: 3 da mesma cor com ela tiram 2 cartas do rival
      if (cs.length >= 3 && cs.some((g) => hasM(g, 'trinca') && cs.every((x) => x.c === g.c))) {
        const t = take('rv', 2, 'elim');
        if (t.length) log(`Trinca: o rival perdeu ${t.length} carta(s).`);
      }
      // Contador: quem tem mais cartas perde 1; quem tem menos compra 1
      if (cs.some((g) => hasM(g, 'contador'))) {
        if (R.hand.length > R.rv.hand.length && R.rv.hand.length > 1) {
          if (take('rv', 1, 'elim').length) log('Contador: o rival tinha mais cartas e perdeu 1.');
        } else if (R.hand.length < R.rv.hand.length && R.pile.length) {
          R.hand.push(R.pile.shift()!);
          log('Contador: você tinha menos cartas e comprou 1.');
        }
      }
      // Tempestade: as duas mãos voltam e saem de novo
      if (cs.some((g) => hasM(g, 'tempestade'))) {
        const n1 = R.hand.length;
        R.pile.push(...R.hand.splice(0));
        R.pile = shuf(R.pile);
        R.hand.push(...R.pile.splice(0, n1));
        const n2 = R.rv.hand.length;
        const pool = shuf(R.rv.hand.splice(0).concat(R.rv.grave.splice(0)));
        R.rv.hand.push(...pool.slice(0, n2));
        R.rv.grave.push(...pool.slice(n2));
        log('Tempestade: as duas mãos foram embaralhadas de novo.');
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
      if (R.hand.some((g) => hasM(g, 'noturno')) && R.rv.hand.length)
        log(
          `Olho de Coruja: o maior goblin na mão do rival é ${Math.max(...R.rv.hand.map((g) => g.v))}.`,
        );
      if (R.hand.some((g) => hasM(g, 'rastreador')) && R.mons.length) {
        const p = R.mons[R.mons.length - 1];
        log(`Rastreador: o próximo monstro é ${p.ts.map((t) => COR[t]).join(' e ') || 'sem cor'}.`);
      }
    },
    inicioPartida: () => {
      if (R.hand.some((g) => hasM(g, 'mascote')) && R.mon)
        log(`Mascote: o primeiro monstro da partida é ${R.mon.v}.`);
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
