// 실내 손질: 우리 집 가훈 액자(家和萬事成) · 목욕탕 불투명 유리 (방 좌표)
import * as T from 'three';
import { part, mat, paint, woodTex } from '../art/kit.js';
import { clearDisplay } from './shops.js';

// 떼어 낸 물건 둘레에 구워진 그림자를 지움: 같은 높이 양옆 벽 색으로 이음. axis = 벽을 따라가는 축(0=x, 2=z)
function repaint(room, on, axis, lo, hi) {
  room.traverse(m => {
    const c = m.geometry?.attributes.color; if (!m.isMesh || m.material.name !== 'paper' || !c) return;
    const p = m.geometry.attributes.position, get = (i, k) => p.getComponent(i, k), rows = new Map();
    for (let i = 0; i < p.count; i++) if (on(get(i, 0), get(i, 1), get(i, 2))) { const y = get(i, 1).toFixed(2); (rows.get(y) || rows.set(y, []).get(y)).push(i); }
    for (const row of rows.values()) {
      const a = row.filter(i => get(i, axis) <= lo).sort((i, j) => get(j, axis) - get(i, axis))[0], b = row.filter(i => get(i, axis) >= hi).sort((i, j) => get(i, axis) - get(j, axis))[0]; if (a == null && b == null) continue;
      for (const i of row) { const t = get(i, axis); if (t <= lo || t >= hi) continue; const k = a == null ? 1 : b == null ? 0 : (t - lo) / (hi - lo); for (let q = 0; q < 3; q++) c.setComponent(i, q, (a == null ? 0 : c.getComponent(a, q) * (1 - k)) + (b == null ? 0 : c.getComponent(b, q) * k)); }
    }
    c.needsUpdate = true;
  });
}
export function homeMotto(room) {
  clearDisplay(room, (x, y, z) => (x < -3.86 && x > -3.99 && y > 1.18 && y < 2.16 && z > 1 && z < 1.85) || (x > -3.8 && x < -2.7 && y > 1.64 && y < 2 && z > 2.7 && z < 2.82)); // 꽃 액자 · 안심쉼터 간판
  repaint(room, (x, y, z) => Math.abs(x + 4) < .01 && y > .95 && y < 2.45, 2, .6, 2.3);
  repaint(room, (x, y, z) => Math.abs(z - 2.85) < .01 && y > 1.45 && y < 2.2, 0, -9, -2.3);
  const g = new T.Group(), W = 1.96, H = .69, dark = mat('lam', 0xffffff, woodTex(0x4a2614)), gold = mat('metal', 0xc89a3c); g.position.set(-3.985, 1.76, 1.32); g.rotation.set(0, Math.PI / 2, 0); room.add(g);
  part(g, mat('lam', 0x3a2212), W, H, .02, 0, 0, .012);
  for (const s of [-1, 1]) { part(g, dark, W + .16, .085, .06, 0, s * (H / 2 + .035), .032, .014); part(g, dark, .085, H + .15, .06, s * (W / 2 + .035), 0, .032, .014); part(g, gold, W - .01, .012, .012, 0, s * (H / 2 - .008), .05); part(g, gold, .012, H - .01, .012, s * (W / 2 - .008), 0, .05); }
  const map = new T.TextureLoader().load('assets/seoul/gahwa.webp'); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
  const art = new T.Mesh(new T.PlaneGeometry(W - .02, H - .02), new T.MeshBasicMaterial({ map })); art.position.z = .026; g.add(art);
  const soft = paint('motto-shadow', (c, r, S) => { c.clearRect(0, 0, S, S); c.filter = 'blur(14px)'; c.fillStyle = 'rgba(40,22,8,.55)'; c.fillRect(30, 38, S - 60, S - 70); }, { grain: 0, size: 256 }), sh = new T.Mesh(new T.PlaneGeometry(W + .5, H + .42), new T.MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false })); sh.position.set(0, -.03, -.006); g.add(sh);
}
export function bathFilm(room) {
  const film = paint('bath-film', (c, r, S) => { // 우윳빛 필름: 빛만 은은하게 들어옴
    const f = c.createLinearGradient(0, 0, 0, S); f.addColorStop(0, '#eef6f5'); f.addColorStop(.6, '#dcebea'); f.addColorStop(1, '#c9dedd'); c.fillStyle = f; c.fillRect(0, 0, S, S);
    for (let i = 0; i < 900; i++) { c.strokeStyle = i % 2 ? '#ffffff66' : '#a9c6c81f'; c.lineWidth = 1 + r() * 2; const x = r() * S, y = r() * S, a = r() * 7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 22, y + Math.sin(a) * 22); c.stroke(); }
  }, { grain: 7 });
  const milky = new T.MeshBasicMaterial({ map: film });
  room.traverse(m => { if (m.isMesh && m.material.name === 'outside') m.material = milky; });
  for (const x of [2.316, 2.844]) for (const [y0, y1] of [[1.018, 1.482], [1.506, 1.956]]) { const p = new T.Mesh(new T.PlaneGeometry(.43, y1 - y0), milky); p.position.set(x - 5, (y0 + y1) / 2, 6.387 - 3.3); p.rotation.y = Math.PI; room.add(p); } // 문 유리
}
