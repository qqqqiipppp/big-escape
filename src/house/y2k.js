// 2000년대 초반 미국 가정집 물건 4개 (앞면이 +z, 실제 크기 m): 가족 컴퓨터 · 시리얼 상자 · CD 플레이어 · 비디오테이프
// 상표·그림은 모두 지어낸 것. 각 모형은 group.userData.play()로 정답 뒤 움직임을 시작하고 tick(dt)로 움직임
import * as T from 'three';
import { mat, part, cyl, paint, woodTex, contact, bakeStatic } from '../art/kit.js';

const lam = (c, map) => mat('lam', c, map), plas = c => mat('plastic', c), metal = c => mat('metal', c), wood = c => lam(0xffffff, woodTex(c));
const BEIGE = 0xd9d2bd, PUTTY = 0xb7af98, DARK = 0x24262b, INK = '#2b2140';
const type = (c, text, x, y, px, fill, max, font = 'sans-serif') => { c.font = `900 ${px}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(text, x, y, max); };
// 비율이 다른 그림판: draw(c, 가로 512, 세로)
const art = (id, w, h, draw, size = 512) => paint('y2k-' + id, (c, r, S) => { c.save(); c.scale(S / 512, S / 512 * w / h); draw(c, 512, 512 * h / w, r); c.restore(); }, { grain: 5, size });
const plate = (g, id, w, h, x, y, z, draw, rot, size) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), lam(0xffffff, art(id, w, h, draw, size))); m.position.set(x, y, z); if (rot) m.rotation.set(...rot); g.add(m); return m; };
const wire = (g, r, c, ...p) => g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a => new T.Vector3(...a))), 28, r, 6), lam(c)));
const star = (c, x, y, r, n = 5, k = .45) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r * k : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };

// ---------- 가족 컴퓨터 (책상 1.3 × 0.52, 본체는 바닥) ----------
const DESK = .62;
function computer() {
  const g = new T.Group(), s = new T.Group(), oak = wood(0xc08a50), edge = wood(0x96632f); g.add(s);
  contact(s, 1.4, .7, 0, 0, 0, .8);
  part(s, oak, 1.3, .03, .52, 0, DESK - .015, 0, .008); part(s, edge, 1.31, .034, .012, 0, DESK - .015, .262);
  for (const q of [-1, 1]) part(s, oak, .028, DESK - .03, .48, q * .625, (DESK - .03) / 2, 0); part(s, oak, 1.24, .26, .016, 0, DESK - .16, -.24);
  part(s, edge, .66, .018, .3, -.1, DESK - .1, .06); // 자판 받침
  // 뚱뚱한 모니터
  const m = new T.Group(); m.position.set(-.1, DESK, -.02); m.rotation.y = .06; s.add(m);
  cyl(m, plas(PUTTY), .12, .14, .025, 0, .0125, 0, 28); cyl(m, plas(PUTTY), .06, .08, .035, 0, .04, 0, 20);
  part(m, plas(BEIGE), .43, .39, .15, 0, .255, .11, .022);
  const back = new T.Mesh(new T.CylinderGeometry(.17, .285, .27, 4, 1), plas(BEIGE)); back.rotation.set(-Math.PI / 2, 0, 0); back.geometry.rotateY(Math.PI / 4); back.position.set(0, .255, -.09); back.scale.set(1, 1, .9); m.add(back);
  for (let i = 0; i < 6; i++) part(m, plas(0x8d8672), .2, .004, .012, 0, .43, .02 - i * .03);
  part(m, plas(0x3a3b3d), .355, .275, .008, 0, .275, .184, .006); part(m, plas(PUTTY), .4, .004, .006, 0, .105, .186);
  for (let i = 0; i < 4; i++) cyl(m, plas(PUTTY), .006, .006, .008, .06 + i * .024, .085, .188, 10, [Math.PI / 2, 0, 0]); part(m, mat('glow', 0x6cff7a), .009, .009, .004, .165, .085, .187);
  plate(m, 'badge', .09, .02, -.13, .085, .1865, (c, w, h) => { c.fillStyle = '#d9d2bd'; c.fillRect(0, 0, w, h); type(c, 'HomeStar', w / 2, h * .55, 92, '#5d5745', 480); }, null, 128);
  // 화면: 전화선 접속 창 → 정답 뒤 축하 창
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 384; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace;
  const geo = new T.PlaneGeometry(.33, .25, 10, 8), v = geo.attributes.position; for (let i = 0; i < v.count; i++) v.setZ(i, .012 * (1 - (v.getX(i) / .165) ** 2) * (1 - (v.getY(i) / .125) ** 2)); // 볼록한 유리
  const screen = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex })); screen.position.set(0, .275, .1885); m.add(screen);
  let t = 0, won = false, drawn = -1;
  function paintScreen() {
    const c = cv.getContext('2d'), sky = c.createLinearGradient(0, 0, 0, 384); sky.addColorStop(0, '#3f8fd8'); sky.addColorStop(1, '#bfe4f4'); c.fillStyle = sky; c.fillRect(0, 0, 512, 384);
    c.fillStyle = '#ffffffb0'; for (const [x, y, r] of [[80, 70, 26], [112, 60, 34], [148, 72, 24], [390, 100, 22], [420, 90, 30], [452, 102, 20]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.fillStyle = '#58a845'; c.beginPath(); c.moveTo(0, 384); c.lineTo(0, 300); c.quadraticCurveTo(160, 230, 330, 300); c.quadraticCurveTo(430, 340, 512, 290); c.lineTo(512, 384); c.fill();
    [['#f3c64b', '내 파일'], ['#e86f5a', '그림판'], ['#7a68c8', '게임']].forEach(([k, n], i) => { c.fillStyle = k; c.beginPath(); c.roundRect(22, 24 + i * 84, 46, 40, 8); c.fill(); c.fillStyle = '#fff8'; c.fillRect(28, 30 + i * 84, 34, 9); c.font = 'bold 17px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(n, 45, 84 + i * 84); });
    c.fillStyle = '#0004'; c.fillRect(124, 92, 332, 206); c.fillStyle = '#ece7d8'; c.fillRect(116, 84, 332, 206); c.fillStyle = won ? '#2f9d63' : '#2c5aa8'; c.fillRect(116, 84, 332, 36);
    c.textAlign = 'left'; c.font = 'bold 21px sans-serif'; c.fillStyle = '#fff'; c.fillText(won ? '접속 완료!' : '전화선으로 접속 중…', 130, 109); c.fillStyle = '#d9563f'; c.fillRect(416, 91, 24, 22); c.fillStyle = '#fff'; c.fillText('×', 422, 109);
    if (won) { star(c, 282, 196, 62); c.fillStyle = '#ffce3d'; c.fill(); c.lineWidth = 6; c.strokeStyle = '#c98a12'; c.stroke(); type(c, '정답이에요!', 282, 272, 28, '#24603f'); }
    else {
      const k = Math.floor(t * 3) % 6; c.fillStyle = '#3b3a42'; c.fillRect(144, 150, 62, 46); c.fillRect(360, 150, 62, 46); c.fillStyle = '#7fd0ff'; c.fillRect(150, 156, 50, 32); c.fillStyle = '#ffd45a'; c.beginPath(); c.arc(391, 172, 16, 0, 7); c.fill();
      for (let i = 0; i < 6; i++) { c.fillStyle = i === k ? '#d9563f' : '#b9b3a2'; c.beginPath(); c.arc(224 + i * 24, 173, 7, 0, 7); c.fill(); }
      c.fillStyle = '#fff'; c.fillRect(144, 220, 278, 24); c.fillStyle = '#2c5aa8'; for (let i = 0; i < 4 + k; i++) c.fillRect(148 + i * 27, 224, 22, 16); type(c, '삐— 삐이익— 치이이—', 282, 268, 20, '#4a463c');
    }
    c.fillStyle = '#2b4f8f'; c.fillRect(0, 352, 512, 32); c.fillStyle = '#58a845'; c.beginPath(); c.roundRect(4, 355, 92, 26, 10); c.fill(); type(c, '시작', 50, 370, 18, '#fff'); type(c, '오후 4:12', 458, 370, 16, '#fff');
    c.fillStyle = '#0000001c'; for (let y = 0; y < 384; y += 4) c.fillRect(0, y, 512, 1); tex.needsUpdate = true;
  }
  // 자판·마우스·스피커·CD·메모
  const k = new T.Group(); k.position.set(-.13, DESK - .09, .1); s.add(k); part(k, plas(BEIGE), .42, .022, .15, 0, .011, 0, .008);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 14; i++) if (r < 4 || i < 3 || i > 9) part(k, plas(r === 0 || i === 13 ? PUTTY : 0xf0ead9), .023, .01, .02, -.183 + i * .0265, .026, -.052 + r * .0255); part(k, plas(0xf0ead9), .18, .01, .02, -.005, .026, .05);
  part(s, plas(0x2f6f8f), .2, .005, .17, .4, DESK + .003, .12); const mouse = new T.Mesh(new T.SphereGeometry(1, 18, 10, 0, 7, 0, Math.PI / 2), plas(BEIGE)); mouse.scale.set(.03, .03, .05); mouse.position.set(.4, DESK + .005, .12); s.add(mouse); part(s, plas(0x7c766a), .002, .002, .035, .4, DESK + .034, .095);
  wire(s, .0025, PUTTY, [.4, DESK + .015, .07], [.36, DESK + .006, -.02], [.44, DESK + .006, -.12], [.36, DESK + .006, -.24]);
  for (const x of [-.44, .24]) { const a = new T.Group(); a.position.set(x, DESK, -.02); a.rotation.y = x < 0 ? .25 : -.2; s.add(a); part(a, plas(BEIGE), .085, .2, .1, 0, .1, 0, .015); cyl(a, plas(0x4a4c50), .032, .032, .006, 0, .075, .05, 22, [Math.PI / 2, 0, 0]); cyl(a, plas(0x4a4c50), .018, .018, .006, 0, .15, .05, 18, [Math.PI / 2, 0, 0]); }
  for (let i = 0; i < 6; i++) part(s, plas([0xd95f4a, 0x3f8fc0, 0xe8b53a, 0x5fa85a, 0x8b63b5, 0xd8d4c8][i]), .125, .01, .14, .47, DESK + .006 + i * .0105, -.14, .003, [0, i * .12, 0]);
  [['#fff06a', '숙제\n먼저!', -.265, .33], ['#ffa7bb', '전화\n쓰지 마', .105, .4]].forEach(([bg, tx, x, y], i) => plate(m, 'note' + i, .055, .055, x + (i ? .1 : .06), y + .03, .1895, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); tx.split('\n').forEach((l, j) => type(c, l, w / 2, h * (.33 + j * .36), 150, '#40351f', 470)); }, [0, 0, i ? -.1 : .08], 128));
  // 바닥의 본체: 아이 키만 한 전원 단추
  const b = new T.Group(); b.position.set(.38, 0, .1); s.add(b);
  part(b, plas(BEIGE), .2, .44, .42, 0, .225, 0, .014); for (const x of [-.07, .07]) part(b, plas(PUTTY), .04, .012, .38, x, .006, 0);
  part(b, plas(0xe6e0cd), .19, .43, .012, 0, .225, .212, .008); for (let i = 0; i < 2; i++) { part(b, plas(PUTTY), .15, .043, .006, 0, .4 - i * .052, .219, .004); part(b, plas(0x8a836f), .022, .006, .006, .05, .388 - i * .052, .223); } part(b, plas(PUTTY), .1, .026, .006, 0, .292, .219, .003); part(b, lam(DARK), .085, .004, .004, 0, .294, .2225);
  cyl(b, metal(0xaeb2b5), .036, .036, .01, 0, .16, .218, 28, [Math.PI / 2, 0, 0]); cyl(b, plas(0x3f9b6f), .027, .029, .014, 0, .16, .223, 28, [Math.PI / 2, 0, 0]); const ring = new T.Mesh(new T.TorusGeometry(.0105, .0022, 6, 20, 4.9), mat('glow', 0xffffff)); ring.rotation.z = 2.27; ring.position.set(0, .159, .2305); b.add(ring); part(b, mat('glow', 0xffffff), .004, .012, .002, 0, .168, .2305);
  for (const [x, c] of [[-.012, 0x6cff7a], [.012, 0xffb03a]]) part(b, mat('glow', c), .008, .005, .003, x, .112, .219); for (let i = 0; i < 7; i++) part(b, plas(0x8a836f), .13, .004, .005, 0, .035 + i * .0085, .2185);
  wire(s, .005, DARK, [.38, .3, -.12], [.3, .1, -.23], [.05, .03, -.2], [-.3, .012, -.24], [-.5, .012, -.2]); wire(s, .003, 0xd9d2bd, [.34, .2, -.12], [.2, .012, -.1], [.0, .012, .02], [-.35, .012, -.05], [-.58, .012, -.22]);
  bakeStatic(s, o => o === screen || o.material?.transparent);
  g.userData = { play() { won = true; drawn = -1; }, tick(dt) { t += dt; const k = won ? 99 : Math.floor(t * 3) % 6; if (k !== drawn) { drawn = k; paintScreen(); } } }; paintScreen();
  return g;
}

// ---------- 시리얼 상자 (0.25 × 0.37 × 0.085) ----------
function cereal() {
  const g = new T.Group(), s = new T.Group(), W = .25, H = .37, D = .085, r = Math.random; g.add(s);
  contact(s, .5, .35, .05, 0, .06, .7);
  part(s, lam(0x5b3fa8), W, H, D, 0, H / 2, 0, .002);
  const front = (c, w, h) => {
    const bg = c.createRadialGradient(w / 2, h * .62, 30, w / 2, h * .55, h * .7); bg.addColorStop(0, '#9b6be0'); bg.addColorStop(.6, '#5b3fa8'); bg.addColorStop(1, '#2d1e6b'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; c.fillStyle = '#ffffff12'; c.beginPath(); c.moveTo(w / 2, h * .62); c.lineTo(w / 2 + Math.cos(a) * 900, h * .62 + Math.sin(a) * 900); c.lineTo(w / 2 + Math.cos(a + .19) * 900, h * .62 + Math.sin(a + .19) * 900); c.fill(); }
    for (let i = 0; i < 26; i++) { star(c, (i * 97) % w, (i * 53) % (h * .5), 4 + i % 3 * 3, 4, .3); c.fillStyle = '#ffeaa0'; c.fill(); }
    c.save(); c.translate(w / 2, h * .17); c.rotate(-.07); c.lineJoin = 'round'; for (const [t, y, px] of [['MOON', -34, 128], ['LOOPS', 74, 128]]) { c.font = `900 ${px}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 34; c.strokeStyle = '#22134f'; c.strokeText(t, 0, y, 430); c.lineWidth = 16; c.strokeStyle = '#fff'; c.strokeText(t, 0, y, 430); const f = c.createLinearGradient(0, y - 60, 0, y + 60); f.addColorStop(0, '#ffe04d'); f.addColorStop(1, '#ff7a2e'); c.fillStyle = f; c.fillText(t, 0, y, 430); } c.restore();
    c.fillStyle = '#ffd95c'; c.beginPath(); c.arc(w / 2, h * .54, 118, 0, 7); c.fill(); c.fillStyle = '#f3b93a'; for (const [x, y, q] of [[-66, -48, 17], [70, 34, 21], [-40, 66, 13]]) { c.beginPath(); c.arc(w / 2 + x, h * .54 + y, q, 0, 7); c.fill(); } // 웃는 달
    for (const q of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(w / 2 + q * 34, h * .52, 24, 32, 0, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(w / 2 + q * 30, h * .53, 13, 0, 7); c.fill(); c.fillStyle = '#ff9a86'; c.beginPath(); c.arc(w / 2 + q * 78, h * .565, 15, 0, 7); c.fill(); }
    c.fillStyle = '#8c2540'; c.beginPath(); c.arc(w / 2, h * .575, 38, 0, Math.PI); c.fill(); c.fillStyle = '#ff8ca0'; c.beginPath(); c.arc(w / 2, h * .575 + 30, 16, Math.PI, 0); c.fill();
    c.fillStyle = '#f7f4ea'; c.beginPath(); c.ellipse(w / 2, h * .8, 205, 62, 0, 0, 7); c.fill(); c.fillStyle = '#35b7c4'; c.beginPath(); c.moveTo(w / 2 - 205, h * .8); c.quadraticCurveTo(w / 2, h * 1.16, w / 2 + 205, h * .8); c.fill(); c.fillStyle = '#fffdf5'; c.beginPath(); c.ellipse(w / 2, h * .795, 188, 50, 0, 0, 7); c.fill();
    for (let i = 0; i < 30; i++) { const a = i * 2.4, q = Math.sqrt(i / 30), x = w / 2 + Math.cos(a) * q * 160, y = h * .79 + Math.sin(a) * q * 36; c.lineWidth = 11; c.strokeStyle = ['#ff5f6d', '#ffb62e', '#5fc46a', '#4aa8f0', '#b56be8'][i % 5]; c.beginPath(); c.ellipse(x, y, 17, 12, a, 0, 7); c.stroke(); }
    c.save(); c.translate(w * .84, h * .415); c.rotate(.2); c.scale(.8, .8); star(c, 0, 0, 92, 12, .8); c.fillStyle = '#e8362e'; c.fill(); type(c, 'FREE', 0, -20, 48, '#fff'); type(c, 'TOY INSIDE!', 0, 22, 27, '#ffe04d', 130); c.restore(); type(c, 'NET WT 14 OZ (396g)', w / 2, h - 18, 21, '#d9ccff');
  };
  plate(s, 'cereal', W, H, 0, H / 2, D / 2 + .0008, front, null, 1024); plate(s, 'cereal', W, H, 0, H / 2, -D / 2 - .0008, front, [0, Math.PI, 0], 1024);
  for (const q of [-1, 1]) plate(s, 'facts', D, H, q * (W / 2 + .0008), H / 2, 0, (c, w, h) => { c.fillStyle = '#4a328f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fffdf5'; c.fillRect(50, 260, w - 100, 1250); type(c, 'Nutrition', w / 2, 340, 88, '#111', 380); type(c, 'Facts', w / 2, 440, 100, '#111', 380); c.fillStyle = '#111'; for (let i = 0; i < 13; i++) { c.fillRect(80, 530 + i * 70, w - 160, i % 4 ? 5 : 16); c.fillRect(80, 556 + i * 70, 170 + (i * 47) % 90, 20); c.fillRect(w - 150, 556 + i * 70, 62, 20); } for (let i = 0; i < 26; i++) c.fillRect(90 + i * 13, 1660, 3 + (i * 7) % 8, 200); }, [0, q * Math.PI / 2, 0]);
  // 열린 윗날개
  part(s, lam(0xb9a88c), W, .002, .045, 0, H + .014, D / 2 + .012, .001, [-.7, 0, 0]); part(s, lam(0xb9a88c), W, .002, .045, 0, H + .02, -D / 2 - .004, .001, [1.1, 0, 0]);
  const colors = [0xff5f6d, 0xffb62e, 0x5fc46a, 0x4aa8f0, 0xb56be8], loop = new T.TorusGeometry(.0085, .0042, 8, 16);
  for (let i = 0; i < 46; i++) { const a = r() * 7, d = .05 + r() * .19, m = new T.Mesh(loop, plas(colors[i % 5])); m.position.set(.12 + Math.cos(a) * d, .0045 + (i < 6 ? .006 : 0), .13 + Math.sin(a) * d * .55); m.rotation.set(Math.PI / 2 + (i < 6 ? .5 : 0), 0, r() * 3); s.add(m); }
  bakeStatic(s, o => o.material?.transparent);
  // 사은품: 태엽 우주선이 굴러 나옴
  const toy = new T.Group(), hull = new T.Group(); toy.add(hull); g.add(toy);
  hull.add(new T.Mesh(new T.LatheGeometry([[0, .062], [.012, .052], [.021, .034], [.0235, .012], [.02, -.018], [.013, -.032], [0, -.032]].map(p => new T.Vector2(...p)), 24), plas(0xe9e6dc)));
  cyl(hull, plas(0xe8463a), .0242, .0242, .008, 0, .008, 0, 24); cyl(hull, plas(0x3f8fd8), .0095, .0095, .006, 0, .028, .021, 18, [Math.PI / 2 - .2, 0, 0]); for (let i = 0; i < 3; i++) { const f = part(hull, plas(0xe8463a), .004, .03, .024, Math.sin(i * 2.09) * .027, -.022, Math.cos(i * 2.09) * .027, .001); f.rotation.y = i * 2.09; } cyl(hull, mat('glow', 0xffb03a), .009, .002, .02, 0, -.042, 0, 14); hull.position.y = .05; toy.visible = false;
  let t = -1;
  g.userData = { play() { t = 0; toy.visible = true; }, tick(dt) { if (t < 0 || t > 4) return; t += dt; const k = Math.min(1, t / 1.5), e = 1 - (1 - k) ** 3; toy.position.set(-.02 - .1 * e, Math.abs(Math.sin(Math.min(1, t / 1.5) * Math.PI * 3)) * .11 * (1 - k) + (1 - Math.min(1, t * 4)) * .3, .05 + .15 * e); hull.rotation.z = (1 - e) * 9; toy.rotation.y = e * 6.6; } };
  return g;
}

// ---------- CD 플레이어 (0.5 × 0.21 × 0.2) ----------
const discTex = () => paint('y2k-disc', (c, r, S) => { const f = c.createConicGradient(.4, S / 2, S / 2); ['#e9f3ff', '#ffd6e6', '#fff3b8', '#c9f7d4', '#bfe4ff', '#e2cfff', '#f4f6fa', '#c8ccd6', '#e9f3ff'].forEach((k, i) => f.addColorStop(i / 8, k)); c.fillStyle = f; c.fillRect(0, 0, S, S); c.strokeStyle = '#ffffff40'; for (let i = 30; i < S / 2; i += 7) { c.beginPath(); c.arc(S / 2, S / 2, i, 0, 7); c.stroke(); } c.fillStyle = '#f7f7f7'; c.beginPath(); c.arc(S / 2, S / 2, S * .16, 0, 7); c.fill(); c.fillStyle = '#4b4e58'; c.beginPath(); c.arc(S / 2, S / 2, S * .06, 0, 7); c.fill(); }, { grain: 0, size: 256 });
const disc = () => new T.Mesh(new T.CircleGeometry(.06, 40), new T.MeshPhongMaterial({ map: discTex(), shininess: 90, specular: 0x888888, side: T.DoubleSide }));
function boombox() {
  const g = new T.Group(), s = new T.Group(), silver = metal(0xc3c8cf), blue = plas(0x2f63b8); g.add(s); contact(s, .62, .3, 0, 0, .02, .8);
  const body = new T.Mesh(new T.CapsuleGeometry(.088, .32, 8, 28), silver); body.rotation.z = Math.PI / 2; body.scale.set(1.12, 1, 1); body.position.y = .105; s.add(body); part(s, plas(0x3a3d45), .4, .02, .13, 0, .01, 0, .006);
  const cones = []; for (const q of [-1, 1]) { const a = new T.Group(); a.position.set(q * .158, .105, .055); s.add(a); const R = [Math.PI / 2, 0, 0];
    cyl(a, blue, .083, .088, .05, 0, 0, .008, 36, R); cyl(a, plas(0x1d1f25), .072, .072, .006, 0, 0, .034, 36, R); const n = new T.Group(); n.position.z = .036; a.add(n); cones.push(n); cyl(n, plas(0x3b3f49), .058, .03, .014, 0, 0, -.004, 32, R); const dome = new T.Mesh(new T.SphereGeometry(.02, 18, 10), metal(0xd6dae0)); dome.scale.z = .5; dome.position.z = .003; n.add(dome); for (const r of [.066, .046]) n.add(new T.Mesh(new T.TorusGeometry(r, .0022, 6, 40), metal(0x9aa0aa))); }
  part(s, plas(0x2a2d34), .15, .13, .05, 0, .1, .068, .016); part(s, plas(0x0f1a14), .11, .032, .005, 0, .14, .0945, .003);
  const lcd = plate(s, 'lcd', .1, .025, 0, .14, .0975, (c, w, h) => { c.fillStyle = '#8fdc6a'; c.fillRect(0, 0, w, h); type(c, 'CD  01  0:00', w / 2, h * .55, 74, '#17301a', 460, 'monospace'); }, null, 256); lcd.material = new T.MeshBasicMaterial({ map: lcd.material.map });
  for (let i = 0; i < 5; i++) part(s, plas(i === 2 ? 0xf2a93b : 0xd9dde3), .019, .014, .008, -.048 + i * .024, .104, .095, .003); cyl(s, silver, .017, .019, .014, -.032, .068, .096, 22, [Math.PI / 2, 0, 0]); cyl(s, silver, .017, .019, .014, .032, .068, .096, 22, [Math.PI / 2, 0, 0]);
  // 투명 뚜껑 안에서 도는 CD
  cyl(s, plas(0x2a2d34), .078, .082, .016, 0, .197, -.005, 36); const cd = disc(); cd.rotation.x = -Math.PI / 2; cd.position.set(0, .2068, -.005); g.add(cd); const lid = new T.Mesh(new T.SphereGeometry(.076, 28, 8, 0, 7, 0, Math.PI / 2), mat('glass', 0xbfd8f4)); lid.scale.y = .25; lid.position.set(0, .206, -.005); g.add(lid);
  const h = new T.Mesh(new T.TorusGeometry(.19, .011, 10, 40, Math.PI), silver); h.scale.set(1, .62, 1); h.position.set(0, .165, -.03); s.add(h); part(s, plas(0x3a3d45), .15, .026, .032, 0, .276, -.03, .012);
  cyl(s, metal(0xd6dae0), .003, .003, .3, .13, .3, -.07, 8, [0, 0, -.7]);
  // CD 상자와 흩어진 CD
  const cover = [['#f0573f', '#ffd35c'], ['#2f9d8f', '#f7f2df'], ['#6a4fc0', '#ff9ed0'], ['#f2b233', '#2b4f8f']];
  for (let i = 0; i < 5; i++) part(s, plas([0x2a2d34, 0xd8dbe0, 0x2a2d34, 0xf0573f, 0x2f9d8f][i]), .142, .0105, .125, .37, .0055 + i * .011, .03, .002, [0, (i % 3 - 1) * .13, 0]);
  const album = (i, x, y, z, rot) => plate(s, 'album' + i, .12, .12, x, y, z, (c, w, h) => { const [a, b] = cover[i]; c.fillStyle = a; c.fillRect(0, 0, w, h); c.fillStyle = b; if (i % 2) for (let k = 0; k < 5; k++) { c.save(); c.translate(w / 2, h * .46); c.rotate(k * .63); c.fillRect(-150, -17, 300, 34); c.restore(); } else { star(c, w / 2, h * .44, 150, 5 + i * 2, .5); c.fill(); } type(c, ['SUPER STAR', 'SPLASH', 'NIGHT BUS', 'SUNNY'][i], w / 2, h * .88, 64, b, 440); }, rot, 256);
  album(0, .37, .0566, .03, [-Math.PI / 2, 0, .13]); part(s, plas(0xd8dbe0), .142, .01, .125, -.36, .005, .1, .002, [0, .4, 0]); album(2, -.36, .0108, .1, [-Math.PI / 2, 0, .4]);
  for (const [x, z, y] of [[.23, .2, .003], [-.22, .2, .003]]) { const d = disc(); d.rotation.x = -Math.PI / 2; d.position.set(x, y, z); s.add(d); }
  bakeStatic(s, o => cones.includes(o) || o.material?.transparent); for (const n of cones) bakeStatic(n);
  let t = 99; g.userData = { play() { t = 0; }, tick(dt) { if (t > 9) return; t += dt; cd.rotation.z -= dt * 9; const k = 1 + .09 * Math.max(0, Math.sin(t * Math.PI * 2 * 2.1)) ** 3; for (const n of cones) n.scale.set(k, k, 1 + (k - 1) * 6); } };
  return g;
}

// ---------- 비디오테이프 더미 + VCR ----------
function tapes() {
  const g = new T.Group(), s = new T.Group(); g.add(s); contact(s, 1.0, .5, 0, 0, 0, .8);
  const titles = [['공룡의 밤', '#d9563f'], ['우주 버스', '#2f63b8'], ['비밀의 숲', '#3f8f56'], ['깡통 로봇', '#e09a2c'], ['바다 탐험', '#2a9aa8'], ['유령 학교', '#6a4fa8'], ['눈싸움 대장', '#5a87c8']];
  const spine = i => (c, w, h) => { const [t, k] = titles[i]; c.fillStyle = '#f7f1df'; c.fillRect(0, 0, w, h); c.fillStyle = k; c.fillRect(0, 0, 92, h); c.fillRect(w - 26, 0, 26, h); type(c, t, 285, h * .55, 60, '#2a2622', 350); type(c, 'VHS', 46, h * .55, 36, '#fff', 80); };
  function tape(x, y, z, yaw, i) {
    const a = new T.Group(); a.position.set(x, y, z); a.rotation.y = yaw; s.add(a); part(a, plas(0x1f2023), .187, .025, .103, 0, .0125, 0, .003); plate(a, 'spine' + i, .15, .019, 0, .0125, .0522, spine(i), null, 256);
    plate(a, 'face' + i, .1, .05, 0, .0256, .016, (c, w, h) => { c.fillStyle = '#f7f1df'; c.fillRect(0, 0, w, h); c.fillStyle = titles[i][1]; c.fillRect(0, 0, w, 62); type(c, titles[i][0], w / 2, 160, 84, '#2a2622', 460); }, [-Math.PI / 2, 0, 0], 256);
    for (const q of [-1, 1]) { cyl(a, plas(0xe9e6dc), .0135, .0135, .001, q * .047, .0253, -.022, 18); for (let k = 0; k < 6; k++) part(a, plas(0x1f2023), .003, .0016, .006, q * .047 + Math.cos(k * 1.047) * .009, .0255, -.022 + Math.sin(k * 1.047) * .009); }
  }
  [[0, .03], [1, -.09], [2, .06], [3, -.02], [4, .13], [5, -.05]].forEach(([i, a], k) => tape(-.3 + (k % 2) * .008, k * .0255, .05, a, i)); [[6, .5], [2, .38]].forEach(([i, a], k) => tape(-.03, k * .0255, .14, a, i));
  // 대여점 상자: 이름만 지어낸 가게
  const b = new T.Group(); b.position.set(-.05, .054, .13); b.rotation.set(0, .62, 0); s.add(b); part(b, plas(0x2a4fa0), .2, .032, .12, 0, .016, 0, .004); plate(b, 'rental', .185, .105, 0, .0325, 0, (c, w, h) => { c.fillStyle = '#2a4fa0'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(116, h * .42, 70, 0, 7); c.fill(); c.fillStyle = '#2a4fa0'; c.beginPath(); c.arc(146, h * .37, 58, 0, 7); c.fill(); type(c, 'MOVIE', 335, h * .27, 82, '#fff'); type(c, 'MOON', 335, h * .54, 92, '#ffd34a'); c.fillStyle = '#e8463a'; c.fillRect(0, h - 66, w, 66); type(c, '다 보면 되감아 주세요!', w / 2, h - 32, 40, '#fff', 470); }, [-Math.PI / 2, 0, 0]);
  // VCR
  const v = new T.Group(); v.position.set(.27, 0, -.02); v.rotation.y = -.12; s.add(v); part(v, plas(0x33353a), .4, .085, .27, 0, .052, 0, .006); part(v, metal(0xa9adb3), .402, .012, .01, 0, .088, .134); for (const q of [-1, 1]) for (const z of [-.1, .1]) cyl(v, lam(DARK), .014, .014, .012, q * .16, .006, z, 14);
  part(v, lam(0x0e0f11), .2, .03, .006, -.07, .066, .135, .002); part(v, plas(0x1f2023), .186, .024, .05, -.07, .066, .128, .003); plate(v, 'spine5', .14, .017, -.07, .066, .1535, spine(5), null, 256); part(v, lam(0x0b1512), .12, .028, .005, .115, .064, .1355, .002); for (let i = 0; i < 6; i++) part(v, metal(0xc7cbd0), .026, .01, .007, -.15 + i * .032, .03, .1375, .002); cyl(v, metal(0xc7cbd0), .012, .012, .012, .15, .031, .138, 20, [Math.PI / 2, 0, 0]);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 56; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; const lcd = new T.Mesh(new T.PlaneGeometry(.108, .0236), new T.MeshBasicMaterial({ map: tex })); lcd.position.set(.115, .064, .1385); v.add(lcd);
  for (const [k, c] of [[0, 0xe8463a], [1, 0xf2d13c], [2, 0xf4f2ea]]) wire(s, .0032, c, [.36, .05, -.16], [.44 + k * .012, .012, -.18], [.5 + k * .014, .006, -.05], [.47 + k * .02, .006, .1], [.5 + k * .022, .006, .17]);
  // 벽에 기댄 상자
  const x = new T.Group(); x.position.set(-.33, 0, -.17); s.add(x); const card = lam(0xb98a58); part(x, card, .4, .25, .012, 0, .125, .07); part(x, card, .4, .25, .012, 0, .125, -.07); for (const q of [-1, 1]) part(x, card, .012, .25, .14, q * .194, .125, 0); part(x, lam(0x8f6536), .4, .004, .13, 0, .01, 0); part(x, card, .4, .004, .09, 0, .235, .105, .001, [.75, 0, 0]); plate(x, 'garage', .32, .13, 0, .115, .0768, (c, w, h) => { c.fillStyle = '#b98a58'; c.fillRect(0, 0, w, h); type(c, 'GARAGE SALE', w / 2, h * .3, 70, '#2b211a', 480); type(c, '비디오 1개 25¢', w / 2, h * .72, 58, '#a3271b', 470); }); for (let i = 0; i < 5; i++) { const y = [6, 1, 4, 0, 3][i]; const a = new T.Group(); a.position.set(-.13 + i * .066, .17, 0); a.rotation.set(Math.PI / 2, 0, Math.PI / 2 + (i % 2 ? .05 : -.04)); x.add(a); part(a, plas(0x1f2023), .187, .025, .103, 0, 0, 0, .003); }
  bakeStatic(s, o => o === lcd || o.material?.transparent);
  let t = 0, play = 0, last = '';
  g.userData = { play() { play = 5; }, tick(dt) { t += dt; play = Math.max(0, play - dt); const text = play ? `◀◀ ${String(Math.floor(play * 1100)).padStart(4, '0')}` : t % 1 < .55 ? '12:00' : ''; if (text === last) return; last = text; const c = cv.getContext('2d'); c.fillStyle = '#0b1512'; c.fillRect(0, 0, 256, 56); type(c, text, 128, 31, 46, '#59f0c0', 240, 'monospace'); tex.needsUpdate = true; } };
  return g;
}
export const Y2K_MODELS = { computer, cereal, boombox, tapes };
