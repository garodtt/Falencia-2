# Falência Roguelike — O que o jogo implementa

Este arquivo descreve tudo o que o jogo implementa: telas, regras, números, listas e o que foi improvisado. Desde a versão 14 o código mora em `src/game/` (motor) e `src/app/` (telas); até a versão 13 era um arquivo só (`index.html`, no histórico do git até o commit `c7286c8`). As seções antigas abaixo das mudanças podem citar valores de versões anteriores; quando o código mudar, este arquivo também deve mudar.

Jogar: https://garodtt.github.io/Falencia-2/ · Regras em rascunho: [REGRAS.md](REGRAS.md)

Sumário: [Técnico](#técnico) · [Telas](#telas) · [Novo jogo](#novo-jogo) · [Antes da run](#antes-da-run) · [Fluxo da run](#fluxo-da-run) · [Partida](#partida) · [Cálculo](#cálculo-do-resultado) · [Reis](#reis) · [Rivais](#rivais) · [Apostas](#apostas) · [Pacotes](#pacotes) · [Trilha](#trilha) · [Fim da run](#fim-da-run) · [Goblins e raridades](#goblins-e-raridades) · [Magias](#magias) · [Itens](#itens) · [Caos](#caos) · [Monstros](#monstros) · [Loja do início](#loja-do-início) · [Mochila, fusão e sacrifício](#mochila-fusão-e-sacrifício) · [Moedas](#moedas) · [Improvisos](#improvisos-e-diferenças-das-regras) · [Fora do protótipo](#o-que-ainda-não-está-no-protótipo)

---

## Técnico

- Projeto TypeScript + React (ver `CLAUDE.md` e a versão 14 abaixo). Até a versão 13 era um arquivo só (commit `c7286c8`).
- Visual copiado do jogo original (`garodtt/falencia`): tema escuro com as cores Radix (ardósia, âmbar de destaque, territórios vermelho/verde/índigo/âmbar), cartas de goblin na cor do território com ícones de característica em traço (sem a coroa de característica herdada, que não existe no roguelike), monstro roxo com a lua no verso, Caos em rosa, mão em leque e a mesa em três faixas (rival, centro, sua área). Magias usam violeta; a raridade aparece como contorno colorido da carta.
- O progresso (ouro, reis, goblins, baralho, Galeria, Magias equipadas, predefinições, melhorias, desafios, recorde) fica no `localStorage` do navegador, na chave `falencia-roguelike-v2`. A versão anterior usava outra chave, então o progresso antigo não aparece aqui.
- A run em andamento **não** é salva: recarregar a página no meio de uma run perde a run.
- Só tema escuro, como o original; a mesa empilha em telas até 960px.

## Telas

| Tela                                         | O que faz                                                                                                        |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Início (novo jogo)                           | Escolher o primeiro rei                                                                                          |
| Pacotes iniciais                             | Abrir os 4 pacotes de 5 goblins                                                                                  |
| Início                                       | Rei, baralho, Mochila, Bolsa, recorde; botões Preparar run, Mochila e baralho, Galeria de Magias, Loja do início |
| Mochila e baralho                            | Aba Baralho e Mochila (mover cartas, detalhes); aba Fundir e sacrificar                                          |
| Galeria de Magias                            | Todas as 28 Magias por raridade: as que você tem (com cópias), as não descobertas e os desafios                  |
| Loja do início                               | Reis e melhorias gerais                                                                                          |
| Preparar run                                 | Equipar Magias nos goblins do baralho; salvar e carregar predefinições; Começar run                              |
| Aposta                                       | Rival da próxima partida, aposta, condições e itens de antes da partida                                          |
| Mesa                                         | A partida                                                                                                        |
| Vitória                                      | Recompensas e pacote, se cair                                                                                    |
| Trilha, Loja do caminho, Evento, Acampamento | Entre as partidas                                                                                                |
| Falência                                     | Ouro ganho, desafios cumpridos e cartas novas que não couberam na Mochila                                        |

## Novo jogo

1. Escolher o primeiro rei (os outros custam 60 ouro na loja).
2. Abrir 4 pacotes de 5 cartas: 20 goblins Básicos, com os números de 1 a 20 (um de cada) e cores sorteadas.
3. Os 20 vão para a Mochila e formam o primeiro baralho. A Galeria começa vazia.

## Antes da run

- **Baralho:** até 20 goblins, montado em Mochila e baralho. Precisa de pelo menos 10.
- **Magias:** em Preparar run, clique num goblin com slots para equipar Magias da Galeria. Cada cópia da Galeria só pode estar em um goblin por vez; cópias iguais podem ir em goblins diferentes.
- **Predefinições:** 1 vaga (+1 por nível de "Galeria ampliada"). Salvar guarda as Magias equipadas; carregar repõe o que ainda existir no baralho e na Galeria.

## Fluxo da run

1. Começa com 0 moedas e 1 Porrete na Bolsa.
2. Aposta antes de cada partida.
3. Partida contra o rival sorteado.
4. Vitória: recompensa, aposta, goblins roubados ficam no baralho da run, e talvez um pacote.
5. Trilha até a próxima partida (a cada 5 partidas, o único caminho é o do chefe).
6. Repete até perder (ou desistir).
7. Falência: a moeda da run vira ouro; as Magias voltam para a Galeria; goblins novos vão para a Mochila.

## Partida

### Começo

- O baralho da run é embaralhado: **10 cartas na mão** (+1 por nível de "Mão maior"; 15 com o item Reforços) e o resto no monte.
- **Descartes:** 2 por partida, +1 por "Descarte extra", +1 se o baralho tiver 14 ou mais goblins da mesma cor, +2 com o item Saco Furado.
- Cada descarte troca 1 ou 2 cartas selecionadas por cartas do monte. As descartadas vão para o cemitério (com a Magia Raiz, vão para o fundo do monte).
- A primeira rodada não tem Caos.

### Rodada

1. **Início:** o Caos sorteado na rodada anterior passa a valer; um monstro é puxado virado para baixo; habilidades de início acontecem (Brotar, Coveiro, Atordoar, espiada do Cobrador).
2. **☾ Monstro Dormindo:** você seleciona cartas e pode **Descartar** ou **Jogar** (1 a 3 goblins; até 4 com Tambor; pelo menos 2 na Corrida dos Pequenos). Itens ☾ podem ser usados aqui.
3. **O rival escolhe** em segredo.
4. **☀ Monstro Acordado:** revelação; Mutante e Feitiço da Bruxa ajustam o alvo; o rival pode usar 1 item; você usa itens ☀ vendo a conta ao vivo.
5. **Resolver** e aplicar o resultado.
6. **Fim:** o próximo Caos é sorteado. Mão vazia encerra a partida.

### Resultado da rodada

| Situação               | O que acontece                                          |
| ---------------------- | ------------------------------------------------------- |
| Você crava             | Rouba 2 cartas aleatórias do rival (+2 com Ceifador)    |
| Você chega mais perto  | Elimina 1 carta aleatória do rival                      |
| Rival crava            | Rouba 2 cartas suas (+2 se a carta dele tiver Ceifador) |
| Rival chega mais perto | Elimina 1 carta sua (2 contra os Bandoleiros)           |
| Empate / ninguém vence | Ninguém perde cartas                                    |

- **Vencedor:** as cartas jogadas voltam para a mão e você ganha 1 item (se couber na Bolsa).
- **Perdedor:** as cartas jogadas vão para o cemitério, exceto as Teimosas, ou todas se você usou Amuleto. Com Banquete, vão para a mão do vencedor.
- **Pressa não Compensa:** perdeu jogando 3 ou mais goblins, ganha 1 item.
- **Proteções:** Imortal não pode ser roubado nem eliminado; Bolso Fundo não pode ser roubado; Casca Grossa não pode ser eliminado; Guarda-costas na mão anula a 1ª eliminação da partida; Escudo de Panela protege a mão inteira na rodada.

## Cálculo do resultado

- **Valor do goblin:** o número (21 − número no Mínimo Máximo), +2 com Força, −2 com Leveza. Gêmeo, Espelho, Ajustável e Coringa escolhem sozinhos o valor que deixa você mais perto. Solitário dobra se jogado sozinho; Bando ganha +1 por outro goblin da mesma cor. Anular zera os dois goblins de mesmo número. Passiva do monstro: goblins com a característica valem 0.
- **Soma:** valores + itens de soma; Peso Morto do outro lado tira 2 por carta.
- **Alvo:** monstro, +10 Gigante, −6 Anão (mín. 1), ±5 Mutante, ±3 Bruxa, ±2 Grito.
- **Margem** (vale a maior): ±1 se algum goblin é da cor do monstro (Arco-íris conta todas); ±1 pela Bandeira; Lente de Vidro ±1 (±2 com monstro Azul); Faro ±1, Mira ±2, Mira Perfeita ±4; combo de 8 da cor do monstro ±1, de 20 ±2; Javali ±1.
- **Distância:** |soma − alvo| − margem (mín. 0); Ímã +5 se a soma for 20–30; Praga dobra a distância do outro lado.
- **Vencedor:** menor distância. Corridas: maior/menor soma. Mundo Invertido: maior distância sem margem. Zona Proibida: soma 20–30 perde. Somas iguais (com o Caos): ninguém vence. Caça ao Líder: quem começou com mais cartas só vence se ficar a até 2 do monstro.

## Reis

| Rei                  | Cor      | Habilidade                                                                                                                                                                    |
| -------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rei Quebra-Crânio    | Vermelho | **Atordoar:** nas rodadas 3, 6, 9… o rival joga no máximo 2 goblins e não usa itens                                                                                           |
| Rainha Musgo-Podre   | Verde    | **Brotar:** a cada 2 rodadas, se você tem menos cartas que o rival, 1 carta aleatória do seu cemitério volta                                                                  |
| Rei Olho-de-Vidro    | Azul     | **Lente de Vidro:** margem ±1 sempre; ±2 com monstro Azul                                                                                                                     |
| Rainha Dente-de-Ouro | Amarelo  | **Mercadora:** +2 moedas por partida vencida, 20% de desconto na loja do caminho e Gorjeta: depois da revelação, paga 2 moedas da run para mudar a soma em ±1 (1× por rodada) |

## Mudanças da versão 15.1 (espiar só com a Luneta)

- **Sem espiada paga na mesa.** O botão "Espiar o monstro por N cobres" e o "Espiar também" saíram. O jogador só espia com o item **Luneta**, que agora é **item de loja**: aparece uma em toda loja do caminho, até **3 compradas na run** (a loja mostra quantas faltam). Não cai em vitória de rodada, baú, acampamento, espólio de chefe nem entra no Arsenal; a Luneta II e III deixaram de existir (era o que permitia ela não sumir).
- **Rival espia só se tiver a habilidade.** Saiu a espiada aleatória de todo chefe (20%, 35% nos "certeiros"). Espiam só o Cobrador (1 de cada 4 rodadas), o Mago do Caos (cerca de 1 de cada 3), a Hidra na cabeça de Gelo e o poder extra Olheiro (Terras distantes). O painel do rival mostra a etiqueta **espia o monstro** em quem tem.
- A missão Mira de elite dava a Luneta; agora dá a Armadilha. Quem já tinha Luneta no Arsenal recebe uma Armadilha no lugar. A missão Curioso conta usos da Luneta.
- Robô (6 runs × 4 reis, árvores cheias): Golem, Javali, Rainha das Aranhas, Rei Lich, Rei Rato e Ogro não espiam mais; a Hidra continua espiando em 36% das rodadas, e 34% das rodadas que ela vence são cravadas. Média de partidas vencidas (árvore do rei, 30 runs): 10,3/12,6/14,4/14,1.

## Mudanças da versão 15 (espiar, chefes que cravam, árvores e Bolsa)

Primeira mudança de regra desde a versão 14: a partir daqui o `npm run paridade` (comparação com a versão 13) deixa de bater, como esperado, e o gabarito (`test/golden.json`) passa a valer.

- **Espiar o monstro tem limite:** no máximo **2 espiadas pagas por partida** (6 e depois 9 cobres; 2 quando o rival espiou, e essa também conta). Antes dava para espiar toda rodada pagando cada vez mais, ou seja, comprar cravadas com cobre. O botão mostra quantas restam.
- **Chefes que espiam cravavam demais.** Um rival que espia agora mira com erro de até 2 para cada lado (antes mirava no alvo exato) e joga 1 goblin a menos. A Hidra era exceção: espiava na cabeça de Gelo sem jogar menos, e espiava de novo pelo próprio poder, até sob a Névoa. Agora a cabeça de Gelo espia como os outros (Névoa bloqueia) e joga no máximo 2.
- **Medição** (robô, 6 runs × 4 reis, árvores cheias): das rodadas que a Hidra vencia, 54% eram cravadas; agora 33%. Rei Lich 57% → 42%, Cobrador 53% → 27%, Javali 71% → 45%. O chefe continua vencendo rodadas; só não vence quase sempre cravando. Média de partidas vencidas (rei com a árvore do rei, 30 runs): 13,6/15,5/14,6/13,2 → 11,0/14,3/15,9/12,0.
- **Árvores: devolver pontos.** Na loja do início, cada nó comprado tem **Devolver** (o último nível, com o ouro todo de volta) e cada árvore tem **Devolver todos os pontos**. Não deixa devolver o que outro nó comprado exige, nem encolher a Mochila ou o baralho abaixo do que você já tem; a Bolsa e os combos levados se ajustam ao novo limite.
- **Descartar item da Bolsa:** na loja do caminho (e no acampamento, com a Bolsa cheia) aparece a sua Bolsa com **Descartar** em cada item, para abrir vaga e trocar.
- **Reforços** explicado: "Use antes da partida: ela começa com 15 (17, 20) cartas na mão em vez de 10."

## Mudanças da versão 14.1 (fundo escuro com cordel)

- O fundo marrom (kraft e madeira) saiu: as cartas e caixas de cordel agora ficam sobre o fundo escuro do jogo original. O padrão é **Ardósia** (cinza do jogo de mesa); no botão **Fundo** da barra de cima o jogador troca para **Feltro** (mesa verde, como a versão 12), **Noite** (azul-anil) ou **Kraft** (o marrom da versão 13). Fica salvo no navegador.
- Só o fundo, a barra, a mesa e o verso das cartas mudam; cartas, papel, tinta e carimbo são os mesmos em todos.
- Interface escura: painéis, janelas, placares e botões ficaram escuros com texto claro, como no jogo de mesa. Só o que é impresso continua papel claro com tinta preta (cartas, folhetos, cenas, retratos, o pacote e as caixas coloridas de Caos, chefe e Magia), e o papel virou cinza em vez de bege. Assim as cartas de cordel se destacam sobre a interface, em vez de competir com quadros claros.

## Mudanças da versão 14 (projeto estruturado)

O jogo saiu do arquivo único e virou um projeto organizado, com a mesma estrutura do `garodtt/falencia`: TypeScript + React 19 + Zustand + Tailwind v4 (tokens das escalas do Radix Colors) + Radix Primitives, ferramentas do Vite+ (`vp`), testes e publicação automática.

- **Regras iguais, comprovado.** O motor (`src/game/`) foi portado linha a linha. Um robô joga runs inteiras com sorteio fixo no motor novo e na versão 13 (lida do histórico do git, num navegador de mentira) e as rodadas saem idênticas, texto por texto, em todos os reis e configurações de árvore, inclusive uma run até o Rei Falido (`npm run paridade`). Um gabarito (`test/golden.json`) trava o motor novo. O projeto não guarda mais HTML: o único é o `index.html` de uma linha que monta o React.
- **Cartas legíveis.** Toda carta de goblin mostra as características escritas no rodapé (ícone + abreviação: Chp, Cic, Mon, Fed, Mal, Per) e os slots de Magia em losangos embaixo do número (vazio = papel, cheio = roxo). Número, slots e as primeiras características ficam na metade esquerda da carta, a parte que aparece na mão em leque. O balão (passar o mouse) continua com tudo por extenso.
- **Mesa cabe na tela.** A mesa ocupa exatamente a altura da janela e a carta se ajusta à altura (a mão sempre visível). O placar e as cartas jogadas ficam ao lado do monstro (você à esquerda, o rival à direita), o que economiza duas faixas. No celular em pé, a mesa ocupa a tela e o painel do rival/Caos/você vai para baixo.
- **Textos que quebravam.** A escolha de rei virou um cartão só (setas e os 4 retratos embaixo), sem cartas laterais sobrepostas; o botão "Começar com..." quebra linha em vez de vazar.
- **Janelas** viraram dados tipados (o motor diz título, texto e escolhas; a tela desenha com Radix Dialog), não mais HTML em texto.
- **Sandbox** em `#/sandbox`: todas as cartas, peças, tokens e a mesa em 12 momentos reais (runs do robô paradas no momento), em desktop e celular.
- Fontes servidas pelo próprio site (Alegreya e Alegreya SC), sem depender do Google Fonts.
- O progresso salvo continua na mesma chave (`falencia-roguelike-v2`): quem já jogava não perde nada.

## Mudanças da versão 13 (identidade de cordel)

Pesquisa: sinais de interface feita por IA (caixas arredondadas iguais, brilhos, rótulos em cima de tudo, gradientes, animação em tudo), jogos de referência (Darkest Dungeon, Papers, Please, Inscryption, Buckshot Roulette, Card Shark, Pentiment, Balatro, Slay the Spire, Hades) e literatura de cordel com xilogravura.

- **Identidade de folheto de cordel**: papel kraft, folhetos coloridos por território, tinta preta, carimbo vermelho como único destaque; fontes Alegreya e Alegreya SC; cantos quase retos, sem brilhos nem gradientes.
- **Retratos em xilogravura gerados** para cada goblin a partir das características (chapéu, cicatriz, monóculo, fedor, olho maluco, pereba); reis com coroa; rivais com retrato e expressão (debocha quando vence, murcha quando perde); monstro em xilogravura invertida, dormindo de olhos fechados.
- **Cartas como folhetos**: número grande no canto (leitura em leque), raridade em losangos, slots de Magia como furos; carta jogada mostra o valor que realmente contou (ex.: 0 pela maldição).
- **Mesa de madeira**: rival sentado do outro lado; placar em papeletas com a soma montada (16 + 8 = 24); resultado como carimbo (CRAVOU!, RODADA SUA, RODADA DO RIVAL, EMPATE).
- **Início como capa de cordel** ("A peleja da Rainha Musgo-Podre contra o Rei Falido") e balcão com objetos talhados: Baú do baralho, Barraca do Reino, Arsenal, Livro de Magias.
- **Aposta como nota promissória** assinada, com o cartaz de "Procura-se" do rival; **fim de run como folheto em sextilha** com carimbo FALIDO/FALIDA, guardado na **Estante de cordéis**.
- **Chefe visível antes**: a aposta e a trilha dizem qual chefe espera na próxima partida múltipla de 5.
- **Escrivão**: dicas curtas na mesa nas 3 primeiras partidas das 3 primeiras runs.
- Evento e Acampamento redesenhados em xilogravura.

## Mudanças da versão 12 (game feel e telas)

Base: pesquisa sobre Balatro (camadas de resposta em cada jogada), Slay the Spire (tela limpa, dica nas palavras-chave), Inscryption (mesa física), Game UI Database e textos sobre carga cognitiva no HUD. Animações feitas com a Web Animations API do navegador, sem biblioteca externa.

- **Resposta a cada ação**: cartas voam da mão para a mesa e de volta; a mão nova é distribuída; placares contam até o valor na revelação; o resultado aparece com um pulo; a mesa treme e pisca (forte ao cravar, leve ao perder); moedas voam até o contador de cobres e de ouro.
- **Mão no padrão Balatro**: passar o mouse sobe 12px e aumenta 5%; selecionada sobe 24px e aumenta 8%. O monstro adormecido "respira".
- **Sons gerados no navegador** (clique, jogada, revelação, vitória, cravada, derrota, moeda, pacote), com botão de som no topo.
- **Evento e Acampamento** viraram cenas ilustradas (estrada com placa, fogueira animada) com escolhas em cartas grandes.
- **Fim de run** virou um recibo de falência: vitórias, chefes, partida alcançada e a conta do ouro linha a linha.
- **Galeria** virou álbum de cartas (vazias com o desafio embaixo); **missões do Arsenal** viraram lista compacta com prêmio.
- **Loja do caminho** com prateleira e preço em moeda; **Regras** em 4 passos ilustrados; avisos descem do topo.
- Respeita "reduzir movimento" do sistema: sem animações nem tremor.

## Mudanças da versão 11 (visual)

- **Direção de arte de taverna**: madeira escura, latão e pergaminho; mesa de feltro verde com moldura de madeira (referências: Balatro, Slay the Spire, Inscryption). Fontes Lilita One (títulos e números) e Nunito (texto).
- **Cartas de goblin** em pergaminho com o rosto na cor do território e número grande; verso vermelho com medalhão; monstro com moldura brilhante.
- **Mesa reorganizada**: coluna lateral com Rival, Caos e Você; no feltro, só o jogo (cartas do rival, monstro com placar dos dois lados, sua mão em leque, ações e Bolsa). Instruções numa linha; histórico e passivas recolhidos.
- **Barra do topo** enxuta: progresso até a partida 50, cobres e ouro como moedas, brasão do rei.
- **Tela inicial em estilo tela de título** (como Balatro): logo grande, carta do rei no centro com o baralho em leque atrás, botão Jogar e 4 botões coloridos (Baralho, Loja, Arsenal, Magias); o resto virou uma linha discreta. **Aposta** **Aposta** com cartaz de "procurado" do rival e condições em blocos clicáveis; **Vitória** com faixa comemorativa.
- Funciona no celular: a mesa vem primeiro e o Caos aparece dentro do feltro.

- **Trilha mais espaçada**: paradas (loja, evento, acampamento) só depois das partidas 2 e 4 de cada bloco de 5 (2, 4, 7, 9, 12…); nas outras você segue direto para a próxima partida. O Acampamento ficou melhor para compensar: 1 item e 2 cobres, ou 6 cobres. Simulação: mesma duração média de run (14,6 → 14,3 partidas, dentro do ruído).
- **Dica ao passar o mouse** nas cartas de goblin: número, cor, raridade, características com ícone, o que a maldição do monstro faz e cada slot de Magia (vazio ou com a Magia e o efeito).
- **Slots de Magia visíveis**: bolinhas no canto de cima da carta (vazias com aro dourado, cheias em roxo brilhante) e legenda na tela de Baralho.

## Mudanças da versão 10.1

- **Baralho até 30**: Baralho maior agora tem 5 níveis de +2 (70/110/155/215/290 ouro).
- **Regiões das Terras distantes**: Fronteira (21–30), Ermos (31–40), Abismo (41–49), com rivais cada vez mais duros (mão maior, veteranos, margem ±1, elimina 2, rouba 3, Caos Pesado, espionagem).
- **Fim da jornada**: partida 50 contra **O Rei Falido** (3 baralhos, 3 fases). Vencer conclui a run com +150 ouro e tela de vitória.
- Simulação com tudo comprado: 29% das runs conquistam o Trono.

## Mudanças da versão 10

Esta página compara a versão 9 com a 10: o que era, como ficou e por quê. Ela segue as 7 etapas do plano. Os valores das tabelas são os finais, depois da calibração da Etapa 7. As linhas da Etapa 7 explicam o que precisou ser corrigido depois que as simulações rodaram.

### Resultado em números

| Medida                                                | Versão 9                                  | Versão 10                                      |
| ----------------------------------------------------- | ----------------------------------------- | ---------------------------------------------- |
| Partidas vencidas por run, sem nada comprado          | 4,0 a 5,0                                 | 4,3 a 5,5                                      |
| Partidas vencidas por run, com tudo comprado          | 25,2 a 30,4                               | 39,7 a 47,7                                    |
| Progressão (média das primeiras 15–20 runs)           | 9,2 a 16,2 (Olho-de-Vidro muito à frente) | 10,0 a 13,6 (reis próximos)                    |
| Rodadas por partida da Musgo-Podre                    | 7                                         | 5,6                                            |
| Vitória contra o Javali Coroado (partida 5)           | 86,8%                                     | 96,6%                                          |
| Vitória contra o Rei Lich (partida 40)                | 80,5%                                     | 100% (17 partidas; com o Ritual interrompível) |
| Rodadas vencidas com Monstro Faminto                  | 69,0%                                     | 58,0%                                          |
| Rodadas vencidas no geral                             | 61,8%                                     | 61,6%                                          |
| Ouro para completar um rei (rei + território + Reino) | cerca de 2.250                            | cerca de 3.200 (+400 em combos)                |
| Magias / itens com coleção / combos                   | 28 / não / automáticos                    | 41 / Arsenal com 24 missões / 9 comprados      |

### Etapa 1 — Regras base, glossário e nomes

| Tema                            | Antes (v9)                                      | Agora (v10)                                                                                                                      | Motivo                                                        |
| ------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Moeda da run                    | "moedas da run"                                 | **Cobre** (cobres)                                                                                                               | Separar bem da moeda permanente (Ouro)                        |
| Melhoria de moedas iniciais     | Carteira                                        | **Cofrinho**                                                                                                                     | Não confundir com a Bolsa                                     |
| Juros (Dente)                   | Juros de Ouro                                   | Juros                                                                                                                            | Rende cobre, não ouro                                         |
| Trilha amarela                  | Moeda da Sorte                                  | Cobre da Sorte                                                                                                                   | Consistência                                                  |
| Baralho                         | Fixo em 20                                      | 20, ou 22 com **Baralho maior** (Árvore do Reino, 70 ouro)                                                                       | Pedido: baralho expansível (testamos +4 e ficou forte demais) |
| Roubados no fim da partida      | Entravam só se houvesse vaga; o resto se perdia | Com baralho cheio, aparece "Roubados sem espaço": trocar cada um por uma carta do baralho (que volta no fim da run) ou deixar    | Escolha do jogador, nada some sem aviso                       |
| Mão                             | Sem limite na partida (não documentado)         | Igual, agora explicado no glossário                                                                                              | Dúvida do jogador                                             |
| Cemitério                       | Zera a cada partida (não documentado)           | Igual, agora explicado                                                                                                           | Dúvida do jogador                                             |
| +1 descarte com 14 da mesma cor | Automático                                      | Só com a passiva **Afinidade de cor** (Reino Nv2, 50)                                                                            | Pedido: virar compra                                          |
| Bolsa                           | 5 → 6 → 8 → 10                                  | **2** → 4 → 6 → 8 → 10 (4 níveis: 15/30/50/70 ouro); Dente-de-Ouro +2 vagas                                                      | Pedido: começar com 2; Dente valoriza itens                   |
| Espiar o monstro                | Só quando o rival espiava, por 2                | Continua 2 quando o rival espia; em qualquer outra rodada, **6 cobres, +3 a cada vez na mesma partida** (v15: até 2 por partida) | Pedido: opção cara                                            |
| Aposta                          | Texto curto                                     | Explicação com exemplo numérico na tela de aposta                                                                                | Pedido: explicar melhor                                       |
| Ouro                            | Só o total no fim                               | Fim da run mostra a conta: sobra + Dente + vitórias×6 + chefes×20 + bônus                                                        | Pedido: detalhar ouro                                         |
| Glossário                       | Não havia                                       | Botão "Glossário" no início, 16 termos                                                                                           | Sugestão minha: normalizar termos                             |

### Etapa 2 — Itens viram coleção (Arsenal) e missões

| Tema                          | Antes (v9)                      | Agora (v10)                                                                                                                                                        | Motivo                                                 |
| ----------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Itens iniciais da run         | Porrete fixo + 1 comum sorteado | A Bolsa sai do **Arsenal**: você escolhe quais itens levar (até o tamanho da Bolsa)                                                                                | Montar estratégia antes da run, como o baralho         |
| Itens no começo do jogo       | Nenhum permanente               | 2 itens básicos junto com os goblins: 1 de soma (Porrete, Pé de Cabra ou Ajuste Fino) e 1 entre Grito de Guerra, Poção Maluca, Pomada de Pereba e Escudo de Panela | Pedido (o item de soma garantido segura o começo)      |
| Itens permanentes             | Não existiam                    | Itens do Arsenal são permanentes; gastos na run, voltam no fim dela                                                                                                | Coleção de itens                                       |
| Itens achados na run          | Somem no fim                    | Continuam descartáveis (lojas, vitórias, eventos)                                                                                                                  | Separar coleção de consumíveis                         |
| Como ganhar itens permanentes | —                               | **24 missões** (cada uma dá um item específico) + espólio de chefes (35% nos chefes, garantido nos complexos, 30% de raro)                                         | Pedido: forma diferente da dos goblins                 |
| Forja                         | —                               | Subir item do Arsenal para Nv2 (30 ouro) e Nv3 (70 ouro)                                                                                                           | Sugestão minha: dar uso ao ouro e progressão aos itens |
| Tela nova                     | —                               | **Arsenal**: Bolsa da próxima run, itens, forja e lista de missões com status                                                                                      | Interface da coleção                                   |
| Preparar run                  | Só Magias                       | Mostra a Bolsa da run e leva ao Arsenal                                                                                                                            | Lembrar o jogador do kit                               |

Missões: Primeira vitória (Ajuste Fino), Mão quente (Chapéu), Sem arranhão (Amuleto), Bolso cheio (Saco de Cobres), Caçador de chefes (Escudo), Olho treinado (Monóculo), Nuvem verde (Nariz de Ferro), Veterano da estrada (Pá de Coveiro), Curioso (Sino), Mãos ocupadas (Mão Leve), Ladrão de goblins (Ladrão de Túmulos), Domador do Caos (Selo Real), Uma cor só (Bandeira), Embaralhador (Fuga Fedorenta), Isca viva (Isca), Mestre dos disfarces (Disfarce), Sem trocar nada (Saco Furado*), Relâmpago (Tambor*), Longe de casa (Bola de Cristal*), Apostador (Rasteira*), Quebra-regras (Mordaça*), Mira de elite (Armadilha), Rei da estrada (Pancada*), Terras distantes (Reforços*). (* raro)

### Etapa 3 — Goblins, raridade, combos e Magias

| Tema                 | Antes (v9)                                         | Agora (v10)                                                                                                                 | Motivo                                         |
| -------------------- | -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Repetidos            | Já possíveis, mas limitados pela Mochila (máx. 50) | Mochila até 100; **Molde**: cópia Básica de qualquer goblin por 12 ouro (baralho todo de 2 Azul é possível)                 | Pedido                                         |
| % de raridade        | Só no guia                                         | Mostrada em cada pacote, com o bônus de Sorte                                                                               | Pedido                                         |
| Melhoria de raridade | Sorte nos pacotes no Nível 3 do Reino (até +15%)   | Sorte nos pacotes no **Nível 1**, 4 níveis (até +20%)                                                                       | Pedido: algo para comprar e evoluir            |
| Combos               | Automáticos (8 da cor ±1; 14 +1 descarte; 20 ±2)   | **9 combos comprados** na loja, 2 vagas (3 com Mesa de Combos); só valem se o baralho cumprir a condição; alguns se excluem | Pedido: comprar e pensar se faz sentido juntar |
| Fusão                | Texto curto                                        | Regras completas na tela; **ápice** = Lendária com as 6 características (depois disso só muda número e cor)                 | Dúvida do jogador                              |
| Magias               | 28, textos curtos                                  | **41 Magias**, todas com "quando" e números claros; 13 novas                                                                | Pedido                                         |
| Desafios de Magia    | 5 lendárias                                        | **11**: Faísca e Sombra (básicas, desafios simples), Eco, Maestro, Dragão, Ampulheta + as 5 antigas                         | Pedido: mais desafios em mais categorias       |

### Etapa 4 — Reis e árvores

| Tema             | Antes (v9)                                                | Agora (v10)                                                                                                                                                                                                                                                                                                                        | Motivo                                                                          |
| ---------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Atordoar         | Rival joga até 2 goblins, sem itens                       | Rival joga **só 1 goblin**, sem itens                                                                                                                                                                                                                                                                                              | Pedido                                                                          |
| Brotar           | A cada 2 rodadas, só com menos cartas que o rival         | **A cada 3 rodadas**, também com o mesmo número de cartas; a Raiz Mestra volta para 2 rodadas e acrescenta efeitos                                                                                                                                                                                                                 | Pedido (Brotar forte); a condição ficou mais fácil para a Musgo não morrer cedo |
| Árvores dos reis | 3 ramos de 1 nível + upgrades + final                     | **4 ramos de 3 níveis** + 3 nós de 2 níveis que exigem **Nv2** do ramo de cima + final de 2 opções                                                                                                                                                                                                                                 | Pedido: níveis, preço crescente e requisito de nível mínimo                     |
| Novas mecânicas  | —                                                         | Rugido, Cabeça de Aríete (empate em rodada de atordoar vira vitória), Intimidar, Saque de Guerra (cobre por eliminação), Raiz Mestra, Espinheiro, Praga Verde, Adubo novo, Marcar (anula um número), Visão Clara, Leitura (vê quantos goblins o rival joga), Lente Polida nova, Leilão (troca carta com o rival), Agiota (apostas) | Pedido: variedade, não só melhorias                                             |
| Olho-de-Vidro    | Previsão até 2× (Clarividência) e Lente que roubava carta | Previsão com 3 níveis mas no máximo 2 usos (Nv3 revela o próximo Caos); Lente Polida rouba carta só contra monstro de duas cores                                                                                                                                                                                                   | Progredia rápido demais (16,2 contra 9–11); agora 12,0, no meio dos outros      |
| Musgo-Podre      | Partidas longas (7 rodadas)                               | Ramos que tiram cartas do rival (Raiz Mestra Nv2, Espinheiro, Praga Verde, Adubo)                                                                                                                                                                                                                                                  | Partidas mais curtas                                                            |
| Árvore do Reino  | 4 níveis com requisito simples                            | Requisitos por nível mínimo (ex.: Baralho maior pede Mochila Nv2), novas: Baralho maior, Afinidade de cor, Mesa de Combos                                                                                                                                                                                                          | Pedido                                                                          |

### Etapa 5 — Chefes e balanço

| Tema               | Antes (v9)                                      | Agora (v10)                                                                                                                                                                       | Motivo                              |
| ------------------ | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Baralho dos chefes | Fixo                                            | **2 ou 3 baralhos possíveis** por chefe, sorteados e revelados só na rodada 2                                                                                                     | Pedido: não saber tudo              |
| Estratégia         | Igual a todos                                   | **Alto, certeiro, imitador, blefe e cabeças** (cada chefe mira de um jeito)                                                                                                       | Pedido                              |
| Fases              | Não havia                                       | Todo chefe muda de fase quando perde parte das cartas: Fúria do Javali, Casulo, Desmoronar, Bagunça, Pisotear, Penhora → Execução, Duas Cabeças, Troca de Mãos → Inversão, Ritual | Pedido: quebrar a lógica do jogador |
| Javali Coroado     | Margem ±1 o tempo todo                          | Sem margem na 1ª fase; só ganha margem ±1 e joga 3 na Fúria                                                                                                                       | Mortes cedo na partida 5            |
| Rei Lich           | 3 cartas voltam a cada 3 rodadas desde o começo | Ritual só na 2ª fase, 2 cartas, e **cravar interrompe o ritual por 3 rodadas**                                                                                                    | Parede na partida 40 (80,5%)        |
| A Hidra            | Sempre no máximo 2 goblins                      | Cabeças: Fogo (3 goblins, mira alto), Gelo (espia, 2 goblins), Veneno (elimina 2)                                                                                                 | Estava fácil (95%) e sem graça      |
| Monstro Faminto    | Rival ignorava o aumento                        | Rival passa a contar os goblins na mesa                                                                                                                                           | Estava fácil (69%)                  |
| Espiada do rival   | O guia dizia "46,6% das rodadas"                | Corrigido: só chefes que espiam (Cobrador, Mago, Hidra/Gelo); 46,6% era a sua vitória quando ele espiava                                                                          | Erro no guia                        |

### Etapa 6 — Visual

| Tela                    | Antes (v9)                      | Agora (v10)                                                                                                                                                   | Motivo                                             |
| ----------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Escolha de rei          | Botões em grade                 | **Carrossel** com cartão grande do rei, vizinhos inclinados e apagados, setas, pontos e teclas ← →                                                            | Pedido: algo de videogame que cresça com mais reis |
| Pacotes                 | Cartas apareciam viradas        | **Pacote de figurinha**: embalagem metalizada balançando; ao clicar, a ponta rasga, o pacote cai e as cartas saem voando e girando, uma de cada vez           | Pedido                                             |
| Loja do início          | Uma página vertical com cartões | **Abas** (Reis, Árvore do rei, Território, Reino, Combos) e **árvore de habilidades** com nós ligados por linhas, pontos de nível e painel lateral de detalhe | Pedido: filtros claros e árvore de videogame       |
| Mochila/Baralho         | Uma carta por vez               | **Seleção múltipla**: marcar várias e mover para Mochila ou Baralho de uma vez (e "Marcar Mochila toda")                                                      | Pedido                                             |
| Slots de Magia na carta | Pontinhos minúsculos            | Quadrados no canto da carta: tracejado = vazio, roxo com inicial = Magia; no detalhe, lista de slots com nome e efeito                                        | Pedido                                             |
| Trilha                  | Dois botões                     | **Mapa** em pergaminho: caminho percorrido, "Você", a estrada que se divide em dois e se junta na próxima partida (chefe em vermelho)                         | Pedido: estilo Inscryption                         |

### Etapa 7 — Calibração com simulações

| Ajuste                          | Antes                                                                                                                | Depois                                                                                                                                             | Motivo                                                                        |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Terras distantes (novo)         | Rivais só cresciam até 14 cartas e 1 poder de veterano                                                               | Mão +1 a cada 5 partidas depois da 20; 2 veteranos na 35; margem ±1 na 26, elimina 2 na 36, rouba 3 na 46                                          | Com tudo comprado as runs passavam de 80 partidas                             |
| Musgo-Podre                     | Raízes Nv3 devolvia 2, Adubo +2 cartas, Raiz Mestra Nv2 comprava carta, Praga Verde 3/2 rodadas, Espinheiro 100%     | Raízes Nv3 +2 cobres, Adubo +1 carta, Raiz Mestra Nv2 escolhe a maior carta, Praga Verde 4/3, Espinheiro 50%                                       | Musgo era o mais forte com tudo                                               |
| Quebra-Crânio                   | Pancada Nv2 atordoava a cada 2 rodadas; Rugido tirava 1 goblin; Crânio Duro 3×; Carnificina também roubava ao cravar | Atordoar sempre a cada 3; Rugido limita a 2 goblins; Crânio Duro 2× (+1 cobre no Nv3); Carnificina só aproximação                                  | Atordoar com 1 goblin ficou muito forte em combinação                         |
| Olho-de-Vidro                   | Previsão até 3×; Lente dava margem ±2 em monstros de 2 cores                                                         | Previsão até 2× (Nv3 revela o próximo Caos); Lente rouba +1 carta                                                                                  | Excesso de espiadas e margem                                                  |
| Dente-de-Ouro                   | Só cobres por vitória; Gorjeta por 2 cobres                                                                          | +1 item descartável por partida vencida; Gorjeta por 1 cobre; Juros Nv3 dá +1 carta com 20+ cobres; Propina Nv2 dá +2 cobres ao cravar com Gorjeta | Ficava atrás com tudo e na progressão (6,9 → 10,0)                            |
| Árvore do Reino                 | Baralho maior +4; Mesa de Combos +2                                                                                  | Baralho maior +2; Mesa de Combos +1                                                                                                                | Amplificavam demais                                                           |
| Combos Elite e Pesos-pesados    | Sempre ativos                                                                                                        | Só quando a rodada usa as cartas da condição                                                                                                       | Fortes demais com 3 combos                                                    |
| Chefes                          | Fases enfraqueciam alguns (Aranha perdia a teia; Lich parava com 1 cravada)                                          | Aranha mantém a teia; cravar interrompe o Ritual por 3 rodadas; chefes espiam 20–35% das rodadas                                                   | Chefes estavam fáceis (73–93% de rodadas vencidas)                            |
| Começo de jogo                  | Rival com 6 cartas nas partidas 1–3; itens iniciais totalmente sorteados                                             | Rival com 5 cartas nas partidas 1–3 e 7 nas partidas 4–5; 1 dos 2 itens iniciais é sempre de soma                                                  | Com Bolsa de 2 vagas e sem combo grátis, as mortes antes da partida 5 subiram |
| Brotar (Musgo-Podre)            | Só com menos cartas que o rival                                                                                      | Também com o mesmo número de cartas; Raiz Mestra Nv3 devolve 2 cartas                                                                              | Musgo-Podre morria cedo demais sem compras                                    |
| Colheita (final da Musgo-Podre) | Cartas eliminadas sempre iam para a sua mão                                                                          | 50% de chance                                                                                                                                      | Com tudo comprado, a Musgo-Podre com Colheita passava de 70 partidas          |

Guia completo da versão 10 (tabelas de reis, árvores, itens, Caos, rivais, chefes, desbloqueios e relatório): ver o documento do guia.

## Mudanças da versão 9

- **Começo da run mais acolhedor:** nas partidas 1 a 3 só saem 6 Caos Leves que não punem (Lua Cheia, Tesouro no Covil, Mercado Ambulante, Festa do Território, Horda, Trégua). Até a partida 5, todos os Leves; Médios a partir da 6.
- **Território Amarelo:** Ouro de Tolo virou Balança Dourada (Gorjeta ±2 · rodada vencida com Gorjeta elimina +1 · cravar com Gorjeta rouba +1; nada disso soma com Propina ou Magnata), para a árvore valer mesmo sozinha.
- **Musgo-Podre mais rápido de jogar:** Raízes Profundas e Floração deixam de dar um 2º uso e passam a tirar 1 carta do rival a cada uso; Brotos Nv3 e Ciclo Eterno também tiram 1 carta do rival; Musgo Macio 15/25/35%.

## Mudanças da versão 8

- **Mira Fina:** margem ±2 com monstros Azuis e Verdes, ±1 nos outros (antes ±2 sempre).
- **Território Amarelo:** Moeda da Sorte deixa a 1ª Gorjeta grátis a cada 2 rodadas / toda rodada / toda rodada e com ±1 a mais.
- **Brotar (Musgo-Podre):** só a cada 2 rodadas, para as partidas ficarem mais curtas.
- **Colheita:** a carta colhida vai para a mão, não para o fundo do monte.
- **Lama Grudenta:** somas de 20 a 30 contam 3 mais longe (eram 5).
- **Rival que espia:** joga 1 goblin a menos naquela rodada.

## Mudanças da versão 7

- **Caos refeito para o tema:** 25 Caos em 4 famílias (Monstro, Disputa, Goblins, Espólio), com peso Leve, Médio ou Pesado conforme o avanço da run. 12 Caos são novos (Lua Cheia, Névoa do Pântano, Monstro Faminto, Festa do Território, Tropa Unida, Duelo Solitário, Horda, Tesouro no Covil, Cobrador de Impostos, Noite de Saque, Trégua, Peste Goblin) e os 13 antigos ganharam nomes da caçada.
- **Caça ao Líder:** quem começou com mais cartas não tem margem e perde os empates.
- **Itens novos:** Sino de Alarme (reação: se o rival espiar, você vê também) e Selo Real (cancela o Caos da rodada). NÃO! virou Rasteira e Profecia do Caos virou Bola de Cristal.
- **Rival que espia:** além do aviso, dá para pagar 2 moedas da run e espiar também.
- **Mago do Caos e Cobrador:** o Mago espia em 1 de cada 3 rodadas e o Cobrador em 1 de cada 4.
- **Javali Coroado:** na partida 5, sem a mão maior de chefe.
- **Musgo-Podre:** Fotossíntese a cada 4/3/2 rodadas e só com menos cartas que o rival; Musgo Macio 20/35/50%; Ciclo Eterno a cada 2 rodadas, com 5+ cartas no cemitério.
- **Quebra-Crânio:** Carnificina também faz a cravada roubar +1.
- **Dente-de-Ouro:** até 30 moedas que sobram valem o dobro em ouro; Moeda da Sorte agora deixa a 1ª Gorjeta da rodada grátis (a cada 3/2/1 rodadas); Baú do Reino dá itens de soma.

## Mudanças da versão 6

- Ouro no fim da run: moedas + 6 por vitória + 20 por chefe (era 3 e 10). Todos os nós das árvores custam 60% do preço antigo.
- Árvore do território refeita com efeitos que valem toda partida: Saque, Sangue Quente (agora para goblins Vermelhos), Pele Grossa, Recrutas 1/2/3; Fotossíntese, Musgo Macio; Clarão (ver o monstro 1–3× por partida), Território Frio (cravar); Baú do Reino, Moeda da Sorte.
- A run começa com 2 itens (Porrete + 1 comum). Nas partidas 1 a 3 o rival tem 6 cartas.
- Quando o rival espia o monstro, a mesa mostra um aviso vermelho.
- Caça ao Líder: o líder vence se ficar a até 2 do monstro (antes, só cravando).
- Juros de Ouro e Juros Compostos dão no máximo +5 moedas por partida.
- Dente-de-Ouro: Propina faz a cravada com Gorjeta roubar +1 carta; Magnata faz toda rodada vencida com Gorjeta eliminar +1.
- Mira Fina agora dá margem ±2 (antes ±1, igual à habilidade base do Olho-de-Vidro).
- A Hidra espia em 1 de cada 3 rodadas.

## Árvores de habilidade

Compradas com ouro na loja do início (preços já com o desconto de 40% da versão 6), em formato de árvore: cada coluna é um ramo, um nó só abre quando o de cima foi comprado, e o nível **Final** tem duas opções exclusivas (comprar uma bloqueia a outra). Valem quando você joga com o rei dono da árvore. Habilidades de uso limitado aparecem como botões na sua área da mesa, na fase ☾.

### Árvore do rei

**Quebra-Crânio**

| Nível          | Habilidade      | Tipo           | Efeito                                                                   | Requer                                        | Ouro |
| -------------- | --------------- | -------------- | ------------------------------------------------------------------------ | --------------------------------------------- | ---- |
| 1              | Fúria           | Passiva        | Ao vencer por aproximação, elimina 2 cartas em vez de 1.                 | —                                             | 30   |
| 1              | Crânio Duro     | 1× por partida | Na primeira vez que seria eliminado na partida, perde 1 carta a menos.   | —                                             | 30   |
| 1              | Pancada Dupla   | Passiva        | Atordoar acontece a cada 2 rodadas, em vez de 3.                         | —                                             | 40   |
| 2              | Fúria Sangrenta | Passiva        | Ao cravar, também elimina 1 carta do rival.                              | Fúria                                         | 55   |
| 2              | Crânio de Ferro | 3× por partida | Crânio Duro funciona 3 vezes por partida.                                | Crânio Duro                                   | 55   |
| 2              | Zumbido         | Passiva        | Na rodada de atordoar, o rival também perde 1 carta aleatória da mão.    | Pancada Dupla                                 | 60   |
| Final (1 de 2) | Carnificina     | Final          | Toda rodada que você vence elimina +1 carta do rival, e cravar rouba +1. | Fúria Sangrenta ou Crânio de Ferro ou Zumbido | 110  |
| Final (1 de 2) | Terror          | Final          | O rival começa cada partida com 2 cartas a menos.                        | Fúria Sangrenta ou Crânio de Ferro ou Zumbido | 110  |

**Musgo-Podre**

| Nível          | Habilidade       | Tipo           | Efeito                                                                                                         | Requer                                | Ouro |
| -------------- | ---------------- | -------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------- | ---- |
| 1              | Raízes           | 1× por partida | Escolhe 1 carta do cemitério para voltar à mão.                                                                | —                                     | 30   |
| 1              | Compostagem      | Passiva        | Ao descartar, 1 das cartas vai para o fundo do monte em vez do cemitério.                                      | —                                     | 25   |
| 1              | Esporos          | 1× por partida | Pega 1 goblin do cemitério e já o deixa selecionado para jogar.                                                | —                                     | 35   |
| 2              | Raízes Profundas | Passiva        | Quando você usa Raízes, o rival também perde 1 carta da mão.                                                   | Raízes                                | 55   |
| 2              | Adubo            | Passiva        | +1 descarte por partida.                                                                                       | Compostagem                           | 55   |
| 2              | Floração         | Passiva        | Quando você usa Esporos, o rival também perde 1 carta da mão.                                                  | Esporos                               | 55   |
| Final (1 de 2) | Ciclo Eterno     | Final          | A cada 2 rodadas, se seu cemitério tem 5 ou mais cartas, 1 aleatória volta para a mão e o rival perde 1 carta. | Raízes Profundas ou Adubo ou Floração | 110  |
| Final (1 de 2) | Colheita         | Final          | Quando você vence por aproximação, a carta eliminada do rival vai para a sua mão.                              | Raízes Profundas ou Adubo ou Floração | 110  |

**Olho-de-Vidro**

| Nível          | Habilidade    | Tipo           | Efeito                                                                              | Requer                                   | Ouro |
| -------------- | ------------- | -------------- | ----------------------------------------------------------------------------------- | ---------------------------------------- | ---- |
| 1              | Previsão      | 1× por partida | Vê o valor do monstro antes de jogar.                                               | —                                        | 35   |
| 1              | Olho Clínico  | 1× por partida | Vê 1 goblin que o rival vai jogar, antes da revelação.                              | —                                        | 30   |
| 1              | Foco          | Passiva        | Cravar com margem ±2 ou maior também rouba 1 item do rival.                         | —                                        | 25   |
| 2              | Clarividência | 2× por partida | Previsão pode ser usada 2 vezes por partida.                                        | Previsão                                 | 60   |
| 2              | Leitura       | 2× por partida | Olho Clínico pode ser usado 2 vezes por partida.                                    | Olho Clínico                             | 50   |
| 2              | Lente Polida  | Passiva        | Cravar rouba 1 carta a mais.                                                        | Foco                                     | 60   |
| Final (1 de 2) | Onisciência   | Final          | Na 1ª rodada de cada partida e depois a cada 4 rodadas, você vê o monstro de graça. | Clarividência ou Leitura ou Lente Polida | 110  |
| Final (1 de 2) | Mira Fina     | Final          | Margem ±2 também com monstros Verdes (além dos Azuis).                              | Clarividência ou Leitura ou Lente Polida | 110  |

**Dente-de-Ouro**

| Nível          | Habilidade      | Tipo           | Efeito                                                                                                                                              | Requer                                 | Ouro          |
| -------------- | --------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ------------- |
| 1              | Juros de Ouro   | Passiva        | +1 moeda por partida vencida para cada 5 moedas guardadas (máx. +5).                                                                                | —                                      | 30            |
| 1              | Suborno         | 1× por partida | Paga 3 moedas da run para cancelar o Caos da rodada.                                                                                                | —                                      | 30            |
| 1              | Bolsa sem Fundo | Trilha         | Nv1: Bolsa +2 vagas · Nv2: +5 vagas · Nv3: itens sem limite.                                                                                        | —                                      | 35 / 70 / 120 |
| 2              | Juros Compostos | Passiva        | Os juros passam a dar +1 moeda para cada 3 moedas guardadas (máx. +5).                                                                              | Juros de Ouro                          | 60            |
| 2              | Propina         | Passiva        | Gorjeta muda a soma em ±2 e, se você cravar numa rodada com Gorjeta, rouba +1 carta. Suborno custa só 1 moeda e pode ser usado 2 vezes por partida. | Suborno                                | 55            |
| 2              | Caixinha        | Passiva        | Gorjeta pode ser usada 2 vezes por rodada.                                                                                                          | Bolsa sem Fundo                        | 50            |
| Final (1 de 2) | Magnata         | Final          | Começa a run com 15 moedas, ganha +3 moedas por partida vencida, a Gorjeta custa 1 moeda e toda rodada vencida com Gorjeta elimina +1 carta.        | Juros Compostos ou Propina ou Caixinha | 110           |
| Final (1 de 2) | Rei Comprador   | Final          | Lojas do caminho têm 2 itens a mais e o primeiro é sempre raro.                                                                                     | Juros Compostos ou Propina ou Caixinha | 110           |

### Árvore do território

Quatro trilhas de 3 níveis (20 / 35 / 60 ouro), subidas uma de cada vez. O Final (90 ouro, escolha 1 de 2) abre quando 2 trilhas do território estão no Nv2.

**Vermelho**

| Trilha                    | Nv1                                                                                        | Nv2                                       | Nv3                                      |
| ------------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------- | ---------------------------------------- |
| Saque                     | Cravar rouba 1 carta a mais                                                                | E vencer por aproximação elimina 1 a mais | E toda rodada vencida dá +1 moeda da run |
| Sangue Quente             | Goblins Vermelhos +1 se você perdeu a rodada anterior                                      | +1 sempre                                 | +2 se você perdeu a anterior, senão +1   |
| Pele Grossa               | A 1ª carta que seria eliminada em cada partida fica na mão                                 | 2 por partida                             | 3 por partida                            |
| Recrutas                  | 1 goblin Vermelho extra na mão (só na partida)                                             | 2 goblins                                 | 3 goblins                                |
| **Final:** Fúria do Reino | Vencer a rodada com um goblin Vermelho jogado elimina +1 carta do rival                    |                                           |                                          |
| **Final:** Muralha        | A primeira vez em cada partida que você perderia cartas por aproximação, não perde nenhuma |                                           |                                          |

**Verde**

| Trilha                  | Nv1                                                                                   | Nv2              | Nv3                                            |
| ----------------------- | ------------------------------------------------------------------------------------- | ---------------- | ---------------------------------------------- |
| Fotossíntese            | A cada 4 rodadas, se tiver menos cartas que o rival, compra 1 do monte                | A cada 3 rodadas | A cada 2 rodadas                               |
| Musgo Macio             | Carta sua eliminada tem 15% de chance de ir para o fundo do monte em vez do cemitério | 25%              | 35%                                            |
| Raízes Fundas           | +1 goblin Verde no monte (só na partida)                                              | +2               | +3                                             |
| Brotos                  | Pega 1 carta do cemitério para a mão (1×)                                             | 2×               | 2×, e cada uso também elimina 1 carta do rival |
| **Final:** Pântano Vivo | +2 descartes por partida                                                              |                  |                                                |
| **Final:** Selva        | Começa cada partida com 3 goblins Verdes extras na mão (só na partida)                |                  |                                                |

**Azul**

| Trilha                 | Nv1                                         | Nv2                         | Nv3                                            |
| ---------------------- | ------------------------------------------- | --------------------------- | ---------------------------------------------- |
| Clarão                 | Vê o monstro antes de jogar, 1× por partida | 2× por partida              | 3× por partida                                 |
| Mapa Estelar           | Olha as 3 cartas do topo do monte           | E escolhe qual fica no topo | E troca 1 delas por 1 carta selecionada da mão |
| Território Frio        | Cravar rouba 1 carta a mais                 | E dá +2 moedas da run       | Cravar rouba 2 cartas a mais e dá +2 moedas    |
| Estudo                 | Vê o menor e o maior número da mão do rival | Vê 3 cartas da mão dele     | Vê a mão inteira na 1ª rodada                  |
| **Final:** Maré Fria   | Margem ±1 com monstros de qualquer cor      |                             |                                                |
| **Final:** Constelação | Cravar rouba +1 carta e dá +3 moedas da run |                             |                                                |

**Amarelo**

| Trilha                 | Nv1                                                                   | Nv2                                                         | Nv3                                               |
| ---------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------- |
| Mercado Negro          | 1 item comum grátis em cada loja do caminho                           | Item grátis com 50% de chance de ser raro                   | Item raro grátis                                  |
| Baú do Reino           | +1 item de soma (Porrete, Pé de Cabra, Ajuste ou Grito) só na partida | +1 item, 30% de chance de ser raro                          | +2 itens, 30% de chance de raro                   |
| Moeda da Sorte         | A 1ª Gorjeta da rodada é grátis a cada 2 rodadas                      | Em toda rodada                                              | Em toda rodada, e a Gorjeta grátis muda ±1 a mais |
| Balança Dourada        | A Gorjeta muda a soma em ±2 (não soma com Propina)                    | E toda rodada vencida com Gorjeta elimina +1 carta do rival | E cravar numa rodada com Gorjeta rouba +1 carta   |
| **Final:** Cofre Real  | +50% de ouro no fim da run                                            |                                                             |                                                   |
| **Final:** Contrabando | Itens 40% mais baratos nas lojas do caminho e Bolsa +2 vagas          |                                                             |                                                   |

### Árvore do Reino (melhorias gerais, valem para todos os reis)

| Nível          | Melhoria              | Efeito                                                                       | Requer                                                    | Ouro         |
| -------------- | --------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------- | ------------ |
| 1              | Mochila maior         | +10 vagas de goblin na Mochila (20 → 30 → 40 → 50)                           | —                                                         | 25 / 50 / 70 |
| 1              | Bolsa maior           | Vagas de item: 5 → 6 → 8 → 10                                                | —                                                         | 20 / 35 / 60 |
| 1              | Carteira              | Começa a run com +5 moedas por nível                                         | —                                                         | 20 / 35      |
| 1              | Galeria ampliada      | +1 predefinição de Magias (começa com 1)                                     | —                                                         | 10 / 25 / 35 |
| 2              | Pacote em rival comum | Chance de pacote ao vencer rival comum: 0% → 5% → 10% → 15%                  | Mochila maior                                             | 30 / 60 / 90 |
| 2              | Bolsa de viagem       | Começa a run com +1 item aleatório por nível                                 | Bolsa maior                                               | 25 / 50      |
| 2              | Mão maior             | +1 carta na mão inicial da partida                                           | Carteira                                                  | 30 / 60      |
| 2              | Segundo Fôlego        | 1× por run: ao perder uma partida, ela recomeça do zero contra um rival novo | Galeria ampliada                                          | 90           |
| 3              | Sorte nos pacotes     | +5% por nível de a carta subir uma raridade                                  | Pacote em rival comum                                     | 25 / 50 / 70 |
| 3              | Freguês               | Lojas do caminho 10% mais baratas por nível                                  | Bolsa de viagem                                           | 30 / 60      |
| 3              | Descarte extra        | +1 descarte por partida                                                      | Mão maior                                                 | 35           |
| 3              | Tesouro               | +10% de ouro no fim da run por nível                                         | Segundo Fôlego                                            | 35 / 70      |
| Final (1 de 2) | Rei Mercador          | Lojas do caminho têm +1 item e +25% de chance de item raro                   | Sorte nos pacotes ou Freguês ou Descarte extra ou Tesouro | 120          |
| Final (1 de 2) | Rei Guerreiro         | +1 carta na mão inicial e +1 descarte em toda partida                        | Sorte nos pacotes ou Freguês ou Descarte extra ou Tesouro | 120          |

## Rivais

O rival de cada partida é sorteado pela faixa: partidas 1–4 só nível 0; 5–9 níveis 0–1; 11–19 níveis 1–2; 21+ níveis 2–3. A partir da partida 25, rivais comuns viram **Veteranos** e ganham um poder extra sorteado. Mão do rival: 8 + partida ÷ 3 (máx. 12, ou 14 depois da partida 20), +2 se chefe, ajustada pelo tamanho de cada rival.

| Nível | Rival               | Goblins | Poder                                                                               |
| ----- | ------------------- | ------- | ----------------------------------------------------------------------------------- |
| 0     | Goblins Comuns      | 1 a 20  | Sem poderes.                                                                        |
| 0     | Ratos do Esgoto     | 1 a 10  | Ladrões: ao cravar, roubam também 1 item seu.                                       |
| 0     | Ogros da Ponte      | 11 a 20 | Brutos: só têm goblins altos.                                                       |
| 0     | Pivetes             | 1 a 8   | Miúdos: só têm goblins baixos.                                                      |
| 0     | Lesmas do Brejo     | 1 a 20  | Lentas: começam com 2 cartas a menos.                                               |
| 1     | Bruxa do Pântano    | 1 a 20  | Feitiço: o monstro muda ±3 na revelação.                                            |
| 1     | Coveiro Torto       | 1 a 20  | Brotar: quando tem menos cartas, recupera 1 do cemitério.                           |
| 1     | Bandoleiros         | 4 a 17  | Fúria: ao vencer por aproximação, eliminam 2 cartas.                                |
| 1     | Escudeiros          | 1 a 20  | Escudo: a 1ª eliminação que você faria em cada partida não os atinge.               |
| 1     | Mercadores          | 1 a 20  | Comércio: começam com 2 itens a mais e usam até 2 por rodada.                       |
| 1     | Xamãs               | 1 a 20  | Transe: com Caos na mesa, os goblins deles valem +1.                                |
| 1     | Trolls da Caverna   | 5 a 18  | Faro: margem ±1 com qualquer monstro.                                               |
| 1     | Saqueadores         | 1 a 20  | Saque: ao vencer por aproximação, roubam 1 carta em vez de eliminar.                |
| 2     | Necromantes         | 1 a 20  | Morte-vida: quando perdem, metade das cartas jogadas volta para a mão deles.        |
| 2     | Assassinos          | 3 a 18  | Lâmina: ao cravar, roubam 3 cartas.                                                 |
| 2     | Guardiões de Pedra  | 1 a 20  | Pedra: as cartas deles não podem ser roubadas; cravar elimina 2.                    |
| 2     | Feiticeiras         | 1 a 20  | Sina: o próximo Caos é sempre um dos piores para você.                              |
| 2     | Gigantes da Colina  | 14 a 20 | Colossos: goblins altos e margem ±1 sempre.                                         |
| 3     | Cavaleiros Sombrios | 4 a 20  | Ordem: ao cravar roubam 3; a 1ª eliminação de cada partida não os atinge.           |
| 3     | Horda Goblin        | 1 a 20  | Multidão: 3 cartas a mais e eliminam 2 ao vencer por aproximação.                   |
| 3     | Conselho das Bruxas | 1 a 20  | Coven: o monstro muda ±3 e o próximo Caos é sempre ruim.                            |
| 3     | Vampiros            | 1 a 20  | Sede: metade das cartas que perdem volta, e a aproximação rouba em vez de eliminar. |

**Chefes (partidas 5, 15, 25…), em rodízio:**

| Chefe              | Goblins | Poder                                                                          |
| ------------------ | ------- | ------------------------------------------------------------------------------ |
| Javali Coroado     | 3 a 20  | margem ±1 sempre e mão maior (na partida 5, mão normal).                       |
| Rainha das Aranhas | 1 a 20  | a teia deixa você jogar no máximo 2 goblins.                                   |
| Golem de Pedra     | 6 a 20  | não perde cartas nas 3 primeiras rodadas de cada partida.                      |
| Rei Rato           | 1 a 14  | começa com 5 itens, usa 2 por rodada e rouba 1 item seu quando vence a rodada. |
| Ogro Chefe         | 12 a 20 | goblins altos e elimina 2 ao vencer por aproximação.                           |

**Chefes complexos (partidas 10, 20, 30…), em rodízio:**

| Chefe        | Goblins | Poder                                                                                           |
| ------------ | ------- | ----------------------------------------------------------------------------------------------- |
| O Cobrador   | 1 a 20  | toda rodada que você não vence, perde 1 moeda da run; espia o monstro em 1 de cada 4 rodadas.   |
| A Hidra      | 1 a 20  | cabeças em rodízio: Fogo (3 goblins, mira alto), Gelo (espia e joga até 2), Veneno (elimina 2). |
| Mago do Caos | 1 a 20  | o próximo Caos é sempre ruim e ele espia o monstro metade das vezes.                            |
| Rei Lich     | 1 a 20  | a cada 3 rodadas até 3 cartas do cemitério dele voltam; quando perde, metade das jogadas volta. |

- Poderes extras de Veterano: o monstro muda ±3; recupera cartas do cemitério; a 1ª eliminação não o atinge; +1 com Caos na mesa; margem ±1 sempre; rouba em vez de eliminar; metade das cartas perdidas volta.
- Itens do rival: partida ÷ 3 (+1 chefe, máx. 3; Mercadores +2, Rei Rato +2), entre Porrete, Pé de Cabra, Ajuste Fino e Escudo.
- O item Mordaça desliga todos os poderes do rival até o fim da partida.

## Apostas

- Recompensa: 4 + número da partida (+6 chefe, +12 chefe complexo). Aposta máxima: 2 + metade da partida (+3 chefes).
- Condições: no máximo 3 cartas perdidas; cravar 2 vezes; vencer em até 8 rodadas; não descartar.
- Vencer cumprindo: recompensa + aposta de volta + 2 × aposta + 1 por condição. Vencer sem cumprir: recompensa − 1 por condição, aposta perdida.

## Pacotes

- **3 opções, escolha 1** (ou recuse). Tipo sorteado: goblins, Magias ou misto.
- **Quando caem:** chefe 100%; rival comum 0% (5% / 10% / 15% com a melhoria "Pacote em rival comum"); o evento "pacote esquecido" na trilha.
- **Raridade por fase:**

| Fase           | Básica | Escassa | Rara | Épica | Lendária |
| -------------- | ------ | ------- | ---- | ----- | -------- |
| Partidas 1–9   | 70%    | 22%     | 7%   | 1%    | 0%       |
| Partidas 10–19 | 50%    | 30%     | 15%  | 4%    | 1%       |
| Partidas 20–29 | 35%    | 32%     | 22%  | 9%    | 2%       |
| Partida 30+    | 20%    | 30%     | 30%  | 15%   | 5%       |

- O Cobrador sobe uma linha. "Sorte nos pacotes" dá +5% por nível de cada carta subir uma raridade.
- **Goblin escolhido:** você escolhe um goblin do baralho para sair (vai para a Mochila até o fim da run) ou não pega. O goblin novo entra no baralho da run e é seu depois da run.
- **Magia escolhida:** entra na Galeria na hora. Você equipa num goblin com slot livre, substitui uma Magia de um goblin cheio, ou só guarda.

## Trilha

| Caminho          | O que tem                                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| Loja do caminho  | 4 itens (só itens); tirar 1 goblin do baralho da run (4 moedas, +2 a cada vez; mínimo 10)                             |
| Evento           | +5 moedas; pacote esquecido; ladrões levam 1 goblin até o fim da run; baú com 1 item (ou 3 moedas); dados de 4 moedas |
| Acampamento      | 1 item ou 3 moedas                                                                                                    |
| Caminho do chefe | Antes das partidas 5, 10, 15…                                                                                         |

## Fim da run

- Ouro ganho: moedas da run + 6 por vitória + 20 por chefe.
- As Magias voltam para a Galeria (as ganhas na run continuam lá).
- Goblins ganhos em pacotes vão para a Mochila se houver vaga. Com a Mochila cheia, para cada um: sacrificar um goblin da Mochila (vira ouro) ou descartar o novo.
- Goblins roubados do rival somem.

## Goblins e raridades

| Raridade | Cor da borda | Slots de Magia | Características extras | Ouro no sacrifício |
| -------- | ------------ | -------------- | ---------------------- | ------------------ |
| Básica   | Verde        | 0              | 0                      | 2                  |
| Escassa  | Azul         | 1              | 0                      | 5                  |
| Rara     | Roxa         | 2              | +1                     | 10                 |
| Épica    | Vermelha     | 3              | +1                     | 20                 |
| Lendária | Laranja      | 5              | +2                     | 40                 |

- Número de 1 a 20, cor e 2 características pela tabela do original (o goblin n e o 21 − n têm as mesmas). Não existe característica herdada do rei no roguelike.
- Bolinhas no canto mostram os slots (cheias = com Magia).
- Raridade não dá efeito: só slots e características.

## Magias

| Raridade | Magias                                                                                                                                                                                                                                                                     |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Básica   | Força (+2), Leveza (−2)                                                                                                                                                                                                                                                    |
| Escassa  | Faro (margem ±1), Casca Grossa (não é eliminado), Bolso Fundo (não é roubado), Raiz (descartado volta ao fundo do monte), Mercenário (+2 moedas por partida vencida)                                                                                                       |
| Rara     | Ajustável (±2), Solitário (dobra sozinho), Bando (+1 por goblin da mesma cor junto), Guarda-costas (anula a 1ª eliminação da partida), Peso Morto (rival −2), Ladino (rouba item ao cravar), Espinho (quem roubar perde 1 carta), Sortudo (25% de item ao vencer a rodada) |
| Épica    | Gêmeo (±10), Espelho (21 − número), Mira (margem ±2), Teimoso (volta para a mão se perder), Anular (zera números iguais), Ressurreição (1 carta do cemitério volta ao vencer a rodada)                                                                                     |
| Lendária | Camaleão (6 características), Ceifador (+2 cartas ao cravar), Coringa\*, Mira Perfeita\*, Arco-íris\*, Imortal\*, Praga\*                                                                                                                                                  |

\* Liberadas por desafio (dão 1 cópia na hora e passam a aparecer em pacotes):

| Magia         | Desafio                                                                  |
| ------------- | ------------------------------------------------------------------------ |
| Coringa       | Cravar 3 rodadas seguidas                                                |
| Mira Perfeita | Vencer uma partida de 3 ou mais rodadas cravando todas                   |
| Arco-íris     | Vencer 5 partidas numa run com baralho de uma cor só                     |
| Imortal       | Vencer 10 partidas (somando todas as runs) sem perder carta para o rival |
| Praga         | Derrotar O Cobrador                                                      |

Não implementadas da Galeria do documento: Duas Cores e Traço Extra (precisam de escolha ao equipar).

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

25 Caos em 4 famílias (Monstro, Disputa, Goblins e Espólio), pensados para a caçada ao monstro. A partir da 2ª rodada de cada partida, sai 1 Caos por rodada. Quanto mais longe na run, mais pesados ficam os Caos possíveis: Nas partidas 1 a 3 só saem 6 Leves que não punem (Lua Cheia, Tesouro no Covil, Mercado Ambulante, Festa do Território, Horda e Trégua); até a partida 5, todos os Leves; Médios a partir da partida 6 e Pesados a partir da 15. Feiticeiras, Conselho das Bruxas e Mago do Caos sempre puxam um Pesado. Suborno e o item Selo Real cancelam o Caos da rodada; a Bola de Cristal escolhe o próximo.

| Caos                       | Família | Peso   | Aparece a partir de | Efeito                                                                                            |
| -------------------------- | ------- | ------ | ------------------- | ------------------------------------------------------------------------------------------------- |
| Queda de Braço             | Disputa | Leve   | Partida 1           | Vence a maior soma. Ninguém crava.                                                                |
| Esconde-Esconde            | Disputa | Leve   | Partida 1           | Vence a menor soma. Jogue pelo menos 2 goblins. Ninguém crava.                                    |
| Fuga do Covil              | Disputa | Pesado | Partida 15          | Vence quem ficar mais longe do monstro. Ninguém crava.                                            |
| Areia Movediça             | Disputa | Pesado | Partida 15          | Somas de 20 a 30 afundam e perdem.                                                                |
| Lama Grudenta              | Disputa | Pesado | Partida 15          | Somas de 20 a 30 contam 3 mais longe do monstro.                                                  |
| Duelo de Espelhos          | Disputa | Pesado | Partida 15          | Somas iguais: ninguém vence.                                                                      |
| Caça ao Líder              | Disputa | Pesado | Partida 15          | Quem começou a rodada com mais cartas não tem margem e perde os empates.                          |
| Mercado Ambulante          | Espólio | Leve   | Partida 1           | No fim da rodada, os dois ganham 1 item.                                                          |
| Tesouro no Covil           | Espólio | Leve   | Partida 1           | Se você vencer a rodada, ganha 3 moedas da run.                                                   |
| Trégua                     | Espólio | Leve   | Partida 1           | Ninguém rouba nem elimina cartas da mão; só as cartas jogadas pelo perdedor vão para o cemitério. |
| Banquete dos Vencedores    | Espólio | Médio  | Partida 5           | As cartas que o perdedor jogou vão para a mão do vencedor.                                        |
| Cobrador de Impostos       | Espólio | Médio  | Partida 5           | Quem perde a rodada paga 2 moedas da run (se você vencer, recebe 2).                              |
| Noite de Saque             | Espólio | Médio  | Partida 5           | Vencer por aproximação rouba 1 carta em vez de eliminar.                                          |
| Peste Goblin               | Espólio | Pesado | Partida 15          | Quem perder a rodada perde 1 carta a mais da mão.                                                 |
| Festa do Território        | Goblins | Leve   | Partida 1           | Goblins da cor sorteada valem +3 nesta rodada.                                                    |
| Horda                      | Goblins | Leve   | Partida 1           | Cada lado pode jogar até 4 goblins.                                                               |
| Mundo de Cabeça para Baixo | Goblins | Médio  | Partida 5           | Os goblins valem 21 − o número impresso.                                                          |
| Tropa Unida                | Goblins | Médio  | Partida 5           | Cada goblin vale +2 se outro da mesma cor for jogado junto.                                       |
| Duelo Solitário            | Goblins | Médio  | Partida 5           | Cada lado joga só 1 goblin.                                                                       |
| Monstro Sonolento          | Monstro | Leve   | Partida 1           | O monstro vale −6 (mínimo 1).                                                                     |
| Monstro Enfurecido         | Monstro | Leve   | Partida 1           | O monstro vale +10.                                                                               |
| Lua Cheia                  | Monstro | Leve   | Partida 1           | A lua ilumina o covil: você vê o valor do monstro antes de jogar.                                 |
| Monstro Inquieto           | Monstro | Médio  | Partida 5           | Na revelação, o monstro muda +5 ou −5 (sorteio).                                                  |
| Monstro Faminto            | Monstro | Médio  | Partida 5           | O monstro vale +1 para cada goblin jogado na mesa, dos dois lados.                                |
| Névoa do Pântano           | Monstro | Médio  | Partida 5           | Ninguém pode espiar o monstro nesta rodada.                                                       |

## Monstros

Os 31 do original (10 a 40), com o rodízio de cores e o segundo território. Passivas: 11 Chapéu, 16 Cicatriz, 22 Monóculo, 27 Fedorento, 33 Maluco, 37 Pereba.

## Loja do início

Não vende goblins, Magias nem pacotes. Vende reis novos (60 ouro cada) e as três árvores: a do rei atual, a do território dele e a Árvore do Reino (ver [Árvores de habilidade](#árvores-de-habilidade)).

## Mochila, fusão e sacrifício

- Total de goblins = baralho (até 20) + Mochila (20 vagas + melhoria). Para tirar uma carta do baralho, precisa haver vaga na Mochila.
- **Fundir:** 2 ou mais goblins da mesma raridade viram um, com a média arredondada para cima. 5 de uma vez sobem uma raridade (5 Lendárias dão uma Lendária com 1 característica a mais). Você escolhe o território. Se alguma carta fundida estava no baralho, a nova entra no baralho.
- **Sacrificar:** vira ouro (2 / 5 / 10 / 20 / 40 por raridade). É preciso ficar com pelo menos 10 goblins.

## Moedas

- **Moeda da run:** partidas, apostas, eventos, Mercenário; gasta na loja do caminho e nos dados.
- **Ouro:** fim da run (moedas que sobraram + 6 por vitória + 20 por chefe) e sacrifícios.

## Improvisos e diferenças das regras

- Conversão de moeda da run em ouro é provisória.
- Reis têm só a habilidade base. Mercadora virou "+2 moedas e 20% de desconto". Atordoar = "joga no máximo 2 goblins e não usa itens".
- Cicatriz de Guerra Nv3 dá 3 usos (no documento: volta e ganha +2). Brotos Nv3 também elimina 1 carta do rival (no documento: pega 2 de uma vez). Esporos devolve a carta para a mão já selecionada.
- Valores variáveis (Gêmeo, Espelho, Ajustável, Coringa) são escolhidos sozinhos.
- Magia ganha na run pode ser só guardada na Galeria, sem equipar.
- Os goblins iniciais não garantem cada cor; as cores são sorteadas.
- A tabela de raridade das Magias nos pacotes é a mesma dos goblins.
- Aposta segue a fórmula das regras (+1 por condição), mesmo com a questão em aberto sobre o equilíbrio.

## O que ainda não está no protótipo

- Maestria e habilidades que aumentam o limite do baralho.
- Melhorias do rei dentro da run.
- Rivais intermediários e partidas contra 2 rivais.
- Missões e conquistas para liberar reis.
- Magias Duas Cores e Traço Extra.
- Itens dos 29 do original que não entraram (NÃO!, Armadilha, Disfarce, Isca, itens de característica...).
- Salvar a run em andamento.
