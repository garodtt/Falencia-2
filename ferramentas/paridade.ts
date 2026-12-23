// Compara o motor novo com a versão antiga: mesmo robô, mesmo sorteio. Uso:
//   node ferramentas/paridade.ts [rei] [config] [runs] [semente]
import { versaoAntiga } from './antigo.ts';
import { motorNovo } from './motor.ts';
import { jogar, seeded } from './robo.ts';
import type { Opcoes } from './robo.ts';

export function comparar(o: Opcoes, seed: number) {
  const r0 = Math.random;
  const d0 = Date.now;
  try {
    Date.now = () => 0;
    Math.random = seeded(seed);
    const novo = jogar(motorNovo(), o);
    const rnd = seeded(seed);
    Math.random = rnd;
    const velho = jogar(versaoAntiga(rnd, seed), o);
    return { novo, velho };
  } finally {
    Math.random = r0;
    Date.now = d0;
  }
}

if (import.meta.main) {
  const [K = '0', CFG = 'none', N = '2', seed = '1'] = process.argv.slice(2);
  const { novo, velho } = comparar(
    { K: +K, CFG: CFG as Opcoes['CFG'], N: +N, MAXN: +(process.env.MAXN || 25) },
    +seed,
  );
  const n = Math.max(novo.trace.length, velho.trace.length);
  let diff = -1;
  for (let i = 0; i < n; i++)
    if (novo.trace[i] !== velho.trace[i]) {
      diff = i;
      break;
    }
  console.log(
    'runs novo',
    novo.runs.join(','),
    '| antigo',
    velho.runs.join(','),
    '| linhas',
    novo.trace.length,
    velho.trace.length,
  );
  if (diff < 0) console.log('IGUAIS');
  else {
    console.log('primeira diferença na linha', diff);
    for (let i = Math.max(0, diff - 2); i <= diff; i++)
      console.log(' novo :', novo.trace[i], '\n antigo:', velho.trace[i]);
  }
}
