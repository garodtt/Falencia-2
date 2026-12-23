# Falência: Roguelike de goblins

Roguelike de cartas em literatura de cordel: escolha um rei, monte o baralho, aposte, chegue mais
perto do monstro que o rival, crave para roubar cartas e atravesse as Terras distantes até o Trono
do Rei Falido, na partida 50.

**Jogar:** https://garodtt.github.io/Falencia-2/ · **Sandbox:** https://garodtt.github.io/Falencia-2/#/sandbox

| Onde                | O quê                                                               |
| ------------------- | ------------------------------------------------------------------- |
| `src/game/`         | o motor: regras, rivais, partida, run, ações (sem tela)             |
| `src/app/`          | as telas, em React                                                  |
| `src/sandbox/`      | vitrine de tudo que é visual, com a mesa em momentos reais          |
| `docs/REGRAS.md`    | as regras do roguelike, com todas as tabelas                        |
| `docs/PROTOTIPO.md` | o que o jogo implementa, números, improvisos e histórico de versões |
| `ferramentas/`      | o robô que joga runs sozinho (testes, paridade e simulador)         |
| `legado/`           | a versão 13, de um arquivo só (referência)                          |
| `CLAUDE.md`         | como o projeto é organizado e as regras para mexer nele             |

## Rodar

```bash
npm install
npm run dev      # abre o jogo; #/sandbox para a vitrine
npm run check    # formatação, lint e tipos
npm test         # testes (motor, paridade com a versão antiga, regras, telas)
npm run build    # gera dist/
npm run sim -- 0 rei 20   # robô: rei 0, árvore do rei comprada, 20 runs
```

O progresso fica salvo no navegador de quem joga (`localStorage`). Os números ainda vão mudar.
