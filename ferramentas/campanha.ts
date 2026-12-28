// Campanha: o robô joga runs seguidas como uma pessoa jogaria o jogo de verdade. A Mochila e o ouro
// continuam de uma run para a outra e, antes de cada run, ele gasta o ouro nas árvores (rei
// primeiro, depois território, depois Reino; sempre o nó mais barato que der).
//   npm run campanha -- [rei 0-3] [iniciante|medio|experiente] [runs] [semente]
// Mostra, run a run, quantas partidas venceu, o ouro que ganhou, os pontos nas árvores e o que
// comprou antes daquela run.
import { KSK, TSK, UPS } from '../src/game/data/arvores.ts';
import { KINGS } from '../src/game/data/reis.ts';
import { motorNovo } from './motor.ts';
import { jogar, seeded } from './robo.ts';
import type { Perfil } from './robo.ts';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const json = process.argv.includes('--json'); // só o resultado em JSON (para o npm run balanco)
const [K = '0', P = 'medio', N = '20', seed = '1'] = args;
Math.random = seeded(+seed);
// o relógio entra nos ids das cartas (e o Dado Viciado sorteia pelo id): fixo, a campanha se repete
const t0 = performance.now();
Date.now = () => 0;
const r = jogar(motorNovo(), {
  K: +K,
  CFG: 'none',
  N: +N,
  MAXN: 55,
  perfil: P as Perfil,
  campanha: true,
});
if (json) {
  console.log(
    JSON.stringify({
      rei: +K,
      perfil: P,
      vitorias: r.campanha!.map((e) => e.vitorias),
      pontos: r.campanha!.map((e) => e.pontos),
      segundos: (performance.now() - t0) / 1000,
    }),
  );
  process.exit(0);
}
const nome = (id: string) => (KSK[id] || TSK[id] || UPS[id]).n;
console.log(`${KINGS[+K].nome}, jogador ${P}, ${N} runs seguidas\n`);
console.log('run  vitórias  ouro  pontos  comprou antes da run');
for (const e of r.campanha!) {
  const c = e.comprou.length ? [...new Set(e.comprou)].map(nome).join(', ') : '—';
  console.log(
    `${String(e.run).padStart(3)}  ${String(e.vitorias).padStart(8)}  ${String(e.ouro).padStart(4)}  ${String(e.pontos).padStart(6)}  ${c}`,
  );
}
const v = r.campanha!.map((e) => e.vitorias);
const blocos = [];
for (let i = 0; i < v.length; i += 5) {
  const b = v.slice(i, i + 5);
  blocos.push(`${i + 1}-${i + b.length}: ${(b.reduce((a, x) => a + x, 0) / b.length).toFixed(1)}`);
}
console.log(`\nmédia de vitórias por bloco de 5 runs → ${blocos.join(' · ')}`);
console.log(
  `melhor run: ${Math.max(...v)} partidas (${((performance.now() - t0) / 1000).toFixed(1)}s)`,
);
