# Simulador

`sim.js` joga o protótipo (`index.html`) tela por tela com um robô que conta os monstros já vistos e prevê a soma do rival.

```
npm i jsdom@24
F=../index.html K=0 CFG=tudoA N=20 OUT=resultado.json node sim.js
```

- `K`: rei (0 Quebra-Crânio, 1 Musgo-Podre, 2 Olho-de-Vidro, 3 Dente-de-Ouro)
- `CFG`: `none`, `reino`, `rei`, `terr`, `tudoA`, `tudoB` (baralho inicial novo a cada run) ou `prog` (um perfil jogando N runs seguidas, comprando com o ouro que ganha)
- `N`: runs · `P`: perfis (para `prog`)
