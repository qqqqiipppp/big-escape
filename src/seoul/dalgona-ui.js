// 달고나 뽑기 화면 (그리기·입력만, 규칙은 dalgona.js)
// 초록 점에서 시작 → 손을 떼지 않고 한 바퀴 → 성공이면 모양이 똑 떨어지고, 벗어나거나 손을 떼면 금이 가며 깨짐 → onEnd('win'|'lose')
import { SHAPES, outline, makeTrace, nearStart, feed, lift } from './dalgona.js';
import { makeRng } from '../maze.js';

export const TOL = .115; // 홈 반너비 (모양 반지름 기준, 태블릿에서 약 4mm)
export function createDalgonaUI({ sfx, onEnd }) {
  let root = null, cv = null, g = null, pts = null, t = null, phase = 'off', name = 'star', ptr = null, S = 1, cx = 0, cy = 0, base = null, trail = [], pen = null, shards = [], t0 = 0, raf = 0;
  const $ = s => root.querySelector(s);
  const X = x => cx + x * S, Y = y => cy + y * S;

  function build() {
    root = document.createElement('div'); root.id = 'dalgona';
    root.innerHTML = `<style>
      #dalgona{display:none;position:fixed;inset:0;z-index:8;overflow:hidden;background:#3a2315;touch-action:none;user-select:none;-webkit-user-select:none}
      #dalgona.on{display:block}
      #dalgona canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
      #dalgona .top{position:absolute;left:0;right:0;top:2.2vh;text-align:center;pointer-events:none;color:#fff3dc}
      #dalgona .top b{display:block;font-size:clamp(20px,3.9vh,31px);color:#ffd68a}
      #dalgona .top span{display:block;margin-top:.5vh;font-size:clamp(15px,2.7vh,21px)}
      #dalgona .later,#dalgona .ok{position:absolute;border:2px solid #ffc877;border-radius:14px;font-size:21px;height:60px;padding:0 24px}
      #dalgona .later{right:24px;top:24px;background:#69391d;color:#fff3dc}
      #dalgona .ok{display:none;left:50%;bottom:3vh;transform:translateX(-50%);background:#ffcb66;color:#321909;font-weight:bold;min-width:180px}
      #dalgona.end .ok{display:block} #dalgona.draw .later,#dalgona.end .later{display:none}
    </style><canvas></canvas><div class="top"><b></b><span></span></div><button class="later">나중에</button><button class="ok">확인</button>`;
    document.body.append(root);
    cv = $('canvas'); g = cv.getContext('2d');
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move);
    for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(e, up);
    for (const e of ['pointerdown', 'mousedown', 'touchstart', 'click']) root.addEventListener(e, v => v.stopPropagation());
    $('.later').addEventListener('click', () => close('later'));
    $('.ok').addEventListener('click', () => close(t.done === 'win' ? 'win' : 'lose'));
    addEventListener('resize', () => { if (phase !== 'off') { layout(); bake(); } });
  }
  const say = (a, b) => { $('.top b').textContent = a; $('.top span').textContent = b; };

  // ---------- 그림 ----------
  function layout() {
    const d = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
    cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
    cx = w / 2; cy = h * .565; S = Math.min(h * .24, w * .28);
    base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height;
    const c = base.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); table(c, w, h);
  }
  function table(c, w, h) { // 나무 좌판 · 양은 쟁반 · 설탕
    const r = makeRng(77);
    for (let y = 0, i = 0; y < h; i++) {
      const p = h / 6; c.fillStyle = ['#8a5630', '#94603a', '#7f4e2b'][i % 3]; c.fillRect(0, y, w, p);
      for (let k = 0; k < 26; k++) { c.strokeStyle = `rgba(48,24,8,${.05 + r() * .13})`; c.lineWidth = 1 + r() * 2; const yy = y + r() * p; c.beginPath(); c.moveTo(0, yy); c.bezierCurveTo(w * .3, yy + r() * 12 - 6, w * .7, yy + r() * 12 - 6, w, yy); c.stroke(); }
      c.fillStyle = '#2f190b'; c.fillRect(0, y, w, 3); y += p;
    }
    const R = S * 1.74, disk = (rad, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(cx, cy, rad, 0, 7); c.fill(); };
    c.save(); c.shadowColor = '#000a'; c.shadowBlur = 40; c.shadowOffsetY = 16; disk(R, '#9a9a94'); c.restore();
    const rim = c.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    [['#f6f5ee', 0], ['#a9a9a2', .35], ['#e9e8df', .55], ['#83837d', 1]].forEach(([k, a]) => rim.addColorStop(a, k)); disk(R, rim);
    const pan = c.createRadialGradient(cx - R * .3, cy - R * .35, R * .1, cx, cy, R * .93); pan.addColorStop(0, '#dcdbd2'); pan.addColorStop(1, '#a5a49b'); disk(R * .93, pan);
    c.strokeStyle = '#ffffff30'; for (let k = 0; k < 13; k++) { c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, R * (.3 + k * .048), 0, 7); c.stroke(); }
    for (let k = 0; k < 420; k++) { const a = r() * 7, q = R * Math.sqrt(r()) * .9; c.fillStyle = r() < .6 ? '#fffdf3' : '#d9a052'; c.fillRect(cx + Math.cos(a) * q, cy + Math.sin(a) * q, 1.5 + r() * 2, 1.5 + r() * 2); }
    const v = c.createRadialGradient(cx, cy, R * .8, cx, cy, Math.max(w, h) * .75); v.addColorStop(0, '#0000'); v.addColorStop(1, '#1a0a02c8'); c.fillStyle = v; c.fillRect(0, 0, w, h);
  }
  const RIM = 1.5;
  const edge = a => S * RIM * (1 + .012 * Math.sin(3 * a + 1) + .009 * Math.sin(7 * a));
  function rim(c) { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2; c.lineTo(cx + edge(a) * Math.cos(a), cy + edge(a) * Math.sin(a)); } c.closePath(); }
  const shape = c => { c.beginPath(); pts.forEach(([x, y]) => c.lineTo(X(x), Y(y))); c.closePath(); };
  let candy = null; // 완성된 달고나 그림 (조각낼 때도 같은 그림을 잘라 씀)
  function bake() {
    candy = document.createElement('canvas'); candy.width = cv.width; candy.height = cv.height;
    const c = candy.getContext('2d'), r = makeRng(name.length * 91 + 5), d = cv.width / innerWidth; c.setTransform(d, 0, 0, d, 0, 0);
    c.save(); c.shadowColor = '#3a1c04b0'; c.shadowBlur = 16; c.shadowOffsetY = 9; rim(c); c.fillStyle = '#9c5614'; c.fill(); c.restore();
    c.save(); c.translate(0, -S * .022); rim(c); c.clip();
    const f = c.createRadialGradient(cx - S * .4, cy - S * .5, S * .1, cx, cy, S * RIM); f.addColorStop(0, '#f2b750'); f.addColorStop(.6, '#dd9331'); f.addColorStop(.9, '#c5761f'); f.addColorStop(1, '#a65a13');
    c.fillStyle = f; c.fillRect(0, 0, innerWidth, innerHeight);
    for (let i = 0; i < 520; i++) { // 부풀며 생긴 기포
      const a = r() * 7, q = S * RIM * Math.sqrt(r()), x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q, k = 1 + r() ** 4 * S * .032;
      c.fillStyle = '#9b561855'; c.beginPath(); c.arc(x, y, k, 0, 7); c.fill(); c.fillStyle = '#ffdf9a70'; c.beginPath(); c.arc(x + k * .3, y + k * .4, k * .6, 0, 7); c.fill();
    }
    c.lineWidth = S * .05; c.strokeStyle = '#ffe0a055'; c.beginPath(); c.arc(cx, cy, S * 1.4, 3.4, 4.9); c.stroke(); // 가장자리 윤기
    c.lineJoin = c.lineCap = 'round'; // 틀로 눌린 홈: 빛 받는 쪽 → 어두운 골
    c.save(); c.translate(S * .012, S * .016); shape(c); c.lineWidth = TOL * 2 * S + 2; c.strokeStyle = '#ffe3a285'; c.stroke(); c.restore();
    shape(c); c.lineWidth = TOL * 2 * S; c.strokeStyle = '#b26a1e'; c.stroke();
    c.save(); c.translate(-S * .008, -S * .01); shape(c); c.lineWidth = TOL * 1.3 * S; c.strokeStyle = '#9a5512'; c.stroke(); c.restore();
    shape(c); c.lineWidth = 2; c.setLineDash([7, 8]); c.strokeStyle = '#5d2f08'; c.stroke();
    c.restore();
  }
  function needle(x, y) {
    g.save(); g.translate(x, y); g.rotate(.62); g.lineCap = 'round';
    g.strokeStyle = '#0005'; g.lineWidth = 5; g.beginPath(); g.moveTo(5, -2); g.lineTo(15, -128); g.stroke();
    const m = g.createLinearGradient(-3, 0, 3, 0); m.addColorStop(0, '#6e7278'); m.addColorStop(.5, '#fbfcff'); m.addColorStop(1, '#7c8087');
    g.fillStyle = m; g.beginPath(); g.moveTo(0, 0); g.lineTo(3.2, -30); g.lineTo(3.2, -132); g.arc(0, -132, 3.2, 0, Math.PI, true); g.lineTo(-3.2, -30); g.closePath(); g.fill();
    g.fillStyle = '#d2392c'; g.beginPath(); g.arc(0, -142, 13, 0, 7); g.fill(); g.fillStyle = '#ff9d8c'; g.beginPath(); g.arc(-4, -147, 4, 0, 7); g.fill();
    g.restore();
  }
  function draw() {
    const now = performance.now(), age = (now - t0) / 1000;
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(base, 0, 0);
    const d = cv.width / innerWidth; g.setTransform(d, 0, 0, d, 0, 0);
    if (phase === 'end') return t.done === 'win' ? drawWin(age) : drawBreak(age);
    g.drawImage(candy, 0, 0, innerWidth, innerHeight);
    if (trail.length > 1) { // 긁은 자국
      g.lineJoin = g.lineCap = 'round'; g.beginPath(); trail.forEach(([x, y]) => g.lineTo(X(x), Y(y)));
      g.lineWidth = S * .055; g.strokeStyle = '#fff0c2'; g.stroke(); g.lineWidth = S * .03; g.strokeStyle = '#5a2b06'; g.stroke();
    }
    const [sx, sy] = pts[0];
    if (phase === 'ready') {
      const k = 1 + .22 * Math.sin(now / 190); g.fillStyle = '#35c98a55'; g.beginPath(); g.arc(X(sx), Y(sy), S * .15 * k, 0, 7); g.fill();
      g.fillStyle = '#1f9d68'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(X(sx), Y(sy), S * .075, 0, 7); g.fill(); g.stroke();
      needle(X(sx) + 4 * k, Y(sy) - 6 * k);
    } else if (t.best > 40) { g.fillStyle = '#1f9d68'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(X(sx), Y(sy), S * .06, 0, 7); g.fill(); g.stroke(); } // 도착점
    if (pen) needle(...pen);
  }
  const image = () => g.drawImage(candy, 0, 0, innerWidth, innerHeight);
  function drawWin(age) {
    const k = Math.min(1, age / .7), e = 1 - (1 - k) ** 3;
    g.save(); g.globalAlpha = 1 - e * .75; g.translate(0, e * S * .1); g.beginPath(); g.rect(0, 0, innerWidth, innerHeight); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); g.clip('evenodd'); image(); g.restore();
    const glow = g.createRadialGradient(cx, cy, S * .3, cx, cy, S * 1.7); glow.addColorStop(0, `rgba(255,232,150,${.75 * e})`); glow.addColorStop(1, 'rgba(255,232,150,0)'); g.fillStyle = glow; g.fillRect(0, 0, innerWidth, innerHeight);
    for (let i = 0; i < 26; i++) { // 반짝이
      const a = i * 2.4, q = S * (.9 + (i % 5) * .2) * e * 1.15, z = S * .05 * (1 + (i % 3)) * (1 - .35 * Math.abs(Math.sin(age * 3 + i)));
      g.save(); g.translate(cx + Math.cos(a) * q, cy + Math.sin(a) * q); g.rotate(a + age); g.fillStyle = ['#fff6cf', '#ffd35c', '#ff9e7a'][i % 3]; g.beginPath(); for (let j = 0; j < 8; j++) { const b = j * Math.PI / 4, w = j % 2 ? z * .28 : z; g.lineTo(Math.cos(b) * w, Math.sin(b) * w); } g.fill(); g.restore();
    }
    g.save(); g.translate(cx, cy); g.scale(1 + .16 * e, 1 + .16 * e); g.rotate(Math.sin(age * 2.2) * .05 * e); g.translate(-cx, -cy - e * S * .06);
    g.save(); g.shadowColor = '#5a2b0699'; g.shadowBlur = 24; g.shadowOffsetY = 14; shape(g); g.fillStyle = '#a65a13'; g.fill(); g.restore();
    shape(g); g.save(); g.clip(); image(); g.restore(); g.lineJoin = 'round'; g.lineWidth = S * .03; g.strokeStyle = '#ffe9b4'; g.stroke(); g.restore();
  }
  function shatter() { // 실패한 자리에서 뻗는 금
    const [x0, y0] = pen || [cx, cy], r = makeRng(Math.round(x0 * 7 + y0) || 1), n = 9;
    const a = Array.from({ length: n }, (_, i) => (i + r() * .6) / n * Math.PI * 2);
    shards = a.map((v, i) => {
      const w = i + 1 < n ? a[i + 1] : a[0] + Math.PI * 2, m = (v + w) / 2;
      const jag = k => [[.25, .07], [.55, -.08], [.95, .06], [3.6, 0]].map(([q, o]) => [x0 + Math.cos(k + o) * q * S, y0 + Math.sin(k + o) * q * S]);
      return { p: [[x0, y0], ...jag(v), ...jag(w).reverse()], m, turn: r() - .5, far: .12 + r() * .16 };
    });
  }
  function drawBreak(age) {
    const e = 1 - (1 - Math.min(1, age / .55)) ** 3, shake = age < .25 ? Math.sin(age * 90) * 7 * (1 - age * 4) : 0;
    for (const s of shards) {
      g.save(); g.translate(shake + Math.cos(s.m) * s.far * S * e, Math.sin(s.m) * s.far * S * e); g.translate(cx, cy); g.rotate(s.turn * .16 * e); g.translate(-cx, -cy);
      g.beginPath(); s.p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.clip(); image(); g.save(); rim(g); g.clip(); g.beginPath(); s.p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.lineWidth = 5; g.strokeStyle = '#6b360a'; g.stroke(); g.restore(); g.restore();
    }
  }
  function loop() { draw(); raf = phase === 'off' ? 0 : requestAnimationFrame(loop); }

  // ---------- 입력 ----------
  const local = e => [(e.clientX - cx) / S, (e.clientY - cy) / S];
  function down(e) {
    if (phase !== 'ready' || ptr != null) return;
    const [x, y] = local(e);
    if (!nearStart(pts, x, y, .2)) return say(`${SHAPES[name]} 모양 달고나`, '초록 점에 손을 대고 시작해요!');
    ptr = e.pointerId; try { cv.setPointerCapture(ptr); } catch { /* 합성 입력 */ }
    phase = 'draw'; root.className = 'on draw'; t = makeTrace(pts, TOL); trail = [pts[0]]; pen = [e.clientX, e.clientY];
    say('살살… 천천히…', '손을 떼지 말고 홈을 따라 초록 점까지 돌아와요.');
  }
  function move(e) {
    if (phase !== 'draw' || e.pointerId !== ptr) return;
    for (const v of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const [x, y] = local(v); pen = [v.clientX, v.clientY]; trail.push([x, y]); sfx.scratch();
      if (trail.length < 14 && !t.dir && nearStart(pts, x, y, .2)) { t.at = [x, y]; continue; } // 처음 점 위에서 손끝을 맞추는 동안은 봐줌
      if (feed(t, x, y)) return finish();
    }
  }
  function up(e) { if (phase === 'draw' && e.pointerId === ptr) { lift(t); finish(); } }
  function finish() {
    phase = 'end'; ptr = null; t0 = performance.now(); root.className = 'on end';
    if (t.done === 'win') { sfx.dalgonaWin(); say('성공!', `${SHAPES[name]} 모양을 깨끗하게 뽑았어요!`); }
    else { shatter(); sfx.crack(); say('빠직!', t.done === 'lift' ? '손을 떼는 바람에 달고나가 깨졌어요.' : '홈을 벗어나서 달고나가 깨졌어요.'); }
    pen = null;
  }
  function open(kind) {
    if (!root) build();
    name = kind; pts = outline(name); t = makeTrace(pts, TOL); trail = []; pen = null; ptr = null; phase = 'ready'; root.className = 'on';
    layout(); bake(); say(`${SHAPES[name]} 모양 달고나`, '초록 점에서 시작해 손을 떼지 말고 한 번에 따라 그려요!');
    cancelAnimationFrame(raf); loop();
  }
  function close(r) { phase = 'off'; root.className = ''; cancelAnimationFrame(raf); onEnd(r); }
  return { open, get active() { return phase !== 'off'; }, get view() { return { phase, S, cx, cy, pts, done: t?.done }; } };
}
