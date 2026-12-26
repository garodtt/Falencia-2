# Firebase: save na nuvem e registro das runs

Projeto `falencia-roguelike`, plano grátis (Spark). O código fica em `src/app/nuvem.ts` (carregado
sob demanda) e `src/app/nuvemEstado.ts` (o que a tela mostra). O motor não conhece o Firebase: ele
avisa pelos ganchos `hooks.salvou` (o save mudou) e `hooks.fimRun` (uma run acabou).

## Como funciona

- **Entrada automática:** todo jogador entra sozinho, sem cadastro (login anônimo do Firebase).
- **Save:** o progresso inteiro (o mesmo texto do "Baixar meu progresso", com a run em andamento)
  vai para `saves/{uid}` 15 segundos depois da última mudança, e na hora em que a aba é escondida.
  Ao entrar, o jogo compara a hora do save local com a da nuvem e fica com o mais novo.
- **Outro aparelho:** "Entrar com Google" liga a conta anônima a uma conta Google. Em outro
  aparelho, entrar com a mesma conta traz o progresso da nuvem.
- **Registro das runs:** no fim de cada run, se o jogador deixou (aviso no balcão), um resumo vai
  para `runs/` (`ResumoRun` em `src/game/state.ts`): versão do jogo, rei, partidas vencidas, última
  partida, chefes, ouro ganho, para quem perdeu, tamanho do baralho, pontos em cada árvore, combos
  e quantas runs o jogador já tinha. Sem nome nem e-mail, só o `uid` anônimo.
- **Sandbox e cenas** não ligam a nuvem.

## Configuração no console

- Authentication → Método de login: **Anônimo** e **Google** ativados.
- Authentication → Configurações → Domínios autorizados: `garodtt.github.io` (e `localhost`).
- Firestore (Standard, `southamerica-east1`), com estas regras:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /saves/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    match /runs/{id} {
      allow create: if request.auth != null
        && request.resource.data.uid == request.auth.uid;
      allow read, update, delete: if false;
    }
  }
}
```

## Ver as runs

No console: Firestore → Dados → `runs`. Mudou o que vai no resumo? Suba `VERSAO` em
`src/game/state.ts` para separar os registros de antes e depois.
