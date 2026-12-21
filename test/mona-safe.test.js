import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import * as THREE from '../vendor/three/three.module.js';

// Mirror the game's import map so the actual 3D model can be tested in Node.
registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier === 'three') return nextResolve(new URL('../vendor/three/three.module.js', import.meta.url).href, context);
  return nextResolve(specifier, context);
} });
globalThis.document = { createElement() {
  return { width: 0, height: 0, getContext: () => ({ fillRect() {}, strokeRect() {}, fillText() {} }) };
} };
const { makeMonaSafe } = await import('../src/mona-safe.js');

function fixture() {
  const safe = makeMonaSafe(new THREE.Group(), .76, 1.02, 17);
  safe.group.position.set(2, 1.55, 4);
  safe.group.rotation.y = Math.PI / 2;
  safe.group.updateMatrixWorld(true);
  const camera = new THREE.PerspectiveCamera();
  camera.position.copy(safe.group.localToWorld(new THREE.Vector3(0, .06, 1.35)));
  const aim = (object, offset = new THREE.Vector3()) => {
    const point = object.localToWorld(offset.clone());
    camera.lookAt(point);
    camera.updateMatrixWorld(true);
  };
  return { safe, camera, aim, door: safe.group.getObjectByName('금고 문') };
}

test('모나리자: 최초 한 번 잠금 해제, 이후 애니메이션으로 닫고 다시 열기', () => {
  const { safe, door } = fixture();
  assert.equal(safe.toggle(), false, '잠긴 금고는 퀴즈 전 열 수 없음');
  assert.equal(safe.open(), true);
  assert.equal(safe.moving, true);
  assert.equal(safe.toggle(), false, '애니메이션 중 중복 입력 무시');
  safe.advance(1.44);
  assert.equal(safe.ready, true);
  const openAngle = door.parent.rotation.y;
  assert.ok(openAngle < -1.5);
  assert.equal(safe.toggle(), true);
  safe.advance(.75);
  assert.equal(safe.started, true, '닫아도 잠금 해제 상태 유지');
  assert.equal(safe.ready, false);
  assert.equal(door.parent.rotation.y, -0);
  for (let i=0; i<4; i++) {
    assert.equal(safe.open(), false, '최초 잠금 효과 중복 실행 없음');
    assert.equal(safe.toggle(), true);
    safe.advance(.75);
    assert.equal(safe.ready, true);
    assert.equal(door.parent.rotation.y, openAngle);
    assert.equal(safe.toggle(), true);
    safe.advance(.75);
    assert.equal(safe.ready, false);
  }
});

test('교단일지는 그대로 남고 열린 상태에서 문과 일지가 별개 조사 대상', () => {
  const { safe, camera, aim, door } = fixture();
  const initial = safe.book.position.clone();
  aim(safe.book);
  assert.equal(safe.focus(camera), null, '금고가 닫혀 있으면 일지 조사 불가');
  safe.open(); safe.advance(2);
  aim(safe.book);
  assert.equal(safe.focus(camera), 'book');
  aim(door);
  assert.equal(safe.focus(camera), 'door');
  safe.toggle(); safe.advance(.75);
  aim(safe.book);
  assert.equal(safe.focus(camera), null);
  safe.toggle(); safe.advance(.75);
  aim(safe.book);
  assert.equal(safe.focus(camera), 'book', '다시 열어도 일지 읽기 가능');
  assert.ok(safe.book.visible);
  assert.ok(safe.book.position.equals(initial));
});
