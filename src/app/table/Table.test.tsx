import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { render, screen } from '../../test-utils.tsx';
import { CENAS, montarCena } from '../../sandbox/scenes.ts';
import { R, S } from '../../game/state.ts';
import { Table } from './Table.tsx';

describe('mesa', () => {
  beforeEach(() => {
    expect(montarCena(CENAS.find((c) => c.id === 'dormindo')!)).toBe(true);
  });
  it('mostra a mão inteira e os botões da rodada', () => {
    const { container } = render(<Table />);
    expect(S.scr).toBe('mesa');
    expect(container.querySelectorAll('[data-hand] [data-card=gob]').length).toBe(R.hand.length);
    expect(screen.getByRole('button', { name: /Jogar/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Descartar/ })).toBeTruthy();
  });
});
