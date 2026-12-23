// Classes que se repetem entre componentes. Botão: `.btn` (forma, em styles.css) + a cor daqui;
// o tamanho se ajusta no uso (`${PRIMARY} text-small`).

// tinta: o botão padrão
export const INK = 'btn border-page-line bg-ink text-paper hover:bg-ink-2';
// papel: botão secundário
export const PAPER = 'btn bg-paper text-ink hover:bg-paper-2';
// carimbo: a ação principal da tela (uma só por tela)
export const STAMP = 'btn border-stamp bg-stamp text-on-stamp hover:bg-stamp-2 font-display';
// Magia
export const MAGIC = 'btn print bg-magic-paper text-ink hover:bg-magic-paper-2';
// link de texto
export const LINK = 'underline decoration-[1.5px] underline-offset-2 hover:text-stamp';

// caixa de papel com borda de tinta
export const BOX = 'rounded-print border-2 border-line bg-paper text-ink';
// fundo atrás de janelas
export const SCRIM = 'bg-ink/60';
// janela
export const DIALOG = 'rounded-print border-2 border-line bg-paper text-ink';
// chapéu de seção (o "kicker" dos folhetos)
export const KICKER = 'm-0 font-display text-small font-black tracking-wide text-stamp';
// título de tela
export const H2 = 'm-0 text-title font-black leading-tight';
// contêiner das telas
export const WRAP = 'mx-auto w-full max-w-[1180px] px-safe pt-5 pb-14';
