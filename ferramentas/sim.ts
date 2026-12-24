// Simulador de balanço: o robô joga N runs e mostra quantas partidas venceu em cada.
//   npm run sim -- [rei 0-3] [none|rei|terr|tudoA|tudoB] [runs] [semente] [iniciante|medio|experiente]
// Variáveis: OURO=800 gasta esse ouro nas árvores (o nó mais barato primeiro), para medir a
// progressão; SEMCMB, SEMKIT e SEMUPS tiram combos, itens do Arsenal e o Reino do tudoA/tudoB.
import { motorNovo } from './motor.ts';
import { jogar, seeded } from './robo.ts';
import type { Opcoes } from './robo.ts';

const [K = '0', CFG = 'none', N = '20', seed = '1', P = 'medio'] = process.argv.slice(2);
Math.random = seeded(+seed);
const t0 = Date.now();
const r = jogar(motorNovo(), {
  K: +K,
  CFG: CFG as Opcoes['CFG'],
  N: +N,
  MAXN: 55,
  perfil: P as Opcoes['perfil'],
});
const avg = r.runs.reduce((a, b) => a + b, 0) / r.runs.length;
console.log(
  `rei ${K}, ${CFG}, ${P}: ${r.runs.length} runs, média ${avg.toFixed(1)} partidas vencidas`,
);
console.log('vitórias por run:', r.runs.join(' '));
console.log(`(${((Date.now() - t0) / 1000).toFixed(1)}s)`);
