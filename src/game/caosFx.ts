// O que os Caos novos (v19) fazem, como efeitos com gatilho (efeitos.ts).
// Vale o Caos da rodada (R.chaos) e, com Dois Caos, o segundo (R.chaos2). Os Caos antigos (até a
// v18) continuam no motor; só os com fx: 1 em data/caos.ts passam por aqui.
import { CHAOS } from './data/caos.ts';
import { COR } from './data/base.ts';
import { IT } from './data/itens.ts';
import type { Efeito, Lado } from './efeitos.ts';
import { registrarFonte } from './efeitos.ts';
import { take } from './match.ts';
import { evalBoth } from './rules.ts';
import { rivalCompra } from './rival.ts';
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
  bandeira: () => ({
    calc: {
      soma: (c, b) => {
        const cs = c.cartas || [];
        if (!cs.length) return b;
        const n = [0, 0, 0, 0];
        cs.forEach((g) => n[g.c]++);
        const mc = n.indexOf(Math.max(...n));
        return b - soma(cs, (g) => (g.c === mc ? 0 : Math.ceil(g.v / 2)));
      },
    },
  }),
  pressa: () => ({ calc: { semItens: (_c, b) => (R.ph === 'acordado' ? 1 : b) } }),
  silencio: () => ({ calc: { semItens: () => 1 } }),
  pechao: () => ({ calc: { soma: (c, b) => b - soma(c.cartas, (g) => Math.max(0, g.v - 15)) } }),
  gigmesa: () => ({ calc: { soma: (c, b) => b + soma(c.cartas, (g) => Math.max(0, 6 - g.v)) } }),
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
};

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
