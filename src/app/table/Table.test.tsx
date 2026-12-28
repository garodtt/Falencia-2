import { beforeEach, describe, expect, it } from 'vite-plus/test';
import { fireEvent, render, screen } from '../../test-utils.tsx';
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

describe('Bolsa na mesa', () => {
  it('com muitos itens, a barra mostra só atalhos e o botão abre a Bolsa inteira', () => {
    expect(montarCena(CENAS.find((c) => c.id === 'dormindo')!)).toBe(true);
    R.items = ['sal', 'apito', 'corda', 'porrete', 'grito', 'reforco', 'lanterna'];
    R.equip = ['trevo'];
    const { container } = render(<Table />);
    // à vista: no máximo 3 atalhos do que dá para usar agora (os de dormindo)
    const vista = container.querySelectorAll('[data-item]');
    expect(vista.length).toBe(3);
    expect(screen.getByText(/\+4 na Bolsa/)).toBeTruthy();
    // os equipados ficam no quadro do jogador, não na barra
    expect(container.querySelector('[data-equipados] [data-equip=trevo]')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Bolsa' }));
    const lista = document.querySelector('[data-bolsa-lista]')!;
    expect(lista.querySelectorAll('[data-item]').length).toBe(7);
    expect(lista.textContent).toMatch(/Dá para usar agora \(4\)/);
  });
});
