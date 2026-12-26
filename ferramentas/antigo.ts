// Adaptador do robô para a versão antiga (a 13, de um arquivo só), num jsdom. O arquivo não fica
// mais na árvore do projeto: ele é lido do histórico do git, no commit da versão 13.
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import type { Adaptador, Escolha } from './robo.ts';

// a versão antiga, de um arquivo só, rodando num navegador de mentira
interface Antigo {
  __T: Record<string, unknown> & { A: Adaptador['A'] };
  Math: Math;
  Date: DateConstructor;
}
// commit da versão 13 (o último com o jogo num arquivo só)
export const V13 = 'c7286c8';
let html = '';
export function versaoAntiga(random: () => number, n = 0): Adaptador {
  html ||= execFileSync('git', ['show', `${V13}:index.html`], {
    encoding: 'utf8',
    maxBuffer: 1 << 24,
  });
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: `https://antigo${n}.test/` });
  const w = dom.window as unknown as Antigo & Window;
  w.Math.random = random;
  w.Date.now = () => 0;
  const T = w.__T;
  const get = <F>(k: string) => T[k] as F;
  return {
    A: T.A,
    R: () => T.R as Adaptador extends { R: () => infer X } ? X : never,
    S: () => T.S as ReturnType<Adaptador['S']>,
    M: () => T.M as ReturnType<Adaptador['M']>,
    evalBoth: get('evalBoth'),
    maxPlay: get('maxPlay'),
    ajusteSoma: () => 0,
    precoBruxa: () => 99,
    ativasNovas: () => [],
    minPlay: () => 1, // na versão 13 o mínimo vinha só do Caos (a conta do robô já cobre)
    bolsaCap: get('bolsaCap'),
    deckLimit: get('deckLimit'),
    gorjMax: get('gorjMax'),
    gorjCost: get('gorjCost'),
    gorjVal: get('gorjVal'),
    ib: get('ib'),
    ilv: get('ilv'),
    itemW: (k) => get<(k: string) => { w: string }>('IT')(k).w,
    // a versão 13 não tinha equipáveis nem Arsenal de desbloqueados
    ITEMS: get<Record<string, { lv?: string[]; loja?: number; chefe?: number }>>('ITEMS'),
    desbloqueado: () => true,
    equipSlots: () => 0,
    mkCard: get('mkCard'),
    KINGS: get('KINGS'),
    KSK: get('KSK'),
    TSK: get('TSK'),
    UPS: get('UPS'),
    CMK: get('CMK'),
    comboOk: (k, d) => get<Record<string, { ok: (d: unknown) => boolean }>>('COMBOS')[k].ok(d),
    escolhas: () =>
      [...w.document.querySelectorAll<HTMLElement>('.modal [data-a]')]
        .filter((x) => x.dataset.a !== 'close')
        .map((x) => ({ a: x.dataset.a!, v: x.dataset.v || '', el: x }) as Escolha),
    clicar: (e) => (e as Escolha & { el: HTMLElement }).el.click(),
  };
}
