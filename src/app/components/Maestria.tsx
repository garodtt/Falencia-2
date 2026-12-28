import { useEffect, useState } from 'react';
import { XP_REI } from '../../game/data/arvores.ts';
import { KINGS, isQueen } from '../../game/data/reis.ts';
import { maestria } from '../../game/meta.ts';
import { BOX } from './variants.ts';

// quanto a barra leva para encher (ms); igual ao duration-700 da barra
const ENCHE = 700;
const ULTIMO = XP_REI.length - 1;

const pct = (v: number, de: number, ate: number | null) =>
  ate == null ? 100 : Math.max(0, Math.min(100, ((v - de) / (ate - de)) * 100));

// os trechos que a barra percorre: um por andar, do que tinha no começo da run até o que tem
function trechos(ini: number, xp: number) {
  const m0 = maestria(ini),
    m1 = maestria(xp);
  const out: { andar: number; de: number; ate: number | null; from: number; to: number }[] = [];
  for (let a = m0.andar; a <= m1.andar; a++) {
    const de = XP_REI[a],
      ate = a < ULTIMO ? XP_REI[a + 1] : null;
    out.push({
      andar: a,
      de,
      ate,
      from: a === m0.andar ? ini : de,
      to: a === m1.andar ? xp : ate!,
    });
  }
  return out;
}

// A maestria do rei: o andar aberto da árvore dele e a barra até o próximo (+1 por partida jogada).
// Com `antes` (a maestria no começo da run), a barra enche do que era até o que ficou, com o ganho
// em ouro; se a run abriu andar, ela enche até o fim, carimba o andar novo e recomeça do zero.
export function Maestria({ rei, xp, antes }: { rei: number; xp: number; antes?: number }) {
  const ini = Math.min(antes ?? xp, xp);
  const ts = trechos(ini, xp);
  // passo 2i: trecho i parado no começo; 2i+1: trecho i cheio até onde vai
  const fim = 2 * ts.length - 1;
  const [passo, setPasso] = useState(() =>
    antes == null ||
    (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)
      ? fim
      : 0,
  );
  useEffect(() => {
    if (passo >= fim) return;
    const t = setTimeout(() => setPasso((p) => p + 1), passo % 2 ? ENCHE + 450 : 300);
    return () => clearTimeout(t);
  }, [passo, fim]);

  const i = Math.floor(passo / 2),
    t = ts[i],
    enchendo = passo % 2 === 1;
  const cheio = pct(enchendo ? t.to : t.from, t.de, t.ate);
  const tinha = i === 0 ? pct(ini, t.de, t.ate) : 0;
  const abriu = ts.length - 1;
  const ganho = xp - ini;
  // "do Rei Quebra-Crânio", "da Rainha Musgo-Podre"
  const nome = (isQueen(KINGS[rei]) ? 'da ' : 'do ') + KINGS[rei].nome;
  const m1 = maestria(xp);

  return (
    <div data-maestria data-andar={t.andar} className={`${BOX} grid w-full gap-2 p-4`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="m-0 text-md font-black">Maestria {nome}</h3>
        <span className="text-small font-bold text-ink-2">
          Andar <b className="text-md text-ink">{t.andar}</b> de {ULTIMO} da árvore do rei
        </span>
      </div>
      <div className="relative h-6 overflow-hidden rounded-print border-2 border-line bg-paper-2">
        <div
          className={`absolute inset-y-0 left-0 bg-gold ${enchendo ? 'transition-[width] duration-700 ease-out' : ''}`}
          style={{ width: `${cheio}%` }}
        />
        <div className="absolute inset-y-0 left-0 bg-ink-2" style={{ width: `${tinha}%` }} />
        {i > 0 ? (
          <span
            key={t.andar}
            className="absolute inset-0 grid place-items-center text-small font-black text-ink animate-[stampIn_.35s_ease-out]"
          >
            Andar {t.andar} aberto!
          </span>
        ) : null}
      </div>
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-small">
        {antes != null ? (
          <span>
            <b className="text-gold">+{ganho}</b> de maestria nesta run ({ganho}{' '}
            {ganho === 1 ? 'partida jogada' : 'partidas jogadas'})
          </span>
        ) : (
          <span>Cada partida jogada com este rei dá +1.</span>
        )}
        <span className="font-bold">
          {m1.prox == null
            ? 'Árvore toda aberta'
            : `${xp} de ${m1.prox}: faltam ${m1.prox - xp} para o andar ${m1.andar + 1}`}
        </span>
      </div>
      {abriu && passo >= fim ? (
        <p className="m-0 text-small font-bold text-good">
          {abriu === 1
            ? `Esta run abriu o andar ${m1.andar} da árvore ${nome}.`
            : `Esta run abriu os andares ${m1.andar - abriu + 1} a ${m1.andar} da árvore ${nome}.`}
        </p>
      ) : null}
    </div>
  );
}
