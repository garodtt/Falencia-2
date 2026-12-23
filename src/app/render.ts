// render() do motor, do lado da tela: mede as cartas, redesenha na hora (flushSync, para as
// animações medirem a posição nova logo depois) e anima o que mudou.
import { flushSync } from 'react-dom';
import { fxAfter, fxSnap } from './fx.ts';
import { bump } from './store.ts';

let busy = false;
export function render() {
  // o motor às vezes chama render() de dentro de outra ação: o redesenho de fora já cobre
  if (busy) return;
  busy = true;
  try {
    const snap = fxSnap();
    flushSync(bump);
    fxAfter(snap);
  } finally {
    busy = false;
  }
}
