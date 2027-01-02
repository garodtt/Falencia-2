# Falência: Roguelike — Regras (rascunho)

> **Versão 10:** esta é a versão de rascunho das regras. As mudanças da versão 10 (cobres, Arsenal e missões, combos comprados, 41 Magias, árvores com níveis, chefes com fases e Terras distantes) estão em [PROTOTIPO.md](PROTOTIPO.md#mudanças-da-versão-10). Onde este arquivo e o PROTOTIPO.md divergirem, vale o PROTOTIPO.md.

Regras do modo roguelike do Falência: Goblins, montadas em conversa. Tudo aqui é rascunho: números, nomes e efeitos ainda vão mudar. O que está marcado como **Em aberto** ainda não foi decidido.

Sumário: [Definições](#definições) · [Visão geral](#visão-geral) · [Baralho](#baralho-mão-monte-e-descarte) · [Cores, Magias e itens](#cores-combos-magias-e-itens) · [Partida](#partida) · [Rivais](#rivais-e-chefes) · [Trilha](#a-trilha-da-run) · [Moedas e apostas](#moedas-e-apostas) · [Reis](#reis-territórios-e-maestria) · [Loja do início](#loja-do-início-desbloqueios-e-conquistas) · [Cartas, Magias e pacotes](#cartas-magias-e-pacotes) · [Raridades](#raridades) · [Galeria de Magias](#galeria-de-magias) · [Fusão e sacrifício](#fusão-e-sacrifício) · [Melhorias gerais](#melhorias-gerais) · [Habilidades do rei](#habilidades-do-rei) · [Habilidades do território](#habilidades-do-território) · [Itens](#itens) · [Caos](#caos)

---

## Definições

Os nomes abaixo valem para todo o documento.

| Termo        | O que é                                                                                                 |
| ------------ | ------------------------------------------------------------------------------------------------------- |
| Baralho      | Os goblins que você leva para a run. Até 20; o limite sobe com habilidade de rei ou território          |
| Mão          | As cartas que você tem na partida. Começa com as cartas do rival mais uma folga (ver Dificuldade)       |
| Monte        | O resto do baralho na partida, usado para descartar e comprar                                           |
| Cemitério    | Onde vão as cartas perdidas, eliminadas e descartadas durante a partida                                 |
| Mochila      | Depósito de goblins que não cabem no baralho. Começa com 20 vagas e cresce com melhoria geral           |
| Galeria      | Coleção de todas as Magias que você já conseguiu. Você pode ter mais de uma da mesma                    |
| Magia        | Efeito colocado no slot de um goblin. Funciona sempre que aquele goblin é jogado, durante a run inteira |
| Slot         | Espaço de Magia numa carta. A quantidade depende da raridade                                            |
| Bolsa        | Onde ficam os itens durante a run. Começa com 5 vagas e chega a 10 com melhoria geral                   |
| Item         | Algo usado num momento e que some. Afeta a rodada, a partida ou a run, nunca um goblin específico       |
| Pacote       | Recompensa com 3 opções, das quais você escolhe 1. Só cai durante a run                                 |
| Moeda da run | Ganha e gasta durante a run; zera quando a run acaba                                                    |
| Ouro         | Moeda da loja do início. Vem do fim da run e de cartas sacrificadas                                     |

## Visão geral

Uma run é uma sequência infinita de partidas que fica cada vez mais difícil. Perder uma partida encerra a run.

- Cada partida segue as regras do Falência original: monstro dormindo, de 1 a 3 goblins, cravar rouba, chegar mais perto elimina, Caos no fim da rodada.
- Quem fica sem cartas na mão vai à falência e perde a partida.
- Vencer uma partida devolve todas as cartas perdidas, e você segue para a próxima.
- Chefes aparecem em intervalos fixos e podem dar pacotes de cartas.
- O que você conquista fora da run (reis, árvores, coleção, melhorias) fica de uma run para a outra.

## Baralho, mão, monte e descarte

O baralho começa com 20 goblins: 10 na mão e 10 no monte.

| Regra                              | Valor inicial           | Pode mudar com                                        |
| ---------------------------------- | ----------------------- | ----------------------------------------------------- |
| Tamanho máximo do baralho          | 20 goblins              | Habilidade de rei ou território                       |
| Cartas na mão no início da partida | 10, sorteadas           | Item que permite escolher; melhorias                  |
| Cartas no monte                    | O resto do baralho (10) | Cartas ganhas ou perdidas na run                      |
| Descartes por partida              | 2                       | Monstros, itens, melhorias                            |
| Cartas trocadas por descarte       | Até 2                   | Habilidades (ex.: uma habilidade do Vermelho troca 3) |

- **Descartar:** você escolhe até 2 cartas da mão, elas vão para o cemitério, e você compra o mesmo número do monte.
- O monte é só reserva para trocas. Com o monte vazio, não dá mais para descartar.
- Monstros e itens podem dar compras ou descartes extras.

**Em aberto:** em que momento da rodada o descarte acontece (antes de escolher os goblins, ou a qualquer hora na fase do Monstro Dormindo).

## Cores, combos, Magias e itens

O baralho é separado do rei e do território: jogando com o rei Vermelho, você pode ter goblins de qualquer cor.

- **Combo de cor:** quanto mais goblins da mesma cor no baralho, maior o bônus. Um baralho todo de uma cor é o combo máximo.
- **Magias:** tudo o que muda como um goblin funciona (margem maior, virar coringa, fazer o rival ter −2, não poder ser roubado...) é Magia, presa no slot da carta.
- **Bônus ±N (versão 23.2):** bônus de soma de Magias, árvores e equipáveis são ±N: o jogo usa +N ou −N, o que deixar a soma mais perto do monstro. Assim o bônus serve também contra monstro baixo.
- **Itens:** o que afeta o rival, o ritmo do jogo ou a sua run (espiar o monstro, mão maior, mais descartes, tirar a habilidade do rival, impedir uma jogada) continua sendo item, guardado na Bolsa.

| Combo (sugestão) | Goblins da mesma cor | Bônus                                                                                   |
| ---------------- | -------------------- | --------------------------------------------------------------------------------------- |
| Bando            | 8                    | Margem ±1 com monstros daquela cor, mesmo sem jogar goblin da cor                       |
| Clã              | 14                   | +1 descarte por partida                                                                 |
| Reino puro       | 20 (baralho todo)    | Margem ±2 com monstros daquela cor, e a habilidade do território daquela cor fica ativa |

### Item ou Magia

Regra: **Magia** fica presa a um goblin e funciona sempre que ele é jogado, a run inteira. **Item** é usado num momento e some; afeta a rodada, a partida ou a run, nunca um goblin específico. Comparação por enquanto:

| Efeito                                                    | Como Item                                                            | Como Magia                                       |
| --------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------ |
| Porrete / Pé de Cabra / Ajuste Fino                       | +2, −2 ou ±3 na soma desta rodada                                    | "Este goblin sempre vale +2" (ou −2)             |
| Escudo de Panela                                          | Ninguém rouba nem elimina cartas suas nesta rodada                   | "Este goblin não pode ser roubado nem eliminado" |
| Chapéu Pontudo, Nariz de Ferro e outros de característica | Bônus na soma se você jogou goblin com a característica nesta rodada | —                                                |
| Disfarce                                                  | Seus goblins desta rodada ganham a característica escolhida          | "Este goblin tem também a característica X"      |
| Bandeira                                                  | O monstro também é da cor escolhida nesta rodada                     | "Este goblin conta também como a cor Y"          |
| Luneta, Tambor de Guerra                                  | Espiar o monstro; jogar até 4 goblins nesta rodada                   | —                                                |
| Mão maior, descarte extra                                 | Por uma partida ou pela run                                          | —                                                |
| Tirar a habilidade do rival, impedir uma jogada           | Nesta rodada ou partida                                              | —                                                |

### Bolsa de itens

- A Bolsa começa com **5 vagas** e chega a **10** com uma melhoria geral comprada na loja do início.
- Itens comuns aparecem com frequência (ao vencer rodadas, em eventos e na loja do caminho). Itens raros e fortes, que facilitam muito a vitória, aparecem pouco; na loja do caminho, eles ficam mais frequentes conforme a run avança.
- **Itens sem limite** são uma trilha da árvore do rei Amarelo (Dente-de-Ouro), comprada na loja do início.
- **Descartar item:** fora da mesa (na loja do caminho e no acampamento com a Bolsa cheia) dá para jogar fora um item da Bolsa, para abrir vaga e trocar por outro.

- **Nota Promissória** (decidida no bloco 2, a implementar): dá 10 cobres na hora e cobra 15 na
  próxima loja do caminho, antes de qualquer compra. Se faltar cobre, o **agiota leva o item mais
  caro da Bolsa**; sem item na Bolsa, leva **1 goblin do seu baralho até o fim da run**.

**Em aberto:** as habilidades do território valem com goblins de qualquer cor, ou só com os da cor do território?

## Partida

Você perde a partida quando a mão esvazia, mesmo que ainda haja cartas no monte.

- **Cemitério:** recebe as cartas jogadas que perderam, as eliminadas e as descartadas. Ao vencer a partida, todas voltam para o seu baralho.
- **Cartas roubadas do rival:** entram no seu baralho e ficam até o fim da run. Somem quando a run acaba.
- **Cartas perdidas na run:** alguns rivais e eventos tiram goblins seus durante a run. Eles voltam quando a run acaba.
- **Itens:** ficam na Bolsa e são gastos ao usar. Alguns continuam de uma partida para a outra e outros somem no fim da partida; isso é definido em cada item.
- **Magias:** ficam nos goblins a run inteira e voltam para a Galeria quando a run acaba.
- **Habilidades do rei e do território:** cada uma é passiva (sempre), ou de uso 1 vez por rodada, ou 1 vez por partida.
- **Monstros e Caos:** continuam como no original.
- **Teto da rodada:** ao vencer uma rodada, você tira no máximo **3 cartas do rival se cravou** e **2 se venceu por aproximação** (roubo e eliminação somados, além das cartas que ele jogou e perdeu). Bônus a mais não passam do teto. Assim nenhum combo transforma cada cravada em 4 ou 5 cartas. Da partida 21 em diante (Fronteira), o teto cai 1: 2 cravando e 1 por aproximação.
- **Espiar o monstro:** só com o item **Luneta**, que **só se compra na loja do caminho** (uma por loja) e no máximo **3 na run toda**. Ela não cai em vitória, baú, chefe nem vai para o Arsenal. É para o momento crítico.
- **Rival que espia:** ou o rival tem a habilidade de espiar (Cobrador, Mago do Caos, a cabeça de Gelo da Hidra e o poder extra Olheiro, das Terras distantes), ou nunca espia. Quem espia vê o monstro de longe: joga 1 goblin a menos naquela rodada e ainda pode errar a conta por até 2 para cada lado.

**Em aberto:** quais Caos e regras de virada fazem sentido em partidas 1 contra 1.

## Rivais e chefes

Os rivais são sorteados a cada partida, para a run não ficar repetitiva. Implementado na versão 18
(números e listas em [PROTOTIPO.md](PROTOTIPO.md#rivais)).

| Tipo           | Quando aparece                              | Como é                                                               |
| -------------- | ------------------------------------------- | -------------------------------------------------------------------- |
| Rival comum    | Partidas que não são de chefe               | 30 rivais em 4 níveis, cada um com poder e jeito de jogar            |
| Dupla          | 1 em cada 5 partidas comuns, da 6 em diante | 2 rivais do mesmo nível; os dois jogam e vale quem chegar mais perto |
| Chefe          | A cada 5 partidas (5, 15, 25...)            | 15 chefes, com monte próprio, fases e itens próprios                 |
| Chefe complexo | A cada 10 partidas (10, 20, 30, 40)         | 10 chefes, com monte, 3 fases e itens próprios                       |
| Chefe final    | Partida 50                                  | O Rei Falido                                                         |

- Todo rival tem baralho próprio, com as mesmas 6 características e as 4 cores dos territórios. O que muda é a composição do baralho, os poderes e o jeito de jogar.
- **Jeito de jogar:** Novato, Cauteloso, Agressivo, Leitor, Imitador, Blefador ou Caçador. O rival tem que parecer uma pessoa jogando: os do fundo contam os monstros que faltam, leem as suas somas e reagem ao placar de cartas.
- **Itens do rival:** do mesmo catálogo do jogador, escondidos (você só sabe quantos são). A Lanterna dos Mortos mostra quais são. Chefes também têm itens só deles.
- **Espiar:** só espia quem tem a habilidade (o poder do rival, ou um item de chefe que faz isso).
- **Monte:** só chefes e complexos; rivais comuns ficam com a mão.
- A ordem dos chefes é sorteada a cada run; o da partida 5 é sempre um dos mais leves.
- Derrotar um chefe dá chance de ganhar um pacote de cartas e libera um item do Arsenal.
- **Dificuldade (v24):** a mão do rival vem da complexidade dele, não da partida: rivais comuns de nível 0 a 3 têm 5, 7, 8 e 9 cartas, chefes 10 e chefes complexos e o Rei Falido 12 (o ajuste próprio de alguns, como as Lesmas, conta por cima, até 12). A sua mão começa com as cartas do rival mais uma folga que diminui na jornada: +4 nas partidas 1 a 4, +2 até a 10, +1 até a 20, 0 até a 30, −1 até a 40 e −2 até a 50 (mais as melhorias de mão). A run fica longa pela quantidade de rivais, e o que aperta com a partida são as mecânicas:
  - **Pressão da jornada:** um poder novo para todos os rivais a cada 5 partidas: Escudeiros (6), Bando (11), Assassinos (16), Trolls (21), Saqueadores (26), Feiticeiras (31), Coveiro (36), Olheiro (41) e Dois Caos (46).
  - **Veterano:** os rivais comuns ganham um poder extra nas partidas 12, 22, 32 e 42 (até 4).
  - **Teto menor:** da partida 21 em diante, o teto da rodada cai 1.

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

|                                | Recompensa da partida | Aposta máxima | Ganho se vencer a aposta | Perda se perder a aposta |
| ------------------------------ | --------------------- | ------------- | ------------------------ | ------------------------ |
| Exemplo: partida 1             | 5                     | 2             | 9 no total               | −2                       |
| Mesma partida, com 2 condições | 5                     | 2             | 11 no total              | −4                       |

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
- Como a moeda da run vira moeda total no fim da run. (No protótipo, v16.1: cada 4 cobres que sobram viram 1 de ouro, até 100, mais 6 por vitória e 20 por chefe. Desde a v23.1, os cobres rendem no máximo 3 de ouro por partida vencida.)

## Reis, territórios e maestria

Cada rei vem preso ao seu território, e os dois têm árvores de habilidade separadas.

| Árvore     | O que guarda                   | Exemplo                                            |
| ---------- | ------------------------------ | -------------------------------------------------- |
| Rei        | Passivas                       | Rei Quebra-Crânio atordoa o rival a cada 3 rodadas |
| Território | Habilidades ligadas ao baralho | Vermelho: o descarte troca até 3 goblins           |

A evolução acontece em três camadas:

1. **Loja do início:** habilidades fixas, compradas com moeda total. Valem em todas as runs.
2. **Dentro da run:** melhorias do rei aparecem pelo caminho e valem só naquela run.
3. **Maestria do rei:** quanto mais você joga com um rei, melhores ficam as melhorias da run.

| Maestria | Melhorias oferecidas na run                               |
| -------- | --------------------------------------------------------- |
| N1       | 1 opção                                                   |
| N2       | 2 opções                                                  |
| N3       | 2 opções, uma delas melhorada, ou mais chance de uma rara |

**Em aberto:** as habilidades de cada rei e território, e como se ganha experiência de maestria.

## Arsenal: a coleção de itens

> **Regra decidida no bloco 2 (25/12/2026), implementada na versão 17** (números em
> [PROTOTIPO.md](PROTOTIPO.md#mudanças-da-versão-17-itens-arsenal-como-coleção-equipáveis-cargas-malditos-e-lendários)). Substitui o Arsenal da versão 10 a 16,
> em que os itens da coleção iam de graça para a Bolsa no começo de toda run.

### O que é

O Arsenal é a **coleção permanente de itens que você já desbloqueou**. Ele não é mais um estoque
de itens grátis: desbloquear um item faz ele **passar a existir no jogo para você**, aparecendo
nas lojas, baús e recompensas das runs seguintes. A exceção são os **equipáveis**, que você
escolhe no Arsenal para começar a run (veja abaixo).

### Tipos de item

| Tipo        | Como funciona                                                                     |
| ----------- | --------------------------------------------------------------------------------- |
| Consumível  | Usa uma vez e some.                                                               |
| Com cargas  | Usa 2 ou 3 vezes (o número aparece no item) e some quando as cargas acabam.       |
| Equipável   | Fica a run toda numa vaga de equipável, com efeito contínuo. Não gasta.           |
| Amaldiçoado | Muito forte, mas com um custo escrito no próprio item. Pode ser de qualquer tipo. |

Raridades: **comum**, **raro** e **lendário**. Lendários são raros de achar e mudam a run.
São 100 itens para o jogador (versão 23), fora os itens só de chefe.

### Como um item entra no Arsenal

1. **Itens básicos:** um conjunto pequeno de itens comuns já começa desbloqueado no primeiro jogo,
   para ensinar o básico. A lista sai na implementação (ligada ao bloco 5, aprendizado).
2. **Missões e conquistas:** cada missão diz qual item libera.
3. **Chefes:** vencer um chefe tem chance de liberar um item ainda bloqueado; o chefe complexo
   libera sempre. Se não houver mais item bloqueado daquele tipo, vira progresso de forja.
4. **Itens de chefe:** chefes e chefes complexos podem ter itens só deles, que não entram no
   Arsenal.

Quando um item é desbloqueado, o jogo mostra o que ele faz e onde ele vai aparecer.

### Onde os itens aparecem durante a run

- Só itens **desbloqueados** entram nos sorteios: loja do caminho, baús, recompensas de rodada,
  eventos e espólio de chefe.
- Itens de loja seguem a própria regra (a Luneta só se compra na loja do caminho, até 3 por run, e
  nunca entra no Arsenal).
- Consumíveis e itens de carga vão para a **Bolsa**. Equipáveis vão para as **vagas de
  equipável**, que são separadas da Bolsa.
- O rival usa itens do mesmo catálogo do jogador (os chefes podem ter os seus). O que o rival usa
  não depende do que você desbloqueou.

### Equipáveis: o começo da run

- **Vagas:** 1 no começo; melhorias da loja do início (árvore do Reino) dão mais, até 4.
- **Antes da run:** você escolhe equipáveis desbloqueados do Arsenal para as suas vagas. É a
  principal decisão de estratégia do início da run.
- **Durante a run:** dá para achar equipáveis novos (só os desbloqueados). Com as vagas cheias,
  você troca: o que sai deixa de valer naquela run, mas continua no Arsenal.
- **Consumíveis do Arsenal não vão mais de graça para a Bolsa.** A run começa com a Bolsa vazia,
  salvo efeitos de habilidades e melhorias.

### Forja

- Gasta ouro na loja do início.
- **Consumível ou item de cargas:** a forja faz o item aparecer nas runs já no nível II ou III.
- **Equipável:** a forja melhora o próprio item (nível II e III).
- Preços e o que lendários e amaldiçoados podem forjar saem na implementação.

### Tela da coleção

A tela do Arsenal vira a coleção completa:

- todos os itens do jogo, com contador (desbloqueados de total);
- desbloqueados mostram o efeito, o tipo, a raridade e o nível forjado;
- bloqueados aparecem apagados, com **como conseguir** (qual missão, chefe ou conquista);
- filtros por tipo, família e raridade;
- a mesma informação aparece na galeria de conquistas (bloco 5).

### Quem já tem itens no Arsenal

Nada se perde: todo item que já estava no Arsenal vira **desbloqueado**, e o nível forjado mais
alto fica valendo. Cópias repetidas do mesmo item (o Arsenal antigo guardava cópias) viram ouro.

## Loja do início, desbloqueios e conquistas

No primeiro jogo, você escolhe 1 dos 4 reis. Os outros 3 são comprados na loja do início com ouro.

A loja do início **não vende Magias**: elas só são ganhas jogando. Ela vende:

- Reis novos
- **Pacotes de goblins na Feira (v25)** (ver Cartas, Magias e pacotes)
- Habilidades da árvore do rei e da árvore do território
- Melhorias gerais (ex.: mais vagas na Mochila, Bolsa maior, chance de pacote em rivais comuns)

- **Árvores grandes (v22):** 40 a 50 habilidades em cada árvore (rei, território e Reino), em 4 ramos com nome e identidade e 8 andares. Escolhas exclusivas no meio da árvore do rei, habilidades-chave com desvantagem, mais habilidades ativas e ligação com equipáveis, Magias, Caos, rivais e bestiário.
- **Como se sobe:** só na árvore do rei, a **maestria** (partidas jogadas com aquele rei) abre os andares; o ouro compra as habilidades. Território e Reino continuam só com ouro, com andares abertos por pontos gastos na árvore. A árvore do território vale só para o rei daquela cor. Devolver pontos é de graça. Tabelas completas em `PROTOTIPO.md`.
- **Devolver pontos:** fora da run, qualquer nível comprado nas árvores pode ser devolvido com o ouro todo de volta (do último nível para o primeiro, e só se nada comprado depender dele). Serve para testar outros caminhos sem medo de errar.

Na loja do início também dá para **sacrificar** goblins da Mochila em troca de ouro, e **fundir** goblins (veja Cartas, Magias e pacotes).

No futuro, reis novos serão liberados por missões e conquistas, e só depois entram à venda na loja. Algumas Magias também são liberadas só por desafios.

## Cartas, Magias e pacotes

Magias só são ganhas jogando, nos pacotes que caem durante a run. Goblins também vêm da Feira (loja do início) e, às vezes, do Espólio dos chefes. Cartas não sobem de nível por cópias: você pode ter várias cartas iguais (cinco goblins 1, por exemplo).

### O baralho como ponto forte (v25)

- **Feira (loja do início, ouro):** cada pacote traz 5 goblins e você fica com 2, que vão para a Mochila. Pacote da Feira (20), do Território (35, só a cor que você escolher), de Característica (35, só goblins com a característica escolhida), Raro (60) e Épico (110).
- **Espólio do chefe (v26):** às vezes, depois de vencer um chefe (10% de chance no chefe comum, 25% no chefe complexo), você pode levar 1 de 3 cartas do baralho dele, sem as Magias dele. A carta fica com você para sempre (vai para a Mochila no fim da run). Com o baralho cheio, é preciso trocar por uma carta sua. Rival comum e o Rei Falido não dão Espólio.
- **Forja de goblins (Baú, ouro):** além de fundir e sacrificar, o **Ferreiro** muda o número em +1 ou −1 (as características impressas passam a ser as do número novo), a **Tinturaria** troca a cor, o **Talhador** parte um goblin em dois (o 12 vira 5 e 7, cada metade uma raridade abaixo) ou cola dois num só (a soma, até 20), e os **Carimbos** marcam a carta para sempre (um por goblin): Couro (não pode ser roubado), Ouro (+1 cobre quando crava com ele), Ferro (perdendo, volta para o fundo do monte) e Vidro (vale o dobro; quebra 1 vez em 4 e sai da run, perdendo o carimbo).
- **Capas do baralho:** uma regra para a run inteira, escolhida antes da run e liberada por façanhas: Feirante (+3 cobres por partida, 1 descarte a menos), Escadinha (sem números repetidos: jogada em sequência tem margem ±1), Enxuta (até 15 goblins: +1 carta na mão) e Tropa (12+ de uma cor: perdendo só com ela, 1 goblin volta para a mão).
- **Baralho enxuto:** com 12 goblins ou menos no baralho, +1 descarte por partida.
- **Estandartes por número** (combos novos): Baixinhos (todos de 1 a 7: joga até 5), Gigantes (todos de 14 a 20: com 1 goblin só, margem ±2) e Só Pares (todos pares: o histórico diz se o monstro é par ou ímpar).
- **Goblin veterano:** cada cravada com o goblin jogado dá uma marca; com 3 × (raridade + 1) marcas ele sobe de raridade na coleção, para sempre.
- **Magias dos folhetos:** Coringa Miúdo (vale de 1 a 10), Boneco de Palha (vale 0; se o rival vencer, não rouba nem elimina), Papagaio (pode valer o número de outro goblin da jogada) e Corneta (compra 2 no fim da rodada).

- **Raridade:** são 5, cada uma com uma cor: Básica (verde), Escassa (azul), Rara (roxa), Épica (vermelha) e Lendária (laranja). A raridade não dá efeito próprio: só aumenta os slots de Magia (até 5 na Lendária) e as características extras.
- **Galeria de Magias:** coleção de todas as Magias, com muita variedade, para tentar descobrir todas. Você pode ter mais de uma da mesma. Algumas só são liberadas por desafios; depois de liberadas, também podem aparecer em pacotes.

### Novo jogo

1. Você escolhe o primeiro rei.
2. Abre **4 pacotes de 5 cartas**: são os 20 goblins iniciais, todos Básicos, com os números de 1 a 20 (um de cada) e cores variadas, para conhecer os 4 territórios.
3. Esses 20 goblins vão para a Mochila e formam o primeiro baralho. A Galeria de Magias começa vazia.

### Começar a run

1. Você escolhe o baralho de até 20 goblins, montado antes com cartas da Mochila.
2. Coloca Magias da Galeria nos goblins, à vontade, respeitando os slots de cada carta. Dá para salvar **predefinições de Magias** e carregar depois.
3. A run começa, e cada partida sorteia a mão entre os goblins do baralho.

### Pacotes

- Todo pacote traz **3 opções e você escolhe 1**. Ele pode ser só de goblins, só de Magias ou misto (sorteado).
- **Chefe:** 100% de chance de pacote.
- **Rival comum:** 0% de chance; uma melhoria geral da loja libera e aumenta essa chance.
- A qualidade sobe devagar com o número da partida: no começo da run, carta boa é raríssima.

Pacotes são a única fonte de Magias e de goblins novos. A loja do caminho vende só itens. Goblins roubados do rival valem só até o fim da run.

### Durante a run

- **Goblin ganho:** não é obrigatório pegar. Se pegar, troca por um goblin do baralho: o que sai vai para a Mochila e fica fora até o fim da run. O goblin ganho é seu de verdade e fica depois da run.
- **Magia ganha:** você equipa num slot livre, ou substitui uma Magia equipada (a que sai volta para a Galeria).
- **Goblin roubado do rival:** fica no seu baralho até o fim da run e some depois. Na carta, um filete vermelho na borda e o carimbo "roubado" lembram disso; o botão de troca diz "Trocar (só nesta run)".

### Fim da run

- As Magias saem dos goblins e voltam para a Galeria.
- Os goblins do baralho continuam seus. Os goblins novos ganhos na run vão para a Mochila, se houver vaga.
- Com a Mochila cheia, para ficar com uma carta nova você **sacrifica** ou **funde** cartas, ou **descarta** a carta nova.

### Mochila, fusão e sacrifício

- **Mochila:** 20 vagas no começo, ampliadas com melhoria geral.
- **Fusão:** junta 2 ou mais goblins **da mesma raridade** num só, com o número igual à média, arredondada para cima. Ex.: 7 + 8 + 6 = 7; 2 + 5 = 4. Você escolhe o território (cor) da carta fundida.
- **Subir de raridade (sugestão):** fundir 5 goblins da mesma raridade gera um goblin da raridade seguinte, com o número igual à média.
- **Sacrifício:** transforma um goblin em ouro, na loja do início ou no fim da run. Valor sugerido: Básica 2, Escassa 5, Rara 10, Épica 20, Lendária 40.
- Cópias iguais de uma Magia podem ser equipadas em vários goblins do mesmo baralho.

**Em aberto:** quantas cartas são necessárias para subir de raridade (sugestão: 5).

---

# Tabelas

## Raridades

São 5 raridades. A raridade não dá efeito próprio: ela só define quantas Magias a carta aceita e quantas características ela tem. Os efeitos ficam todos na Galeria de Magias.

| Raridade | Cor      | Slots de Magia | Características |
| -------- | -------- | -------------- | --------------- |
| Básica   | Verde    | 0              | 2 (padrão)      |
| Escassa  | Azul     | 1              | 2               |
| Rara     | Roxa     | 2              | 3               |
| Épica    | Vermelha | 3              | 3               |
| Lendária | Laranja  | 5              | 4               |

Os números de slots e características são sugestão; o máximo de 5 slots na Lendária está decidido.

### Pacotes (só durante a run)

Todo pacote traz 3 opções e você escolhe 1. O tipo é sorteado: só goblins, só Magias ou misto. Chefes dão pacote sempre; rivais comuns, só com a melhoria geral comprada na loja.

| Fase da run (sugestão) | Básica                   | Escassa | Rara | Épica | Lendária |
| ---------------------- | ------------------------ | ------- | ---- | ----- | -------- |
| Partidas 1 a 9         | 70%                      | 22%     | 7%   | 1%    | 0%       |
| Partidas 10 a 19       | 50%                      | 30%     | 15%  | 4%    | 1%       |
| Partidas 20 a 29       | 35%                      | 32%     | 22%  | 9%    | 2%       |
| Partida 30 em diante   | 20%                      | 30%     | 30%  | 15%   | 5%       |
| Chefe complexo (bônus) | Sobe uma linha na tabela |         |      |       |          |

**Em aberto:** se a raridade das Magias segue a mesma tabela, e se o chefe garante pelo menos 1 opção Rara ou melhor.

## Magias (versão 20)

- Cerca de **100 Magias**, sem duas que façam quase o mesmo (lista em [PROTOTIPO.md](PROTOTIPO.md#magias)).
- **Tipos:** gatilho, crescimento, transformação, pares e grupos, mão e monte, contra o rival, informação, amaldiçoadas e lendárias únicas.
- **Magias grandes** ocupam 2 slots.
- **Nível:** Magia igual no mesmo goblin sobe de nível (até III) em vez de ocupar outro slot (só as marcadas "sobe de nível").
- **Crescem durante a run:** o goblin guarda o crescimento até o fim da run.
- **Barraca da Bruxa:** parada da trilha para comprar Magias ou trocar uma Magia sua por outra.
- **Goblins Básicos continuam sem slot:** a primeira Magia só entra quando você acha um goblin melhor.

## Galeria de Conquistas (versão 21)

- O jogo vai abrindo: cada coisa nova aparece quando o jogador precisa dela, com um cartão "Novo!" curto (boa prática, não regra).
- A run começa com tudo (rivais, Caos e Magias); os itens seguem o Arsenal.
- O que ainda não foi liberado fica à vista, trancado, com "como liberar".
- A Galeria reúne as conquistas (cerca de 120), o bestiário (que se completa jogando), o manual do Escrivão e as recompensas (temas de fundo e versos de carta).
- **Recompensa com resgate (versão 23.1):** conquista feita não paga na hora. O fim da run lista as conquistas feitas nela, o objeto da Galeria no balcão mostra quantas esperam e o jogador resgata cada uma na Galeria. A recompensa pode ser ouro, uma Magia para o Livro, um item para o Arsenal, um tema de fundo ou um verso de carta. Assim o jogador vê de onde veio o ouro e conhece o sistema.

## Galeria de Magias

Todas as Magias que podem ir nos slots dos goblins. Uma Magia funciona sempre que o goblin dela é jogado, a run inteira. Você coleciona cópias na Galeria e pode equipar cópias iguais em vários goblins do mesmo baralho. Magias só vêm de pacotes e desafios; as marcadas como Desafio só aparecem em pacotes depois de liberadas. Nomes, raridades e desafios são sugestão.

### Valor

| Magia     | Efeito no goblin                                               | Raridade | Como libera                        |
| --------- | -------------------------------------------------------------- | -------- | ---------------------------------- |
| Força     | Vale +2                                                        | Básica   | Pacote                             |
| Leveza    | Vale −2                                                        | Básica   | Pacote                             |
| Ajustável | Vale até 2 a mais ou a menos, você escolhe na revelação        | Rara     | Pacote                             |
| Gêmeo     | Ganha um segundo valor (número ±10), você escolhe na revelação | Épica    | Pacote                             |
| Espelho   | Vale 21 − o número dele, se você quiser                        | Épica    | Pacote                             |
| Coringa   | Vale qualquer número de 1 a 20, você escolhe                   | Lendária | Desafio: cravar 3 rodadas seguidas |
| Solitário | Jogado sozinho, vale o dobro                                   | Rara     | Pacote                             |
| Bando     | +1 para cada outro goblin da mesma cor jogado junto            | Rara     | Pacote                             |

### Margem e cor

| Magia         | Efeito no goblin                                        | Raridade | Como libera                                           |
| ------------- | ------------------------------------------------------- | -------- | ----------------------------------------------------- |
| Faro          | Margem ±1 com qualquer monstro                          | Escassa  | Pacote                                                |
| Mira          | Margem ±2 com qualquer monstro                          | Épica    | Pacote                                                |
| Mira Perfeita | Margem ±4 com qualquer monstro                          | Lendária | Desafio: vencer uma partida cravando todas as rodadas |
| Duas Cores    | Conta também como uma segunda cor, escolhida ao equipar | Escassa  | Pacote                                                |
| Arco-íris     | Conta como as 4 cores para margem e combos              | Lendária | Desafio: vencer uma run com baralho de uma cor só     |
| Traço Extra   | Ganha 1 característica, escolhida ao equipar            | Escassa  | Pacote                                                |
| Camaleão      | Tem as 6 características                                | Lendária | Pacote                                                |

### Proteção

| Magia         | Efeito no goblin                                                           | Raridade | Como libera                                                       |
| ------------- | -------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------- |
| Casca Grossa  | Não pode ser eliminado                                                     | Escassa  | Pacote                                                            |
| Bolso Fundo   | Não pode ser roubado                                                       | Escassa  | Pacote                                                            |
| Teimoso       | Se perder, volta para a mão em vez do cemitério                            | Épica    | Pacote                                                            |
| Imortal       | Não pode ser roubado nem eliminado; só sai se perder jogado                | Lendária | Desafio: vencer 10 partidas sem perder nenhuma carta para o rival |
| Guarda-costas | Enquanto estiver na mão, a 1ª eliminação da partida contra você é ignorada | Rara     | Pacote                                                            |

### Contra o rival

| Magia      | Efeito no goblin                                            | Raridade | Como libera                        |
| ---------- | ----------------------------------------------------------- | -------- | ---------------------------------- |
| Peso Morto | A soma do rival ganha −2 quando este goblin é jogado        | Rara     | Pacote                             |
| Anular     | Se o rival jogou goblin com o mesmo número, os dois valem 0 | Épica    | Pacote                             |
| Praga      | A distância do rival até o monstro conta em dobro           | Lendária | Desafio: derrotar o chefe complexo |
| Ladino     | Ao cravar com este goblin, rouba também 1 item do rival     | Rara     | Pacote                             |
| Ceifador   | Ao cravar com este goblin, rouba 2 cartas a mais            | Lendária | Pacote                             |
| Espinho    | Se este goblin for roubado, quem roubou perde 1 carta       | Rara     | Pacote                             |

### Recuperação

| Magia        | Efeito no goblin                                                  | Raridade | Como libera |
| ------------ | ----------------------------------------------------------------- | -------- | ----------- |
| Ressurreição | Ao vencer a rodada com ele, 1 carta do cemitério volta para a mão | Épica    | Pacote      |
| Raíz         | Se for descartado, volta para o fundo do monte                    | Escassa  | Pacote      |
| Sortudo      | Ao vencer a rodada com ele, 25% de chance de ganhar 1 item        | Rara     | Pacote      |
| Mercenário   | Ao vencer a partida com ele no baralho, +2 moedas da run          | Escassa  | Pacote      |

**Em aberto:** quais desafios liberam quais Magias.

## Fusão e sacrifício

Cartas não sobem mais de nível por cópias. Para abrir espaço na Mochila ou melhorar cartas, você funde ou sacrifica goblins na Forja do Baú, ou no fim da run. A Forja também tem Ferreiro, Tinturaria, Talhador e Carimbos (ver O baralho como ponto forte).

### Fusão

- Só cartas **da mesma raridade**.
- 2 ou mais cartas viram uma, com o número igual à **média arredondada para cima**.
- Você escolhe o território (cor) da carta fundida.

| Cartas fundidas | Resultado |
| --------------- | --------- |
| 2 + 5           | 4         |
| 7 + 8 + 6       | 7         |
| 1 + 20          | 11        |
| 3 + 3 + 4 + 18  | 7         |

Subir de raridade (sugestão):

| Cartas fundidas da mesma raridade | Resultado                                                        |
| --------------------------------- | ---------------------------------------------------------------- |
| 2 a 4                             | Mesma raridade, número na média                                  |
| 5                                 | Raridade seguinte, número na média                               |
| 5 Lendárias                       | Lendária com 1 característica a mais (não existe raridade acima) |

### Sacrifício

O goblin some e vira ouro.

| Raridade | Ouro (sugestão) |
| -------- | --------------- |
| Básica   | 2               |
| Escassa  | 5               |
| Rara     | 10              |
| Épica    | 20              |
| Lendária | 40              |

**Em aberto:** se Magias também podem ser fundidas ou sacrificadas.

## Melhorias gerais

Melhorias que valem para todos os reis e territórios. "Loja" = comprada na loja do início e permanente; "Run" = aparece no caminho e vale só naquela run. O tamanho do baralho não está aqui: ele cresce só por habilidade de rei ou território. Níveis e custos são sugestão.

| Melhoria              | Nv1                                         | Nv2                             | Nv3                        | Onde                  | Custo |
| --------------------- | ------------------------------------------- | ------------------------------- | -------------------------- | --------------------- | ----- |
| Mochila maior         | 30 vagas de goblin (começa com 20)          | 40 vagas                        | 50 vagas                   | Loja                  |       |
| Bolsa maior           | 6 itens (começa com 5)                      | 8 itens                         | 10 itens (máximo)          | Loja                  |       |
| Pacote em rival comum | 5% de chance                                | 10%                             | 15%                        | Loja                  |       |
| Sorte nos pacotes     | +5% de chance de Rara ou melhor             | +10%                            | +15%                       | Loja                  |       |
| Galeria ampliada      | +1 predefinição de Magias salva             | +2                              | +3                         | Loja                  |       |
| Mão maior             | 11 cartas na mão                            | 12 cartas                       | —                          | Loja                  |       |
| Descarte extra        | +1 descarte por partida                     | +2                              | —                          | Loja (Nv1), Run (Nv2) |       |
| Descarte largo        | Cada descarte troca até 3                   | Até 4                           | —                          | Run                   |       |
| Bolsa inicial         | Começa a run com 3 moedas                   | 6 moedas                        | 10 moedas                  | Loja                  |       |
| Item inicial          | 1 item Básico                               | 1 item Escasso                  | 2 itens                    | Loja                  |       |
| Mão escolhida         | Escolhe 2 das 10 iniciais                   | Escolhe 4                       | Escolhe 6                  | Loja                  |       |
| Desconto              | −10% na loja do caminho                     | −20%                            | −30%                       | Loja                  |       |
| Renovar loja          | 1 renovação grátis por loja                 | 2                               | —                          | Loja                  |       |
| Juros                 | +1 moeda a cada 10 guardadas                | A cada 8                        | A cada 5                   | Run                   |       |
| Aposta maior          | Limite de aposta +25%                       | +50%                            | +100%                      | Loja                  |       |
| Segundo fôlego        | Revive 1 vez por run com 5 cartas           | Revive com 8 cartas             | —                          | Loja, caro            |       |
| Luneta de bolso       | Vê o 1º monstro de cada partida             | Vê os 2 primeiros               | —                          | Run                   |       |
| Caos previsto         | Vê o próximo Caos 1 rodada antes            | Pode trocá-lo 1 vez por partida | —                          | Loja                  |       |
| Margem do reino       | Margem ±1 também com uma 2ª cor             | Com uma 3ª cor                  | —                          | Run                   |       |
| Cemitério generoso    | Ao vencer, +1 carta aleatória do rival      | +2 cartas                       | —                          | Run                   |       |
| Recrutador            | Rouba 1 carta extra ao cravar               | —                               | —                          | Run, rara             |       |
| Maestria rápida       | +25% de experiência de maestria             | +50%                            | —                          | Loja                  |       |
| Mapa revelado         | Vê 2 nós à frente na trilha                 | 4 nós                           | Trilha inteira até o chefe | Loja                  |       |
| Item durável          | Itens Básicos: 20% de não sumir             | 35%                             | 50%                        | Run                   |       |
| Carteira resistente   | Guarda +10% da moeda da run ao morrer       | +20%                            | —                          | Loja                  |       |
| Pressa compensa       | Perdeu jogando 3 goblins: compra 1 do monte | —                               | —                          | Run                   |       |

## Habilidades do rei

As habilidades do rei são passivas ou de uso limitado. A habilidade base vem com o rei; as outras são compradas na loja do início. Tudo é sugestão, para decidir na tabela. Habilidades que aumentam o limite de 20 goblins do baralho também ficam nas árvores do rei e do território.

| Rei           | Habilidade               | Tipo             | Efeito                                                                                        | Origem                     |
| ------------- | ------------------------ | ---------------- | --------------------------------------------------------------------------------------------- | -------------------------- |
| Quebra-Crânio | Atordoar                 | A cada 3 rodadas | O rival fica atordoado na rodada: joga no máximo 2 goblins e não usa itens                    | Base                       |
| Quebra-Crânio | Fúria                    | Passiva          | Ao vencer por aproximação, elimina 2 cartas em vez de 1                                       | Loja                       |
| Quebra-Crânio | Crânio Duro              | 1× por partida   | Quando perderia cartas por eliminação, perde 1 a menos                                        | Loja                       |
| Quebra-Crânio | Pancada Dupla            | Passiva          | Atordoar acontece a cada 2 rodadas                                                            | Loja (melhora do Atordoar) |
| Olho-de-Vidro | Lente de Vidro           | Passiva          | Margem ±1 sempre; ±3 quando o monstro é Azul                                                  | Base                       |
| Olho-de-Vidro | Previsão                 | 1× por partida   | Vê o valor do monstro antes de jogar                                                          | Loja                       |
| Olho-de-Vidro | Olho Clínico             | 1× por partida   | Vê 1 goblin que o rival vai jogar, antes da revelação                                         | Loja                       |
| Olho-de-Vidro | Foco                     | Passiva          | Cravar com margem ±2 também rouba 1 item                                                      | Loja                       |
| Musgo-Podre   | Brotar                   | Passiva          | No início da rodada, se tiver menos cartas que o rival, 1 carta do cemitério volta para a mão | Base                       |
| Musgo-Podre   | Raízes                   | 1× por partida   | Escolhe qual carta do cemitério volta, em vez de ser aleatória                                | Loja                       |
| Musgo-Podre   | Compostagem              | Passiva          | Ao descartar, 1 das cartas descartadas pode ir para o fundo do monte em vez do cemitério      | Loja                       |
| Musgo-Podre   | Esporos                  | 1× por partida   | Joga 1 goblin do cemitério como se estivesse na mão                                           | Loja                       |
| Dente-de-Ouro | Mercadora                | Passiva          | Sempre que compra um item, compra 2 e fica com o melhor                                       | Base                       |
| Dente-de-Ouro | Juros de Ouro            | Passiva          | +1 moeda da run por partida vencida para cada 5 guardadas                                     | Loja                       |
| Dente-de-Ouro | Suborno                  | 1× por partida   | Paga moedas da run para cancelar o Caos da rodada                                             | Loja                       |
| Dente-de-Ouro | Bolsa sem Fundo (trilha) | Passiva          | Trilha de 3 níveis: Bolsa +2 vagas, depois +5, depois itens sem limite                        | Loja                       |

**Em aberto:** quantos pontos ou moedas custa cada habilidade.

## Habilidades do território

As habilidades do território mexem no baralho e combinam com a característica que a cor herda: Cicatriz no Vermelho, Monóculo no Azul, Maluco no Verde e Pereba no Amarelo. Tudo é sugestão, para decidir na tabela.

| Território | Habilidade         | Tipo              | Nv1                                                         | Nv2                                           | Nv3                                                            |
| ---------- | ------------------ | ----------------- | ----------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------- |
| Vermelho   | Sacrifício         | Passiva           | Cada descarte troca até 3 goblins                           | Até 4                                         | Até 4, e 1 deles vai para o fundo do monte em vez do cemitério |
| Vermelho   | Sangue Quente      | Passiva           | Goblins com Cicatriz +1 quando você perde a rodada anterior | +1 sempre                                     | +2 quando você perdeu a anterior                               |
| Vermelho   | Cicatriz de Guerra | 1× por partida    | Um goblin com Cicatriz eliminado volta para a mão           | 2× por partida                                | Volta e ganha +2 nesta rodada                                  |
| Vermelho   | Recrutas           | Início da partida | 1 goblin Vermelho aleatório extra na mão                    | 2 goblins                                     | Você escolhe o goblin                                          |
| Azul       | Lupa               | Passiva           | Monóculo Polido dá +2 por goblin, em vez de +1              | Também vale como −1 por goblin, à sua escolha | +2 ou −2 por goblin                                            |
| Azul       | Mapa Estelar       | 1× por partida    | Olha as 3 cartas do topo do seu monte                       | Reordena as 3                                 | Troca 1 delas por 1 da mão sem gastar descarte                 |
| Azul       | Território Frio    | Passiva           | Monstros Azuis dão margem ±1 a qualquer goblin seu          | ±2                                            | ±2, e cravar rouba 1 carta extra                               |
| Azul       | Estudo             | Início da partida | Vê o baralho do rival                                       | Vê as 3 primeiras cartas da mão dele          | Vê a mão inteira na 1ª rodada                                  |
| Verde      | Loucura Contagiosa | 1× por partida    | Um goblin Maluco jogado vale 21 − o número dele             | 2× por partida                                | Pode escolher depois da revelação                              |
| Verde      | Pântano            | Passiva           | Cartas descartadas têm 25% de chance de voltar ao monte     | 50%                                           | 50%, e voltam no topo                                          |
| Verde      | Raízes Fundas      | Passiva           | Começa a partida com 1 carta a mais no monte                | 2 a mais                                      | 3 a mais                                                       |
| Verde      | Brotos             | 1× por partida    | Pega 1 carta do cemitério para a mão                        | 2× por partida                                | Pega 2 de uma vez                                              |
| Amarelo    | Mercado Negro      | Por loja          | 1 item Básico grátis em cada loja do caminho                | 1 item Escasso                                | 1 item Raro                                                    |
| Amarelo    | Pomada Dourada     | Passiva           | Pomada de Pereba dá até −3, em vez de −2                    | Também +3                                     | ±4                                                             |
| Amarelo    | Aposta Segura      | 1× por run        | Uma aposta perdida não tira moedas                          | 2× por run                                    | 3× por run                                                     |
| Amarelo    | Balança Dourada    | Passiva           | Gorjeta ±2 (não soma com Propina)                           | E rodada vencida com Gorjeta elimina +1       | E cravar com Gorjeta rouba +1                                  |

**Em aberto:** se o território também tem uma habilidade base que vem de graça com o rei.

## Itens

Bolsa: 5 vagas (6 / 8 / 10 com "Bolsa maior"). Itens com níveis aparecem como **II** e **III**: Nv2 é raro antes da partida 10; entre 10 e 19 metade sai Nv2 e 15% Nv3; depois da 20 quase todos são Nv2 ou Nv3. Cada nível acima do 1 custa +50% na loja. ☾ = monstro dormindo, ☀ = monstro acordado, ⚠ = reação (age sozinho), P = antes da partida.

| Item              | Família        | Quando | Nv1                                                                                  | Nv2                   | Nv3                                          | Preço | Tipo                          |
| ----------------- | -------------- | ------ | ------------------------------------------------------------------------------------ | --------------------- | -------------------------------------------- | ----- | ----------------------------- |
| Porrete           | Soma           | ☀      | +2 na sua soma.                                                                      | +3 na sua soma.       | +4 na sua soma.                              | 3     | Comum                         |
| Pé de Cabra       | Soma           | ☀      | −2 na sua soma.                                                                      | −3 na sua soma.       | −4 na sua soma.                              | 3     | Comum                         |
| Ajuste Fino       | Soma           | ☀      | De −3 a +3 na sua soma.                                                              | De −4 a +4.           | De −5 a +5.                                  | 5     | Comum                         |
| Chapéu Pontudo    | Característica | ☀      | Jogou goblin de Chapéu: até +2.                                                      | Até +3.               | Até +4.                                      | 3     | Comum                         |
| Monóculo Polido   | Característica | ☀      | +1 por goblin de Monóculo jogado.                                                    | +2 por goblin.        | ±2 por goblin.                               | 3     | Comum                         |
| Nariz de Ferro    | Característica | ☀      | Jogou goblin Fedorento: até +3.                                                      | Até +4.               | Até +5.                                      | 3     | Comum                         |
| Pomada de Pereba  | Característica | ☀      | Jogou goblin com Pereba: até −2.                                                     | Até −3.               | De −3 a +3.                                  | 3     | Comum                         |
| Poção Maluca      | Característica | ☀      | −1 por goblin Maluco jogado.                                                         | −2 por goblin.        | ±2 por goblin.                               | 3     | Comum                         |
| Machucado         | Característica | ☀      | Jogou goblin com Cicatriz: até −3.                                                   | Até −4.               | Até −5.                                      | 3     | Comum                         |
| Grito de Guerra   | Monstro        | ☀      | O monstro vale +2 ou −2.                                                             | ±3.                   | ±4.                                          | 3     | Comum, some no fim da partida |
| Isca de Monstro   | Monstro        | ☀      | Troca o monstro acordado pelo próximo do monte.                                      | —                     | —                                            | 5     | Comum                         |
| Escudo de Panela  | Proteção       | ☀      | Nesta rodada ninguém rouba nem elimina cartas suas.                                  | —                     | —                                            | 4     | Comum, some no fim da partida |
| Amuleto           | Proteção       | ☀      | Se perder nesta rodada, as cartas jogadas voltam para a mão.                         | —                     | —                                            | 4     | Comum, some no fim da partida |
| Fuga Fedorenta    | Proteção       | ☀      | Se perder, 1 goblin Fedorento jogado volta para a mão.                               | Voltam 2.             | Voltam todos os Fedorentos jogados.          | 3     | Comum                         |
| Armadilha         | Proteção       | ⚠      | Reação: quando o rival rouba ou elimina cartas suas, ele perde 1 carta.              | Ele perde 2.          | Ele perde 2 e você recupera 1 carta perdida. | 6     | Comum                         |
| Sino de Alarme    | Informação     | ⚠      | Reação: quando o rival espiar o monstro, você vê também.                             | —                     | —                                            | 4     | Comum                         |
| Selo Real         | Caos           | ☾      | Cancela o Caos desta rodada.                                                         | —                     | —                                            | 5     | Comum                         |
| Rasteira          | Proteção       | ⚠      | Reação: derruba o próximo item que o rival tentar usar.                              | —                     | —                                            | 6     | Raro                          |
| Bandeira          | Monstro        | ☾      | Escolha uma cor: o monstro também é dela para você nesta rodada.                     | —                     | —                                            | 3     | Comum                         |
| Disfarce          | Característica | ☾      | Seus goblins desta rodada ganham a característica escolhida.                         | —                     | —                                            | 4     | Comum                         |
| Pá de Coveiro     | Cartas         | ☾      | Pega 1 carta à sua escolha do seu cemitério.                                         | —                     | —                                            | 4     | Comum                         |
| Ladrão de Túmulos | Cartas         | ☾      | Puxa 1 carta aleatória do cemitério do rival.                                        | Puxa 2.               | Puxa 3.                                      | 5     | Comum                         |
| Mão Leve          | Rival          | ☾      | Rouba 1 item aleatório do rival.                                                     | —                     | —                                            | 4     | Comum                         |
| Saco de Moedas    | Run            | P      | Antes da partida: +5 moedas da run.                                                  | +8 moedas.            | +12 moedas.                                  | 2     | Comum                         |
| Luneta            | Informação     | ☾      | Espiar: mostra o valor e a passiva do monstro. Só na loja do caminho, até 3 por run. | —                     | —                                            | 9     | Raro                          |
| Bola de Cristal   | Informação     | ☾      | Escolhe o Caos da próxima rodada.                                                    | —                     | —                                            | 7     | Raro                          |
| Tambor de Guerra  | Cartas         | ☾      | Pode jogar até 4 goblins nesta rodada.                                               | Até 5 goblins.        | Até 5, e 50% de chance de não sumir.         | 7     | Raro                          |
| Saco Furado       | Cartas         | ☾      | +2 descartes nesta partida.                                                          | +3 descartes.         | +4 descartes.                                | 7     | Raro                          |
| Pancada           | Rival          | ☾      | Nesta rodada o rival joga só 1 goblin.                                               | —                     | —                                            | 8     | Raro                          |
| Mordaça           | Rival          | ☾      | Tira o poder do rival até o fim da partida.                                          | —                     | —                                            | 8     | Raro                          |
| Reforços          | Run            | P      | Use antes da partida: ela começa com 15 cartas na mão em vez de 10.                  | Começa com 17 cartas. | Começa com 20 cartas.                        | 8     | Raro                          |

## Caos

Implementado na versão 19 (lista completa em [PROTOTIPO.md](PROTOTIPO.md#caos)).

- **Uma camada só:** 1 Caos por rodada, a partir da 2ª rodada de cada partida (nada de clima da partida separado).
- **Famílias:** Dinâmica (muda o jeito de jogar, cerca de 40%), Monstro, Disputa e Espólio (cerca de 20% cada). São 100 Caos comuns (versão 23), fora os dos chefes complexos.
- **Peso:** Leve, Médio e Pesado. Nas partidas 1 a 3 só saem Leves que não punem; até a 5, todos os Leves; Médios a partir da 6 e Pesados a partir da 15.
- **Escolher entre 2:** às vezes saem 2 Caos para a próxima rodada; você escolhe, ou o rival escolhe quando estiver na frente nas cartas.
- **Dois Caos ao mesmo tempo:** habilidade de alguns rivais e de todos os rivais das últimas regiões.
- **Caos de chefe complexo:** cada chefe complexo tem pelo menos 10 Caos só dele e também usa os comuns.
- **Previsão do próximo Caos:** só por item consumível (Almanaque do Tempo, Fita da Sorte).
- Suborno e o Selo Real cancelam o Caos da rodada; a Bola de Cristal escolhe o próximo.
