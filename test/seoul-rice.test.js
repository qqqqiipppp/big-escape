import test from 'node:test';
import assert from 'node:assert/strict';
import { INTERIORS, RICE, interiorBoxes, interiorSpawn, sameSpace } from '../src/seoul/layout.js';
import { blocked } from '../src/seoul/move.js';

const I = INTERIORS.store, boxes = interiorBoxes('store');
// 입구에서 걸어갈 수 있는 자리 (0.1m 칸, 몸 반지름 0.3)
const seen = new Map(), s = interiorSpawn('store'), queue = [[Math.round(s.x * 10), Math.round(s.z * 10)]];
while (queue.length) {
  const [i, j] = queue.pop(), k = `${i},${j}`;
  if (seen.has(k) || blocked(boxes, i / 10, j / 10, .3)) continue;
  seen.set(k, { x: i / 10, z: j / 10 });
  queue.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]);
}
const near = (x, z, r) => [...seen.values()].some(p => Math.hypot(p.x - x, p.z - z) < r && sameSpace(I, p, x, z));

test('쌀포대는 막혀 있고 입구에서 걸어가 살펴볼 수 있다', () => {
  assert.ok(blocked(boxes, RICE.x, RICE.z, .3));
  assert.ok(near(RICE.x, RICE.z, 1.1));
});
test('쌀포대를 놓아도 창고·기물·할머니 앞까지 갈 수 있다', () => {
  for (const [x, z, name] of [...I.mains, ...I.subs]) assert.ok(near(x, z, 1.3), name || I.mainName);
  assert.ok(near(3.51, 1.68, 1.5));
});
