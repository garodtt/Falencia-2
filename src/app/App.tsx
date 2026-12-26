import { useLayoutEffect } from 'react';
import type { ReactElement } from 'react';
import { S } from '../game/state.ts';
import type { Screen } from '../game/types.ts';
import { TooltipProvider } from './components/tooltip/Tooltip.tsx';
import { FxLayer } from './overlays/FxLayer.tsx';
import { Modal } from './overlays/Modal.tsx';
import { NovoCard } from './overlays/NovoCard.tsx';
import { Toast } from './overlays/Toast.tsx';
import { Arsenal } from './screens/Arsenal.tsx';
import { Bet } from './screens/Bet.tsx';
import { Camp } from './screens/Camp.tsx';
import { Collection } from './screens/Collection.tsx';
import { Conquests } from './screens/Conquests.tsx';
import { End } from './screens/End.tsx';
import { Event } from './screens/Event.tsx';
import { Gallery } from './screens/Gallery.tsx';
import { Home } from './screens/Home.tsx';
import { Prepare } from './screens/Prepare.tsx';
import { RunShop } from './screens/RunShop.tsx';
import { Shop } from './screens/Shop.tsx';
import { Starter } from './screens/Starter.tsx';
import { Trail } from './screens/Trail.tsx';
import { Victory } from './screens/Victory.tsx';
import { Witch } from './screens/Witch.tsx';
import { useTick } from './store.ts';
import { Table } from './table/Table.tsx';
import { TopBar } from './TopBar.tsx';

const SCREENS: Record<Screen, () => ReactElement> = {
  inicio: Home,
  pacotesIniciais: Starter,
  loja: Shop,
  colecao: Collection,
  arsenal: Arsenal,
  galeria: Gallery,
  preparar: Prepare,
  aposta: Bet,
  mesa: Table,
  vitoria: Victory,
  trilha: Trail,
  lojaRun: RunShop,
  evento: Event,
  descanso: Camp,
  conquistas: Conquests,
  bruxa: Witch,
  fim: End,
};

// O jogo inteiro: barra de cima, a tela atual (S.scr) e o que fica por cima (janela, recado,
// moedas). A mesa ocupa exatamente a altura da tela; as outras telas rolam.
export function App() {
  useTick();
  const Cur = SCREENS[S.scr] || Home;
  const mesa = S.scr === 'mesa';
  // tela nova começa do topo
  useLayoutEffect(() => {
    if (typeof scrollTo === 'function') scrollTo(0, 0);
  }, [Cur]);
  return (
    <TooltipProvider>
      <div
        className={`flex flex-col ${mesa ? 'h-dvh overflow-hidden narrow:h-auto narrow:min-h-dvh narrow:overflow-visible' : 'min-h-dvh'}`}
      >
        <TopBar />
        <Cur key={S.scr} />
      </div>
      <Modal />
      <Toast />
      <NovoCard />
      <FxLayer />
    </TooltipProvider>
  );
}
