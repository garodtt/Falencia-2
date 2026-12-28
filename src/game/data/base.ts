// Números e nomes básicos do jogo: cores, características, raridades, regiões.

export const COR = ['Vermelho', 'Verde', 'Azul', 'Amarelo'];

// características (máscara de bits): um goblin pode ter várias
export const CH = 1,
  BA = 2,
  OC = 4,
  CN = 8,
  MA = 16,
  VE = 32;
export const TRAITS = [CH, BA, OC, CN, MA, VE];
export const TRN: Record<number, string> = {
  '1': 'Chapéu',
  '2': 'Cicatriz',
  '4': 'Monóculo',
  '8': 'Fedorento',
  '16': 'Maluco',
  '32': 'Pereba',
};
// abreviações de 3 letras (cabem na carta pequena)
export const TRA: Record<number, string> = {
  '1': 'Chp',
  '2': 'Cic',
  '4': 'Mon',
  '8': 'Fed',
  '16': 'Mal',
  '32': 'Per',
};
// características impressas por número: 1 e 20 têm as mesmas, 2 e 19, e assim por diante
export const TB = [0, 24, 20, 5, 12, 17, 34, 3, 40, 10, 33];
export const TR = (v: number) => TB[v <= 10 ? v : 21 - v];

export const RAR = ['Básica', 'Escassa', 'Rara', 'Épica', 'Lendária'];
export const SLOTS = [0, 1, 2, 3, 5]; // slots de Magia por raridade
export const XTR = [0, 0, 1, 1, 2]; // características extras sorteadas por raridade
export const SACR = [2, 5, 10, 20, 40]; // ouro do sacrifício por raridade

// passiva dos monstros: número -> característica que vale 0
export const CURSE: Record<number, number> = {
  '11': 1,
  '16': 2,
  '22': 4,
  '27': 8,
  '33': 16,
  '37': 32,
};
// chance (%) de cada raridade nos pacotes, por fase da run
export const PHASE = [
  [70, 22, 7, 1, 0],
  [50, 30, 15, 4, 1],
  [35, 32, 22, 9, 2],
  [20, 30, 30, 15, 5],
];
// teto de cartas que você tira do rival numa rodada vencida (roubo + eliminação somados)
export const TETO_CRAVA = 3;
export const TETO_PERTO = 2;
// no fim da run, cada 4 cobres que sobram viram 1 de ouro, até este máximo
export const OURO_COBRE_MAX = 100;
// v23.1: e no máximo 3 de ouro de cobre por partida vencida (perder cedo rende pouco ouro)
// v24: a sua mão no começo da partida acompanha a do rival: as cartas dele mais uma folga, que
// diminui ao longo da jornada ([até a partida, folga]). Contra rival fácil a partida é curta;
// contra chefe complexo, longa
export const MAO_FOLGA: [number, number][] = [
  [4, 4],
  [10, 2],
  [20, 1],
  [30, 0],
  [40, -1],
  [50, -2],
];
export const folgaMao = (n: number) => (MAO_FOLGA.find(([m]) => n <= m) || [0, 0])[1];
// quanto custa a Gorjeta da Dente-de-Ouro
export const GORJ_CUSTO = 1;
// v24: e quantas Gorjetas dá para pagar por partida (com partidas curtas, uma por rodada cravava
// quase sempre)
export const GORJ_PARTIDA = 3;
export const OURO_COBRE_VITORIA = 3;
export const LUNETAS = 3; // Lunetas (o item de espiar) que dá para comprar na run toda
export const BOLSA = [2, 4, 6, 8, 10]; // vagas de item por nível da Bolsa
export const FORJA = [0, 30, 70]; // ouro para forjar o nível seguinte de um item

// Caos leves das 3 primeiras partidas
export const GENTLE = ['lua', 'tesouro', 'feira', 'festa', 'horda', 'tregua'];

export const CONDS: Record<string, string> = {
  c3: 'Vencer perdendo no máximo 3 cartas',
  c2: 'Cravar pelo menos 2 vezes',
  c8: 'Vencer em até 8 rodadas',
  cd: 'Vencer sem usar descarte',
};

// [última partida da região, nome, descrição]
export const REGIOES: [number, string, string][] = [
  [20, 'Reino', 'partidas 1 a 20'],
  [30, 'Fronteira', 'partidas 21 a 30'],
  [40, 'Ermos', 'partidas 31 a 40'],
  [49, 'Abismo', 'partidas 41 a 49'],
  [50, 'Trono do Rei Falido', 'partida 50: a batalha final'],
];
export const regiao = (n: number) => REGIOES.find((r) => n <= r[0]) || REGIOES[4];
