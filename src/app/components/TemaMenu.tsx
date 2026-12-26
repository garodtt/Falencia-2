import { DropdownMenu } from 'radix-ui';
import { useState } from 'react';
import { comoLiberar, temaLiberado } from '../../game/conquistas.ts';
import { TEMAS, aplicarTema, temaAtual } from '../tema.ts';
import type { Tema } from '../tema.ts';
import { Icon } from './Icon.tsx';

// escolha do fundo da mesa (fica salvo no navegador); `className` é o visual do botão
export function TemaMenu({ className }: { className: string }) {
  const [tema, setTema] = useState<Tema>(temaAtual);
  const escolher = (v: string) => {
    const t = v as Tema;
    aplicarTema(t, true);
    setTema(t);
  };
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={className} aria-label="Fundo da mesa">
        <Icon name="tema" />
        <span className="max-sm:hidden">Fundo</span>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={6}
          className="z-tooltip grid min-w-[180px] gap-0.5 rounded-print border-2 border-line bg-paper p-1 text-ink"
        >
          <DropdownMenu.RadioGroup value={tema} onValueChange={escolher}>
            {TEMAS.map(([id, nome]) => (
              <DropdownMenu.RadioItem
                key={id}
                value={id}
                disabled={!temaLiberado(id)}
                title={temaLiberado(id) ? undefined : `Trancado. ${comoLiberar('tema', id)}`}
                className="flex cursor-pointer items-center gap-2 rounded-print px-2 py-1.5 text-small font-bold outline-none data-highlighted:bg-paper-2 data-[state=checked]:text-stamp data-disabled:cursor-not-allowed data-disabled:opacity-50"
              >
                <span className="w-3">
                  {tema === id ? '✓' : temaLiberado(id) ? '' : <Icon name="lock" />}
                </span>
                {nome}
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
