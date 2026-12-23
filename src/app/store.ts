// Ponte entre o motor (que muta M, R e S no lugar) e o React, mais o estado que é só desta tela.
// Quem muda o estado do jogo chama render() (game/state.ts → app/render.ts), que sobe `v`.
// Componentes leem o estado mutável direto e assinam `v` (useTick) para re-renderizar.
import { create } from 'zustand';

// moeda voando até o contador (fx.ts)
export interface CoinFlight {
  id: number;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  delay: number;
  run: boolean; // cobre (run) ou ouro (meta)
}
// clarão de resultado em cima da mesa
export interface Flash {
  id: number;
  tone: 'gold' | 'good' | 'bad';
}

interface UiStore {
  v: number;
  bump: () => void;
  coins: CoinFlight[];
  flash: Flash | null;
  logOpen: boolean; // histórico da partida aberto (celular)
}

export const useUi = create<UiStore>()((set) => ({
  v: 0,
  bump: () => set((s) => ({ v: s.v + 1 })),
  coins: [],
  flash: null,
  logOpen: false,
}));

export const useTick = () => useUi((s) => s.v);
export const bump = () => useUi.getState().bump();
