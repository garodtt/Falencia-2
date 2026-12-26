import './styles.css';
import { freshFlow, hooks, load, loadRun, persist, setM, setR, setS } from './game/state.ts';
import { render } from './app/render.ts';
import { sfx } from './app/fx.ts';
import { isSandbox, mountApp } from './app/mount.tsx';
import { aplicarTema, temaAtual } from './app/tema.ts';

// o motor avisa; a tela reage
hooks.render = render;
hooks.sfx = sfx;
// o progresso salvo e a run em andamento, se houver. As cenas do sandbox montam o próprio estado
// e não gravam nada (senão apagariam o save de quem joga no mesmo navegador).
if (isSandbox()) persist.on = false;
else {
  setM(load());
  const run = loadRun();
  if (run) {
    setR(run.R);
    setS({ ...freshFlow(), ...run.S });
  }
}
aplicarTema(temaAtual());
mountApp();
// save na nuvem e registro das runs: carregado depois, para não atrasar a abertura
if (!isSandbox()) void import('./app/nuvem.ts').then((m) => m.ligarNuvem());
