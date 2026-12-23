// Magias: r = raridade, d = desafio que libera (se houver)
import type { Magia } from '../types.ts';

export const MAG: Record<string, Magia> = {
  forca: { n: 'Força', r: 0, t: 'Sempre: este goblin vale +2 (soma com outras Magias e bônus).' },
  leveza: { n: 'Leveza', r: 0, t: 'Sempre: este goblin vale −2 (pode ficar negativo).' },
  faisca: { n: 'Faísca', r: 0, t: 'Sempre: este goblin vale +1.', d: 'Vencer uma partida' },
  sombra: { n: 'Sombra', r: 0, t: 'Sempre: este goblin vale −1.', d: 'Cravar uma rodada' },
  faro: {
    n: 'Faro',
    r: 1,
    t: 'Quando jogado: sua margem fica ±1 contra qualquer monstro, de qualquer cor.',
  },
  casca: {
    n: 'Casca Grossa',
    r: 1,
    t: 'Na mão: não pode ser escolhido quando você perde cartas por eliminação (pode ser roubado).',
  },
  bolso: {
    n: 'Bolso Fundo',
    r: 1,
    t: 'Na mão: não pode ser roubado quando o rival crava (pode ser eliminado).',
  },
  raiz: { n: 'Raiz', r: 1, t: 'Ao ser descartado: vai para o fundo do monte em vez do cemitério.' },
  merc: {
    n: 'Mercenário',
    r: 1,
    t: 'No baralho da run: cada partida vencida dá +2 cobres por goblin com Mercenário.',
  },
  tocha: { n: 'Tocha', r: 1, t: 'Quando jogado: vale +2 se o monstro for da cor deste goblin.' },
  pavio: { n: 'Pavio Curto', r: 1, t: 'Quando jogado: vale +3 se você perdeu a rodada anterior.' },
  eco: {
    n: 'Eco',
    r: 1,
    t: 'Ao ser descartado: você compra 1 carta a mais do monte.',
    d: 'Descartar 20 cartas numa run',
  },
  ajust: {
    n: 'Ajustável',
    r: 2,
    t: 'Quando jogado: vale de 2 a menos até 2 a mais; o jogo escolhe o valor que deixa você mais perto.',
  },
  solit: {
    n: 'Solitário',
    r: 2,
    t: 'Quando jogado sozinho (só ele na rodada): vale o dobro, depois das outras Magias.',
  },
  bando: {
    n: 'Bando',
    r: 2,
    t: 'Quando jogado: +1 para cada outro goblin da mesma cor jogado junto.',
  },
  guarda: {
    n: 'Guarda-costas',
    r: 2,
    t: 'Na mão: a 1ª eliminação de carta sua na partida é ignorada (uma vez por partida).',
  },
  peso: { n: 'Peso Morto', r: 2, t: 'Quando jogado: a soma do rival nesta rodada ganha −2.' },
  ladino: {
    n: 'Ladino',
    r: 2,
    t: 'Quando você crava com ele jogado: rouba também 1 item do rival, se houver vaga na Bolsa.',
  },
  espinho: {
    n: 'Espinho',
    r: 2,
    t: 'Se for roubado pelo rival: o rival perde 1 carta aleatória da mão.',
  },
  sortudo: {
    n: 'Sortudo',
    r: 2,
    t: 'Quando você vence a rodada com ele jogado: 25% de chance de ganhar 1 item descartável.',
  },
  cofre: { n: 'Cofrinho de Goblin', r: 2, t: 'Quando você crava com ele jogado: +3 cobres.' },
  broquel: {
    n: 'Broquel',
    r: 2,
    t: 'Quando você perde a rodada com ele jogado: perde 1 carta a menos da mão (as jogadas ainda vão para o cemitério).',
  },
  parp: {
    n: 'Par Perfeito',
    r: 2,
    t: 'Quando jogado junto com outro goblin do mesmo número: vale +3.',
  },
  gemeo: {
    n: 'Gêmeo',
    r: 3,
    t: 'Quando jogado: também pode valer o número +10 (se for até 10) ou −10 (se for 11+); o jogo escolhe o melhor.',
  },
  espelho: {
    n: 'Espelho',
    r: 3,
    t: 'Quando jogado: também pode valer 21 − o número dele; o jogo escolhe o melhor.',
  },
  mira: { n: 'Mira', r: 3, t: 'Quando jogado: sua margem fica ±2 contra qualquer monstro.' },
  teimoso: {
    n: 'Teimoso',
    r: 3,
    t: 'Quando você perde a rodada com ele jogado: ele volta para a mão em vez do cemitério.',
  },
  anular: {
    n: 'Anular',
    r: 3,
    t: 'Quando jogado: se o rival jogou um goblin com o mesmo número, os dois valem 0.',
  },
  ressur: {
    n: 'Ressurreição',
    r: 3,
    t: 'Quando você vence a rodada com ele jogado: 1 carta aleatória do seu cemitério volta para a mão.',
  },
  fantasma: {
    n: 'Fantasma',
    r: 3,
    t: 'Quando jogado: não conta no limite de goblins da rodada (dá para jogar 3 + o Fantasma).',
  },
  sangue: {
    n: 'Sanguessuga',
    r: 3,
    t: 'Quando você vence por aproximação com ele jogado: as cartas eliminadas do rival vão para a sua mão.',
  },
  maestro: {
    n: 'Maestro',
    r: 3,
    t: 'Quando jogado: cada outro goblin jogado junto vale +1.',
    d: 'Vencer uma rodada jogando 4 goblins',
  },
  camaleao: {
    n: 'Camaleão',
    r: 4,
    t: 'Sempre: tem as 6 características (conta para itens, passivas de monstro e combos).',
  },
  ceifador: { n: 'Ceifador', r: 4, t: 'Quando você crava com ele jogado: rouba 2 cartas a mais.' },
  coringa: {
    n: 'Coringa',
    r: 4,
    t: 'Quando jogado: vale qualquer número de 1 a 20; o jogo escolhe o melhor.',
    d: 'Cravar 3 rodadas seguidas',
  },
  miraP: {
    n: 'Mira Perfeita',
    r: 4,
    t: 'Quando jogado: sua margem fica ±4 contra qualquer monstro.',
    d: 'Vencer uma partida de 3+ rodadas cravando todas',
  },
  arco: {
    n: 'Arco-íris',
    r: 4,
    t: 'Quando jogado: conta como as 4 cores para a margem de cor do monstro.',
    d: 'Vencer 5 partidas numa run com baralho de uma cor só',
  },
  imortal: {
    n: 'Imortal',
    r: 4,
    t: 'Na mão: não pode ser roubado nem eliminado.',
    d: 'Vencer 10 partidas sem perder carta para o rival',
  },
  praga: {
    n: 'Praga',
    r: 4,
    t: 'Quando jogado: a distância do rival até o monstro conta em dobro nesta rodada.',
    d: 'Derrotar um chefe complexo',
  },
  dragao: {
    n: 'Dragão',
    r: 4,
    t: 'Sempre: vale +5 e não pode ser eliminado.',
    d: 'Derrotar 3 chefes na mesma run',
  },
  ampulh: {
    n: 'Ampulheta',
    r: 4,
    t: 'Quando jogado: cancela o Caos da rodada antes da revelação.',
    d: 'Vencer 5 rodadas com Caos Pesado numa run',
  },
};
export const MK = Object.keys(MAG);
