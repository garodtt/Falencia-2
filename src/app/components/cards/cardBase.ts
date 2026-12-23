import type { CSSProperties } from 'react';

// Medidas e cores comuns às cartas. Todas escalam com --cw (largura) e --ch (altura = 1,42 × cw).
export const CARD = 'print relative flex-none select-none rounded-print w-(--cw) h-(--ch)';
// papel do território (0 Vermelho, 1 Verde, 2 Azul, 3 Amarelo) para usar em `style`
export const paperOf = (c: number) => `var(--color-terr-${c})`;
export const rarOf = (r: number) => `var(--color-rar-${r})`;
// as variáveis CSS de uma carta de goblin: papel, cor da raridade e o anel das raras
export const gobVars = (c: number, r: number): CSSProperties =>
  ({ '--pp': paperOf(c), '--rc': rarOf(r), '--ring': r ? '2px' : '0px' }) as CSSProperties;
// Atenção: o Tailwind só gera classe que aparece inteira no código. Tamanho proporcional à carta
// vai escrito por extenso: text-[max(9px,calc(var(--cw)*0.12))].
