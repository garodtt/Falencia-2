import { useEffect } from 'react';
import { S } from '../../game/state.ts';
import { bump, useTick } from '../store.ts';

// recado do motor (S.toast): aparece embaixo e some sozinho
export function Toast() {
  useTick();
  const t = S.toast;
  const id = t ? t.id : 0;
  useEffect(() => {
    if (!id) return;
    const h = setTimeout(() => {
      if (S.toast && S.toast.id === id) {
        S.toast = null;
        bump();
      }
    }, 4000);
    return () => clearTimeout(h);
  }, [id]);
  if (!t) return null;
  return (
    <div
      key={t.id}
      role="status"
      className="fixed top-16 left-1/2 z-toast w-max max-w-[min(560px,92vw)] -translate-x-1/2 animate-rise rounded-print border-2 border-line bg-paper px-4 py-2.5 text-center font-bold text-ink"
    >
      {t.msg}
    </div>
  );
}
