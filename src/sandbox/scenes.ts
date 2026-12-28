// Cenários da mesa para o sandbox: runs reais do robô (ferramentas/robo.ts), com sorteio fixo,
// paradas no momento pedido. Momento novo = uma entrada em CENAS com a condição `chegou`.
// O teste scenes.test.ts garante que todas continuam acontecendo.
import { motorNovo } from '../../ferramentas/motor.ts';
import { jogar, seeded } from '../../ferramentas/robo.ts';
import type { Opcoes } from '../../ferramentas/robo.ts';
import { R, S } from '../game/state.ts';

export interface Cena {
  id: string;
  nome: string;
  cfg?: Opcoes['CFG'];
  rei?: number;
  // chegou no momento? (o robô para assim que der verdadeiro)
  chegou: () => boolean;
}

const naMesa = () => !!R && S.scr === 'mesa' && !S.modal;
export const CENAS: Cena[] = [
  {
    id: 'espolio',
    nome: 'Partida vencida, com o Espólio do rival',
    chegou: () => !!R && S.scr === 'vitoria' && !!S.espolio && !S.modal,
  },
  {
    id: 'dormindo',
    nome: 'Monstro dormindo, primeira rodada',
    chegou: () => naMesa() && R.ph === 'dormindo' && R.round === 1,
  },
  {
    id: 'acordado',
    nome: 'Monstro acordado, conta ao vivo',
    chegou: () => naMesa() && R.ph === 'acordado',
  },
  {
    id: 'cravou',
    nome: 'Você cravou',
    chegou: () => naMesa() && R.ph === 'fim' && !!R.out && R.out.win === 'me' && R.out.exact,
  },
  {
    id: 'perdeu',
    nome: 'Rodada do rival',
    chegou: () => naMesa() && R.ph === 'fim' && !!R.out && R.out.win === 'rv',
  },
  {
    id: 'caos',
    nome: 'Rodada com Caos',
    chegou: () => naMesa() && R.ph === 'dormindo' && !!R.chaos,
  },
  {
    id: 'chefe',
    nome: 'Contra um chefe',
    cfg: 'tudoA',
    chegou: () => naMesa() && R.ph === 'dormindo' && !!R.rv.boss && R.round > 1,
  },
  {
    id: 'chefe-monte',
    nome: 'Chefe com monte, acordado',
    cfg: 'tudoA',
    chegou: () =>
      naMesa() && R.ph === 'acordado' && !!R.rv.boss && !!R.rv.pile && R.rv.pile.length > 0,
  },
  {
    id: 'dupla',
    nome: 'Dupla de rivais, acordado',
    cfg: 'tudoA',
    chegou: () => naMesa() && R.ph === 'acordado' && !!R.rv.par && (R.parPlay || []).length > 0,
  },
  {
    id: 'mao-cheia',
    nome: 'Mão cheia (16+ cartas)',
    cfg: 'tudoA',
    chegou: () => naMesa() && R.ph === 'dormindo' && R.hand.length >= 16,
  },
  {
    id: 'bolsa-cheia',
    nome: 'Bolsa cheia (5+ itens e 2+ equipados)',
    cfg: 'tudoA',
    // 5 itens já passam do que a barra mostra inteiro (4)
    chegou: () => naMesa() && R.ph === 'dormindo' && R.items.length >= 5 && R.equip.length >= 2,
  },
  {
    id: 'magias',
    nome: 'Goblins com Magia na mão',
    cfg: 'tudoA',
    chegou: () =>
      naMesa() && R.ph === 'dormindo' && R.hand.filter((g) => (g.mg || []).length).length >= 2,
  },
  {
    id: 'aposta',
    nome: 'Aposta antes da partida',
    chegou: () => !!R && S.scr === 'aposta' && R.n === 3,
  },
  { id: 'vitoria', nome: 'Partida vencida', chegou: () => !!R && S.scr === 'vitoria' },
  { id: 'trilha', nome: 'Trilha (bifurcação)', chegou: () => !!R && S.scr === 'trilha' },
  {
    id: 'bruxa',
    nome: 'Barraca da Bruxa',
    chegou: () => !!R && S.scr === 'bruxa' && !S.modal,
  },
  {
    id: 'loja-caminho',
    nome: 'Loja do caminho com a Bolsa',
    chegou: () => !!R && S.scr === 'lojaRun' && R.items.length > 0,
  },
  {
    id: 'fim',
    nome: 'Fim da run (folheto)',
    chegou: () => !!R && S.scr === 'fim' && !(R.pendingNew || []).length,
  },
];

// joga até a cena acontecer (tenta algumas sementes); devolve se conseguiu
export function montarCena(c: Cena): boolean {
  const r0 = Math.random;
  try {
    for (let seed = 1; seed <= 40; seed++) {
      Math.random = seeded(seed * 31 + 7);
      let ok = false;
      jogar(motorNovo(), {
        K: c.rei ?? seed % 4,
        CFG: c.cfg || 'none',
        N: 2,
        MAXN: 30,
        parar: () => (ok = ok || c.chegou()),
      });
      if (ok) {
        // o recado do começo do jogo cobriria a mesa na foto
        S.toast = null;
        return true;
      }
    }
    return false;
  } finally {
    Math.random = r0;
  }
}
