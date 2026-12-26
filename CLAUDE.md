# Falência: Roguelike de goblins

Roguelike de cartas para um jogador, com identidade de literatura de cordel. TypeScript + React 19 +
Zustand + Tailwind v4 + Radix, ferramentas do Vite+ (`vp`). A estrutura segue a do
`garodtt/falencia` (o jogo de mesa). Tudo em pt-BR: textos do jogo, comentários, nomes de teste e
mensagens de commit.

## Antes de dizer que terminou

```bash
npm run check   # formatação + lint + tipos
npm test        # motor (gabarito), regras, guarda-corpo do padrão e testes de tela
npm run build
```

Os três têm que passar. O CI roda os mesmos comandos e **não publica** se algum falhar.
Mexeu na tela? Confira no **sandbox** (`npm run dev` e abra `#/sandbox`), inclusive a mesa no
celular em pé.

## Sandbox (`#/sandbox`)

Página com tudo que o jogo tem de visual, usando os componentes de verdade: cartas, peças, tokens e
a mesa em vários momentos. Também vai para o ar, em `.../#/sandbox`.

- Componente, carta ou peça **nova entra no sandbox** (`src/sandbox/Sandbox.tsx`). Token novo entra
  na lista de Tokens.
- Os cenários da mesa (`src/sandbox/scenes.ts`) são runs reais do robô com sorteio fixo, paradas no
  momento pedido. Momento novo = uma entrada em `CENAS` com a condição `chegou`. O teste
  `scenes.test.ts` garante que todas continuam acontecendo. Cada cena abre sozinha em `#/cena/<id>`.
- O sandbox só é baixado quando alguém abre `#/sandbox` (import sob demanda em `app/mount.tsx`):
  não importe nada de `src/sandbox/` no jogo.

## Regras do jogo

- A fonte da verdade das regras é `docs/REGRAS.md`; o que o jogo implementa, com números e
  improvisos, está em `docs/PROTOTIPO.md` (com o histórico de versões).
- Regra mudou? Mude **juntos**: os docs, o código em `src/game/`, um teste em `test/regras.test.ts`
  e o gabarito (`UPDATE_GOLDEN=1 npm test`).
- **Paridade:** o motor novo foi conferido contra a versão 13 (o jogo num arquivo só, que ficou
  só no histórico do git, commit `c7286c8`): o mesmo robô, com o mesmo sorteio, joga as mesmas runs
  nos dois e as rodadas saem idênticas (`npm run paridade`). O gabarito (`test/golden.json`) guarda
  esse resultado. A versão 15 foi a primeira a mudar regra de propósito (espiar com limite, rival
  que espia mira com erro): desde então `npm run paridade` não bate mais (é esperado) e o gabarito
  manda.
- Só regenere o gabarito quando a mudança de regra for de propósito. Se `npm test` acusar
  diferença sem você ter mudado regra, é bug: conserte, não regenere.

## Arquitetura

```
src/game/      motor: dados, regras, rival, partida, run, ações. NUNCA importa app/ nem toca no DOM.
  data/        tabelas puras: reis, Magias, itens, Caos, rivais, árvores, glossário
  state.ts     M (meta, salva no localStorage), R (run, null fora dela), S (fluxo de telas)
  actions.ts   tudo que o jogador pode fazer: A.nome(valor)
src/app/       a tela inteira, em React. index.html só tem <div id="root"> (HTML no projeto: só ele).
src/sandbox/   a página #/sandbox. O jogo não importa nada daqui.
ferramentas/   o robô (robo.ts), os adaptadores dele (motor.ts, antigo.ts), paridade e simulador
test/          node:test: padrão, regras e gabarito
docs/          regras e o que o jogo implementa
```

- O estado é mutável: o motor muda `M`, `R` e `S` e chama `render()` (o gancho `hooks.render`, que
  a tela liga em `app/render.ts`). Sem tela (testes, robô), `render()` não faz nada.
- A tela lê o estado direto e re-renderiza assinando `useTick()` (`app/store.ts`). Estado que é só
  de tela (moedas voando, clarão) fica na store `useUi`.
- Janelas: o motor põe em `S.modal` um dado tipado (`types.ts`: título, texto, escolhas
  `{ a: 'acao', v: 'valor' }`); a tela desenha (`app/overlays/Modal.tsx`) e chama `A[a](v)`.
  Nada de HTML em texto no motor.
- Som e animação: `app/fx.ts` (sons pelo `hooks.sfx`; FLIP das cartas, tremor e moedas depois de
  cada render). Medir posição com `querySelector` é permitido; mudar a tela por ele, não.
- Tudo que sorteia passa por `Math.random` (`game/rng.ts`): os testes trocam por um sorteio fixo.
  Não use outro gerador nem mude a ordem dos sorteios sem querer (quebra o gabarito).
- **Efeitos com gatilho** (`game/efeitos.ts`): conteúdo novo (equipáveis, Magias, Caos, rivais,
  habilidades) entra como `Efeito` com `quando` (inicioPartida, inicioRodada, revelou, venceu,
  cravou, perdeu, fimRodada, fimPartida) e/ou `calc` (soma, margem, roubo, elim, maxJogar, mao,
  desc), vindo de uma fonte registrada com `registrarFonte`. Não espalhe `if` novo pelo motor.
  `calc` tem que ser puro (o robô e a IA calculam a soma milhares de vezes).
  Os itens novos ficam em `game/itensFx.ts` e os poderes dos rivais em `game/rivalFx.ts`.
- **Save:** `M` vai para o localStorage a cada `save()`; a run (`R` e `S`) a cada `render()`
  (`saveRun`, com `salvar.ts` guardando objetos repetidos uma vez só). Mudou o formato de `Run` ou
  `Flow`? Suba `RUN_V` em `state.ts`. O sandbox não grava nada (`persist.on = false`).
- **Nuvem** (`app/nuvem.ts`, carregado sob demanda; `docs/FIREBASE.md`): o motor só avisa pelos
  ganchos `hooks.salvou` e `hooks.fimRun`. Nada de Firebase em `src/game/`.

## Tela: só React

- **Proibido** (o `test/padrao.test.ts` falha): `innerHTML`, HTML em string,
  `document.createElement`, `appendChild`, `classList`. Mostrar/esconder é renderização condicional.
- Cliques: `onClick={() => A.nome(valor)}`. A lógica fica em `game/actions.ts`; o componente só chama.
- Ícone: `<Icon name="..." />`. Ícone novo = uma entrada em `ICONS` (`app/components/Icon.tsx`).
- Retratos: `<Xilo seed=... tr=... />` (xilogravura gerada pela semente e pelas características).
- Comportamento de componente (janela, abas, balão) vem do **Radix** (`import { Dialog } from 'radix-ui'`).
  Balão: `<Tooltip content={() => ...}>`. Abas: `Tabs`. Janela: `Dialog` (já no `Modal`).
- Um componente por arquivo, nome do arquivo = nome do componente. Telas em `app/screens/`, a mesa
  em `app/table/`, peças comuns em `app/components/` (cartas em `cards/`).
- Gancho para teste é atributo `data-*` (`data-card`, `data-trait`, `data-slot`, `data-sum`...).

### A carta de goblin

`GobCard` é a carta. Ela **sempre** mostra: número, raridade (losangos coloridos ao lado do número e
borda colorida), slots de Magia (losangos em coluna embaixo do número: papel = vazio, roxo = com
Magia), retrato e as características no rodapé (ícone + abreviação). Tudo o que importa fica na
metade esquerda, porque é o que aparece na mão em leque. Não esconda características nem slots
atrás de balão.

## Estilo: Tailwind só com os tokens

Os tokens ficam no `@theme static` de `src/styles.css`, apontando para as escalas do **Radix Colors**.
A identidade é cordel sobre a mesa escura do jogo original: papel, tinta, carimbo vermelho e um
papel por território, em cima de um fundo escuro.

**Temas:** só o fundo, a barra de cima, a mesa, os painéis e o verso das cartas mudam (tokens
`page*`, `top`, `table*`, `surface*`, `line`, `back`). O padrão é Ardósia (cinza, escalas escuras do Radix); `[data-tema=...]` no fim do
`styles.css` troca para Feltro, Noite ou Kraft. O jogador escolhe no botão Fundo da barra
(`components/TemaMenu.tsx`, salvo no navegador); `?tema=nome` na URL também escolhe. Tema novo =
um bloco `[data-tema]` com os mesmos tokens e uma entrada em `TEMAS` (`app/tema.ts`).

**Interface × impresso:** a interface (painéis, janelas, placares, botões) é escura, como no jogo
de mesa; só o que é **impresso** é papel claro com tinta preta: cartas, folhetos, cenas, retratos,
o pacote, as caixas coloridas (Caos, chefe, Magia, item). As classes são as mesmas (`bg-paper`,
`text-ink`, `border-line`...): fora de um impresso, `paper` é o painel escuro e `ink` é o texto
claro; dentro de um elemento com a utilidade `print`, voltam a ser papel cinza e tinta preta.
Toda carta já tem `print` (vem do `CARD`, `cards/cardBase.ts`). Fundo colorido de papel (Caos,
Magia, item, território) sempre leva `print`, senão o texto fica claro sobre o papel. Texto direto
no fundo da página usa `text-page-ink`/`text-page-ink-2` e bordas `border-page-line`. Use **só** os
tokens:

| Tipo         | Use                                                                                                                                                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fundo        | `bg-page`, `text-page-ink`, `text-page-ink-2`, `border-page-line`, `bg-top`, `bg-table`, `border-table-frame`, `bg-back`                                                                                                               |
| Painel/papel | `bg-paper`, `bg-paper-2`, `text-ink`, `text-ink-2`, `text-muted`, `border-line`, `print`, `bg-stamp`, `text-good`, `bg-magic`, `bg-magic-paper`, `bg-chaos-paper`, `bg-item-paper`, `bg-boss-paper`, `bg-gold`, `bg-copper`, `bg-done` |
| Território   | `paperOf(c)` em `style` (`cards/cardBase.ts`) ou `bg-terr-0..3`                                                                                                                                                                        |
| Raridade     | `rarOf(r)` em `style` ou `text-rar-0..4`                                                                                                                                                                                               |
| Letra        | escala do Tailwind + `text-note` (12), `text-small` (14), `text-body` (16), `text-md` (18), `text-title` (26), `text-sum` (42), `text-carimbo` (32)                                                                                    |
| Canto        | `rounded-print` (2px: tudo é impresso)                                                                                                                                                                                                 |
| Moldura      | `frame-print` (filete duplo dos folhetos), `bg-table` (mesa com veios), `bg-ruled` (caderno)                                                                                                                                           |
| Camada       | `z-hand`, `z-top`, `z-fly`, `z-modal`, `z-toast`, `z-tooltip`; dentro de uma carta, `z-1`..`z-5`                                                                                                                                       |
| Tela         | `narrow:` (≤ 960px), `pin:` (em pé), `land:` (deitado), `max-sm:`; margem lateral `px-safe`                                                                                                                                            |

- **Proibido** (o guarda-corpo falha): cor em hex ou `rgb()` no código, `text-[13px]`,
  `color-mix(..., transparent)` em classe, sombra com `rgba` e `z-[NN]`.
- Valor novo que vai se repetir? Crie o token primeiro, com comentário, depois use a classe.
- O Tailwind só gera a classe que aparece **inteira** no código: nada de montar nome de classe com
  template (`text-terr-${c}`); para cor dinâmica use `style` com `paperOf`/`rarOf`.
- Medida proporcional à carta: `text-[max(9px,calc(var(--cw)*0.12))]`. As cartas escalam com
  `--cw`/`--ch`; a mesa define `--cw` pela altura da tela (`table/Table.tsx`).
- Botões: `INK` (padrão), `PAPER` (secundário), `STAMP` (a ação principal da tela), `MAGIC`
  (`components/variants.ts`); o tamanho se ajusta no uso.
- `styles.css` fora do `@theme` é só para o que classe não resolve (o leque da mão, keyframes, base).
  Regras de base ficam em `@layer base` (fora dele elas venceriam as utilidades).

## Testes

- `test/*.test.ts` (node:test): padrão, regras e gabarito (`motor.test.ts`).
- `src/**/*.test.tsx` (Vitest + Testing Library): telas. Importe de `src/test-utils.tsx`.
- Robô e simulador: `npm run sim -- [rei] [config] [runs] [semente] [perfil]` mostra quantas
  partidas o robô vence (bom para medir balanço depois de mudar números). Perfis: `iniciante`,
  `medio` (padrão, o do gabarito) e `experiente` (testa as melhores jogadas numa cópia da mesa;
  é bem mais lento). `npm run campanha -- [rei] [perfil] [runs]` joga runs seguidas guardando o
  ouro e comprando nas árvores, como uma pessoa: é o jeito de medir o ritmo da progressão.
- **Régua de balanço:** `npm run balanco` (rápido, segundos) e `npm run balanco -- --completo`
  (30 runs para os 3 jogadores nos 4 reis; demora) jogam a campanha e conferem as metas
  (`METAS` em `ferramentas/balanco.ts`). Toda mudança de número passa por ela.

## Git

- Commits pequenos e com um assunto só, mensagem em pt-BR dizendo o que mudou e por quê.
- O deploy roda no push para `main` (GitHub Pages pelo Actions: Settings → Pages → Source =
  GitHub Actions).
