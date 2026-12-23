// Monta a tela certa no #root: o jogo, o sandbox (#/sandbox) ou uma cena da mesa (#/cena/<id>,
// usada nos iframes do sandbox). O sandbox é baixado só quando alguém o abre.
import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.tsx';

const Sandbox = lazy(() => import('../sandbox/Sandbox.tsx').then((m) => ({ default: m.Sandbox })));
const Cena = lazy(() => import('../sandbox/Cena.tsx').then((m) => ({ default: m.Cena })));

export const isSandbox = () =>
  location.hash.startsWith('#/sandbox') || location.hash.startsWith('#/cena/');

export function mountApp() {
  const root = createRoot(document.getElementById('root')!);
  const h = location.hash;
  const page = h.startsWith('#/sandbox') ? (
    <Sandbox />
  ) : h.startsWith('#/cena/') ? (
    <Cena id={h.slice(7)} />
  ) : (
    <App />
  );
  root.render(
    <StrictMode>
      <Suspense fallback={null}>{page}</Suspense>
    </StrictMode>,
  );
}
