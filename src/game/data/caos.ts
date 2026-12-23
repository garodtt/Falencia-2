import type { Chaos } from '../types.ts';

// tier: 1 leve, 2 médio, 3 pesado
export const CHAOS: Record<string, Chaos> = {
  anao: { n: 'Monstro Sonolento', f: 'Monstro', tier: 1, t: 'O monstro vale −6 (mínimo 1).' },
  gigante: { n: 'Monstro Enfurecido', f: 'Monstro', tier: 1, t: 'O monstro vale +10.' },
  lua: {
    n: 'Lua Cheia',
    f: 'Monstro',
    tier: 1,
    t: 'A lua ilumina o covil: você vê o valor do monstro antes de jogar.',
  },
  mutante: {
    n: 'Monstro Inquieto',
    f: 'Monstro',
    tier: 2,
    t: 'Na revelação, o monstro muda +5 ou −5 (sorteio).',
  },
  faminto: {
    n: 'Monstro Faminto',
    f: 'Monstro',
    tier: 2,
    t: 'O monstro vale +1 para cada goblin jogado na mesa, dos dois lados.',
  },
  nevoa: {
    n: 'Névoa do Pântano',
    f: 'Monstro',
    tier: 2,
    t: 'Ninguém pode espiar o monstro nesta rodada.',
  },
  maior: { n: 'Queda de Braço', f: 'Disputa', tier: 1, t: 'Vence a maior soma. Ninguém crava.' },
  menor: {
    n: 'Esconde-Esconde',
    f: 'Disputa',
    tier: 1,
    t: 'Vence a menor soma. Jogue pelo menos 2 goblins. Ninguém crava.',
  },
  inverso: {
    n: 'Fuga do Covil',
    f: 'Disputa',
    tier: 3,
    t: 'Vence quem ficar mais longe do monstro. Ninguém crava.',
  },
  zona: { n: 'Areia Movediça', f: 'Disputa', tier: 3, t: 'Somas de 20 a 30 afundam e perdem.' },
  ima: {
    n: 'Lama Grudenta',
    f: 'Disputa',
    tier: 3,
    t: 'Somas de 20 a 30 contam 3 mais longe do monstro.',
  },
  iguais: { n: 'Duelo de Espelhos', f: 'Disputa', tier: 3, t: 'Somas iguais: ninguém vence.' },
  caca: {
    n: 'Caça ao Líder',
    f: 'Disputa',
    tier: 3,
    t: 'Quem começou a rodada com mais cartas não tem margem e perde os empates.',
  },
  minmax: {
    n: 'Mundo de Cabeça para Baixo',
    f: 'Goblins',
    tier: 2,
    t: 'Os goblins valem 21 − o número impresso.',
  },
  festa: {
    n: 'Festa do Território',
    f: 'Goblins',
    tier: 1,
    t: 'Goblins da cor sorteada valem +3 nesta rodada.',
  },
  tropa: {
    n: 'Tropa Unida',
    f: 'Goblins',
    tier: 2,
    t: 'Cada goblin vale +2 se outro da mesma cor for jogado junto.',
  },
  solitario: { n: 'Duelo Solitário', f: 'Goblins', tier: 2, t: 'Cada lado joga só 1 goblin.' },
  horda: { n: 'Horda', f: 'Goblins', tier: 1, t: 'Cada lado pode jogar até 4 goblins.' },
  banquete: {
    n: 'Banquete dos Vencedores',
    f: 'Espólio',
    tier: 2,
    t: 'As cartas que o perdedor jogou vão para a mão do vencedor.',
  },
  feira: {
    n: 'Mercado Ambulante',
    f: 'Espólio',
    tier: 1,
    t: 'No fim da rodada, os dois ganham 1 item.',
  },
  tesouro: {
    n: 'Tesouro no Covil',
    f: 'Espólio',
    tier: 1,
    t: 'Se você vencer a rodada, ganha 3 cobres.',
  },
  coletor: {
    n: 'Cobrador de Impostos',
    f: 'Espólio',
    tier: 2,
    t: 'Quem perde a rodada paga 2 cobres (se você vencer, recebe 2).',
  },
  saque: {
    n: 'Noite de Saque',
    f: 'Espólio',
    tier: 2,
    t: 'Vencer por aproximação rouba 1 carta em vez de eliminar.',
  },
  tregua: {
    n: 'Trégua',
    f: 'Espólio',
    tier: 1,
    t: 'Ninguém rouba nem elimina cartas da mão; só as cartas jogadas pelo perdedor vão para o cemitério.',
  },
  peste: {
    n: 'Peste Goblin',
    f: 'Espólio',
    tier: 3,
    t: 'Quem perder a rodada perde 1 carta a mais da mão.',
  },
};
export const CK = Object.keys(CHAOS);
export const BADCH = CK.filter((k) => CHAOS[k].tier === 3);
