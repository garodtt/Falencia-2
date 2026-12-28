import { describe, expect, it } from 'vite-plus/test';
import { CENAS, montarCena } from './scenes.ts';

describe('cenas do sandbox', () => {
  for (const c of CENAS)
    // cada cena é uma run real do robô; com tudo liberado (tudoA) pode passar de 5 s quando os
    // testes do motor rodam ao mesmo tempo
    it(`a cena “${c.nome}” ainda acontece`, { timeout: 30000 }, () => {
      expect(montarCena(c)).toBe(true);
    });
});
