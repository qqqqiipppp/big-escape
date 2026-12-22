// 소독차 모형(앞이 +z)과 하얀 연기
import * as T from 'three';
import { mat, part, cyl, paint, contact, bakeStatic } from '../art/kit.js';

const lam = c => mat('lam', c), DARK = 0x25272a, STEEL = 0xb4b8b8;
export function makeTruckModel() {
  const g = new T.Group(), body = new T.Group(), blue = mat('plastic', 0x2f6fb0), cream = mat('plastic', 0xf3ead2), glass = mat('plastic', 0x24343f); g.add(body);
  contact(g, 1.9, 4.4, 0, 0, 0, .9);
  part(body, lam(DARK), 1.1, .16, 4.1, 0, .48, -.05);
  // 운전석: 앞이 살짝 기운 상자
  const cab = new T.Group(); cab.position.set(0, .56, 1.35); body.add(cab);
  part(cab, blue, 1.62, .62, 1.3, 0, .33, 0, .09); part(cab, cream, 1.63, .13, 1.31, 0, .55, 0, .03);
  const s = new T.Shape(); [[-.62, .6], [.62, .6], [.42, 1.28], [-.56, 1.28]].forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
  const top = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 1.46, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 2 }), blue); top.rotation.y = -Math.PI / 2; top.position.x = .73; cab.add(top);
  const wind = part(cab, glass, 1.32, .55, .02, 0, .955, .566, .01); wind.rotation.x = -.286;
  for (const q of [-1, 1]) { part(cab, glass, .02, .45, .72, q * .765, .97, -.06); part(cab, blue, .03, .47, .05, q * .772, .97, .02); part(cab, lam(DARK), .03, .28, .16, q * .93, .84, .5, .01); part(cab, lam(DARK), .16, .02, .02, q * .86, .9, .5); part(cab, mat('metal', STEEL), .015, .03, .13, q * .818, .42, -.2);
    cyl(cab, mat('metal', STEEL), .135, .135, .05, q * .56, .3, .655, 24, [Math.PI / 2, 0, 0]); cyl(cab, mat('glow', 0xfff3c4), .105, .105, .055, q * .56, .3, .662, 24, [Math.PI / 2, 0, 0]); part(cab, mat('glow', 0xff9a2e), .15, .06, .03, q * .6, .12, .655); }
  part(cab, lam(0xe9e4d6), .74, .2, .03, 0, .3, .655, .01); for (let i = 0; i < 4; i++) part(cab, lam(DARK), .7, .014, .034, 0, .235 + i * .043, .66);
  part(cab, mat('metal', STEEL), 1.66, .13, .1, 0, .0, .68, .03); part(cab, lam(0x2d6b45), .36, .11, .012, 0, .0, .738);
  // 지붕 확성기와 경광등
  part(cab, lam(0xf3ead2), .9, .05, .1, 0, 1.36, -.1); for (const q of [-1, 1]) { cyl(cab, mat('metal', 0xd7d7d0), .11, .035, .22, q * .3, 1.46, .02, 20, [Math.PI / 2, 0, 0]); } cyl(cab, mat('glow', 0xffa62e), .06, .07, .11, 0, 1.44, -.1, 16);
  // 짐칸
  part(body, blue, 1.7, .07, 2.55, 0, .68, -.72, .01);
  for (const q of [-1, 1]) { part(body, blue, .05, .36, 2.55, q * .83, .88, -.72, .015); for (let i = 0; i < 6; i++) part(body, blue, .03, .3, .05, q * .86, .88, -1.86 + i * .455);
    const sign = new T.Mesh(new T.PlaneGeometry(1.7, .27), mat('lam', 0xffffff, paint('truck-sign', (c, r, S) => { c.save(); c.scale(1, 1.7 / .27); const h = S * .27 / 1.7; c.fillStyle = '#fff4d6'; c.fillRect(0, 0, S, h); c.fillStyle = '#c8392b'; c.fillRect(0, 0, S, 7); c.fillRect(0, h - 7, S, 7); c.font = '900 50px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#1f4f86'; c.fillText('여름철 방역 소독차', S / 2, h * .54, 480); c.restore(); }, { grain: 5 })));
    sign.position.set(q * .893, .88, -.72); sign.rotation.y = q * Math.PI / 2; body.add(sign); part(body, lam(0xfff4d6), .012, .29, 1.72, q * .884, .88, -.72); }
  part(body, blue, 1.7, .36, .05, 0, .88, .53);
  // 약통과 연막기
  for (const q of [-1, 1]) { cyl(body, mat('plastic', 0xe58a2e), .27, .27, .78, q * .38, 1.1, -.12, 24); for (const y of [.86, 1.1, 1.34]) cyl(body, mat('plastic', 0xc46f1d), .283, .283, .035, q * .38, y, -.12, 24); cyl(body, lam(DARK), .05, .05, .04, q * .38, 1.51, -.05, 12); }
  part(body, mat('metal', 0x8d9498), .74, .5, .6, 0, .97, -1.1, .04); part(body, lam(0xc8392b), .4, .16, .02, 0, 1.05, -.79); cyl(body, mat('metal', STEEL), .13, .13, .95, 0, 1.34, -1.5, 20, [Math.PI / 2 - .12, 0, 0]);
  cyl(body, lam(DARK), .19, .13, .34, 0, 1.28, -2.08, 24, [-Math.PI / 2 - .12, 0, 0]); cyl(body, mat('glow', 0xf4f7f4), .15, .15, .02, 0, 1.26, -2.2, 20, [Math.PI / 2 - .12, 0, 0]);
  part(body, mat('metal', STEEL), 1.5, .1, .08, 0, .5, -2.05, .02); for (const q of [-1, 1]) part(body, mat('glow', 0xd8332a), .16, .09, .03, q * .62, .62, -2.02);
  // 흙받이·바퀴
  const wheels = [];
  for (const z of [1.3, -1.25]) for (const q of [-1, 1]) {
    part(body, lam(DARK), .1, .1, .84, q * .8, .73, z, .02);
    const w = new T.Group(); w.position.set(q * .72, .34, z); g.add(w); wheels.push(w);
    cyl(w, lam(0x1d1c1c), .34, .34, .22, 0, 0, 0, 24, [0, 0, Math.PI / 2]); cyl(w, mat('metal', 0xd9d6cc), .17, .17, .235, 0, 0, 0, 18, [0, 0, Math.PI / 2]);
    for (let i = 0; i < 5; i++) part(w, lam(DARK), .24, .035, .035, 0, Math.cos(i * 1.257) * .1, Math.sin(i * 1.257) * .1); bakeStatic(w);
  }
  bakeStatic(body); g.visible = false;
  return { g, body, wheels };
}

const COUNT = 54;
export function makeSmoke(scene) {
  const map = paint('spray-smoke', (c, r, S) => { c.clearRect(0, 0, S, S); for (let i = 0; i < 26; i++) { const a = r() * 7, d = r() * S * .21, x = S / 2 + Math.cos(a) * d, y = S / 2 + Math.sin(a) * d, k = S * (.13 + r() * .13), f = c.createRadialGradient(x, y, 0, x, y, k); f.addColorStop(0, `rgba(255,255,255,${.18 + r() * .3})`); f.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = f; c.fillRect(0, 0, S, S); } }, { grain: 0, size: 128 });
  const puffs = Array.from({ length: COUNT }, () => { const s = new T.Sprite(new T.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; s.renderOrder = 3; scene.add(s); return { s, age: 9, life: 1 }; });
  let i = 0, acc = 0;
  function emit(x, y, z, spread = .3) {
    const p = puffs[i = (i + 1) % COUNT], q = () => Math.random() * 2 - 1;
    p.age = 0; p.life = 4.6 + Math.random() * 1.6; p.s.position.set(x + q() * spread, y + q() * spread * .5, z + q() * spread); p.vx = q() * .5; p.vz = q() * .55; p.vy = .1 + Math.random() * .16; p.tone = .84 + Math.random() * .16; p.big = 2.3 + Math.random() * 1.3; p.s.material.rotation = Math.random() * 7;
  }
  return {
    // 뿜는 곳(없으면 null) · 반환: 눈앞의 짙은 정도 0~1
    step(dt, src, eye, light = 1) {
      if (src) for (acc += dt; acc > .1; acc -= .1) emit(src.x, src.y, src.z, src.spread); else acc = 0;
      let thick = 0;
      for (const p of puffs) {
        const on = (p.age += dt) < p.life; p.s.visible = on; if (!on) continue;
        const k = p.age / p.life; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt; p.s.material.rotation += p.vx * dt * .5;
        p.s.scale.setScalar(.5 + (p.big - .5) * Math.min(1, k * 2.4) ** .6);
        const d = p.s.position.distanceTo(eye), a = Math.min(1, p.age * 5) * (1 - k) ** .8; p.s.material.opacity = .5 * a * Math.min(1, Math.max(0, d - .5) / 1.2); p.s.material.color.setScalar(light * p.tone);
        thick += a * Math.max(0, 1 - d / 2.4);
      }
      return Math.min(1, thick * .55);
    },
    clear() { for (const p of puffs) { p.age = 9; p.s.visible = false; } },
  };
}
