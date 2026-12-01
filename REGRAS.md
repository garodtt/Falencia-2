# Falência: Roguelike — Regras (rascunho)

Regras do modo roguelike do Falência: Goblins, montadas em conversa. Tudo aqui é rascunho: números, nomes e efeitos ainda vão mudar. O que está marcado como **Em aberto** ainda não foi decidido.

Sumário: [Visão geral](#visão-geral) · [Baralho](#baralho-mão-monte-e-descarte) · [Cores e modificadores](#cores-combos-e-modificadores) · [Partida](#partida) · [Rivais](#rivais-e-chefes) · [Trilha](#a-trilha-da-run) · [Moedas e apostas](#moedas-e-apostas) · [Reis](#reis-territórios-e-maestria) · [Loja do início](#loja-do-início-desbloqueios-e-conquistas) · [Cartas e pacotes](#cartas-pacotes-e-evolução) · [Raridades](#raridades) · [Efeitos dos goblins](#efeitos-dos-goblins) · [Evolução](#evolução-das-cartas) · [Melhorias gerais](#melhorias-gerais) · [Habilidades do rei](#habilidades-do-rei) · [Habilidades do território](#habilidades-do-território) · [Itens](#itens) · [Caos](#caos)

---

## Visão geral

Uma run é uma sequência infinita de partidas que fica cada vez mais difícil. Perder uma partida encerra a run.

- Cada partida segue as regras do Falência original: monstro dormindo, de 1 a 3 goblins, cravar rouba, chegar mais perto elimina, Caos no fim da rodada.
- Quem fica sem cartas na mão vai à falência e perde a partida.
- Vencer uma partida devolve todas as cartas perdidas, e você segue para a próxima.
- Chefes aparecem em intervalos fixos e podem dar pacotes de cartas.
- O que você conquista fora da run (reis, árvores, coleção, melhorias) fica de uma run para a outra.

## Baralho, mão, monte e descarte

O baralho começa com 20 goblins: 10 na mão e 10 no monte.

| Regra | Valor inicial | Pode mudar com |
| --- | --- | --- |
| Tamanho máximo do baralho | 20 goblins | Melhorias |
| Cartas na mão no início da partida | 10, sorteadas | Item que permite escolher; melhorias |
| Cartas no monte | O resto do baralho (10) | Cartas ganhas ou perdidas na run |
| Descartes por partida | 2 | Monstros, itens, melhorias |
| Cartas trocadas por descarte | Até 2 | Habilidades (ex.: uma habilidade do Vermelho troca 3) |

- **Descartar:** você escolhe até 2 cartas da mão, elas vão para o cemitério, e você compra o mesmo número do monte.
- O monte é só reserva para trocas. Com o monte vazio, não dá mais para descartar.
- Monstros e itens podem dar compras ou descartes extras.

**Em aberto:** em que momento da rodada o descarte acontece (antes de escolher os goblins, ou a qualquer hora na fase do Monstro Dormindo).

## Cores, combos e modificadores

O baralho é separado do rei e do território: jogando com o rei Vermelho, você pode ter goblins de qualquer cor.

- **Combo de cor:** quanto mais goblins da mesma cor no baralho, maior o bônus. Um baralho todo de uma cor é o combo máximo.
- **Pacotes de rei:** o pacote de um rei traz só goblins da cor dele (pacote do rei Vermelho = só goblins Vermelhos), para montar a estratégia em cima de uma cor.
- **Modificadores:** cartas Escassas ou melhores têm slots. Você coloca um item num slot e a carta fica mais forte. Cartas Básicas não têm slot, e o nível da carta dá mais slots.

| Combo (sugestão) | Goblins da mesma cor | Bônus |
| --- | --- | --- |
| Bando | 8 | Margem ±1 com monstros daquela cor, mesmo sem jogar goblin da cor |
| Clã | 14 | +1 descarte por partida |
| Reino puro | 20 (baralho todo) | Margem ±2 com monstros daquela cor, e a habilidade do território daquela cor fica ativa |

| Item no slot (exemplo) | O que a carta ganha |
| --- | --- |
| Porrete | Sempre vale +2 |
| Escudo de Panela | Não pode ser roubada nem eliminada |
| Disfarce | Ganha 1 característica fixa |
| Bandeira | Conta também como uma segunda cor |
| Amuleto | Se perder a rodada, volta para a mão |

**Em aberto:**
- O item colocado no slot é gasto ou fica na carta para sempre? Dá pra tirar e trocar?
- As habilidades do território valem com goblins de qualquer cor, ou só com os da cor do território?
- O pacote de rei só pode ser comprado depois de desbloquear aquele rei?

## Partida

Você perde a partida quando a mão esvazia, mesmo que ainda haja cartas no monte.

- **Cemitério:** recebe as cartas jogadas que perderam, as eliminadas e as descartadas. Ao vencer a partida, todas voltam para o seu baralho.
- **Cartas roubadas do rival:** entram no seu baralho e ficam até o fim da run, se couberem no limite. Somem quando a run acaba.
- **Cartas perdidas na run:** alguns rivais e eventos tiram goblins seus durante a run. Eles voltam quando a run acaba.
- **Itens:** são descartados ao usar. Alguns continuam na mochila de uma partida para a outra e outros somem no fim da partida; isso é definido em cada item.
- **Slots de habilidade:** vêm da árvore do rei e do território. Cada habilidade é passiva (sempre), ou de uso 1 vez por rodada, ou 1 vez por partida.
- **Monstros e Caos:** continuam como no original.

**Em aberto:** quais Caos e regras de virada fazem sentido em partidas 1 contra 1.

## Rivais e chefes

Os rivais são sorteados a cada partida, para a run não ficar repetitiva.

| Tipo | Quando aparece | Como é |
| --- | --- | --- |
| Rival simples | Qualquer partida | 1 contra 1, sem poderes |
| Rival com poderes | Qualquer partida | Tem habilidades próprias, como um rei ou rainha |
| Intermediário | A definir | Mais simples; pode vir 1 ou 2 ao mesmo tempo |
| Chefe simples | A cada 5 partidas | A definir |
| Chefe complexo | A cada 10 partidas | A definir |

- Todo rival tem baralho próprio, com as mesmas 6 características e as 4 cores dos territórios. O que muda é a composição do baralho e os poderes.
- Derrotar um chefe dá chance de ganhar um pacote de cartas.

**Em aberto:** como a dificuldade sobe numa run infinita (rivais com mais cartas, mais poderes, Caos fixo, apostas maiores).

## A trilha da run

Entre as partidas há uma trilha com bifurcações, e você escolhe o caminho.

- **Loja do caminho:** gasta a moeda da run em itens e melhorias temporárias.
- **Eventos:** podem dar ou tirar goblins, moedas ou itens.
- **Melhorias do rei:** aparecem pelo caminho e valem só nesta run (veja Maestria).

**Em aberto:** quantos nós há entre uma partida e outra, e quais tipos de evento existem.

## Moedas e apostas

O jogo tem duas moedas: a **moeda da run**, gasta na loja do caminho, que zera quando a run acaba, e a **moeda total**, gasta na loja do início.

### Apostas

Antes de cada partida, você pode apostar moeda da run. A aposta é opcional, e perder a aposta tem punição.

| | Recompensa da partida | Aposta máxima | Ganho se vencer a aposta | Perda se perder a aposta |
| --- | --- | --- | --- | --- |
| Exemplo: partida 1 | 5 | 2 | 9 no total | −2 |
| Mesma partida, com 2 condições | 5 | 2 | 11 no total | −4 |

- Rivais fracos têm aposta máxima e prêmio menores. Rivais fortes permitem apostar e ganhar mais.
- Você pode somar condições à aposta. Cada condição soma +1 no ganho e +1 na perda.

Condições de exemplo:
- Vencer perdendo no máximo 3 cartas
- Cravar pelo menos 2 vezes
- Vencer em até 8 rodadas
- Vencer sem usar descarte

**Em aberto:**
- Sem nenhuma condição, a aposta é sobre o quê? Perder a partida já encerra a run.
- Se uma condição soma o mesmo no ganho e na perda, cada condição nova piora a aposta: ganhar fica mais difícil sem pagar proporcionalmente mais.
- Como a moeda da run vira moeda total no fim da run.

## Reis, territórios e maestria

Cada rei vem preso ao seu território, e os dois têm árvores de habilidade separadas.

| Árvore | O que guarda | Exemplo |
| --- | --- | --- |
| Rei | Passivas | Rei Quebra-Crânio atordoa o rival a cada 3 rodadas |
| Território | Habilidades ligadas ao baralho | Vermelho: o descarte troca até 3 goblins |

A evolução acontece em três camadas:

1. **Loja do início:** habilidades fixas, compradas com moeda total. Valem em todas as runs.
2. **Dentro da run:** melhorias do rei aparecem pelo caminho e valem só naquela run.
3. **Maestria do rei:** quanto mais você joga com um rei, melhores ficam as melhorias da run.

| Maestria | Melhorias oferecidas na run |
| --- | --- |
| N1 | 1 opção |
| N2 | 2 opções |
| N3 | 2 opções, uma delas melhorada, ou mais chance de uma rara |

**Em aberto:** as habilidades de cada rei e território, e como se ganha experiência de maestria.

## Loja do início, desbloqueios e conquistas

No primeiro jogo, você escolhe 1 dos 4 reis. Os outros 3 são comprados na loja do início com moeda total.

Na loja do início dá pra comprar:
- Reis novos
- Pacotes de cartas: normal, comum, raro e épico (quanto melhor o pacote, maior a chance de carta boa), e pacotes de rei
- Melhorias dos goblins do seu baralho
- Itens para levar para a run
- Melhorias do território e melhorias gerais (ex.: mochila maior, mais cartas na mão)
- Habilidades fixas das árvores do rei e do território

No futuro, reis novos e alguns itens serão liberados por missões e conquistas, e só depois entram à venda na loja.

## Cartas, pacotes e evolução

Derrotar um chefe dá chance de ganhar um pacote de 5 cartas, e você escolhe 2. Pacotes também são vendidos na loja do início.

- **Raridades:** são 5, cada uma com uma cor: Básica (verde), Escassa (azul), Rara (roxa), Épica (vermelha) e Lendária (laranja). O que torna uma carta rara é o efeito: margem altíssima, todas as características ou coringa.
- **O que vem nos pacotes:** goblins, itens e habilidades. Itens também evoluem, então cópias de itens servem para melhorá-los.
- **Cópias e evolução:** cada carta aparece na coleção com o desenho original e um contador de cópias (ex.: 1/50). Ao completar o contador, a carta evolui e ganha uma habilidade ou muda a margem. Quanto mais rara a carta, menos cópias ela precisa.
- **Montar o baralho:** antes de cada run, você monta o seu baralho a partir da coleção, até o limite de 20 cartas.

**Em aberto:** o que cada nível de evolução dá (proposta em [Evolução das cartas](#evolução-das-cartas)).

---

# Tabelas

## Raridades

São 5 raridades. Quanto mais rara a carta, mais slots de modificador ela tem, e só Épicas e Lendárias têm efeito próprio.

| Raridade | Cor | Slots | O que a carta tem |
| --- | --- | --- | --- |
| Básica | Verde | 0 | Goblin padrão: número, cor e 2 características, sem nada a mais |
| Escassa | Azul | 1 | Goblin padrão com 1 slot |
| Rara | Roxa | 2 | +1 característica e 2 slots |
| Épica | Vermelha | 2 | +1 característica, 2 slots e 1 efeito épico |
| Lendária | Laranja | 3 | 3 slots e 1 efeito lendário (coringa, todas as características, margem altíssima...) |

O nível da carta também dá slots extras. Os números de slots são sugestão.

### Chance por pacote (sugestão)

Todo pacote traz 5 cartas e você escolhe 2. Os pacotes de raridade podem trazer goblins de qualquer cor, itens e habilidades; o pacote de rei traz só goblins da cor daquele rei.

| Pacote | Conteúdo | Básica | Escassa | Rara | Épica | Lendária |
| --- | --- | --- | --- | --- | --- | --- |
| Normal | Qualquer cor, itens, habilidades | 60% | 25% | 10% | 4% | 1% |
| Comum | Qualquer cor, itens, habilidades | 45% | 30% | 17% | 6% | 2% |
| Raro | Qualquer cor, itens, habilidades | 25% | 35% | 27% | 10% | 3% |
| Épico | Qualquer cor, itens, habilidades | 10% | 25% | 35% | 22% | 8% |
| De rei (por cor) | Só goblins da cor do rei | 40% | 30% | 20% | 8% | 2% |

**Em aberto:** se o pacote garante pelo menos 1 carta da raridade dele (o Raro garante 1 Rara, por exemplo).

## Efeitos dos goblins

Tudo o que uma carta de goblin pode ter além do número e da cor. Nomes e números são sugestão.

| Propriedade | Raridade mínima | Definição |
| --- | --- | --- |
| Padrão | Básica | Número de 1 a 20, uma cor e 2 características. Sem slots nem efeito |
| Slot | Escassa | Espaço para prender um item como modificador |
| Característica extra | Rara | Uma 3ª característica impressa na carta |

### Efeitos épicos

| Efeito | Quando ativa | Definição | Exemplo |
| --- | --- | --- | --- |
| Anular | Na revelação | Se o rival jogou um goblin com o mesmo número, os dois valem 0 | Seu 12 Anular contra o 12 do rival: os dois somam 0 |
| Gêmeo | Na revelação | Tem dois valores impressos; você escolhe um | Vale 6 ou 16 |
| Ajustável | Na revelação | Pode valer até 2 a mais ou a menos | 9 Ajustável vale de 7 a 11 |
| Mira | Sempre | Margem ±2 própria, com qualquer monstro | |
| Bando | Na revelação | +1 para cada outro goblin da mesma cor jogado junto | |
| Solitário | Na revelação | Jogado sozinho, vale o dobro | 15 Solitário sozinho vale 30 |
| Ladino | Ao cravar | Rouba também 1 item do rival | |
| Teimoso | Ao perder | Volta para a mão em vez de ir para o cemitério | |
| Espião | 1× por partida | Revela 1 carta aleatória da mão do rival | |
| Peso Morto | Na revelação | A soma do rival ganha +3 ou −3, você escolhe | |

### Efeitos lendários

| Efeito | Quando ativa | Definição | Exemplo |
| --- | --- | --- | --- |
| Coringa | Na revelação | Vale qualquer número de 1 a 20, escolhido por você | |
| Camaleão | Sempre | Tem as 6 características | Ativa qualquer item de característica |
| Mira Perfeita | Sempre | Margem ±4 própria, com qualquer monstro | |
| Praga | Na revelação | A distância do rival até o monstro conta em dobro (multiplicador no inimigo) | Rival a 3 do monstro passa a contar 6 |
| Arco-íris | Sempre | Conta como as 4 cores: dá margem com qualquer monstro e conta em qualquer combo | |
| Ressurreição | Ao vencer a rodada | 1 carta do seu cemitério, à sua escolha, volta para a mão | |
| Ceifador | Ao cravar | Rouba 2 cartas a mais | |
| Imortal | Sempre | Não pode ser roubado nem eliminado; só vai para o cemitério se perder jogado | |

**Em aberto:** se uma carta pode ter mais de um efeito, e quais efeitos são fortes demais para o 1 contra 1.

## Evolução das cartas

Cada carta da coleção mostra o desenho original e um contador de cópias (ex.: 12/15). Ao completar o contador, a carta sobe de nível. Os números são sugestão para balancear.

### Goblins

| Nível | Cópias: Básica e Escassa | Cópias: Rara, Épica e Lendária | O que o goblin ganha |
| --- | --- | --- | --- |
| Nv1 | 1 | 1 | A carta base, com os slots da raridade |
| Nv2 | 5 | 3 | +1 característica, à sua escolha |
| Nv3 | 15 | 8 | +1 slot (uma Básica ganha o seu primeiro slot aqui) |
| Nv4 | 30 | 15 | Margem própria ±1, ou o efeito épico/lendário fica mais forte |
| Nv5 | 50 | 25 | +1 slot e versão dourada da carta |

### Itens

| Nível | Cópias | O que o item ganha | Exemplo: Porrete |
| --- | --- | --- | --- |
| Nv1 | 1 | O item base | +2 na soma |
| Nv2 | 5 | Efeito mais forte | +3 na soma |
| Nv3 | 15 | Fica na mochila entre as partidas | +3 na soma e não some no fim da partida |
| Nv4 | 30 | Pode ser usado 2 vezes por partida | +3 na soma, 2 usos |

**Em aberto:** se habilidades também evoluem com cópias, ou só com moeda na loja do início.

## Melhorias gerais

Melhorias que valem para todos os reis e territórios. "Loja" = comprada na loja do início e permanente; "Run" = aparece no caminho e vale só naquela run. Níveis e custos são sugestão.

| Melhoria | Nv1 | Nv2 | Nv3 | Onde | Custo |
| --- | --- | --- | --- | --- | --- |
| Mochila maior | +1 slot de item | +2 slots | — | Loja | |
| Mão maior | 11 cartas na mão | 12 cartas | — | Loja | |
| Descarte extra | +1 descarte por partida | +2 | — | Loja (Nv1), Run (Nv2) | |
| Descarte largo | Cada descarte troca até 3 | Até 4 | — | Run | |
| Baralho maior | Limite 22 | Limite 24 | Limite 26 | Loja | |
| Bolsa inicial | Começa a run com 3 moedas | 6 moedas | 10 moedas | Loja | |
| Item inicial | 1 item Básico | 1 item Escasso | 2 itens | Loja | |
| Mão escolhida | Escolhe 2 das 10 iniciais | Escolhe 4 | Escolhe 6 | Loja | |
| Desconto | −10% na loja do caminho | −20% | −30% | Loja | |
| Renovar loja | 1 renovação grátis por loja | 2 | — | Loja | |
| Juros | +1 moeda a cada 10 guardadas | A cada 8 | A cada 5 | Run | |
| Aposta maior | Limite de aposta +25% | +50% | +100% | Loja | |
| Segundo fôlego | Revive 1 vez por run com 5 cartas | Revive com 8 cartas | — | Loja, caro | |
| Luneta de bolso | Vê o 1º monstro de cada partida | Vê os 2 primeiros | — | Run | |
| Caos previsto | Vê o próximo Caos 1 rodada antes | Pode trocá-lo 1 vez por partida | — | Loja | |
| Margem do reino | Margem ±1 também com uma 2ª cor | Com uma 3ª cor | — | Run | |
| Cemitério generoso | Ao vencer, +1 carta aleatória do rival | +2 cartas | — | Run | |
| Recrutador | Rouba 1 carta extra ao cravar | — | — | Run, rara | |
| Maestria rápida | +25% de experiência de maestria | +50% | — | Loja | |
| Sorte nos pacotes | +5% de chance de Rara ou melhor | +10% | +15% | Loja | |
| Mapa revelado | Vê 2 nós à frente na trilha | 4 nós | Trilha inteira até o chefe | Loja | |
| Item durável | Itens Básicos: 20% de não sumir | 35% | 50% | Run | |
| Carteira resistente | Guarda +10% da moeda da run ao morrer | +20% | — | Loja | |
| Pressa compensa | Perdeu jogando 3 goblins: compra 1 do monte | — | — | Run | |

## Habilidades do rei

As habilidades do rei são passivas ou de uso limitado. A habilidade base vem com o rei; as outras são compradas na loja do início. Tudo é sugestão, para decidir na tabela.

| Rei | Habilidade | Tipo | Efeito | Origem |
| --- | --- | --- | --- | --- |
| Quebra-Crânio | Atordoar | A cada 3 rodadas | O rival fica atordoado na próxima rodada (efeito a definir: não usa itens, ou joga no máximo 2 goblins) | Base |
| Quebra-Crânio | Fúria | Passiva | Ao vencer por aproximação, elimina 2 cartas em vez de 1 | Loja |
| Quebra-Crânio | Crânio Duro | 1× por partida | Quando perderia cartas por eliminação, perde 1 a menos | Loja |
| Quebra-Crânio | Pancada Dupla | Passiva | Atordoar acontece a cada 2 rodadas | Loja (melhora do Atordoar) |
| Olho-de-Vidro | Lente de Vidro | Passiva | Margem ±1 sempre; ±2 quando o monstro é Azul | Base |
| Olho-de-Vidro | Previsão | 1× por partida | Vê o valor do monstro antes de jogar | Loja |
| Olho-de-Vidro | Olho Clínico | 1× por partida | Vê 1 goblin que o rival vai jogar, antes da revelação | Loja |
| Olho-de-Vidro | Foco | Passiva | Cravar com margem ±2 também rouba 1 item | Loja |
| Musgo-Podre | Brotar | Passiva | No início da rodada, se tiver menos cartas que o rival, 1 carta do cemitério volta para a mão | Base |
| Musgo-Podre | Raízes | 1× por partida | Escolhe qual carta do cemitério volta, em vez de ser aleatória | Loja |
| Musgo-Podre | Compostagem | Passiva | Ao descartar, 1 das cartas descartadas pode ir para o fundo do monte em vez do cemitério | Loja |
| Musgo-Podre | Esporos | 1× por partida | Joga 1 goblin do cemitério como se estivesse na mão | Loja |
| Dente-de-Ouro | Mercadora | Passiva | Sempre que compra um item, compra 2 e fica com o melhor | Base |
| Dente-de-Ouro | Juros de Ouro | Passiva | +1 moeda da run por partida vencida para cada 5 guardadas | Loja |
| Dente-de-Ouro | Suborno | 1× por partida | Paga moedas da run para cancelar o Caos da rodada | Loja |
| Dente-de-Ouro | Cofre de Itens | Passiva | +1 slot de item na mochila | Loja |

**Em aberto:** quantos pontos ou moedas custa cada habilidade.

## Habilidades do território

As habilidades do território mexem no baralho e combinam com a característica que a cor herda: Cicatriz no Vermelho, Monóculo no Azul, Maluco no Verde e Pereba no Amarelo. Tudo é sugestão, para decidir na tabela.

| Território | Habilidade | Tipo | Nv1 | Nv2 | Nv3 |
| --- | --- | --- | --- | --- | --- |
| Vermelho | Sacrifício | Passiva | Cada descarte troca até 3 goblins | Até 4 | Até 4, e 1 deles vai para o fundo do monte em vez do cemitério |
| Vermelho | Sangue Quente | Passiva | Goblins com Cicatriz +1 quando você perde a rodada anterior | +1 sempre | +2 quando você perdeu a anterior |
| Vermelho | Cicatriz de Guerra | 1× por partida | Um goblin com Cicatriz eliminado volta para a mão | 2× por partida | Volta e ganha +2 nesta rodada |
| Vermelho | Recrutas | Início da partida | 1 goblin Vermelho aleatório extra na mão | 2 goblins | Você escolhe o goblin |
| Azul | Lupa | Passiva | Monóculo Polido dá +2 por goblin, em vez de +1 | Também vale como −1 por goblin, à sua escolha | +2 ou −2 por goblin |
| Azul | Mapa Estelar | 1× por partida | Olha as 3 cartas do topo do seu monte | Reordena as 3 | Troca 1 delas por 1 da mão sem gastar descarte |
| Azul | Território Frio | Passiva | Monstros Azuis dão margem ±1 a qualquer goblin seu | ±2 | ±2, e cravar rouba 1 carta extra |
| Azul | Estudo | Início da partida | Vê o baralho do rival | Vê as 3 primeiras cartas da mão dele | Vê a mão inteira na 1ª rodada |
| Verde | Loucura Contagiosa | 1× por partida | Um goblin Maluco jogado vale 21 − o número dele | 2× por partida | Pode escolher depois da revelação |
| Verde | Pântano | Passiva | Cartas descartadas têm 25% de chance de voltar ao monte | 50% | 50%, e voltam no topo |
| Verde | Raízes Fundas | Passiva | Começa a partida com 1 carta a mais no monte | 2 a mais | 3 a mais |
| Verde | Brotos | 1× por partida | Pega 1 carta do cemitério para a mão | 2× por partida | Pega 2 de uma vez |
| Amarelo | Mercado Negro | Por loja | 1 item Básico grátis em cada loja do caminho | 1 item Escasso | 1 item Raro |
| Amarelo | Pomada Dourada | Passiva | Pomada de Pereba dá até −3, em vez de −2 | Também +3 | ±4 |
| Amarelo | Aposta Segura | 1× por run | Uma aposta perdida não tira moedas | 2× por run | 3× por run |
| Amarelo | Ouro de Tolo | Passiva | +1 moeda da run por partida vencida | +2 | +3 |

**Em aberto:** se o território também tem uma habilidade base que vem de graça com o rei.

## Itens

Os 29 itens do jogo original (62 cartas no monte físico). Raridade e "Entre partidas" ainda serão decididos.

| Item | Quando | Efeito no original | Cópias | Observação no roguelike |
| --- | --- | --- | --- | --- |
| Luneta | Dormindo | Espia o valor do monstro | 2 | |
| Sacrifício | Dormindo | Manda 1 goblin seu para o cemitério e pega, às cegas, 1 carta da mão do rival | 2 | |
| Coroa Trocada | Dormindo | Troca seu rei ou rainha com o de outro jogador | 2 | Adaptar: usa a habilidade do chefe ou rival nesta partida |
| Pá de Coveiro | Dormindo | Puxa 1 carta à sua escolha do seu cemitério | 2 | |
| Cicatrizes Compartilhadas | Dormindo | Troca 1 goblin com Cicatriz da mão por 1 com Cicatriz de qualquer cemitério | 2 | Cemitério seu ou do rival |
| Ladrão de Túmulos | Dormindo | Puxa 1 carta às cegas do cemitério de outro jogador | 2 | Cemitério do rival |
| Mão Leve | Dormindo | Rouba, às cegas, 1 item de um oponente | 2 | Só funciona contra rivais com itens |
| Isca de Monstro | Acordado | Troca o monstro acordado pelo próximo do monte | 2 | |
| Bandeira | Dormindo | Para você, o monstro também é do território escolhido nesta rodada | 2 | |
| Disfarce | Dormindo | Todos os goblins que você jogar têm a característica escolhida | 2 | |
| Tambor de Guerra | Dormindo | Pode jogar até 4 goblins nesta rodada | 2 | |
| Saco de Moedas | Dormindo | Compra 2 itens agora | 2 | Adaptar: dá moedas da run em vez de itens? |
| Porrete | Acordado | +2 na soma | 3 | |
| Pé de Cabra | Acordado | −2 na soma | 3 | |
| Ajuste Fino | Acordado | De −3 a +3 na soma | 2 | |
| Escudo de Panela | Acordado | Ninguém rouba nem elimina cartas suas nesta rodada | 2 | |
| Amuleto | Acordado | Se perder a rodada, não descarta nada | 2 | |
| Chapéu Pontudo | Acordado | Jogou goblin de Chapéu: até +2 na soma | 2 | |
| Monóculo Polido | Acordado | +1 na soma por goblin de Monóculo jogado | 2 | |
| Nariz de Ferro | Acordado | Jogou goblin Fedorento: até +3 na soma | 2 | |
| Pomada de Pereba | Acordado | Jogou goblin com Pereba: até −2 na soma | 2 | |
| Poção Maluca | Acordado | −1 na soma por goblin Maluco jogado | 2 | |
| Machucado | Acordado | Jogou goblin com Cicatriz: até −3 na soma | 2 | |
| Fuga Fedorenta | Acordado | Se perder, 1 goblin Fedorento jogado volta para a mão | 2 | |
| NÃO! | Reação | Cancela um item de Monstro Acordado ou uma Armadilha | 4 | |
| Armadilha | Reação | Quando roubam ou eliminam uma carta sua, quem atacou perde 1 carta | 2 | |
| Grito de Guerra | Acordado | O monstro vale +2 ou −2 para todos | 2 | |
| Mapa do Tesouro | Dormindo | Escolhe 1 carta do monte de itens | 2 | |
| Profecia do Caos | Dormindo | Escolhe o Caos da próxima rodada | 2 | |

**Em aberto:** itens novos só do roguelike, e o preço de cada item na loja.

## Caos

As 22 cartas de Caos do jogo original (50 no monte físico), com a sugestão para o 1 contra 1.

| Caos | Efeito no original | Cópias | Em 1 contra 1 | Observação |
| --- | --- | --- | --- | --- |
| Zona Proibida | Somas de 20 a 30 perdem automaticamente | 2 | Mantém | |
| Monstros Opostos | 2 monstros; vale o mais perto da sua soma; cravar rouba 1 e compra 1 item | 3 | Mantém | |
| Mundo Invertido | Vence quem ficar mais longe; ninguém crava | 2 | Mantém | |
| Corrida dos Pequenos | Vence a menor soma; todos jogam pelo menos 2 goblins | 2 | Mantém | |
| Corrida dos Grandes | Vence a maior soma | 2 | Mantém | |
| Monstro Gigante | O monstro vale +10 | 2 | Mantém | |
| Monstro Anão | O monstro vale −6 (mínimo 1) | 2 | Mantém | |
| Às Cegas | O jogador à direita troca, às cegas, 1 goblin seu jogado por 1 carta da sua mão | 3 | Adaptar | Quem troca é o rival |
| Roleta | Cada um puxa às cegas 1 carta do jogador à direita e soma ao palpite | 2 | Adaptar | Puxa da mão do rival |
| Monstro Mutante | Carta do topo dos monstros: par +5, ímpar −5 | 3 | Mantém | |
| Troca-Troca | Todos passam a mão inteira para a esquerda | 2 | Remover | Trocar a mão inteira com o rival decide a partida; ou adaptar para trocar 2 cartas |
| Palpite Aberto | Cada um joga na ordem, vendo os palpites anteriores | 2 | Adaptar | Quem joga primeiro alterna a cada rodada |
| Somas Iguais se Anulam | Somas iguais perdem todas | 3 | Mantém | Com 2 jogadores, ninguém vence a rodada |
| Caça ao Líder | Quem tem mais cartas só vence se cravar | 2 | Mantém | |
| Duelo | O Chefe da Toca escolhe dois jogadores para disputar | 2 | Remover | Não faz sentido com 2 jogadores |
| Pedágio | Cada um dá 1 carta da mão para o jogador da esquerda | 2 | Adaptar | Vira uma troca de 1 carta com o rival |
| Banquete | As cartas dos perdedores vão para a mão dos vencedores | 2 | Mantém | |
| Ímã | Somas de 20 a 30 contam como 5 mais longe | 3 | Mantém | |
| Soma do Vizinho | Sua soma ganha metade da soma do jogador à esquerda | 2 | Adaptar | Metade da soma do rival |
| Mínimo Máximo | Os valores se invertem: 1 vale 20 … 20 vale 1 | 3 | Mantém | |
| Feira dos Goblins | No fim da rodada, todos compram 1 item | 2 | Mantém | O rival também compra |
| Necromante | Todos jogam só com o cemitério nesta rodada | 2 | Mantém | |

**Em aberto:** Caos novos só do roguelike, e Caos exclusivos de chefes.
