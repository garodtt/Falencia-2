// v25: o baralho como ponto forte. Tabelas da Feira de pacotes, da Forja de goblins (Ferreiro,
// Talhador, Tinturaria e Carimbos), das capas do baralho e do goblin veterano.

// ----- Feira (loja do início): pacotes comprados com ouro, 5 cartas e você fica com 2 -----
export interface PacoteFeira {
  n: string;
  t: string;
  p: number; // preço em ouro
  rar: number[]; // chance (%) de Básica, Escassa, Rara, Épica, Lendária
  escolhe?: 'cor' | 'trait'; // pacote do Território (escolhe a cor) ou de Característica
}
export const FEIRA: Record<string, PacoteFeira> = {
  normal: { n: 'Pacote da Feira', t: 'Goblins de qualquer cor.', p: 20, rar: [60, 25, 10, 4, 1] },
  terr: {
    n: 'Pacote do Território',
    t: 'Só goblins da cor que você escolher.',
    p: 35,
    rar: [50, 28, 15, 6, 1],
    escolhe: 'cor',
  },
  trait: {
    n: 'Pacote de Característica',
    t: 'Só goblins com a característica que você escolher.',
    p: 35,
    rar: [50, 28, 15, 6, 1],
    escolhe: 'trait',
  },
  raro: { n: 'Pacote Raro', t: 'Mais chance de Raras.', p: 60, rar: [25, 35, 27, 10, 3] },
  epico: {
    n: 'Pacote Épico',
    t: 'Raras, Épicas e Lendárias aparecem bem mais.',
    p: 110,
    rar: [10, 25, 35, 22, 8],
  },
};
export const FK = Object.keys(FEIRA);
export const FEIRA_CARTAS = 5;
export const FEIRA_FICA = 2;

// ----- Forja de goblins (aba do Baú, paga com ouro) -----
// Ferreiro (+1 ou −1 no número) e Tinturaria (troca a cor): o preço sobe com a raridade
export const FERREIRO = [6, 10, 16, 24, 36];
export const TINTA = [6, 10, 16, 24, 36];
// Talhador: partir um goblin em dois (cada metade sai uma raridade abaixo) ou colar dois num só
export const TALHA_PARTIR = 15;
export const TALHA_COLAR = 15;

// ----- Carimbos: um por goblin, ficam na carta para sempre -----
export interface Carimbo {
  n: string;
  t: string;
  p: number; // preço em ouro na Forja
  ab: string; // abreviação na carta
}
export const CARIMBOS: Record<string, Carimbo> = {
  couro: { n: 'Couro', ab: 'Co', p: 20, t: 'Não pode ser roubado.' },
  ouro: { n: 'Ouro', ab: 'Ou', p: 20, t: 'Quando você crava com ele jogado: +1 cobre.' },
  ferro: {
    n: 'Ferro',
    ab: 'Fe',
    p: 25,
    t: 'Quando você perde a rodada com ele jogado: volta para o fundo do monte em vez do cemitério.',
  },
  vidro: {
    n: 'Vidro',
    ab: 'Vi',
    p: 35,
    t: 'Vale o dobro. Depois de cada rodada em que foi jogado, quebra 1 vez em 4: sai da run e perde o carimbo.',
  },
};
export const CBK = Object.keys(CARIMBOS);
export const VIDRO_QUEBRA = 0.25;

// v26: Espólio só depois de vencer um chefe, com chance, e a carta fica para sempre (Mochila).
// Índice = R.rv.boss: 0 rival comum (nunca), 1 chefe, 2 chefe complexo.
export const ESPOLIO_CHANCE = [0, 0.1, 0.25];

// ----- Capas do baralho: escolhidas antes da run, liberadas por conquista -----
export interface Capa {
  n: string;
  c: string; // condição do baralho ('' = sempre vale)
  t: string; // efeito
  cq: string; // conquista que libera
}
export const CAPAS: Record<string, Capa> = {
  feirante: {
    n: 'Capa do Feirante',
    c: '',
    t: '+3 cobres no começo de cada partida e 1 descarte a menos.',
    cq: 'f_bolso',
  },
  escadinha: {
    n: 'Capa da Escadinha',
    c: 'nenhum número repetido no baralho',
    t: 'Jogando goblins em sequência (ex.: 7, 8, 9), você tem margem ±1.',
    cq: 'f_trinca',
  },
  enxuta: {
    n: 'Capa Enxuta',
    c: '15 goblins ou menos no baralho',
    t: '+1 carta na mão no começo de cada partida.',
    cq: 'f_solo',
  },
  tropa: {
    n: 'Capa da Tropa',
    c: '12 ou mais goblins da mesma cor',
    t: 'Quando você perde a rodada jogando só goblins dessa cor, 1 deles volta para a mão.',
    cq: 'f_limpa',
  },
};
export const CPK = Object.keys(CAPAS);

// baralho enxuto (regra geral): com tantas cartas ou menos, +1 descarte por partida
export const ENXUTO = 12;

// ----- Goblin veterano: cravadas com ele jogado viram marcas; com marcas bastantes ele sobe de
// raridade (na coleção, para sempre). Para subir da raridade r precisa de 3 × (r + 1) marcas -----
export const marcasPara = (r: number) => 3 * (r + 1);
