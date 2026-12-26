import { A } from '../../game/actions.ts';
import { nextBoss } from '../../game/run.ts';
import { rivalFor } from '../../game/rival.ts';
import { R } from '../../game/state.ts';
import { Icon } from '../components/Icon.tsx';
import { H2, KICKER, WRAP } from '../components/variants.ts';

// [ícone, nome, explicação, sinal no mapa]
const L: Record<string, [string, string, string, string]> = {
  loja: [
    'bag',
    'Loja do caminho',
    'Só itens descartáveis. Os fortes ficam mais comuns conforme a run avança.',
    '$',
  ],
  evento: ['alert', 'Evento', 'Algo acontece na estrada: pode ser bom ou ruim.', '?'],
  descanso: ['home', 'Acampamento', 'Escolha: 1 item e 2 cobres, ou 6 cobres.', '☾'],
  bruxa: [
    'spark',
    'Barraca da Bruxa',
    'Compre Magias ou troque uma Magia sua por outra. Cópias iguais sobem de nível.',
    '✶',
  ],
};

const path = (x1: number, y1: number, x2: number, y2: number) =>
  `M${x1} ${y1} C${(x1 + x2) / 2} ${y1},${(x1 + x2) / 2} ${y2},${x2} ${y2}`;

// o mapa: as últimas paradas, você, a bifurcação e a próxima partida
function Mapa() {
  const hist = (R.trail || []).slice(-5);
  const cy = 165;
  const nodes = R.nodes || [];
  const px = hist.map((h, i) => ({ x: 60 + i * 95, h }));
  const cx = 60 + hist.length * 95,
    nextX = cx + 330,
    bx = cx + 165;
  const by = nodes.length === 1 ? [cy] : [cy - 85, cy + 85];
  const boss = R.n % 5 === 0;
  const W = Math.max(1000, nextX + 80);
  return (
    <svg
      viewBox={`0 0 ${W} 330`}
      className="block h-auto w-full font-ui"
      role="img"
      aria-label="Mapa da trilha"
    >
      <g className="stroke-ink" fill="none" strokeLinecap="round">
        {px.map((p, i) =>
          i ? (
            <path
              key={i}
              d={path(px[i - 1].x, cy, p.x, cy)}
              strokeWidth="4"
              strokeDasharray="2 10"
            />
          ) : null,
        )}
        {px.length ? (
          <path d={path(px[px.length - 1].x, cy, cx, cy)} strokeWidth="4" strokeDasharray="2 10" />
        ) : null}
        {by.map((y, i) => (
          <g key={i}>
            <path d={path(cx, cy, bx, y)} strokeWidth="5" strokeDasharray="1 12" />
            <path
              d={path(bx, y, nextX, cy)}
              strokeWidth="4"
              strokeDasharray="1 12"
              className="stroke-ink-2"
            />
          </g>
        ))}
      </g>
      {px.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={cy} r="15" className="fill-paper stroke-ink" strokeWidth="3" />
          <text x={p.x} y={cy + 5} textAnchor="middle" fontSize="14" className="fill-ink">
            {p.h[0] === 'p' ? '✓' : L[p.h] ? L[p.h][3] : '·'}
          </text>
          <text x={p.x} y={cy + 36} textAnchor="middle" fontSize="11" className="fill-ink-2">
            {p.h[0] === 'p' ? 'Partida ' + p.h.slice(1) : L[p.h] ? L[p.h][1].split(' ')[0] : ''}
          </text>
        </g>
      ))}
      <circle cx={cx} cy={cy} r="30" className="fill-stamp stroke-ink" strokeWidth="3" />
      <text
        x={cx}
        y={cy + 5}
        textAnchor="middle"
        fontSize="14"
        fontWeight="800"
        className="fill-paper font-display"
      >
        Você
      </text>
      {nodes.map((k, i) => (
        <g key={k} className="cursor-pointer" onClick={() => A.node(k)}>
          <circle cx={bx} cy={by[i]} r="34" className="fill-ink stroke-ink" strokeWidth="3" />
          <text
            x={bx}
            y={by[i] + 9}
            textAnchor="middle"
            fontSize="26"
            fontWeight="800"
            className="fill-paper font-display"
          >
            {L[k][3]}
          </text>
          <text
            x={bx}
            y={by[i] + 56}
            textAnchor="middle"
            fontSize="14"
            fontWeight="700"
            className="fill-ink"
          >
            {L[k][1]}
          </text>
        </g>
      ))}
      <circle
        cx={nextX}
        cy={cy}
        r={boss ? 30 : 22}
        className={`${boss ? 'fill-stamp' : 'fill-paper'} stroke-ink`}
        strokeWidth="3"
      />
      <text
        x={nextX}
        y={cy + 7}
        textAnchor="middle"
        fontSize={boss ? 24 : 16}
        fontWeight="800"
        className={`font-display ${boss ? 'fill-paper' : 'fill-ink'}`}
      >
        {boss ? '♛' : R.n}
      </text>
      <text
        x={nextX}
        y={cy + (boss ? 52 : 44)}
        textAnchor="middle"
        fontSize="12"
        className="fill-ink"
      >
        {boss ? 'Chefe · ' : ''}Partida {R.n}
      </text>
    </svg>
  );
}

// a trilha se divide entre duas paradas (depois das partidas 2 e 4 de cada bloco de 5)
export function Trail() {
  const boss = R.n % 5 === 0;
  const nb = nextBoss();
  return (
    <div data-screen className={`${WRAP} grid gap-3`}>
      <p className={KICKER}>Entre partidas</p>
      <h2 className={H2}>A trilha se divide</h2>
      <p className="m-0">
        Escolha o caminho até a partida {R.n}.
        {boss ? (
          <>
            {' '}
            Ela é de chefe: <b>{rivalFor(R.n).n}</b>.
          </>
        ) : nb ? (
          <>
            {' '}
            O chefe da partida {nb.n} será <b>{nb.b.n}</b>.
          </>
        ) : null}
      </p>
      <div className="overflow-x-auto rounded-print border-2 border-line bg-paper text-ink">
        <Mapa />
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
        {(R.nodes || []).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => A.node(k)}
            className="grid gap-1 rounded-print border-2 border-line bg-paper p-4 text-left text-ink hover:-rotate-1 hover:bg-paper-2"
          >
            <b className="flex items-center gap-2 text-xl font-black">
              <Icon name={L[k][0]} />
              {L[k][1]}
            </b>
            <span className="text-small text-muted">{L[k][2]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
