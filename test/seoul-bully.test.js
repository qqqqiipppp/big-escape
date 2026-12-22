import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BULLY, makeMatch } from '../src/seoul/bully-match.js';
import { makeExhibitStudy } from '../src/attic-safe-study.js';
import { INTERIORS, interiorBoxes, interiorSpawn } from '../src/seoul/layout.js';
import { blocked } from '../src/seoul/move.js';

const pack = JSON.parse(readFileSync(new URL('../data/packs/m5-1-1.json', import.meta.url)));
const right = q => q.type === 'multi' ? q.answer.map(String) : ['choice', 'order'].includes(q.type) ? q.answer : String([q.answer].flat()[0]);
const make = () => makeMatch(makeExhibitStudy(pack, 'mid', 9, [], BULLY.need)), at = (d, place = 'arcade') => ({ x: BULLY.x + d, z: BULLY.z, place });

test('세 문제를 모두 맞히면 이기고, 다시 시비 걸지 않는다', () => {
  const m = make(); assert.ok(m.blocks(at(1)));
  assert.equal(m.answer(right(m.study.question)), 'next'); assert.equal(m.answer(right(m.study.question)), 'next');
  assert.equal(m.answer(right(m.study.question)), 'win'); assert.ok(!m.blocks(at(1)));
});
test('몇 번째든 하나라도 틀리면 바로 지고, 한 판에 한 번뿐이다', () => {
  for (let k = 0; k < 3; k++) { const m = make(); for (let i = 0; i < k; i++) assert.equal(m.answer(right(m.study.question)), 'next'); assert.equal(m.answer('틀린 답'), 'lose'); assert.ok(!m.blocks(at(1))); }
});
test('물러나면 놓아주지만, 떨어졌다 다시 오면 같은 문제로 이어진다', () => {
  const m = make(); m.answer(right(m.study.question)); const q = m.study.question;
  m.leave(); assert.ok(!m.blocks(at(1))); assert.ok(!m.blocks(at(3.5))); assert.ok(m.blocks(at(1))); assert.equal(m.study.question, q); assert.equal(m.study.correct, 1);
  assert.ok(!m.blocks(at(1, 'out')));
});
test('봉구 형이 서 있어도 오락실 기물과 입구에 모두 갈 수 있고, 들어서자마자 시비 걸지 않는다', () => {
  const boxes = interiorBoxes('arcade'), I = INTERIORS.arcade, s = interiorSpawn('arcade'), seen = new Map(), q = [[Math.round(s.x * 10), Math.round(s.z * 10)]];
  while (q.length) { const [i, j] = q.pop(), k = `${i},${j}`; if (seen.has(k) || blocked(boxes, i / 10, j / 10, .3)) continue; seen.set(k, [i / 10, j / 10]); q.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
  for (const [x, z] of [...I.mains, ...I.subs]) assert.ok([...seen.values()].some(p => Math.hypot(p[0] - x, p[1] - z) < 1.3), `${x},${z}`);
  assert.ok(Math.hypot(s.x - BULLY.x, s.z - BULLY.z) > BULLY.near);
});
