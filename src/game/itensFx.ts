// O que os itens novos (v17) fazem. Os antigos continuam em actions.ts (A.item).
//
// - USAR: itens de usar (Bolsa). Devolve false se não deu para usar agora (nada é gasto).
// - EQUIP: equipáveis. Cada um vira um Efeito (efeitos.ts) enquanto estiver numa vaga.
// - RODADA: itens usados nesta rodada que agem depois (Rede de Pesca, Espantalho...): o uso põe o
//   id em R.fxRodada, e o efeito vale até a rodada acabar.
// - REACAO: itens que agem sozinhos da Bolsa (Patuá).
import { CHAOS } from './data/caos.ts';
import { KINGS } from './data/reis.ts';
import { IK, IT, ITEMS, ib, ilv } from './data/itens.ts';
import { comNivel, desbloqueado, newMonsters } from './cards.ts';
import { bolsaCap } from './meta.ts';
import type { Efeito } from './efeitos.ts';
import { registrarFonte } from './efeitos.ts';
import { take } from './match.ts';
import { M, R, S, toast, toastQuiet } from './state.ts';
import { nextChaos, rivalChoose } from './rival.ts';
import { evalBoth, target } from './rules.ts';
import { rnd, shuf, uid } from './rng.ts';
import type { Choice, Modal } from './types.ts';

const escolha = (t: string, choices: Choice[], note?: string): Modal => ({
  kind: 'escolha',
  t,
  choices,
  note,
});
const log = (t: string) => R.log.unshift(t);
// não deu para usar agora: avisa e não gasta o item
const nao = (t: string) => {
  toast(t);
  return false;
};
const comprar = (n: number) => {
  let c = 0;
  for (; c < n && R.pile.length; c++) R.hand.push(R.pile.shift()!);
  return c;
};

// ---------- itens de usar ----------
// `gastar` tira o item da Bolsa (ou uma carga). Itens que abrem janela gastam só depois da escolha:
// põem o gasto em S.modalAfter.
type Usar = (l: number, gastar: () => void) => boolean | void;

export const USAR: Record<string, Usar> = {
  lanterna: (_l, gastar) => {
    const its = R.rv.items.map((k) => IT(k).n);
    R.rvVi = true; // a tela passa a mostrar os itens do rival até o fim da partida
    toast(its.length ? `O rival tem: ${its.join(', ')}.` : 'O rival não tem itens.');
    log(`Lanterna dos Mortos: ${its.length ? its.join(', ') : 'o rival não tem itens'}.`);
    gastar();
  },
  buzios: (_l, gastar) => {
    if (R.chaos === 'nevoa') return nao('A Névoa do Pântano não deixa ver o monstro.');
    const outros = shuf([...Array(31).keys()].map((i) => i + 10).filter((v) => v !== R.mon.v));
    const tres = shuf([R.mon.v, outros[0], outros[1]]).sort((a, b) => a - b);
    toast(`Búzios: o monstro é ${tres[0]}, ${tres[1]} ou ${tres[2]}.`);
    log(`Búzios: o monstro é ${tres.join(', ')} (um deles).`);
    gastar();
  },
  espelho: (_l, gastar) => {
    if (!R.rv.hand.length) return false;
    const g = R.rv.hand[rnd(R.rv.hand.length)];
    toast(`Espelho de Bolso: o rival tem um ${g.v}.`);
    log(`Espelho de Bolso: o rival tem um goblin ${g.v} na mão.`);
    gastar();
  },
  almanaque: (_l, gastar) => {
    R.forceNext = R.forceNext || nextChaos();
    toast(`Almanaque do Tempo: o próximo Caos será ${CHAOS[R.forceNext].n}.`);
    log(`Almanaque do Tempo: o próximo Caos será ${CHAOS[R.forceNext].n}.`);
    gastar();
  },
  apito: (_l, gastar) => rodada('apito', gastar),
  corda: (_l, gastar) => rodada('corda', gastar),
  espantalho: (_l, gastar) => rodada('espantalho', gastar),
  rede: (_l, gastar) => rodada('rede', gastar),
  polvora: (_l, gastar) => rodada('polvora', gastar),
  moeda2: (_l, gastar) => {
    const cara = Math.random() < 0.5;
    toast(
      cara
        ? 'Cara! Se você vencer esta rodada, conta como cravada.'
        : 'Coroa... você perde esta rodada.',
    );
    return rodada(cara ? 'moeda_cara' : 'moeda_coroa', gastar);
  },
  gaiola: (_l, gastar) => {
    if (R.rv.hand.length < 2) return nao('O rival tem poucas cartas para prender.');
    const g = R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0];
    (R.presos ||= []).push({ g, ate: R.round + 2 });
    log('Gaiola: 1 goblin do rival ficou preso por 2 rodadas.');
    gastar();
  },
  boneco: (_l, gastar) => {
    if (!R.hand.length) return false;
    S.modal = escolha(
      'Boneco de Barro: qual goblin copiar?',
      R.hand.map((g) => ({ a: 'boneco', v: g.uid!, card: g })),
    );
    S.modalAfter = gastar;
  },
  garrafada: (_l, gastar) => {
    if (!R.grave.length) return nao('Seu cemitério está vazio.');
    let c = 0;
    for (; c < 2 && R.grave.length; c++) R.hand.push(R.grave.splice(rnd(R.grave.length), 1)[0]);
    log(`Garrafada: ${c} carta(s) voltaram do cemitério.`);
    gastar();
  },
  sal: (_l, gastar) => {
    if (!R.mon.curse) return nao('Este monstro não tem maldição.');
    R.mon = { ...R.mon, curse: 0 };
    log('Sal Grosso: a maldição do monstro não vale nesta rodada.');
    gastar();
  },
  ferradura: (_l, gastar) => {
    if (!R.mons.length) R.mons = newMonsters();
    const outro = R.mons.pop()!;
    R.ferra = [R.mon, outro];
    S.modal = escolha('Ferradura: qual monstro fica?', [
      { a: 'ferra', v: '0', label: `Monstro ${R.mon.v}` },
      { a: 'ferra', v: '1', label: `Monstro ${outro.v}` },
    ]);
    S.modalAfter = gastar;
  },
  fita: (_l, gastar) => {
    const a = nextChaos();
    let b = nextChaos();
    for (let i = 0; b === a && i < 5; i++) b = nextChaos();
    S.modal = escolha(
      'Fita da Sorte: qual Caos vale na próxima rodada?',
      [a, b].map((c) => ({ a: 'fita', v: c, label: CHAOS[c].n, sub: CHAOS[c].t, tone: 'ghost' })),
    );
    S.modalAfter = gastar;
  },
  velapreta: (_l, gastar) => {
    if (!R.rv.items.length) return nao('O rival não tem itens.');
    const k = R.rv.items.splice(rnd(R.rv.items.length), 1)[0];
    log(`Vela Preta: o rival perdeu ${IT(k).n}.`);
    gastar();
  },
  mandinga: (_l, gastar) => {
    R.mandinga = true;
    log('Mandinga: o próximo item de soma do rival vai valer ao contrário.');
    gastar();
  },
  nota: (_l, gastar) => {
    R.coins += 10;
    R.divida = (R.divida || 0) + 15;
    toast('Nota Promissória: +10 cobres. Na próxima loja, o agiota cobra 15.');
    gastar();
  },
  cofrefurado: (_l, gastar) => {
    if (!R.bet.v) return nao('Faça uma aposta antes: o Cofre Furado dobra a aposta.');
    R.cofre = true;
    toast('Cofre Furado: a aposta desta partida vale o dobro.');
    gastar();
  },
  funda: (_l, gastar) => {
    R.use.delta += 1;
    gastar();
  },
  sinete: (_l, gastar) => {
    S.modal = escolha('Sinete do Reino', [
      { a: 'ajuste', v: '1', label: '+1' },
      { a: 'ajuste', v: '-1', label: '−1' },
    ]);
    S.modalAfter = gastar;
  },
  cantil: (_l, gastar) => {
    if (!comprar(1)) return nao('O monte acabou.');
    gastar();
  },
  lupa: (_l, gastar) => {
    if (!R.rvPre) {
      rivalChoose();
      R.rvPre = true;
    }
    const hid = R.rvPlay.filter((g) => !(R.clinS || []).includes(g.uid!));
    if (!hid.length) return nao('Você já viu todos os goblins que ele vai jogar.');
    const g = hid[rnd(hid.length)];
    R.clinS = (R.clinS || []).concat(g.uid!);
    R.clin = R.clinS[0];
    log('Lupa Rachada: você viu 1 goblin que o rival vai jogar.');
    gastar();
  },
  caveira: (_l, gastar) => {
    // não pode esvaziar nenhuma das mãos antes de alguém jogar
    if (R.hand.length < 2) return nao('Você precisa de 2 cartas na mão para a Caveira.');
    if (R.rv.hand.length < 3) return nao('O rival tem cartas de menos para a Caveira.');
    take('rv', 2, 'elim');
    take('me', 1, 'elim');
    log('Caveira Risonha: o rival perdeu 2 cartas e você perdeu 1.');
    gastar();
  },
  pacto: (_l, gastar) => {
    if (R.hand.length < 3) return nao('Você precisa de 3 cartas na mão para o Pacto.');
    take('me', 2, 'elim');
    log('Pacto de Sangue: você perdeu 2 cartas. Se vencer por aproximação, vira cravada.');
    return rodada('pacto', gastar);
  },
  livro: (_l, gastar) => {
    const e = evalBoth();
    R.use.delta += target() - e.me.sum;
    log('Livro de Capa Preta: sua soma virou exatamente o alvo.');
    gastar();
  },
  // ---------- v23: segunda leva ----------
  // v24: itens que mexem na regra (eram itens de somar)
  bigorna: (_l, gastar) => {
    if (!R.rvPlay.length) return nao('O rival não jogou goblins.');
    rodada('bigorna', gastar);
  },
  monoculo: (_l, gastar) => rodada('monoculo', gastar),
  nariz: (_l, gastar) => {
    if (!R.rvPlay.length) return nao('O rival não jogou goblins.');
    if (!R.rv.hand.length) return nao('O rival não tem cartas na mão.');
    const m = R.rvPlay.reduce((a, x) => (x.v > a.v ? x : a));
    const n = R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0];
    R.rvPlay.splice(R.rvPlay.indexOf(m), 1, n);
    R.rv.hand.push(m);
    log(`Dedo-Duro: o rival trocou o ${m.v} por um ${n.v}.`);
    gastar();
  },
  pomada: (_l, gastar) => {
    if (R.rvPre) return nao('O rival já escolheu a jogada.');
    if (R.rv.hand.length < 2) return nao('O rival tem só 1 carta.');
    const g = R.rv.hand.reduce((x, y) => (y.v > x.v ? y : x));
    R.rv.hand.splice(R.rv.hand.indexOf(g), 1);
    R.algema = (R.algema || []).concat(g);
    log(`Algema: o ${g.v} do rival ficou preso nesta rodada.`);
    rodada('pomada', gastar);
  },
  machucado: (_l, gastar) => {
    if (!R.rv.hand.length) return nao('O rival não tem cartas.');
    if (!R.rvPre) {
      rivalChoose();
      R.rvPre = true;
    }
    const vs = R.rvPlay.map((g) => g.v).join(', ');
    toast(`Olho na Fresta: o rival vai jogar ${vs}.`);
    log(`Olho na Fresta: o rival vai jogar ${vs}.`);
    gastar();
  },
  dado: (l, gastar) => {
    const ns = shuf([-3, -2, -1, 0, 1, 2, 3])
      .slice(0, l + 1)
      .sort((a, b) => a - b);
    S.modal = escolha(
      'Dado Viciado',
      ns.map((n) => ({
        a: 'ajuste',
        v: String(n),
        label: n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0',
      })),
    );
    S.modalAfter = gastar;
  },
  regua: (_l, gastar) => rodada('regua', gastar),
  balanca: (_l, gastar) => rodada('balanca', gastar),
  pedraima: (l, gastar) => {
    const T = target(),
      s = evalBoth().me.sum;
    if (s === T) return nao('Sua soma já é o monstro.');
    const passo = Math.min(l + 1, Math.abs(s - T));
    R.use.grito += Math.sign(s - T) * passo;
    log(`Pedra-Ímã: o monstro andou ${passo} na direção da sua soma.`);
    gastar();
  },
  vassoura: (_l, gastar) => {
    const n = R.hand.length;
    if (!n) return nao('Sua mão está vazia.');
    R.pile = shuf(R.pile.concat(R.hand));
    R.hand = R.pile.splice(0, n);
    log(`Vassoura de Piaçava: você trocou a mão inteira (${n} cartas).`);
    gastar();
  },
  peneira: (l, gastar) => {
    const k = Math.min(l + 2, R.pile.length);
    if (!k) return nao('O monte acabou.');
    S.modal = escolha(
      'Peneira',
      R.pile.slice(0, k).map((g) => ({ a: 'itemEsc', v: 'peneira:' + g.uid, card: g })),
      'Qual goblin vem para a mão? Os outros ficam no monte.',
    );
    S.modalAfter = gastar;
  },
  anzol: (_l, gastar) => {
    if (!R.hand.length || !R.rv.hand.length) return nao('Alguma das mãos está vazia.');
    const meu = R.hand.splice(rnd(R.hand.length), 1)[0];
    const dele = R.rv.hand.splice(rnd(R.rv.hand.length), 1)[0];
    R.hand.push(dele);
    R.rv.hand.push(meu);
    log(`Anzol de Prata: você pescou um ${dele.v} e deu um ${meu.v} ao rival.`);
    gastar();
  },
  berrante: (_l, gastar) => rodada('berrante', gastar),
  cartomante: (_l, gastar) => {
    if (!R.rvPre) {
      rivalChoose();
      R.rvPre = true;
    }
    const n = R.rvPlay.length;
    toast(`Cartomante: o rival vai jogar ${n} goblin${n === 1 ? '' : 's'}.`);
    log(`Baralho de Cartomante: o rival vai jogar ${n} goblin${n === 1 ? '' : 's'}.`);
    gastar();
  },
  farnel: (l, gastar) => {
    R.nextHand = (R.nextHand || 0) + l + 1;
    toast(`Farnel: a próxima partida começa com ${R.nextHand} cartas a mais na mão.`);
    gastar();
  },
  mealheiro: (_l, gastar) => {
    R.fxProx = (R.fxProx || []).concat('mealheiro');
    toast('Mealheiro: nesta partida, cada rodada vencida dá +2 cobres.');
    gastar();
  },
};

// v23: o que acontece quando o jogador escolhe na janela de um item ('peneira:uid')
export const ESCOLHE: Record<string, (v: string) => void> = {
  peneira: (v) => {
    const i = R.pile.findIndex((g) => g.uid === v);
    if (i < 0) return;
    const g = R.pile.splice(i, 1)[0];
    R.hand.push(g);
    log(`Peneira: o ${g.v} veio para a sua mão.`);
  },
};

function rodada(id: string, gastar: () => void) {
  if (!R.fxRodada.includes(id)) R.fxRodada.push(id);
  gastar();
  return true;
}

// ---------- efeitos de quem foi usado nesta rodada ----------
const RODADA: Record<string, Omit<Efeito, 'id' | 'dono'>> = {
  apito: { nome: 'Apito', calc: { rvMaxJogar: (_c, b) => b - 1 } },
  corda: { nome: 'Corda', calc: { rvMinJogar: (_c, b) => Math.max(b, 3) } },
  espantalho: {
    nome: 'Espantalho',
    resultado: (r) =>
      r.win === 'rv' && r.exact
        ? { ...r, exact: false, txt: r.txt + 'Espantalho: o rival acertou, mas não cravou. ' }
        : r,
  },
  moeda_cara: {
    nome: 'Moeda de Duas Caras',
    resultado: (r) =>
      r.win === 'me' && !r.exact ? { ...r, exact: true, txt: r.txt + 'Cara: virou cravada! ' } : r,
  },
  moeda_coroa: {
    nome: 'Moeda de Duas Caras',
    resultado: (r) => ({ win: 'rv', exact: false, txt: r.txt + 'Coroa: você perdeu a rodada. ' }),
  },
  pacto: {
    nome: 'Pacto de Sangue',
    resultado: (r) =>
      r.win === 'me' && !r.exact ? { ...r, exact: true, txt: r.txt + 'Pacto: virou cravada! ' } : r,
  },
  polvora: { nome: 'Pólvora', calc: { elim: (_c, b) => b + 1 } },
  // v23
  regua: {
    nome: 'Régua de Carpinteiro',
    calc: { margem: (c, b) => (c.lado === 'me' ? Math.max(b, 2) : b) },
  },
  // v24
  bigorna: {
    nome: 'Bigorna de Bolso',
    calc: {
      soma: (c, b) =>
        c.lado === 'rv' && c.cartas && c.cartas.length
          ? b - Math.max(...c.cartas.map((g) => g.v))
          : b,
    },
  },
  monoculo: {
    nome: 'Monóculo Torto',
    resultado: (r) => {
      const e = evalBoth();
      const win = e.me.raw > e.rv.raw ? 'me' : e.rv.raw > e.me.raw ? 'rv' : 'tie';
      return { win, exact: false, txt: r.txt + 'Monóculo Torto: venceu quem ficou mais longe. ' };
    },
  },
  // a carta presa pela Algema volta para a mão do rival na revelação (ele só não pôde jogá-la)
  pomada: {
    nome: 'Algema',
    quando: {
      revelou: () => {
        if (!R.algema || !R.algema.length) return;
        R.rv.hand.push(...R.algema);
        R.algema = [];
      },
    },
  },
  balanca: {
    nome: 'Balança Torta',
    resultado: (r) =>
      r.win === 'tie'
        ? { win: 'me', exact: false, txt: r.txt + 'Balança Torta: o empate é seu. ' }
        : r,
  },
  berrante: {
    nome: 'Berrante',
    calc: { rvMaxJogar: (_c, b) => Math.min(b, 2), rvMinJogar: (_c, b) => Math.max(b, 2) },
  },
  mealheiro: {
    nome: 'Mealheiro',
    quando: { venceu: (c) => void (c.lado === 'me' && (R.coins += 2)) },
  },
  rede: {
    nome: 'Rede de Pesca',
    quando: {
      venceu: (c) => {
        if (c.lado !== 'me') return;
        const g = R.rvPlay.find((x) => R.rv.grave.includes(x));
        if (!g) return;
        R.rv.grave.splice(R.rv.grave.indexOf(g), 1);
        R.hand.push(g);
        log(`Rede de Pesca: o ${g.v} do rival veio para a sua mão.`);
      },
    },
  },
};

// ---------- equipáveis ----------
const corRei = () => (M.rei != null ? KINGS[M.rei].cor : -1);
const usos = (k: string) => R.uses[k] || 0;
const usou = (k: string) => (R.uses[k] = usos(k) + 1);

export const EQUIP: Record<string, (l: number) => Omit<Efeito, 'id' | 'dono'>> = {
  bornal: (l) => ({ nome: 'Bornal', calc: { desc: (_c, b) => b + l } }),
  botas: (l) => ({
    nome: 'Botas de Ferro',
    // v23.3: conta a jogada que está sendo avaliada (c.cartas), não só a da mesa: a prévia da
    // seleção e o robô também veem o bônus
    calc: { flex: (c, b) => (c.lado === 'me' && (c.cartas || R.play).length >= 3 ? b + l : b) },
  }),
  lenco: (l) => ({
    nome: 'Lenço do Reino',
    calc: {
      flex: (c, b) => {
        if (c.lado !== 'me') return b;
        const cs = c.cartas || R.play;
        const da = cs.filter((g) => g.c === corRei()).length;
        const so = l >= 2 && cs.length === 1 && cs[0].c !== corRei() ? 1 : 0;
        return b + da * (l >= 3 ? 2 : 1) + so;
      },
    },
  }),
  ferraporta: (l) => ({
    nome: 'Ferradura na Porta',
    quando: {
      perdeu: (c) => {
        if (c.lado !== 'me' || usos('ferraporta') >= l) return;
        const volta = R.play.filter((g) => R.grave.includes(g));
        if (!volta.length) return;
        usou('ferraporta');
        volta.forEach((g) => {
          R.grave.splice(R.grave.indexOf(g), 1);
          R.hand.push(g);
        });
        log('Ferradura na Porta: suas cartas jogadas voltaram para a mão.');
      },
    },
  }),
  luva: (l) => ({
    nome: 'Luva da Sorte',
    calc: {
      margem: (c, b) =>
        c.lado === 'me' &&
        ((c.cartas || R.play).length === 1 || (l >= 3 && (c.cartas || R.play).length === 2))
          ? Math.max(b, l >= 2 ? 2 : 1)
          : b,
    },
  }),
  cofrinho: (l) => ({
    nome: 'Cofrinho de Barro',
    quando: { venceu: (c) => void (c.lado === 'me' && (R.coins += l)) },
  }),
  bussola: (l) => ({
    nome: 'Bússola Torta',
    quando: {
      inicioRodada: () => {
        if (R.chaos === 'nevoa') return;
        const v = R.mon.v;
        let t: string;
        if (l === 1) t = v >= 25 ? '25 ou mais' : 'menos de 25';
        else {
          const f = l === 2 ? 5 : 3;
          const a = 10 + Math.floor((v - 10) / f) * f;
          t = `entre ${a} e ${Math.min(40, a + f - 1)}`;
        }
        R.bussola = t;
        log(`Bússola Torta: o monstro é ${t}.`);
      },
    },
  }),
  corvo: (l) => ({
    nome: 'Corvo de Estimação',
    quando: {
      venceu: (c) => {
        if (c.lado !== 'me' || !R.rv.items.length) return;
        const vale = c.exato || l >= 3 || (l >= 2 && Math.random() < 0.5);
        if (!vale) return;
        const k = R.rv.items.splice(rnd(R.rv.items.length), 1)[0];
        R.items.push(k);
        log(`Corvo de Estimação: trouxe ${IT(k).n} do rival.`);
      },
    },
  }),
  talisma: (l) => ({ nome: 'Talismã de Osso', calc: { perde: (_c, b) => b + l } }),
  sacola: (l) => ({ nome: 'Sacola Remendada', calc: { bolsa: (_c, b) => b + l } }),
  anel: (l) => ({
    nome: 'Anel do Monte',
    calc: {
      mao: (_c, b) => b + (l >= 2 ? 2 : 1),
      desc: (_c, b) => b + (l >= 3 ? 1 : 0),
    },
  }),
  dente: () => ({
    nome: 'Dente de Lobisomem',
    calc: { flex: (c, b) => (c.lado === 'me' ? b + 2 : b) },
    quando: {
      perdeu: (c) => {
        if (c.lado !== 'me' || !R.hand.length) return;
        take('me', 1, 'elim');
        log('Dente de Lobisomem: você perdeu 1 carta a mais.');
      },
    },
  }),
  moedamal: () => ({
    nome: 'Moeda Maldita',
    calc: { mao: (_c, b) => b - 1 },
    quando: { venceu: (c) => void (c.lado === 'me' && (R.coins += 3)) },
  }),
  olhogordo: () => ({
    nome: 'Olho Gordo',
    calc: { roubo: (c, b) => (c.lado === 'rv' ? b + 1 : b) },
    quando: {
      inicioRodada: () => {
        if (R.round === 1 && R.chaos !== 'nevoa') {
          R.use.peek = true;
          log('Olho Gordo: você vê o monstro nesta rodada.');
        }
      },
    },
  }),
  trevo: () => ({
    nome: 'Trevo de Quatro Folhas',
    calc: { margem: (c, b) => (c.lado === 'me' ? Math.max(b, 1) : b) },
  }),
  caneco: () => ({
    nome: 'Caneco do Rei',
    quando: {
      venceu: (c) => {
        if (c.lado === 'me' && comprar(1)) log('Caneco do Rei: você comprou 1 carta.');
      },
    },
  }),
  peixeira: () => ({
    nome: 'Peixeira Encantada',
    calc: { roubo: (c, b) => (c.lado === 'me' ? b + 1 : b) },
    quando: { cravou: (c) => void (c.lado === 'me' && (R.coins += 3)) },
  }),
  // ---------- v23 ----------
  gibao: (l) => ({
    nome: 'Gibão de Couro',
    calc: {
      roubo: (c, b) =>
        c.lado !== 'rv'
          ? b
          : l === 1
            ? Math.min(b, Math.max(1, b - 1))
            : Math.max(0, b - (l >= 3 ? 2 : 1)),
    },
  }),
  alpercata: (l) => ({
    nome: 'Alpercata',
    quando: {
      descartou: () => {
        if (usos('alpercata') >= l || !comprar(1)) return;
        usou('alpercata');
        log('Alpercata: você comprou 1 carta a mais.');
      },
    },
  }),
  canga: (l) => ({
    nome: 'Canga de Boi',
    calc: {
      soma: (c, b) => {
        if (c.lado !== 'me' || (c.cartas || R.play).length !== 2) return b;
        if (l === 1) return b + 1;
        const T = target();
        const ds = l >= 3 ? [-2, -1, 1, 2] : [-1, 1];
        return ds.map((d) => b + d).reduce((x, y) => (Math.abs(y - T) < Math.abs(x - T) ? y : x));
      },
    },
  }),
  candeeiro: (l) => {
    const mostra = (n: number) => {
      const vs = shuf(R.rv.hand.slice())
        .slice(0, n)
        .map((g) => g.v);
      if (!vs.length) return;
      log(`Candeeiro: o rival tem ${vs.join(' e ')} na mão.`);
      toastQuiet(`Candeeiro: o rival tem ${vs.join(' e ')}.`);
    };
    return {
      nome: 'Candeeiro',
      quando: l >= 3 ? { inicioRodada: () => mostra(1) } : { inicioPartida: () => mostra(l) },
    };
  },
  bisaco: (l) => ({
    nome: 'Bisaco',
    quando: {
      fimPartida: (c) => {
        if (!c.venceu) return;
        const n = Math.min(R.hand.length, [4, 6, 8][l - 1]);
        if (!n) return;
        R.coins += n;
        log(`Bisaco: +${n} cobres pelas cartas que sobraram.`);
      },
    },
  }),
  cinto: (l) => {
    const atras = () => !!R.cnt && R.cnt.me < R.cnt.rv;
    return {
      nome: 'Cinto de Fivela',
      calc: {
        maxJogar: (_c, b) =>
          l >= 3 || atras() || (l === 2 && !!R.cnt && R.cnt.me === R.cnt.rv) ? b + 1 : b,
        flex: (c, b) => (l >= 3 && c.lado === 'me' && atras() ? b + 1 : b),
      },
    };
  },
  chifre: () => ({
    nome: 'Chifre de Bode',
    calc: { maxJogar: (_c, b) => b + 1, desc: () => 0 },
  }),
  olhovidro: () => ({
    nome: 'Olho de Vidro',
    quando: {
      inicioRodada: () => {
        if (R.chaos === 'nevoa') return;
        R.use.peek = true;
        R.rvUse.peek = true;
      },
    },
  }),
  sapo: () => ({ nome: 'Sapo de Boca Costurada', calc: { semItens: () => 1 } }),
  viola: () => ({
    nome: 'Viola de Repentista',
    resultado: (r) =>
      r.win === 'me' && !r.exact && Math.random() < 1 / 3
        ? { ...r, exact: true, txt: r.txt + 'Viola de Repentista: virou cravada! ' }
        : r,
  }),
  sanfona: () => ({
    nome: 'Sanfona de Oito Baixos',
    calc: { maxJogar: (_c, b) => b + 1, desc: (_c, b) => b + 1 },
  }),
  estrela: () => ({
    nome: 'Estrela de Couro',
    quando: {
      inicioPartida: () => {
        if (R.items.length >= bolsaCap()) return;
        const pool = IK.filter((k) => !ITEMS[k].rare && !ITEMS[k].tipo && desbloqueado(k));
        if (!pool.length) return;
        const k = comNivel(pool[rnd(pool.length)]);
        R.items.push(k);
        log(`Estrela de Couro: ${IT(k).n} entrou na sua Bolsa.`);
      },
    },
  }),
};

// ---------- itens que agem sozinhos da Bolsa ----------
const REACAO: Record<string, Omit<Efeito, 'id' | 'dono'>> = {
  patua: {
    nome: 'Patuá',
    quando: {
      inicioRodada: () => {
        if (!R.chaos || CHAOS[R.chaos].tier < 3) return;
        const i = R.items.findIndex((x) => ib(x) === 'patua');
        if (i < 0) return;
        R.items.splice(i, 1);
        log(`Patuá: o Caos ${CHAOS[R.chaos].n} foi cancelado.`);
        toastQuiet(`Patuá cancelou ${CHAOS[R.chaos].n}.`);
        R.chaos = null;
        R.festa = null;
      },
    },
  },
};

// goblins presos pela Gaiola voltam para a mão do rival na hora certa
const SOLTAR: Efeito = {
  id: 'gaiola',
  nome: 'Gaiola',
  dono: 'me',
  quando: {
    inicioRodada: () => {
      if (!R.presos?.length) return;
      const livres = R.presos.filter((p) => p.ate <= R.round);
      R.presos = R.presos.filter((p) => p.ate > R.round);
      livres.forEach((p) => R.rv.hand.push(p.g));
    },
  },
};

registrarFonte(() => {
  if (!R) return [];
  const out: Efeito[] = [];
  for (const x of R.equip || []) {
    const f = EQUIP[ib(x)];
    if (f) out.push({ id: x, dono: 'me', ...f(ilv(x)) });
  }
  for (const id of R.fxRodada || []) {
    const e = RODADA[id];
    if (e) out.push({ id, dono: 'me', ...e });
  }
  for (const id of R.fxPartida || []) {
    const e = RODADA[id];
    if (e) out.push({ id: 'p_' + id, dono: 'me', ...e });
  }
  for (const x of R.items || []) {
    const e = REACAO[ib(x)];
    if (e && !out.some((o) => o.id === ib(x))) out.push({ id: ib(x), dono: 'me', ...e });
  }
  if (R.presos?.length) out.push(SOLTAR);
  return out;
});

// os ganhos de quem é passado de rodada a rodada: limpa no começo de cada rodada nova
export function novaRodadaItens() {
  R.fxRodada = [];
  R.bussola = null;
}
// e na partida nova
export function novaPartidaItens() {
  R.fxRodada = [];
  R.presos = [];
  R.mandinga = false;
  R.cofre = false;
  R.ferra = null;
}
// para o boneco
export const copiaTemp = (uidOrig: string) => {
  const g = R.hand.find((x) => x.uid === uidOrig);
  if (!g) return;
  R.hand.push({ ...g, uid: uid(), mg: [...(g.mg || [])], temp: 1 });
  log(`Boneco de Barro: uma cópia do ${g.v} entrou na sua mão.`);
};
