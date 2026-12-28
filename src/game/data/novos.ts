// Cartões "Novo!" (v21): aparecem na primeira vez de cada coisa e ficam guardados no manual do
// Escrivão (Galeria de Conquistas, aba Manual), na ordem em que costumam aparecer.
export const NOVOS: Record<string, { t: string; txt: string }> = {
  caos: {
    t: 'Caos',
    txt: 'A partir da 2ª rodada, cada rodada tem um Caos que muda a regra só naquela rodada. Ele aparece no painel da esquerda, com o próximo logo embaixo.',
  },
  item: {
    t: 'Itens e Bolsa',
    txt: 'Itens vão para a Bolsa. Os com lua valem antes de jogar; os com sol, depois da revelação. Novos itens entram nas lojas conforme você desbloqueia no Arsenal.',
  },
  magia: {
    t: 'Magias',
    txt: 'Magias vão nos slots dos goblins (losangos embaixo do número). Goblins Básicos não têm slot: a primeira Magia só entra quando você acha um goblin melhor. Magia igual no mesmo goblin sobe de nível.',
  },
  chefe: {
    t: 'Chefes',
    txt: 'Chefes têm monte próprio (compram cartas durante a partida), fases que mudam quando as cartas deles acabam e itens só deles. O bestiário anota tudo o que você vê.',
  },
  fimrun: {
    t: 'A árvore do rei',
    txt: 'No fim da run, o ouro compra habilidades nas árvores: a do rei, a do território dele e a do Reino. Devolver pontos é de graça.',
  },
  combo: {
    t: 'Combos',
    txt: 'Combos ficam ativos quando o seu baralho tem goblins suficientes de um tipo. Eles valem a partida inteira.',
  },
  equip: {
    t: 'Equipáveis',
    txt: 'Equipáveis ficam na área "Equipados", valem a run toda e não se gastam. O Cinto de Ferramentas, na árvore do Reino, dá mais vagas.',
  },
  bruxa: {
    t: 'Barraca da Bruxa',
    txt: 'Na Barraca dá para comprar Magias ou trocar uma Magia sua por uma das três à venda. Até 2 negócios por visita.',
  },
  dupla: {
    t: 'Dupla de rivais',
    txt: 'Os dois rivais jogam; vale a jogada de quem chegar mais perto, e o que o outro jogou vai para o cemitério dele. Você vence quando os dois ficam sem cartas.',
  },
  doiscaos: {
    t: 'Dois Caos',
    txt: 'Alguns rivais (e as últimas regiões) jogam com dois Caos ao mesmo tempo: os dois valem na rodada.',
  },
  escolhacaos: {
    t: 'Escolha do Caos',
    txt: 'Às vezes saem 2 Caos para a próxima rodada. Quem não está atrás nas cartas escolhe; se o rival estiver na frente, ele fica com o pior para você.',
  },
  complexo: {
    t: 'Chefes complexos',
    txt: 'Chefes complexos têm três fases e 10 Caos só deles, que se misturam aos Caos comuns.',
  },
  galeria: {
    t: 'Galeria de Conquistas',
    txt: 'Tudo o que se desbloqueia fica na Galeria de Conquistas: conquistas com o progresso, o bestiário, este manual e as recompensas (temas de fundo e versos de carta). Conquista feita não paga sozinha: a recompensa (ouro, Magia, item, tema ou verso) espera você resgatar aqui.',
  },
};
// as dicas das primeiras partidas também entram no manual
export const DICAS_ESCRIVAO: [string, string][] = [
  [
    'O monstro',
    'O monstro dorme e vale de 10 a 40. Escolha goblins cuja soma chegue perto dele, para cima ou para baixo.',
  ],
  [
    'Descarte',
    'Cartas que você não quer podem ir para o descarte antes de jogar: selecione e descarte.',
  ],
  [
    'Revelação',
    'Quando o monstro acorda, veja a conta de cada lado. Quem chegar mais perto leva a rodada.',
  ],
  [
    'Margem de cor',
    'Um goblin da mesma cor do monstro dá margem de ±1: chegar a 1 do valor conta como cravar.',
  ],
  [
    'Cravar',
    'Cravar é acertar em cheio: você rouba 2 cartas do rival. Chegar mais perto elimina 1 dele.',
  ],
  ['Falência', 'Esvazie a mão do rival para vencer a partida. Se a sua esvaziar, é falência.'],
];
