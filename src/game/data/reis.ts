import type { King } from '../types.ts';

export const KINGS: King[] = [
  {
    nome: 'Rei Quebra-Crânio',
    cor: 0,
    tr: 2,
    heirs: [1, 5],
    hab: 'Atordoar',
    txt: 'A cada 3 rodadas o rival fica atordoado: joga no máximo 2 goblins e não usa itens.',
  },
  {
    nome: 'Rainha Musgo-Podre',
    cor: 1,
    tr: 16,
    heirs: [11, 15],
    hab: 'Brotar',
    txt: 'A cada 3 rodadas, se você tiver menos cartas na mão que o rival, 1 carta do seu cemitério volta para a mão.',
  },
  {
    nome: 'Rei Olho-de-Vidro',
    cor: 2,
    tr: 4,
    heirs: [6, 10],
    hab: 'Lente de Vidro',
    txt: 'Margem ±1 sempre; ±3 quando o monstro é Azul.',
  },
  {
    nome: 'Rainha Dente-de-Ouro',
    cor: 3,
    tr: 32,
    heirs: [16, 20],
    hab: 'Mercadora',
    txt: '+2 cobres e 1 item descartável por partida vencida, 20% de desconto na loja do caminho, até 30 cobres que sobram valem o dobro em ouro e Gorjeta: depois da revelação, paga 1 cobre para mudar sua soma em ±1 (1× por rodada, até 3× por partida). Bolsa +2 vagas.',
  },
];
// Rainha ou Rei (o texto muda de gênero)
export const isQueen = (k: King) => k.nome.startsWith('Rainha');
