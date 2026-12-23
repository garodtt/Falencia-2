// Compara o motor novo com a versão 13 (lida do histórico do git): mesmo robô, mesmo sorteio.
// As rodadas têm que sair idênticas, texto por texto. Foi assim que o motor novo foi conferido na
// versão 14; o gabarito (test/golden.json) guarda o resultado desde então. Uso:
//   npm run paridade                          os casos de sempre (inclui uma run até a partida 50)
//   node ferramentas/paridade.ts 0 rei 3 7    um caso: rei, config, runs, semente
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

const CASOS: [Opcoes, number][] = [
  [{ K: 0, CFG: 'rei', N: 1, MAXN: 25 }, 3],
  [{ K: 1, CFG: 'terr', N: 1, MAXN: 25 }, 10],
  [{ K: 2, CFG: 'none', N: 2, MAXN: 25 }, 17],
  [{ K: 3, CFG: 'rei', N: 1, MAXN: 25 }, 24],
  [{ K: 0, CFG: 'tudoA', N: 1, MAXN: 55 }, 4],
];

function conferir(o: Opcoes, seed: number) {
  const { novo, velho } = comparar(o, seed);
  const i = novo.trace.findIndex((l, j) => l !== velho.trace[j]);
  const ok = i < 0 && novo.trace.length === velho.trace.length;
  console.log(
    `${ok ? 'IGUAIS ' : 'DIFERENTES'} rei ${o.K}, ${o.CFG}, semente ${seed}: ${novo.trace.length} rodadas, vitórias ${novo.runs.join(',')}`,
  );
  if (!ok) console.log(`  linha ${i}\n  novo:   ${novo.trace[i]}\n  antigo: ${velho.trace[i]}`);
  return ok;
}

if (import.meta.main) {
  const a = process.argv.slice(2);
  const casos: [Opcoes, number][] = a.length
    ? [
        [
          { K: +a[0], CFG: (a[1] || 'none') as Opcoes['CFG'], N: +(a[2] || 2), MAXN: 55 },
          +(a[3] || 1),
        ],
      ]
    : CASOS;
  const ruins = casos.filter(([o, s]) => !conferir(o, s)).length;
  process.exit(ruins ? 1 : 0);
}
