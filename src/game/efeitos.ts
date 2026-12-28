// Efeitos com gatilho: o lugar único onde itens equipáveis, Magias, Caos, rivais e habilidades
// novas se penduram no jogo, em vez de cada um virar um `if` espalhado pelo motor.
//
// Um efeito diz QUANDO age (gancho) e/ou o que CALCULA (um ajuste em cima de um valor base).
// Quem tem efeitos registra uma fonte (`registrarFonte`): uma função que devolve os efeitos que
// valem agora (os equipáveis do jogador, o Caos da rodada, as habilidades do rival...).
//
// Regras para quem escreve um efeito:
// - sorteio só com Math.random (passando por rng.ts), como o resto do motor;
// - não chame render(): quem disparou o gancho redesenha no fim;
// - para mexer em cartas use as funções do motor (take, steal, compras do monte...), para o efeito
//   respeitar teto da rodada, imunidades e o histórico.

import type { Card } from './types.ts';

export type Lado = 'me' | 'rv';

// momentos em que um efeito pode agir
export type Gancho =
  | 'inicioPartida' // depois de montar a partida (mãos, monte, rival)
  | 'inicioRodada' // depois de sortear o Caos da rodada, monstro dormindo
  | 'revelou' // os dois jogaram e o monstro acordou (antes dos itens de monstro acordado)
  | 'venceu' // quem está em `lado` venceu a rodada (por aproximação ou cravando)
  | 'cravou' // quem está em `lado` cravou (vem depois de 'venceu')
  | 'perdeu' // quem está em `lado` perdeu a rodada
  | 'fimRodada' // a rodada terminou (depois de tirar e devolver cartas)
  | 'fimPartida' // a partida acabou; `venceu` diz se foi o jogador
  | 'jogou' // v20: você escolheu a jogada (antes de o rival escolher)
  | 'descartou'; // v20: você descartou (`cartas`)

// valores que um efeito pode ajustar (cada um recebe o valor base e devolve o novo)
export type Calculo =
  | 'soma' // soma final de um lado na rodada
  | 'flex' // v23.2: bônus ±N de um lado: o jogo usa +N ou −N, o que deixar mais perto do alvo
  | 'margem' // margem de um lado
  | 'roubo' // cartas roubadas ao cravar (antes do teto)
  | 'elim' // cartas eliminadas ao vencer por aproximação (antes do teto)
  | 'maxJogar' // goblins que o jogador pode jogar
  | 'mao' // cartas na mão no começo da partida
  | 'desc' // descartes por partida
  | 'rvMaxJogar' // goblins que o rival pode jogar (Apito)
  | 'rvMinJogar' // goblins que o rival tem que jogar (Corda)
  | 'minJogar' // goblins que o jogador tem que jogar (Iara)
  | 'descRodada' // descartes que valem nesta rodada (Mão Leve, Peia)
  | 'ouroFim' // v22: ouro a mais no fim da run (habilidades)
  | 'precoBruxa' // v22: preço de uma Magia na Barraca da Bruxa
  | 'precoLoja' // v22: preço de um item na loja do caminho
  | 'cresce' // v22: quanto uma Magia que cresce cresce de uma vez
  | 'alvo' // o valor do monstro antes de itens e passivas (Caos de monstro)
  | 'semItens' // 1 = o jogador não pode usar itens agora (Monges, Pisadeira)
  | 'bolsa' // vagas da Bolsa
  | 'perde'; // usos por partida de "perder 1 carta a menos quando o rival chega mais perto"

export interface Contexto {
  lado: Lado; // de quem é a vez do efeito (quem venceu, quem soma...)
  exato?: boolean; // a rodada foi cravada
  venceu?: boolean; // fimPartida: o jogador venceu
  cartas?: Card[]; // soma: os goblins que este lado está jogando (ou testando)
}

// o resultado da rodada antes de aplicar (quem venceu, se cravou e o texto)
export interface Resultado {
  win: 'me' | 'rv' | 'tie' | 'none';
  exact: boolean;
  txt: string;
}

export interface Efeito {
  id: string;
  nome: string; // aparece no histórico quando o efeito age
  dono: Lado | 'mesa'; // a quem pertence (o jogador, o rival ou a mesa, no caso dos Caos)
  quando?: Partial<Record<Gancho, (c: Contexto) => void>>;
  calc?: Partial<Record<Calculo, (c: Contexto, base: number) => number>>;
  // muda o resultado da rodada antes de ele ser aplicado (Moeda de Duas Caras, Espantalho...)
  resultado?: (r: Resultado) => Resultado;
}

type Fonte = () => Efeito[];
const fontes: Fonte[] = [];

// só para a auditoria (ferramentas/auditoria.ts): conta quantas vezes cada efeito agiu
// (gatilho chamado, cálculo que mudou o valor, resultado mudado). Desligado, custa um `if`.
export const espiao: { on: boolean; agiu: Record<string, number> } = { on: false, agiu: {} };
const conta = (k: string) => (espiao.agiu[k] = (espiao.agiu[k] || 0) + 1);

// quem tem efeitos (equipáveis, Caos, rival...) registra aqui uma vez, ao carregar o módulo
export function registrarFonte(f: Fonte) {
  fontes.push(f);
}
// só para testes: tira uma fonte registrada
export function tirarFonte(f: Fonte) {
  const i = fontes.indexOf(f);
  if (i >= 0) fontes.splice(i, 1);
}

export function ativos(): Efeito[] {
  const out: Efeito[] = [];
  for (const f of fontes) out.push(...f());
  return out;
}

// avisa todos os efeitos que valem agora que um momento chegou
export function disparar(g: Gancho, c: Contexto) {
  if (!fontes.length) return;
  for (const e of ativos()) {
    const f = e.quando?.[g];
    if (!f) continue;
    if (espiao.on) conta(e.id + ':' + g);
    f(c);
  }
}

// passa o resultado da rodada pelos efeitos que podem mudá-lo
export function ajustarResultado(r: Resultado): Resultado {
  if (!fontes.length) return r;
  for (const e of ativos())
    if (e.resultado) {
      const n = e.resultado(r);
      if (espiao.on && (n.win !== r.win || n.exact !== r.exact)) conta(e.id + ':resultado');
      r = n;
    }
  return r;
}

// passa um valor por todos os efeitos que o ajustam, em ordem
export function calcular(k: Calculo, c: Contexto, base: number): number {
  if (!fontes.length) return base;
  let v = base;
  // sem montar lista nova: este cálculo roda milhares de vezes por rodada
  for (const fonte of fontes)
    for (const e of fonte()) {
      const f = e.calc && e.calc[k];
      if (!f) continue;
      if (espiao.on) {
        const n = f(c, v);
        if (n !== v) conta(e.id + ':' + k);
        v = n;
      } else v = f(c, v);
    }
  return v;
}
