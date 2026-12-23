import { memo } from 'react';
import type { ReactElement } from 'react';

// Retrato em xilogravura, gerado pela semente (id da carta, nome do rival...) e pelas
// características: Cicatriz risca o rosto, Monóculo põe a lente, Pereba, Fedorento solta fumaça,
// Maluco gira os olhos, Chapéu põe o chapéu. Tinta = currentColor; o "branco" é o papel (--pp).
const P = 'var(--pp)',
  I = 'currentColor';

export function hsh(x: string | number) {
  let h = 2166136261;
  const s = String(x);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const HEADS = [
  'M22 52 Q22 26 50 26 Q78 26 78 52 Q78 82 50 84 Q22 82 22 52Z',
  'M24 48 Q24 26 50 26 Q76 26 76 48 L72 70 Q50 90 28 70Z',
  'M50 24 Q76 26 76 54 Q76 84 50 86 Q24 84 24 54 Q24 26 50 24Z',
];
const EARS = [
  ['M25 50 L2 32 L10 46 L24 60Z', 'M75 50 L98 32 L90 46 L76 60Z'],
  ['M25 54 L3 64 L12 54 L24 48Z', 'M75 54 L97 64 L88 54 L76 48Z'],
];

// os traços do rosto (cabeça, olhos, dentes, nariz, orelhas), sorteados pela semente
function traços(seed: string | number) {
  let r = hsh(seed);
  return [3, 2, 3, 2, 2].map((n) => {
    r = Math.imul(r ^ (r >>> 15), 2246822519) >>> 0;
    return r % n;
  });
}

export type Mood = '' | 'sad' | 'smug';

function Monster({ sleep }: { sleep?: boolean }) {
  return (
    <>
      <path d="M26 34 L12 6 L36 26Z M74 34 L88 6 L64 26Z" fill={I} />
      <path d="M20 52 Q20 20 50 20 Q80 20 80 52 Q82 86 50 90 Q18 86 20 52Z" fill={I} />
      {sleep ? (
        <>
          <path d="M32 50 q6 5 12 0 M56 50 q6 5 12 0" stroke={P} strokeWidth="3" fill="none" />
          <path d="M78 16 h8 l-8 9 h8 M88 4 h6 l-6 7 h6" stroke={I} strokeWidth="2" fill="none" />
        </>
      ) : (
        <path d="M30 44 l14 6 l-14 4Z M70 44 l-14 6 l14 4Z" fill={P} />
      )}
      <path
        d="M32 66 Q50 80 68 66 L64 74 L60 68 L56 76 L52 68 L48 76 L44 68 L40 76 L36 68Z"
        fill={P}
      />
      <path
        d="M26 30 l6 6 M74 30 l-6 6 M28 78 l6 -4 M72 78 l-6 -4 M46 28 v6 M54 28 v6"
        stroke={P}
        strokeWidth="2"
      />
    </>
  );
}

function Goblin({
  seed,
  tr,
  crown,
  mood,
}: {
  seed: string | number;
  tr: number;
  crown?: boolean;
  mood: Mood;
}) {
  const [hv, ev, tv, nv, eaR] = traços(seed);
  const ears = EARS[eaR];
  const eyes: ReactElement[] = [
    [39, 50],
    [61, 50],
  ].map(([x, y], i) =>
    tr & 16 ? (
      <path
        key={i}
        d={`M${x} ${y} m-1 0 a1.5 1.5 0 1 1 3 0 a3.5 3.5 0 1 1 -7 0 a5.5 5.5 0 1 1 11 0`}
        stroke={P}
        strokeWidth="2"
        fill="none"
      />
    ) : ev ? (
      <g key={i}>
        <ellipse cx={x} cy={y} rx="7" ry="4.5" fill={P} />
        <circle cx={x + (i ? -1 : 1)} cy={y} r="2.4" fill={I} />
      </g>
    ) : (
      <g key={i}>
        <circle cx={x} cy={y} r="6" fill={P} />
        <circle cx={x + (i ? -1.5 : 1.5)} cy={y + 0.5} r="2.6" fill={I} />
      </g>
    ),
  );
  const teeth = Array.from({ length: tv + 1 }, (_, t) => (
    <path key={t} d={`M${41 + t * 7} 72 l2.5 5 l2.5 -5Z`} fill={P} />
  ));
  return (
    <>
      <path d={ears[0]} fill={I} />
      <path d={ears[1]} fill={I} />
      <path d={HEADS[hv]} fill={I} />
      <path d="M8 40 l8 6 M92 40 l-8 6" stroke={P} strokeWidth="1.6" />
      {eyes}
      <path d="M31 41 l12 3 M69 41 l-12 3" stroke={P} strokeWidth="2.4" />
      {nv ? (
        <path d="M50 52 q8 9 -3 13" stroke={P} strokeWidth="2" fill="none" />
      ) : (
        <path d="M48 54 l-4 10 h8" stroke={P} strokeWidth="2" fill="none" />
      )}
      {mood === 'sad' ? (
        <path d="M38 76 Q50 68 62 76" stroke={P} strokeWidth="3" fill="none" />
      ) : (
        <>
          <path
            d={`M35 70 Q50 ${mood === 'smug' ? 84 : 79} 65 70`}
            stroke={P}
            strokeWidth="3"
            fill="none"
          />
          {teeth}
        </>
      )}
      <path d="M28 62 l5 2 M27 67 l5 1 M72 62 l-5 2 M73 67 l-5 1" stroke={P} strokeWidth="1.4" />
      {tr & 2 ? (
        <>
          <path d="M30 36 L46 64" stroke={P} strokeWidth="2.6" />
          <path d="M33 44 l5 -2 M36 50 l5 -2 M40 56 l5 -2" stroke={P} strokeWidth="1.6" />
        </>
      ) : null}
      {tr & 4 ? (
        <>
          <circle cx="61" cy="50" r="10" fill="none" stroke={P} strokeWidth="2.4" />
          <path d="M70 55 q8 10 2 22" stroke={I} strokeWidth="1.6" fill="none" />
        </>
      ) : null}
      {tr & 32 ? (
        <>
          <circle cx="66" cy="64" r="4.5" fill={P} />
          <circle cx="66" cy="64" r="1.6" fill={I} />
          <circle cx="72" cy="60" r="1.2" fill={P} />
          <circle cx="71" cy="69" r="1" fill={P} />
        </>
      ) : null}
      {tr & 8 ? (
        <path
          d="M14 22 q5 -6 0 -12 q-5 -6 0 -10 M86 22 q5 -6 0 -12 q-5 -6 0 -10 M8 34 q4 -5 0 -10"
          stroke={I}
          strokeWidth="2.4"
          fill="none"
        />
      ) : null}
      {crown ? (
        <>
          <path d="M28 28 L30 8 L40 18 L50 4 L60 18 L70 8 L72 28Z" fill={I} />
          <circle cx="40" cy="22" r="2.4" fill={P} />
          <circle cx="50" cy="20" r="2.8" fill={P} />
          <circle cx="60" cy="22" r="2.4" fill={P} />
          <path d="M30 26 h40" stroke={P} strokeWidth="1.6" />
        </>
      ) : tr & 1 ? (
        <>
          <path d="M50 0 L30 30 L70 30Z" fill={I} />
          <rect x="20" y="27" width="60" height="6" fill={I} />
          <path d="M36 22 h28" stroke={P} strokeWidth="2" />
        </>
      ) : null}
    </>
  );
}

export const Xilo = memo(function Xilo({
  seed,
  tr = 0,
  crown,
  mood = '',
  mon,
  sleep,
  className = '',
}: {
  seed: string | number;
  tr?: number;
  crown?: boolean;
  mood?: Mood;
  mon?: boolean;
  sleep?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={`block h-full w-full overflow-visible ${className}`}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      {mon ? <Monster sleep={sleep} /> : <Goblin seed={seed} tr={tr} crown={crown} mood={mood} />}
    </svg>
  );
});
