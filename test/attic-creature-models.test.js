import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import * as T from '../vendor/three/three.module.js';

registerHooks({ resolve(specifier, context, nextResolve) {
  if (specifier === 'three') return nextResolve(new URL('../vendor/three/three.module.js', import.meta.url).href, context);
  if (specifier.startsWith('three/addons/')) return nextResolve(new URL('../vendor/three/' + specifier.slice('three/addons/'.length), import.meta.url).href, context);
  return nextResolve(specifier, context);
} });
const { makeAtticMouse, makeAtticSpider, makeAtticWeb } = await import('../src/attic-creature-models.js');

function metrics(model) {
  let calls=0,vertices=0,triangles=0;
  model.traverse(o=>{
    if(!o.isMesh&&!o.isLineSegments)return;
    calls++;
    const {position,normal,color}=o.geometry.attributes;
    vertices+=position.count;
    assert.ok(position.array.every(Number.isFinite));
    if(normal) assert.ok(normal.array.every(Number.isFinite));
    if(color) assert.ok(color.array.every(Number.isFinite));
    if(o.isMesh) triangles+=(o.geometry.index?.count??position.count)/3;
  });
  const box=new T.Box3().setFromObject(model);
  return {calls,vertices,triangles,box,size:box.getSize(new T.Vector3())};
}

test('실사풍 생쥐 모형: 기존 복도 크기, 유한한 정점, 태블릿용 드로 콜 제한',()=>{
  const mouse=makeAtticMouse(true),desktop=makeAtticMouse(false),m=metrics(mouse),d=metrics(desktop);
  assert.ok(m.size.z>.38&&m.size.z<.56,`mouse length ${m.size.z}`);
  assert.ok(m.size.y>.10&&m.size.y<.22,`mouse height ${m.size.y}`);
  assert.ok(m.box.min.y>-.009,'바닥 안으로 깊게 들어가지 않음');
  assert.ok(m.calls<=4,`draw calls ${m.calls}`);
  assert.ok(m.vertices<d.vertices,'태블릿에 더 가벼운 모형');
  assert.ok(m.triangles<15000,`triangles ${m.triangles}`);
  const other=makeAtticMouse(true);
  assert.notEqual(other,mouse);assert.equal(other.children[0].geometry,mouse.children[0].geometry);
  mouse.position.x=7;assert.equal(other.position.x,0,'공유 모형의 각 위치는 독립적');
});

test('거미는 벽면에 붙는 방향, 작은 크기와 태블릿용 메시 공유',()=>{
  const spider=makeAtticSpider(true),m=metrics(spider),d=metrics(makeAtticSpider(false));
  assert.ok(m.size.x>.18&&m.size.x<.25);assert.ok(m.size.y>.17&&m.size.y<.25);
  assert.ok(m.size.z<.10&&m.box.min.z>-.01,'벽에 붙되 대부분 벽 바깥쪽');
  assert.ok(m.calls<=3);assert.ok(m.triangles<12000);assert.ok(m.vertices<d.vertices);
  assert.equal(makeAtticSpider(true).children[0].children[0].geometry,spider.children[0].children[0].geometry);
});

test('거미줄은 기존 크기, 여러 위치에서 각자 투명도 변경 가능',()=>{
  const a=makeAtticWeb(1.05,.85,17),b=makeAtticWeb(.85,.55,19,.75);
  const x=metrics(a.group),y=metrics(b.group);
  assert.equal(x.calls,1);assert.equal(y.calls,1);
  assert.ok(Math.abs(x.size.x-1.05)<1e-6&&Math.abs(x.size.z-.85)<1e-6);
  assert.ok(Math.abs(y.size.x-.85)<1e-6&&Math.abs(y.size.z-.55)<1e-6);
  assert.ok(x.vertices<6000&&y.vertices<6000);
  a.material.opacity=0;assert.equal(b.material.opacity,.75,'빗자루가 두 번째 거미줄에는 영향 없음');
});
