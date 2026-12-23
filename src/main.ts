import './styles.css';
import { hooks, load, setM } from './game/state.ts';
import { render } from './app/render.ts';
import { sfx } from './app/fx.ts';
import { isSandbox, mountApp } from './app/mount.tsx';

// o motor avisa; a tela reage
hooks.render = render;
hooks.sfx = sfx;
// o progresso salvo (as cenas do sandbox montam o próprio estado)
if (!isSandbox()) setM(load());
mountApp();
