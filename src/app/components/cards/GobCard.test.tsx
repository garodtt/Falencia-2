import { describe, expect, it } from 'vite-plus/test';
import { render, screen } from '../../../test-utils.tsx';
import type { Card } from '../../../game/types.ts';
import { GobCard } from './GobCard.tsx';

const g = (r: number, mg: string[] = [], xt = 0): Card => ({ id: 't' + r, v: 3, c: 0, r, xt, mg });

describe('carta de goblin', () => {
  it('mostra as características escritas na carta', () => {
    const { container } = render(<GobCard g={g(0)} />);
    // o 3 tem Chapéu e Monóculo
    const trs = [...container.querySelectorAll('[data-trait]')].map((e) =>
      e.getAttribute('data-trait'),
    );
    expect(trs).toEqual(['Chp', 'Mon']);
    expect(screen.getByText('Chp')).toBeTruthy();
  });
  it('mostra um losango por slot de Magia, cheio quando tem Magia', () => {
    const { container } = render(<GobCard g={g(2, ['forca'])} />);
    const slots = [...container.querySelectorAll('[data-slot]')].map((e) =>
      e.getAttribute('data-slot'),
    );
    expect(slots).toEqual(['on', 'off']);
  });
  it('Básica não tem slot', () => {
    const { container } = render(<GobCard g={g(0)} />);
    expect(container.querySelectorAll('[data-slot]').length).toBe(0);
  });
  it('o rótulo acessível diz tudo da carta', () => {
    render(<GobCard g={g(1, [], 32)} onClick={() => {}} />);
    expect(
      screen.getByRole('button', {
        name: /3 Vermelho, Escassa\. Chapéu, Monóculo, Pereba\. 0 de 1 slots/,
      }),
    ).toBeTruthy();
  });
});
