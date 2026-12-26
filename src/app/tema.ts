// Tema visual: o fundo, a mesa e o verso das cartas (os tokens em [data-tema] no styles.css).
// Fica salvo no navegador; ?tema=nome na URL escolhe na hora (o sandbox usa isso).
export const TEMAS = [
  ['ardosia', 'Ardósia'],
  ['feltro', 'Feltro'],
  ['noite', 'Noite'],
  ['kraft', 'Kraft (versão 13)'],
  // v21: liberados na Galeria de Conquistas
  ['couro', 'Couro'],
  ['mata', 'Mata'],
  ['sangue', 'Sangue'],
  ['rio', 'Rio'],
  ['sertao', 'Sertão'],
] as const;
export type Tema = (typeof TEMAS)[number][0];
const KEY = 'falencia-tema';

export function temaAtual(): Tema {
  const q = new URLSearchParams(location.search).get('tema');
  let t: string | null = q;
  try {
    t = t || localStorage.getItem(KEY);
  } catch {}
  return TEMAS.some(([id]) => id === t) ? (t as Tema) : 'ardosia';
}
export function aplicarTema(t: Tema, guardar = false) {
  if (t === 'ardosia') delete document.documentElement.dataset.tema;
  else document.documentElement.dataset.tema = t;
  if (guardar)
    try {
      localStorage.setItem(KEY, t);
    } catch {}
}
