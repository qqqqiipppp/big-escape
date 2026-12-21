import * as THREE from 'three';
import { makeRng } from './maze.js';

// 벽 바깥 면을 기준으로 한 금고 치수다. +Z 방향이 복도다.
const DEPTH = .41;
const SWING = -Math.PI * .65;
const UNLATCH = .34;
const SWING_END = 1.44;
const EFFECT_END = 1.82;
const REOPEN_TIME = .75;

function block(group, material, x, y, z, w, h, d) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  group.add(mesh);
  return mesh;
}

// 원래 큐브 벽의 나머지 다섯 면은 보존하고 금고가 있는 앞면만 네 조각으로 바꾼다.
export function safeWallGeometry(cell, wallHeight, cut, height) {
  const base = new THREE.BoxGeometry(cell, wallHeight, cell);
  const front = base.groups[4];
  const positions = Array.from(base.attributes.position.array);
  const normals = Array.from(base.attributes.normal.array);
  const uv = Array.from(base.attributes.uv.array);
  const indices = Array.from(base.index.array).filter((_, i) => i < front.start || i >= front.start + front.count);
  base.dispose();

  const x = cell / 2, y = wallHeight / 2, w = cut.width / 2;
  const down = height - y - cut.height / 2, up = height - y + cut.height / 2;
  const quad = (left, bottom, right, top) => {
    const first = positions.length / 3;
    for (const [u, v] of [[left, bottom], [right, bottom], [right, top], [left, top]]) {
      positions.push(u, v, x);
      normals.push(0, 0, 1);
      uv.push(.5 + u / cell, .5 + v / wallHeight);
    }
    indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
  };
  quad(-x, -y, x, down);
  quad(-x, up, x, y);
  quad(-x, down, -w, up);
  quad(w, down, x, up);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  return geometry;
}

function diaryCover() {
  const canvas = document.createElement('canvas');
  canvas.width = 256; canvas.height = 256;
  const c = canvas.getContext('2d'), random = makeRng(246170);
  c.fillStyle = '#653a25';
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    c.fillStyle = random() < .55 ? '#33221720' : '#ebad6c22';
    c.fillRect(random() * 256, random() * 256, 1 + random() * 5, 1 + random() * 2);
  }
  c.strokeStyle = '#b38958';
  c.lineWidth = 3;
  c.strokeRect(18, 18, 220, 220);
  c.strokeRect(24, 24, 208, 208);
  c.fillStyle = '#dec49b';
  c.fillRect(45, 55, 166, 72);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = 'bold 29px serif';
  c.fillStyle = '#492b1b';
  c.fillText('교단일지', 128, 91);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makeBook(parent, y) {
  const book = new THREE.Group();
  book.name = '오래된 교단일지';
  book.position.set(.025, y + .074, -.176);
  book.rotation.set(.27, -.10, -.06);
  parent.add(book);
  const leather = new THREE.MeshLambertMaterial({ color: 0x613823 });
  const page = new THREE.MeshLambertMaterial({ color: 0xbda784 });
  block(book, page, .009, 0, 0, .285, .032, .250);
  block(book, leather, 0, -.020, 0, .313, .012, .271);
  block(book, leather, -.149, 0, 0, .024, .041, .269);
  block(book, leather, 0, .022, 0, .311, .011, .272);
  const print = new THREE.Mesh(new THREE.PlaneGeometry(.307, .266),
    new THREE.MeshLambertMaterial({ map: diaryCover() }));
  print.rotation.x = -Math.PI / 2;
  print.position.y = .028;
  book.add(print);
  const ribbon = new THREE.MeshLambertMaterial({ color: 0x8a352c });
  block(book, ribbon, .060, -.010, .143, .017, .004, .042);
  return book;
}

function makeDust(parent, width, height, seed) {
  const random = makeRng(seed);
  const bits = Array.from({ length: 18 }, () => ({
    x: (random() - .5) * width * .88,
    y: (random() - .5) * height * .84,
    drift: (random() - .5) * .4,
    out: .20 + random() * .43,
    fall: .18 + random() * .29,
  }));
  const position = new THREE.Float32BufferAttribute(new Float32Array(bits.length * 3), 3);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', position);
  const material = new THREE.PointsMaterial({ color: 0xe8d7af, size: .021, transparent: true, depthWrite: false });
  const cloud = new THREE.Points(geometry, material);
  cloud.visible = false;
  cloud.frustumCulled = false;
  parent.add(cloud);
  return time => {
    cloud.visible = time >= UNLATCH && time < EFFECT_END;
    if (!cloud.visible) return;
    const t = (time - UNLATCH) / (EFFECT_END - UNLATCH);
    for (const [i, b] of bits.entries()) position.setXYZ(i, b.x + b.drift * t, b.y - b.fall * t * t, -.01 + t * b.out);
    position.needsUpdate = true;
    material.opacity = .68 * Math.sin(Math.PI * t) * (1 - .42 * t);
  };
}

const smooth = x => x * x * (3 - 2 * x);
export function makeMonaSafe(painting, frameWidth, frameHeight, seed) {
  const group = new THREE.Group();
  group.name = '모나리자 금고';
  const cut = { width: frameWidth - .072, height: frameHeight - .075 };
  const { width: w, height: h } = cut;
  const rim = new THREE.MeshPhongMaterial({ color: 0x474640, specular: 0x5e5b53, shininess: 34 });
  const iron = new THREE.MeshLambertMaterial({ color: 0x302e29 });
  const inner = new THREE.MeshLambertMaterial({ color: 0x493a2b });
  const brass = new THREE.MeshPhongMaterial({ color: 0x907340, specular: 0x877b60, shininess: 46 });

  // 안쪽 벽, 뒤판, 철제 테두리는 문이 열렸을 때만 드러난다.
  block(group, iron, 0, 0, -DEPTH, w, h, .05);
  for (const side of [-1, 1]) {
    block(group, inner, side * (w / 2 - .023), 0, -DEPTH / 2, .046, h, DEPTH);
    block(group, inner, 0, side * (h / 2 - .026), -DEPTH / 2, w, .052, DEPTH);
    block(group, rim, side * (w / 2 - .026), 0, -.005, .052, h, .031);
    block(group, rim, 0, side * (h / 2 - .028), -.005, w, .056, .031);
  }
  const shelf = -h / 2 + .13;
  block(group, rim, 0, shelf, -DEPTH / 2, w - .088, .024, DEPTH - .042);
  const book = makeBook(group, shelf);
  const glow = new THREE.PointLight(0xffc583, 0, .9, 1.7);
  glow.position.set(.05, .27, -.11);
  group.add(glow);

  const hinge = new THREE.Group();
  hinge.position.set(-frameWidth / 2 + .028, 0, .021);
  group.add(hinge);
  const door = new THREE.Group();
  door.name = '금고 문';
  const centre = -hinge.position.x;
  door.position.x = centre;
  hinge.add(door);
  block(door, rim, 0, 0, -.020, frameWidth - .035, frameHeight - .033, .063);
  block(door, iron, 0, 0, -.055, w - .035, h - .04, .019);
  for (const y of [-.30, .30]) {
    block(door, brass, -centre + .024, y, -.018, .037, .12, .055);
    block(door, brass, (w - .065) / 2, y, -.04, .073, .026, .035);
  }
  painting.position.z = .005;
  door.add(painting);
  const dust = makeDust(group, w, h, seed);

  // Once unlocked, only the door position changes; the book stays on its shelf.
  let phase = 'locked', firstTime = null, swingTime = 0;
  const ray = new THREE.Raycaster(), direction = new THREE.Vector3();
  const bookPoint = new THREE.Vector3(), toBook = new THREE.Vector3();
  return {
    group, cut, book,
    get started() { return phase !== 'locked'; },
    get ready() { return phase === 'open'; },
    get moving() { return phase === 'opening' || phase === 'closing' || phase === 'reopening'; },
    open() {
      if (phase !== 'locked') return false;
      phase = 'opening'; firstTime = 0;
      return true;
    },
    toggle() {
      if (phase !== 'open' && phase !== 'closed') return false;
      phase = phase === 'open' ? 'closing' : 'reopening';
      firstTime = null; swingTime = 0;
      dust(EFFECT_END);
      return true;
    },
    // Look at the actual book or swinging door, not just a single flat wall
    // point. A small angular tolerance makes the book easier to aim at on touch.
    focus(camera) {
      if (!this.ready) return null;
      group.updateWorldMatrix(true, true);
      camera.getWorldDirection(direction);
      ray.set(camera.getWorldPosition(toBook), direction);
      const doorHit = ray.intersectObject(door, true)[0];
      const bookHit = ray.intersectObject(book, true)[0];
      book.getWorldPosition(bookPoint);
      toBook.subVectors(bookPoint, ray.ray.origin);
      const distance = toBook.length();
      const nearBook = distance > 0 && toBook.normalize().dot(direction) > Math.cos(.105);
      if ((bookHit || nearBook) && (!doorHit || doorHit.distance >= (bookHit?.distance ?? distance))) return 'book';
      return doorHit ? 'door' : null;
    },
    advance(dt) {
      if (!Number.isFinite(dt) || dt <= 0) return;
      if (firstTime !== null) {
        firstTime = Math.min(EFFECT_END, firstTime + dt);
        if (firstTime < UNLATCH) {
          const t = firstTime / UNLATCH;
          hinge.rotation.y = -.033 * Math.sin(3 * Math.PI * t) ** 2 * (1 - t);
        } else {
          const t = THREE.MathUtils.clamp((firstTime - UNLATCH) / (SWING_END - UNLATCH), 0, 1);
          hinge.rotation.y = SWING * smooth(t) + .12 * Math.sin(Math.PI * 2.5 * t) * (1 - t);
          glow.intensity = .92 * smooth(t);
        }
        dust(firstTime);
        if (firstTime >= SWING_END) phase = 'open';
        if (firstTime >= EFFECT_END) firstTime = null;
        return;
      }
      if (phase !== 'closing' && phase !== 'reopening') return;
      swingTime = Math.min(REOPEN_TIME, swingTime + dt);
      const t = smooth(swingTime / REOPEN_TIME);
      const openness = phase === 'closing' ? 1 - t : t;
      hinge.rotation.y = SWING * openness;
      glow.intensity = .92 * openness;
      if (swingTime >= REOPEN_TIME) phase = phase === 'closing' ? 'closed' : 'open';
    },
  };
}
