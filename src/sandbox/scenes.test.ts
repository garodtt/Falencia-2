import { describe, expect, it } from 'vite-plus/test';
import { CENAS, montarCena } from './scenes.ts';

describe('cenas do sandbox', () => {
  for (const c of CENAS)
    it(`a cena “${c.nome}” ainda acontece`, () => {
      expect(montarCena(c)).toBe(true);
    });
});
