// Gabarito do motor: runs só do robô, com sorteio fixo, têm que terminar exatamente iguais.
// O gabarito (test/golden.json) foi gerado pelo motor novo depois de conferido rodada a rodada
// contra a versão 13, de um arquivo só (npm run paridade).
// Mudou uma regra DE PROPÓSITO? Regenere com: UPDATE_GOLDEN=1 npm test
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { test } from 'node:test';
import { motorNovo } from '../ferramentas/motor.ts';
import { jogar, seeded } from '../ferramentas/robo.ts';
import type { Opcoes } from '../ferramentas/robo.ts';

const FILE = new URL('./golden.json', import.meta.url);
const UPDATE = !!process.env.UPDATE_GOLDEN;
const golden: Record<string, string> = UPDATE ? {} : JSON.parse(readFileSync(FILE, 'utf8'));

function play(o: Opcoes, seed: number) {
  const r0 = Math.random,
    d0 = Date.now;
  Math.random = seeded(seed);
  Date.now = () => 0;
  try {
    return jogar(motorNovo(), o);
  } finally {
    Math.random = r0;
    Date.now = d0;
  }
}

for (const CFG of ['none', 'rei', 'terr', 'tudoA', 'tudoB'] as const)
  void test(`mesmas runs do gabarito: árvores ${CFG}`, () => {
    for (let K = 0; K < 4; K++)
      for (let seed = 1; seed <= 3; seed++) {
        const key = `${CFG}-${K}-${seed}`;
        const r = play({ K, CFG, N: 2, MAXN: 55 }, seed * 7919 + K);
        assert.ok(r.runs.length === 2, 'as duas runs terminaram');
        const h = createHash('sha256').update(r.trace.join('\n')).digest('hex');
        if (UPDATE) golden[key] = h;
        else assert.equal(h, golden[key], `${key}: runs diferentes do gabarito`);
      }
  });
if (UPDATE) process.on('exit', () => writeFileSync(FILE, JSON.stringify(golden, null, 1) + '\n'));
