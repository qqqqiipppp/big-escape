import test from 'node:test';
import assert from 'node:assert/strict';
import { parts } from '../src/fraction.js';
const f = t => parts(t).map(p => typeof p === 'string' ? p : `[${p.whole && p.whole + '+'}${p.top}/${p.bottom}]`).join('');
test('읽는 말로 쓴 분수만 세로 분수로 바뀐다', () => {
  assert.equal(f('물이 6분의 5 L'), '물이 [5/6] L');
  assert.equal(f('4. 3과 3분의 2'), '4. [3+2/3]');
  assert.equal(f('4분의 3과 6분의 1을 통분'), '[3/4]과 [1/6]을 통분');   // 두 분수를 대분수로 묶지 않음
  assert.equal(f('4 − 1과 7분의 □ > 2와 7분의 1'), '4 − [1+□/7] > [2+1/7]');
  assert.equal(f('선분의 길이는 8 cm, 부분의 비율'), '선분의 길이는 8 cm, 부분의 비율');
  assert.equal(f('전체의 몇 분의 몇일까요?'), '전체의 몇 분의 몇일까요?');
});
