// Itens: w = quando (D dormindo, A acordado, P antes da partida, R reação), rare = raro e forte.
// Um item com nível é guardado como 'porrete:2'.
import type { Item, ItemView } from '../types.ts';

export const ITEMS: Record<string, Item> = {
  porrete: {
    n: 'Porrete',
    w: 'A',
    t: '+2 na sua soma.',
    p: 3,
    lv: ['+2 na sua soma.', '+3 na sua soma.', '+4 na sua soma.'],
    fam: 'Soma',
  },
  pe: {
    n: 'Pé de Cabra',
    w: 'A',
    t: '−2 na sua soma.',
    p: 3,
    lv: ['−2 na sua soma.', '−3 na sua soma.', '−4 na sua soma.'],
    fam: 'Soma',
  },
  ajuste: {
    n: 'Ajuste Fino',
    w: 'A',
    t: 'De −3 a +3 na sua soma.',
    p: 5,
    lv: ['De −3 a +3 na sua soma.', 'De −4 a +4.', 'De −5 a +5.'],
    fam: 'Soma',
  },
  chapeu: {
    n: 'Chapéu Pontudo',
    w: 'A',
    t: 'Jogou goblin de Chapéu: até +2.',
    p: 3,
    lv: ['Jogou goblin de Chapéu: até +2.', 'Até +3.', 'Até +4.'],
    fam: 'Característica',
  },
  monoculo: {
    n: 'Monóculo Polido',
    w: 'A',
    t: '+1 por goblin de Monóculo jogado.',
    p: 3,
    lv: ['+1 por goblin de Monóculo jogado.', '+2 por goblin.', '±2 por goblin.'],
    fam: 'Característica',
  },
  nariz: {
    n: 'Nariz de Ferro',
    w: 'A',
    t: 'Jogou goblin Fedorento: até +3.',
    p: 3,
    lv: ['Jogou goblin Fedorento: até +3.', 'Até +4.', 'Até +5.'],
    fam: 'Característica',
  },
  pomada: {
    n: 'Pomada de Pereba',
    w: 'A',
    t: 'Jogou goblin com Pereba: até −2.',
    p: 3,
    lv: ['Jogou goblin com Pereba: até −2.', 'Até −3.', 'De −3 a +3.'],
    fam: 'Característica',
  },
  pocao: {
    n: 'Poção Maluca',
    w: 'A',
    t: '−1 por goblin Maluco jogado.',
    p: 3,
    lv: ['−1 por goblin Maluco jogado.', '−2 por goblin.', '±2 por goblin.'],
    fam: 'Característica',
  },
  machucado: {
    n: 'Machucado',
    w: 'A',
    t: 'Jogou goblin com Cicatriz: até −3.',
    p: 3,
    lv: ['Jogou goblin com Cicatriz: até −3.', 'Até −4.', 'Até −5.'],
    fam: 'Característica',
  },
  grito: {
    n: 'Grito de Guerra',
    w: 'A',
    t: 'O monstro vale +2 ou −2.',
    p: 3,
    temp: 1,
    lv: ['O monstro vale +2 ou −2.', '±3.', '±4.'],
    fam: 'Monstro',
  },
  isca: {
    n: 'Isca de Monstro',
    w: 'A',
    t: 'Troca o monstro acordado pelo próximo do monte.',
    p: 5,
    fam: 'Monstro',
  },
  escudo: {
    n: 'Escudo de Panela',
    w: 'A',
    t: 'Nesta rodada ninguém rouba nem elimina cartas suas.',
    p: 4,
    temp: 1,
    fam: 'Proteção',
  },
  amuleto: {
    n: 'Amuleto',
    w: 'A',
    t: 'Se perder nesta rodada, as cartas jogadas voltam para a mão.',
    p: 4,
    temp: 1,
    fam: 'Proteção',
  },
  fuga: {
    n: 'Fuga Fedorenta',
    w: 'A',
    t: 'Se perder, 1 goblin Fedorento jogado volta para a mão.',
    p: 3,
    lv: [
      'Se perder, 1 goblin Fedorento jogado volta para a mão.',
      'Voltam 2.',
      'Voltam todos os Fedorentos jogados.',
    ],
    fam: 'Proteção',
  },
  armadilha: {
    n: 'Armadilha',
    w: 'R',
    t: 'Reação: quando o rival rouba ou elimina cartas suas, ele perde 1 carta.',
    p: 6,
    lv: [
      'Reação: quando o rival rouba ou elimina cartas suas, ele perde 1 carta.',
      'Ele perde 2.',
      'Ele perde 2 e você recupera 1 carta perdida.',
    ],
    fam: 'Proteção',
  },
  sino: {
    n: 'Sino de Alarme',
    w: 'R',
    t: 'Reação: quando o rival espiar o monstro, você vê também.',
    p: 4,
    fam: 'Informação',
  },
  selo: { n: 'Selo Real', w: 'D', t: 'Cancela o Caos desta rodada.', p: 5, fam: 'Caos' },
  nao: {
    n: 'Rasteira',
    w: 'R',
    t: 'Reação: derruba o próximo item que o rival tentar usar.',
    p: 6,
    fam: 'Proteção',
    rare: 1,
  },
  bandeira: {
    n: 'Bandeira',
    w: 'D',
    t: 'Escolha uma cor: o monstro também é dela para você nesta rodada.',
    p: 3,
    fam: 'Monstro',
  },
  disfarce: {
    n: 'Disfarce',
    w: 'D',
    t: 'Seus goblins desta rodada ganham a característica escolhida.',
    p: 4,
    fam: 'Característica',
  },
  pa: {
    n: 'Pá de Coveiro',
    w: 'D',
    t: 'Pega 1 carta à sua escolha do seu cemitério.',
    p: 4,
    fam: 'Cartas',
  },
  ladrao: {
    n: 'Ladrão de Túmulos',
    w: 'D',
    t: 'Puxa 1 carta aleatória do cemitério do rival.',
    p: 5,
    lv: ['Puxa 1 carta aleatória do cemitério do rival.', 'Puxa 2.', 'Puxa 3.'],
    fam: 'Cartas',
  },
  maoleve: { n: 'Mão Leve', w: 'D', t: 'Rouba 1 item aleatório do rival.', p: 4, fam: 'Rival' },
  sacomoedas: {
    n: 'Saco de Cobres',
    w: 'P',
    t: 'Antes da partida: +5 cobres.',
    p: 2,
    lv: ['Antes da partida: +5 cobres.', '+8 cobres.', '+12 cobres.'],
    fam: 'Run',
  },
  luneta: {
    n: 'Luneta',
    w: 'D',
    t: 'Espiar: mostra o valor e a passiva do monstro. Só na loja do caminho, até 3 por run.',
    p: 9,
    rare: 1,
    loja: 1,
    fam: 'Informação',
  },
  profecia: {
    n: 'Bola de Cristal',
    w: 'D',
    t: 'Escolhe o Caos da próxima rodada.',
    p: 7,
    rare: 1,
    fam: 'Informação',
  },
  tambor: {
    n: 'Tambor de Guerra',
    w: 'D',
    t: 'Pode jogar até 4 goblins nesta rodada.',
    p: 7,
    rare: 1,
    lv: [
      'Pode jogar até 4 goblins nesta rodada.',
      'Até 5 goblins.',
      'Até 5, e 50% de chance de não sumir.',
    ],
    fam: 'Cartas',
  },
  saco: {
    n: 'Saco Furado',
    w: 'D',
    t: '+2 descartes nesta partida.',
    p: 7,
    rare: 1,
    lv: ['+2 descartes nesta partida.', '+3 descartes.', '+4 descartes.'],
    fam: 'Cartas',
  },
  pancada: {
    n: 'Pancada',
    w: 'D',
    t: 'Nesta rodada o rival joga só 1 goblin.',
    p: 8,
    rare: 1,
    fam: 'Rival',
  },
  mordaca: {
    n: 'Mordaça',
    w: 'D',
    t: 'Tira o poder do rival até o fim da partida.',
    p: 8,
    rare: 1,
    fam: 'Rival',
  },
  reforco: {
    n: 'Reforços',
    w: 'P',
    t: 'Use antes da partida: ela começa com 15 cartas na mão em vez de 10.',
    p: 8,
    rare: 1,
    lv: [
      'Use antes da partida: ela começa com 15 cartas na mão em vez de 10.',
      'Use antes da partida: ela começa com 17 cartas na mão em vez de 10.',
      'Use antes da partida: ela começa com 20 cartas na mão em vez de 10.',
    ],
    fam: 'Run',
  },
};

export const ib = (x: string) => String(x).split(':')[0];
export const ilv = (x: string) => +(String(x).split(':')[1] || 1);
export const IT = (x: string): ItemView => {
  const b = ITEMS[ib(x)] || ITEMS.porrete;
  const l = ilv(x);
  return {
    ...b,
    n: b.n + (l > 1 ? ' ' + ['', 'II', 'III'][l - 1] : ''),
    t: b.lv ? b.lv[l - 1] : b.t,
    lvl: l,
  };
};
// texto completo de um item no nível dele: o efeito base e, do nível II em diante, o que muda
export const itemTxt = (x: string) => {
  const b = ITEMS[ib(x)] || ITEMS.porrete;
  const l = ilv(x);
  const base = b.lv ? b.lv[0] : b.t;
  return l > 1 && b.lv ? `${base} Nível ${['', 'II', 'III'][l - 1]}: ${b.lv[l - 1]}` : base;
};
// itens que podem ser sorteados (os de loja ficam de fora)
export const IK = Object.keys(ITEMS).filter((k) => !ITEMS[k].loja),
  IKC = IK.filter((k) => !ITEMS[k].rare),
  IKR = IK.filter((k) => ITEMS[k].rare);
