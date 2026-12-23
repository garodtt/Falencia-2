// Sorteios. Tudo passa por Math.random: os testes trocam Math.random por um sorteio fixo e a run
// inteira se repete igual (ver test/motor.test.ts).

export const rnd = (n: number) => Math.floor(Math.random() * n);
export const pick = <T>(a: readonly T[]): T => a[rnd(a.length)];
export const shuf = <T>(a: readonly T[]): T[] => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

// ids únicos das cartas. O relógio entra para não repetir id entre sessões (a Mochila fica no
// localStorage); os testes fixam Date.now.
let UID = 1;
export const uid = () => 'u' + Date.now().toString(36) + UID++;
export const resetUid = () => {
  UID = 1;
};
