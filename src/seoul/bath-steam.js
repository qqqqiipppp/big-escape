// 목욕탕 안쪽의 흰 김과 이슬 (표시 전용). 방 좌표: 욕실은 x 5~10, z 0~6.6, 천장 3.02m
import * as T from 'three';
import { paint } from '../art/kit.js';

const film = (map, opacity = 1) => new T.MeshBasicMaterial({ map, transparent: true, opacity, depthWrite: false });
const dropTex = (runs = 7) => paint('bath-dew' + runs, (c, r, S) => {
  c.clearRect(0, 0, S, S);
  const drop = (x, y, k, tall = 1.12) => { // 유리구슬 같은 물방울: 아래쪽 밝은 테두리 + 위쪽 반사점
    const f = c.createRadialGradient(x, y - k * .35, k * .1, x, y, k * 1.1); f.addColorStop(0, 'rgba(70,110,122,.42)'); f.addColorStop(.65, 'rgba(190,226,232,.34)'); f.addColorStop(1, 'rgba(255,255,255,.72)');
    c.fillStyle = 'rgba(30,60,70,.3)'; c.beginPath(); c.ellipse(x + k * .12, y + k * .3, k, k * tall, 0, 0, 7); c.fill();
    c.fillStyle = f; c.beginPath(); c.ellipse(x, y, k, k * tall, 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(x - k * .32, y - k * .42, Math.max(.7, k * .24), 0, 7); c.fill();
  };
  const R = i => 14 + r() * (S - 28);
  for (let i = 0; i < 620; i++) drop(R(), R(), .9 + r() * 1.7);
  for (let i = 0; i < 120; i++) drop(R(), R(), 2.8 + r() * 3);
  for (let i = 0; i < 22; i++) drop(R(), R(), 6 + r() * 3.4, 1.25);
  for (let i = 0; i < runs; i++) { // 흘러내린 자국
    const x = R(), y = 20 + r() * S * .45, h = 60 + r() * 150; const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(235,250,252,.5)');
    c.strokeStyle = g; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 5, y + h / 2, x, y + h); c.stroke(); drop(x, y + h, 7, 1.35);
  }
}, { grain: 0 });
const steamTex = () => paint('bath-steam', (c, r, S) => {
  c.clearRect(0, 0, S, S);
  for (let i = 0; i < 22; i++) { const a = r() * 7, d = r() * S * .2, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, k = S * (.14 + r() * .15), f = c.createRadialGradient(x, y, 0, x, y, k); f.addColorStop(0, `rgba(255,255,255,${.2 + r() * .22})`); f.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = f; c.fillRect(0, 0, S, S); }
}, { grain: 0, size: 128 });

export function bathSteam(g, room) {
  const dew = film(dropTex(), .8), top = film(dropTex(0), .8), rnd = Math.random;
  const sheet = (w, h, x, y, z, rx, ry, m0 = dew) => {
    const p = new T.PlaneGeometry(w, h), u = p.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 1.15, u.getY(i) * h / 1.15);
    const m = new T.Mesh(p, m0); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); m.renderOrder = 1; g.add(m);
  };
  const H = 1.84, Y = 1.97, Q = Math.PI / 2;
  sheet(4.8, H, 7.5, Y, .014, 0, 0); sheet(4.8, H, 7.5, Y, 6.586, 0, Math.PI); sheet(6.4, H, 9.986, Y, 3.3, 0, -Q); sheet(3.2, H, 5.122, Y, 1.7, 0, Q); sheet(1.7, H, 5.122, Y, 5.72, 0, Q); sheet(1.5, .62, 5.122, 2.6, 4.08, 0, Q); sheet(4.7, 6.3, 7.5, 2.992, 3.3, Q, 0, top);
  // 김 서린 거울 (안쪽 벽 거울 자리를 모형에서 찾음)
  const spots = {};
  room.updateMatrixWorld(true);
  room.traverse(m => { if (!m.isMesh || m.material.name !== 'glass') return; const v = new T.Vector3(), a = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld); if (v.x < 9.5) continue; const k = Math.round((v.z - 3.055) / 1.245); (spots[k] ||= new T.Box3()).expandByPoint(v); } });
  const fog = paint('bath-fog', (c, r, S) => { const f = c.createRadialGradient(S / 2, S / 2, S * .1, S / 2, S / 2, S * .5); f.addColorStop(0, 'rgba(244,250,250,.5)'); f.addColorStop(1, 'rgba(244,250,250,.88)'); c.clearRect(0, 0, S, S); c.fillStyle = f; c.fillRect(0, 0, S, S); c.globalAlpha = .9; c.drawImage(dropTex().image, 0, 0, S, S); }, { grain: 0 });
  for (const b of Object.values(spots)) { const c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), m = new T.Mesh(new T.CircleGeometry(.5, 40), film(fog)); m.scale.set(s.z, s.y, 1); m.rotation.y = -Q; m.position.set(b.min.x - .006, c.y, c.z); m.renderOrder = 1; g.add(m); }
  // 벽을 타고 흐르는 물방울 · 천장에서 똑 떨어지는 물방울
  const bead = new T.SphereGeometry(1, 10, 8), water = new T.MeshPhongMaterial({ color: 0xdff4f6, transparent: true, opacity: .75, shininess: 120, specular: 0xffffff, emissive: 0x33474a });
  const runs = Array.from({ length: 12 }, (_, i) => { const m = new T.Mesh(bead, water); g.add(m); const s = { m, side: i % 3 }; reset(s); s.y = 1.2 + rnd() * 1.6; return s; });
  function reset(s) { s.y = 2.75 + rnd() * .15; s.v = 0; s.wait = rnd() * 5; const a = 5.4 + rnd() * 4.2, b = .5 + rnd() * 5.6; s.m.position.set(s.side < 2 ? a : 9.98, 0, s.side === 0 ? .02 : s.side === 1 ? 6.58 : b); }
  const ring = new T.RingGeometry(.8, 1, 24), drips = Array.from({ length: 6 }, () => { const m = new T.Mesh(bead, water), r = new T.Mesh(ring, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false })); r.rotation.x = -Q; g.add(m, r); return { m, r, t: -rnd() * 6 }; });
  // 김: 온탕에서 피어오르고 방 안에 옅게 퍼짐
  const map = steamTex(), N = 36, puffs = Array.from({ length: N }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, opacity: 0, depthWrite: false })); s.renderOrder = 3; g.add(s); const p = { s, i }; spawn(p); p.age = rnd() * p.life; return p; });
  function spawn(p) {
    const tub = p.i % 2 === 0; p.age = 0; p.life = tub ? 5 + rnd() * 3 : 8 + rnd() * 5; p.turn = (rnd() - .5) * .12; // 벽에 끼어 잘려 보이지 않게 반지름만큼 띄움
    p.x = tub ? 6 + rnd() * .9 : 6.4 + rnd() * 2.2; p.z = tub ? .85 + rnd() * .75 : 1.6 + rnd() * 3.4; p.y = tub ? .75 : 1.1 + rnd() * 1.1;
    p.vx = tub ? .03 + rnd() * .12 : (rnd() - .5) * .07; p.vz = tub ? .03 + rnd() * .16 : (rnd() - .5) * .07; p.vy = tub ? .13 + rnd() * .1 : .02; p.a = tub ? .42 : .3; p.big = tub ? 1.55 : 2.5;
    p.s.material.rotation = rnd() * 7;
  }
  return (dt, P) => {
    for (const p of puffs) {
      if ((p.age += dt) > p.life) spawn(p);
      const k = p.age / p.life, s = p.s; s.position.set(p.x + p.vx * p.age, Math.min(2.45, p.y + p.vy * p.age), p.z + p.vz * p.age); s.scale.setScalar(p.big * (.55 + .45 * k)); s.material.rotation += p.turn * dt;
      const d = Math.hypot(s.position.x - P.x, s.position.y - 1.5, s.position.z - P.z); s.material.opacity = p.a * Math.sin(Math.PI * k) * Math.min(1, Math.max(.25, d / 1.5)); // 눈앞에서는 옅게 (문제 기물이 가려지지 않게)
    }
    for (const s of runs) {
      if ((s.wait -= dt) < 0) { s.v = .05 + .22 * Math.max(0, Math.sin(s.y * 9 + s.m.position.x)); s.y -= s.v * dt; }
      const k = .009 + s.v * .02; s.m.position.y = s.y; s.m.scale.set(s.side === 2 ? .006 : k, k * (1.3 + s.v * 5), s.side === 2 ? k : .006); if (s.y < 1.1) reset(s);
    }
    for (const d of drips) {
      d.t += dt; const fall = .77; // 3m 낙하 시간
      if (d.t > fall + .5) { d.t = -1.5 - rnd() * 6; d.x = 0; }
      if (!d.x) { d.x = 5.6 + rnd() * 3.8; d.z = 2.4 + rnd() * 3.2; }
      const t = Math.max(0, d.t), hit = t > fall, grow = Math.min(1, Math.max(0, d.t + 1.5) / 1.5); d.m.visible = !hit && grow > 0; d.m.position.set(d.x, 2.97 - 4.9 * t * t, d.z); d.m.scale.set(.011 * grow, .016 * grow, .011 * grow);
      d.r.visible = hit; if (hit) { const k = (t - fall) / .5; d.r.position.set(d.x, .012, d.z); d.r.scale.setScalar(.03 + .13 * k); d.r.material.opacity = .7 * (1 - k); }
    }
  };
}
