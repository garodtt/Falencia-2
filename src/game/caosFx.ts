// O que os Caos novos (v19) fazem, como efeitos com gatilho (efeitos.ts).
// Vale o Caos da rodada (R.chaos) e, com Dois Caos, o segundo (R.chaos2). Os Caos antigos (até a
// v18) continuam no motor; só os com fx: 1 em data/caos.ts passam por aqui.
import { CHAOS } from './data/caos.ts';
import { COR } from './data/base.ts';
import { IT } from './data/itens.ts';
import type { Efeito, Lado } from './efeitos.ts';
import { registrarFonte } from './efeitos.ts';
import { take } from './match.ts';
import { evalBoth, target } from './rules.ts';
import { rollItem } from './cards.ts';
import { bolsaCap } from './meta.ts';
import { rivalChoose, rivalCompra } from './rival.ts';
import { rnd } from './rng.ts';
import { R } from './state.ts';
import type { Card } from './types.ts';

type Poder = Omit<Efeito, 'id' | 'dono' | 'nome'>;
const log = (t: string) => R.log.unshift(t);
const soma = (cs: Card[] | undefined, f: (g: Card) => number) =>
  (cs || []).reduce((a, g) => a + f(g), 0);
const outraJogada = (l: Lado) => (l === 'me' ? R.rvPlay : R.play) || [];
const somaCrua = (cs: Card[] | undefined) => soma(cs, (g) => g.v);

// troca n cartas aleatórias entre a sua mão e a do rival
function trocaMaos(n: number, nome: string) {
  let c = 0;
  for (; c < n && R.hand.length > 1 && R.rv.hand.length > 1; c++) {
    const i = rnd(R.hand.length),
      j = rnd(R.rv.hand.length);
    const a = R.hand[i];
    R.hand[i] = R.rv.hand[j];
    R.rv.hand[j] = a;
  }
  if (c) log(`${nome}: ${c} carta(s) trocaram de mão.`);
}
function queima(n: number, nome: string) {
  let c = 0;
  for (; c < n && R.hand.length > 2; c++) R.grave.push(R.hand.splice(rnd(R.hand.length), 1)[0]);
  if (c) log(`${nome}: ${c} carta(s) da sua mão foram para o cemitério.`);
}
function rvRecupera(n: number, nome: string) {
  let c = 0;
  for (; c < n && R.rv.grave.length; c++)
    R.rv.hand.push(R.rv.grave.splice(rnd(R.rv.grave.length), 1)[0]);
  if (c) log(`${nome}: ${R.rv.n} recuperou ${c} carta(s) do cemitério.`);
}
const sorteio = (x: number) => rnd(2 * x + 1) - x;
// v23
const maiorCarta = (cs: Card[]) => cs.reduce((a, g) => (g.v > a.v ? g : a));
const compra = (n: number) => {
  let c = 0;
  for (; c < n && R.pile.length; c++) R.hand.push(R.pile.shift()!);
  return c;
};
// número sorteado no começo da rodada por um Caos (cor, algarismo...)
const guarda = (k: string, v: number) => (R.caosV = { ...R.caosV, [k]: v });
const valor = (k: string) => (R.caosV || {})[k] ?? -1;
// v24: texto que o Caos sorteou ou mostrou na rodada (aparece no texto do Caos na mesa)
const guardaTxt = (k: string, v: string) => (R.caosTxt = { ...R.caosTxt, [k]: v });

// ----- Caos comuns novos -----
const COMUNS: Record<string, () => Poder> = {
  trocamao: () => ({
    quando: { inicioRodada: () => trocaMaos(2, 'Troca-Troca') },
  }),
  dupla2: () => ({
    calc: {
      minJogar: (_c, b) => Math.max(b, 2),
      maxJogar: (_c, b) => Math.min(b, 2),
      rvMinJogar: (_c, b) => Math.max(b, 2),
      rvMaxJogar: (_c, b) => Math.min(b, 2),
    },
  }),
  maoleve: () => ({ calc: { descRodada: (_c, b) => b + 2 } }),
  generoso: () => ({
    quando: {
      inicioRodada: () => {
        const n = Math.min(2, R.pile.length);
        if (n) R.hand.push(...R.pile.splice(0, n));
        if (!rivalCompra(2, ' (Monte Generoso)')) rvRecupera(2, 'Monte Generoso');
        if (n) log(`Monte Generoso: você comprou ${n} carta(s).`);
      },
    },
  }),
  destino: () => ({
    quando: {
      revelou: () => {
        if (R.hand.length) {
          const g = R.hand.splice(rnd(R.hand.length), 1)[0];
          R.play.push(g);
          log(`Mão do Destino: o seu ${g.v} ${COR[g.c]} entrou na jogada.`);
        }
        if (R.rv.hand.length) {
          const g = R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0];
          R.rvPlay.push(g);
          log(`Mão do Destino: um ${g.v} ${COR[g.c]} entrou na jogada do rival.`);
        }
      },
    },
  }),
  repetidos: () => ({
    calc: {
      soma: (c, b) => {
        const outra = outraJogada(c.lado).map((g) => g.v);
        return b - soma(c.cartas, (g) => (outra.includes(g.v) ? g.v : 0));
      },
    },
  }),
  pedagio: () => ({
    calc: { maxJogar: (_c, b) => Math.min(b, 1 + Math.max(0, R.coins)) },
    quando: {
      revelou: () => {
        const n = Math.min(R.coins, Math.max(0, R.play.length - 1));
        if (n) {
          R.coins -= n;
          log(`Pedágio: você pagou ${n} cobre(s).`);
        }
      },
    },
  }),
  pressa: () => ({ calc: { semItens: (_c, b) => (R.ph === 'acordado' ? 1 : b) } }),
  silencio: () => ({ calc: { semItens: () => 1 } }),
  corproibida: () => ({
    quando: {
      inicioRodada: () => {
        R.caosCor = rnd(4);
        log(`Cor Proibida: nesta rodada os goblins ${COR[R.caosCor]} valem 0.`);
      },
    },
    calc: {
      soma: (c, b) => b - soma(c.cartas, (g) => (g.c === R.caosCor ? g.v : 0)),
    },
  }),
  menorvale: () => ({
    calc: {
      soma: (c, b) => (c.cartas && c.cartas.length ? b + Math.min(...c.cartas.map((g) => g.v)) : b),
    },
  }),
  roleta: () => ({
    quando: {
      revelou: () => {
        const a = 1 + rnd(6),
          b = 1 + rnd(6);
        R.use.delta += a;
        R.rvUse.delta += b;
        log(`Roleta: você ganhou +${a} e o rival +${b}.`);
      },
    },
  }),
  gemeo2: () => ({
    quando: {
      inicioRodada: () => {
        R.mon2 = 10 + rnd(31);
        log(`Dois Monstros: o outro monstro vale ${R.mon2}; o alvo é a média.`);
      },
    },
    calc: { alvo: (_c, b) => (R.mon2 ? Math.round((b + R.mon2) / 2) : b) },
  }),
  ancora: () => ({ calc: { alvo: () => 25 } }),
  espelhado: () => ({ calc: { alvo: (_c, b) => Math.max(1, 50 - b) } }),
  crescente: () => ({ calc: { alvo: (_c, b) => b + 2 * R.round } }),
  redondo: () => ({ calc: { alvo: (_c, b) => Math.max(10, Math.round(b / 10) * 10) } }),
  estouro: () => ({
    resultado: (r) => {
      const e = evalBoth();
      const me = e.me.sum > 30,
        rv = e.rv.sum > 30;
      if (!me && !rv) return r;
      if (me && rv)
        return { win: 'tie', exact: false, txt: r.txt + 'Estouro: os dois passaram de 30. ' };
      return me
        ? { win: 'rv', exact: false, txt: r.txt + 'Estouro: você passou de 30. ' }
        : { win: 'me', exact: false, txt: r.txt + 'Estouro: o rival passou de 30. ' };
    },
  }),
  parlonge: () => ({
    calc: {
      margem: (c, b) => (c.cartas && c.cartas.length && somaCrua(c.cartas) % 2 === 0 ? b - 2 : b),
    },
  }),
  menoscartas: () => ({
    calc: {
      margem: (c, b) =>
        c.cartas && c.cartas.length && c.cartas.length < outraJogada(c.lado).length
          ? Math.max(b, 2)
          : b,
    },
    resultado: (r) => {
      if (r.win !== 'tie') return r;
      if (R.play.length < R.rvPlay.length)
        return { win: 'me', exact: false, txt: r.txt + 'Pouco é Muito: o empate foi seu. ' };
      if (R.rvPlay.length < R.play.length)
        return { win: 'rv', exact: false, txt: r.txt + 'Pouco é Muito: o empate foi do rival. ' };
      return r;
    },
  }),
  dobro: () => ({
    calc: { elim: (_c, b) => b * 2, roubo: (_c, b) => b * 2 },
  }),
  reciclagem: () => ({
    quando: {
      perdeu: (c) => {
        if (c.lado === 'me') {
          if (!R.grave.length) return;
          const g = R.grave.splice(rnd(R.grave.length), 1)[0];
          R.hand.push(g);
          log(`Cemitério Agitado: o seu ${g.v} ${COR[g.c]} voltou para a mão.`);
        } else rvRecupera(1, 'Cemitério Agitado');
      },
    },
  }),
  gorjeta: () => ({
    quando: {
      cravou: (c) => {
        if (c.lado !== 'me') return;
        R.coins += 5;
        log('Gorjeta do Covil: +5 cobres.');
      },
      venceu: (c) => {
        if (c.lado !== 'me' || c.exato) return;
        R.coins += 1;
        log('Gorjeta do Covil: +1 cobre.');
      },
    },
  }),
  // ---------- v24: Caos que mexem nas regras ----------
  antecipa: () => ({
    quando: {
      inicioRodada: () => {
        if (!R.rv.hand.length) return;
        if (!R.rvPre) {
          rivalChoose();
          R.rvPre = true;
        }
        const vs = R.rvPlay.map((g) => g.v).join(', ');
        log(`Jogada Antecipada: o rival vai jogar ${vs}.`);
        guardaTxt('antecipa', vs);
      },
    },
  }),
  maoboba: () => ({
    quando: {
      revelou: () => {
        if (!R.play.length || !R.rvPlay.length) return;
        const a = maiorCarta(R.play),
          b = maiorCarta(R.rvPlay);
        R.play[R.play.indexOf(a)] = b;
        R.rvPlay[R.rvPlay.indexOf(b)] = a;
        log(`Mão Boba: o seu ${a.v} foi para o rival e o ${b.v} dele veio para você.`);
      },
    },
  }),
  cartasmesa: () => ({
    quando: {
      inicioRodada: () => {
        const vs = R.rv.hand
          .map((g) => g.v)
          .sort((x, y) => x - y)
          .join(', ');
        log(`Cartas na Mesa: o rival tem ${vs || 'nada'} na mão.`);
        guardaTxt('cartasmesa', vs);
      },
    },
  }),
  azarao: () => {
    const lado = (l: Lado) => {
      if (!R.cnt) return 0;
      const eu = l === 'me' ? R.cnt.me : R.cnt.rv,
        ele = l === 'me' ? R.cnt.rv : R.cnt.me;
      return eu < ele ? 1 : eu > ele ? -1 : 0;
    };
    return {
      calc: {
        maxJogar: (_c, b) => Math.max(1, b + lado('me')),
        rvMaxJogar: (_c, b) => Math.max(1, b + lado('rv')),
      },
    };
  },
  // Noite Sem Feitiço: as Magias se desligam em hasM (cards.ts) e nos laços de soma
  semfeitico: () => ({}),
  ventania: () => ({
    quando: {
      inicioRodada: () =>
        trocaMaos(Math.floor(Math.min(R.hand.length, R.rv.hand.length) / 2), 'Ventania'),
    },
  }),
  fantasmas: () => ({
    quando: {
      fimRodada: () => {
        // só volta para quem ainda tem mão: quem esvaziou a mão não ressuscita (senão a partida
        // não acabaria)
        let n = 0;
        if (R.hand.length)
          for (const g of R.play) {
            const i = R.grave.indexOf(g);
            if (i >= 0) {
              R.grave.splice(i, 1);
              R.hand.push(g);
              n++;
            }
          }
        if (R.rv.hand.length)
          for (const g of R.rvPlay) {
            const i = R.rv.grave.indexOf(g);
            if (i >= 0) {
              R.rv.grave.splice(i, 1);
              R.rv.hand.push(g);
            }
          }
        if (n) log(`Rodada Fantasma: ${n} carta(s) jogada(s) voltaram para a sua mão.`);
      },
    },
  }),
  ordem: () => ({
    quando: {
      inicioRodada: () => {
        // o rival manda no que mais atrapalha: 1 goblin (mira difícil) ou 3 (gasta a sua mão)
        const k = R.hand.length > R.rv.hand.length ? 3 : 1 + rnd(2) * 2;
        guarda('ordem', Math.min(k, R.hand.length || 1));
        log(`Ordem do Rival: nesta rodada você joga ${valor('ordem')} goblin(s).`);
      },
    },
    calc: {
      maxJogar: (_c, b) => (valor('ordem') > 0 ? valor('ordem') : b),
      minJogar: (_c, b) => (valor('ordem') > 0 ? valor('ordem') : b),
    },
  }),
  escolhido: () => ({
    quando: {
      revelou: () => {
        if (R.mons.length < 2) return;
        const outros = [R.mons.pop()!, R.mons.pop()!];
        const atras: Lado = R.cnt && R.cnt.rv < R.cnt.me ? 'rv' : 'me';
        const nota = () => {
          const e = evalBoth();
          return atras === 'me' ? e.me.dist - e.rv.dist : e.rv.dist - e.me.dist;
        };
        let melhor = R.mon,
          n0 = nota();
        const velho = R.mon;
        for (const m of outros) {
          R.mon = m;
          const n = nota();
          if (n < n0) {
            n0 = n;
            melhor = m;
          }
        }
        R.mon = melhor;
        for (const m of [velho, ...outros]) if (m !== melhor) R.mons.unshift(m);
        log(
          `Três Monstros: saíram ${[velho, ...outros].map((m) => m.v).join(', ')}; vale o ${melhor.v} (${atras === 'me' ? 'o melhor para você' : 'o melhor para o rival'}).`,
        );
      },
    },
  }),
  tributo: () => ({
    quando: {
      inicioRodada: () => {
        if (R.chaos === 'nevoa') return;
        if (R.hand.length > 4) {
          queima(1, 'Tributo');
          R.use.peek = true;
        }
        if (R.rv.hand.length > 4) {
          R.rv.grave.push(R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0]);
          R.rvUse.peek = true;
          R.rv.fx.tributo = R.round; // a tela mostra que ele espiou nesta rodada
          log('Tributo: o rival pagou 1 carta e viu o monstro.');
        }
      },
    },
  }),
  mongob: () => ({
    quando: {
      inicioRodada: () => {
        const m = (cs: Card[]) => (cs.length ? Math.max(...cs.map((g) => g.v)) : 0);
        guarda('mongob', Math.max(1, m(R.hand) + m(R.rv.hand)));
      },
    },
    calc: { alvo: (_c, b) => (valor('mongob') > 0 ? valor('mongob') : b) },
  }),
  amanha: () => ({
    quando: {
      inicioRodada: () => {
        if (!R.mons.length) return;
        const v = R.mons[R.mons.length - 1].v;
        guarda('amanha', v);
        log(`Agouro do Amanhã: o monstro da próxima rodada vale ${v}.`);
      },
    },
  }),
  margemtorta: () => ({ calc: { margem: (_c, b) => (b > 0 ? 0 : 1) } }),
  moeda: () => ({
    resultado: (r) => {
      if (Math.random() < 0.5) return { ...r, txt: r.txt + 'Cara ou Coroa: deu cara. ' };
      const e = evalBoth();
      const win = e.me.raw > e.rv.raw ? 'me' : e.rv.raw > e.me.raw ? 'rv' : 'tie';
      return {
        win,
        exact: false,
        txt: r.txt + 'Cara ou Coroa: deu coroa, venceu quem ficou mais longe. ',
      };
    },
  }),
  donocaos: () => ({
    quando: { venceu: (c) => void (R.caosLivre = c.lado) },
  }),
  tudounada: () => ({ calc: { roubo: (_c, b) => b * 2, elim: () => 0 } }),
  revanche: () => ({
    quando: {
      perdeu: (c) => {
        const [de, para] = c.lado === 'me' ? [R.rv.hand, R.hand] : [R.hand, R.rv.hand];
        if (de.length < 2) return;
        const g = de.splice(rnd(de.length), 1)[0];
        para.push(g);
        log(
          c.lado === 'me'
            ? `Revanche: você roubou um ${g.v} de quem venceu.`
            : `Revanche: o rival roubou o seu ${g.v}.`,
        );
      },
    },
  }),
  // ---------- v23: mais 49 Caos comuns ----------
  trio: () => ({
    calc: {
      minJogar: (_c, b) => Math.max(b, 3),
      maxJogar: () => 3,
      rvMinJogar: (_c, b) => Math.max(b, 3),
      rvMaxJogar: () => 3,
    },
  }),
  colheita: () => ({
    quando: {
      venceu: (c) => {
        if (c.lado === 'me') {
          const n = compra(2);
          if (n) log(`Colheita: você comprou ${n} carta(s).`);
        } else if (!rivalCompra(2, ' (Colheita)')) rvRecupera(1, 'Colheita');
      },
    },
  }),
  cansados: () => ({
    calc: {
      soma: (c, b) => b - soma(c.cartas, (g) => Math.min(Math.max(0, R.round - 1), g.v - 1)),
    },
  }),
  chao: () => ({ calc: { soma: (c, b) => b - 2 * Math.max(0, (c.cartas || []).length - 1) } }),
  oferenda: () => ({
    quando: {
      inicioRodada: () => {
        queima(1, 'Oferenda');
        if (R.rv.hand.length > 2) {
          R.rv.grave.push(R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0]);
          log('Oferenda: o rival perdeu 1 carta da mão.');
        }
      },
    },
  }),
  presente: () => ({
    quando: {
      inicioRodada: () => {
        if (R.hand.length < 2 || R.rv.hand.length < 2) return;
        const i = R.hand.indexOf(maiorCarta(R.hand)),
          j = R.rv.hand.indexOf(maiorCarta(R.rv.hand));
        const a = R.hand[i];
        R.hand[i] = R.rv.hand[j];
        R.rv.hand[j] = a;
        log(`Presente de Grego: você deu o seu ${a.v} e ganhou um ${R.hand[i].v}.`);
      },
    },
  }),
  imitacao: () => ({
    calc: {
      soma: (c, b) => {
        const o = outraJogada(c.lado);
        return c.cartas && c.cartas.length && o.length ? b + Math.min(...o.map((g) => g.v)) : b;
      },
    },
  }),
  terremoto: () => ({
    quando: {
      revelou: () => {
        if (R.play.length > 1) {
          const g = R.play.splice(rnd(R.play.length), 1)[0];
          R.hand.push(g);
          log(`Terremoto: o seu ${g.v} ${COR[g.c]} voltou para a mão.`);
        }
        if (R.rvPlay.length > 1) {
          const g = R.rvPlay.splice(rnd(R.rvPlay.length), 1)[0];
          R.rv.hand.push(g);
          log(`Terremoto: o ${g.v} ${COR[g.c]} do rival voltou para a mão dele.`);
        }
      },
    },
  }),
  atadas: () => ({ calc: { descRodada: () => 0 } }),
  carniceiro: () => ({
    calc: { alvo: (_c, b) => b + Math.min(10, R.grave.length + R.rv.grave.length) },
  }),
  inchado: () => ({ calc: { alvo: (_c, b) => Math.round(b * 1.5) } }),
  meialuz: () => ({
    quando: {
      inicioRodada: () => {
        if (R.chaos === 'nevoa') return;
        const a = Math.floor(R.mon.v / 10) * 10;
        guarda('meialuz', a);
        log(`Meia-Luz: o monstro está entre ${a} e ${a + 9}.`);
      },
    },
  }),
  morno: () => ({
    calc: { alvo: (_c, b) => (b > 25 ? Math.max(25, b - 5) : Math.min(25, b + 5)) },
  }),
  extremo: () => ({ calc: { alvo: (_c, b) => (b >= 25 ? b + 5 : Math.max(1, b - 5)) } }),
  trocado: () => ({
    quando: {
      revelou: () => {
        if (!R.mons.length) return;
        const velho = R.mon;
        R.mon = R.mons.pop()!;
        R.mons.unshift(velho);
        log(`Monstro Trocado: o ${velho.v} saiu e entrou o ${R.mon.v}.`);
      },
    },
  }),
  nervoso: () => ({
    quando: {
      revelou: () => {
        const d = sorteio(2);
        R.mutAdj = (R.mutAdj || 0) + d;
        if (d) log(`Monstro Nervoso: o monstro mudou ${d > 0 ? '+' : ''}${d}.`);
      },
    },
  }),
  tirocurto: () => ({ calc: { margem: () => 0 } }),
  miralarga: () => ({ calc: { margem: (_c, b) => Math.max(b, 1) } }),
  honra: () => ({
    resultado: (r) => {
      if (r.win !== 'tie' || R.play.length === R.rvPlay.length) return r;
      return R.play.length > R.rvPlay.length
        ? { win: 'me', exact: false, txt: r.txt + 'Empate de Honra: o empate foi seu. ' }
        : { win: 'rv', exact: false, txt: r.txt + 'Empate de Honra: o empate foi do rival. ' };
    },
  }),
  alto: () => ({
    resultado: (r) => {
      if (r.win !== 'tie') return r;
      const e = evalBoth();
      if (e.me.sum === e.rv.sum) return r;
      return e.me.sum > e.rv.sum
        ? { win: 'me', exact: false, txt: r.txt + 'Mira no Alto: o empate foi seu. ' }
        : { win: 'rv', exact: false, txt: r.txt + 'Mira no Alto: o empate foi do rival. ' };
    },
  }),
  precocerto: () => ({
    resultado: (r) => {
      const e = evalBoth(),
        T = target();
      const me = e.me.sum > T,
        rv = e.rv.sum > T;
      if (me === rv) return r;
      return me
        ? { win: 'rv', exact: false, txt: r.txt + 'Preço Certo: você passou do monstro. ' }
        : { win: 'me', exact: false, txt: r.txt + 'Preço Certo: o rival passou do monstro. ' };
    },
  }),
  quemmais: () => ({
    calc: {
      margem: (c, b) =>
        c.cartas && c.cartas.length > outraJogada(c.lado).length ? Math.max(b, 2) : b,
    },
  }),
  hasteada: () => ({
    quando: {
      inicioRodada: () => {
        guarda('hasteada', rnd(4));
        log(`Bandeira Hasteada: quem jogar goblin ${COR[valor('hasteada')]} tem margem ±2.`);
      },
    },
    calc: {
      margem: (c, b) =>
        (c.cartas || []).some((g) => g.c === valor('hasteada')) ? Math.max(b, 2) : b,
    },
  }),
  virada: () => ({
    calc: {
      margem: (c, b) => {
        if (!R.cnt) return b;
        const atras = c.lado === 'me' ? R.cnt.me < R.cnt.rv : R.cnt.rv < R.cnt.me;
        return atras ? Math.max(b, 2) : b;
      },
    },
  }),
  tremula: () => ({ calc: { margem: (c, b) => ((c.cartas || []).length >= 3 ? b - 1 : b) } }),
  principiante: () => ({
    calc: { margem: (c, b) => ((c.cartas || []).length === 1 ? Math.max(b, 2) : b) },
  }),
  bolsafurada: () => ({
    quando: {
      perdeu: (c) => {
        const its = c.lado === 'me' ? R.items : R.rv.items;
        if (!its.length) return;
        const x = its.splice(rnd(its.length), 1)[0];
        log(
          c.lado === 'me'
            ? `Bolsa Furada: você perdeu ${IT(x).n}.`
            : `Bolsa Furada: o rival perdeu ${IT(x).n}.`,
        );
      },
    },
  }),
  achado: () => ({
    quando: {
      cravou: (c) => {
        if (c.lado !== 'me' || R.items.length >= bolsaCap()) return;
        const k = rollItem(0.2, true);
        R.items.push(k);
        log(`Achado no Chão: ${IT(k).n} entrou na sua Bolsa.`);
      },
    },
  }),
  cabeca: () => ({
    quando: {
      venceu: (c) => {
        if (c.lado !== 'me' || !R.play.length) return;
        R.coins += R.play.length;
        log(`Paga por Cabeça: +${R.play.length} cobre(s).`);
      },
    },
  }),
  resgate: () => ({
    quando: {
      venceu: (c) => {
        if (c.lado === 'rv') return rvRecupera(1, 'Resgate');
        if (!R.grave.length) return;
        const g = R.grave.splice(rnd(R.grave.length), 1)[0];
        R.hand.push(g);
        log(`Resgate: o seu ${g.v} ${COR[g.c]} voltou para a mão.`);
      },
    },
  }),
  pilhagem: () => ({
    quando: {
      venceu: (c) => {
        if (c.exato) return;
        const [de, para] = c.lado === 'me' ? [R.rv.hand, R.hand] : [R.hand, R.rv.hand];
        if (de.length < 2) return;
        const g = de.splice(rnd(de.length), 1)[0];
        para.push(g);
        log(
          c.lado === 'me'
            ? `Pilhagem: você roubou um ${g.v} do rival.`
            : `Pilhagem: o rival roubou o seu ${g.v}.`,
        );
      },
    },
  }),
  misericordia: () => ({ calc: { elim: () => 0 } }),
  sempiedade: () => ({ calc: { elim: (_c, b) => b + 1 } }),
  volta: () => ({
    quando: {
      perdeu: (c) => {
        if (c.lado === 'me') {
          if (compra(1)) log('Volta por Cima: você comprou 1 carta.');
        } else if (!rivalCompra(1, ' (Volta por Cima)')) rvRecupera(1, 'Volta por Cima');
      },
    },
  }),
  caridade: () => ({
    quando: {
      venceu: (c) => {
        const [de, para] = c.lado === 'me' ? [R.hand, R.rv.hand] : [R.rv.hand, R.hand];
        if (de.length < 2) return;
        const g = de.splice(rnd(de.length), 1)[0];
        para.push(g);
        log(
          c.lado === 'me'
            ? `Caridade: você deu um ${g.v} ao rival.`
            : `Caridade: o rival te deu um ${g.v}.`,
        );
      },
    },
  }),
  gatuno: () => ({
    quando: {
      fimRodada: () => {
        if (R.hand.length > R.rv.hand.length) queima(1, 'Gatuno');
        else if (R.rv.hand.length > R.hand.length && R.rv.hand.length > 2) {
          R.rv.grave.push(R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0]);
          log('Gatuno: o rival perdeu 1 carta da mão.');
        }
      },
    },
  }),
};

// v23: para o teste conferir que todo Caos com fx tem efeito aqui
export const caosTemEfeito = (k: string) => !!COMUNS[k];

// ----- efeitos dos Caos de chefe complexo (data/caos.ts, CAOS_CHEFE_DEF) -----
const PRIM: Record<string, (a: number[], nome: string) => Poder> = {
  corZero: ([c]) => ({
    calc: {
      soma: (x, b) => (x.lado === 'me' ? b - soma(x.cartas, (g) => (g.c === c ? g.v : 0)) : b),
    },
  }),
  corMais: ([c, v]) => ({
    calc: {
      soma: (x, b) => (x.lado === 'rv' ? b + v * soma(x.cartas, (g) => (g.c === c ? 1 : 0)) : b),
    },
  }),
  alvoMais: ([v]) => ({ calc: { alvo: (_c, b) => b + v } }),
  alvoFixo: ([v]) => ({ calc: { alvo: () => v } }),
  margemRv: ([v]) => ({ calc: { margem: (c, b) => (c.lado === 'rv' ? Math.max(b, v) : b) } }),
  maxMe: ([v]) => ({ calc: { maxJogar: (_c, b) => Math.min(b, v) } }),
  minMe: ([v]) => ({ calc: { minJogar: (_c, b) => Math.max(b, v) } }),
  rvMax: ([v]) => ({ calc: { rvMaxJogar: (_c, b) => Math.max(b, v) } }),
  perdeExtra: ([v], nome) => ({
    quando: {
      perdeu: (c) => {
        if (c.lado !== 'me' || !R.hand.length) return;
        const el = take('me', v, 'elim');
        R.grave.push(...el);
        if (el.length) log(`${nome}: você perdeu ${el.length} carta(s) a mais.`);
      },
    },
  }),
  rouboRv: ([v]) => ({ calc: { roubo: (c, b) => (c.lado === 'rv' ? b + v : b) } }),
  elimRv: ([v]) => ({ calc: { elim: (c, b) => (c.lado === 'rv' ? b + v : b) } }),
  semCrava: (_a, nome) => ({
    resultado: (r) =>
      r.win === 'me' && r.exact
        ? { ...r, exact: false, txt: r.txt + `${nome}: você acertou, mas não cravou. ` }
        : r,
  }),
  semItens: () => ({ calc: { semItens: (c, b) => (c.lado === 'me' ? 1 : b) } }),
  queima: ([v], nome) => ({ quando: { inicioRodada: () => queima(v, nome) } }),
  troca: ([v], nome) => ({ quando: { inicioRodada: () => trocaMaos(v, nome) } }),
  recupera: ([v], nome) => ({ quando: { inicioRodada: () => rvRecupera(v, nome) } }),
  pedagio: ([v], nome) => ({
    quando: {
      inicioRodada: () => {
        if (R.coins >= v) {
          R.coins -= v;
          log(`${nome}: você pagou ${v} cobre.`);
        } else queima(1, nome);
      },
    },
  }),
  perdeItem: (_a, nome) => ({
    quando: {
      inicioRodada: () => {
        if (!R.items.length) return;
        const x = R.items.splice(rnd(R.items.length), 1)[0];
        log(`${nome}: você perdeu ${IT(x).n}.`);
      },
    },
  }),
  empateRv: (_a, nome) => ({
    resultado: (r) =>
      r.win === 'tie'
        ? { win: 'rv', exact: false, txt: r.txt + `${nome}: o empate foi do chefe. ` }
        : r,
  }),
  espia: () => ({
    quando: {
      inicioRodada: () => {
        if (R.chaos !== 'nevoa') R.rvUse.peek = true;
      },
    },
  }),
  tetoMe: ([v]) => ({
    calc: {
      soma: (c, b) => (c.lado === 'me' ? b - soma(c.cartas, (g) => Math.max(0, g.v - v)) : b),
    },
  }),
  baixosZero: ([v]) => ({
    calc: {
      soma: (c, b) => (c.lado === 'me' ? b - soma(c.cartas, (g) => (g.v < v ? g.v : 0)) : b),
    },
  }),
  monstroMuda: ([v], nome) => ({
    quando: {
      revelou: () => {
        const d = sorteio(v);
        R.mutAdj = (R.mutAdj || 0) + d;
        log(`${nome}: o monstro mudou ${d >= 0 ? '+' : ''}${d}.`);
      },
    },
  }),
  meuRuido: ([v], nome) => ({
    quando: {
      revelou: () => {
        const d = sorteio(v);
        R.use.delta += d;
        log(`${nome}: a sua soma mudou ${d >= 0 ? '+' : ''}${d}.`);
      },
    },
  }),
  vitoriaCura: ([v], nome) => ({
    quando: { venceu: (c) => void (c.lado === 'rv' && rvRecupera(v, nome)) },
  }),
  descMenos: () => ({ calc: { descRodada: (_c, b) => Math.min(b, R.discUsed || 0) } }),
  espelhoMe: () => ({
    calc: { soma: (c, b) => (c.lado === 'me' ? b + soma(c.cartas, (g) => 21 - 2 * g.v) : b) },
  }),
  parLonge: () => ({
    calc: {
      margem: (c, b) =>
        c.lado === 'me' && c.cartas && c.cartas.length && somaCrua(c.cartas) % 2 === 0 ? b - 2 : b,
    },
  }),
};

function efeitoDo(k: string | null | undefined): Efeito | null {
  if (!k) return null;
  const ch = CHAOS[k];
  if (!ch || !ch.fx) return null;
  const f = ch.p ? () => PRIM[ch.p!](ch.a || [], ch.n) : COMUNS[k];
  if (!f) return null;
  return { id: 'caos:' + k, nome: ch.n, dono: 'mesa', ...f() };
}

let chave = '';
let cache: Efeito[] = [];
registrarFonte(() => {
  if (!R) return [];
  const k = (R.chaos || '') + '|' + (R.chaos2 || '');
  if (k === chave) return cache;
  chave = k;
  cache = [efeitoDo(R.chaos), efeitoDo(R.chaos2)].filter((e): e is Efeito => !!e);
  return cache;
});
