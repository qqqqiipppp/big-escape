import * as T from 'three';
import { isWall, makeRng } from './maze.js';
import { loadArtworkTexture } from './artwork-textures.js';

// 1934-07-24 朝鮮中央日報, p. 3, 李箱, 烏瞰圖 詩第一號.
// The transparent texture preserves the original 23 right-to-left columns,
// mixed Hangul/Hanja, old spelling and stanza gaps. Brush lettering is new.
// Source: https://commons.wikimedia.org/wiki/File:이상_오감도_조선중앙일보(1934).pdf
const RATIO = 2048 / 1200;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const GAP = .014;

export function pickOgamdoWall({ lv, cell, cells, roomWall, avoid, roofY, seed }) {
  const n = lv.size, available = new Set(cells);
  const rng = makeRng((seed ^ 0x19340724) >>> 0);
  const free = (x, z) => {
    if (x < 0 || z < 0 || x >= n || z >= n || !available.has(x + z * n)) return false;
    const px = (x + .5) * cell, pz = (z + .5) * cell;
    return !avoid.some(p => Math.hypot(px - p.x, pz - p.z) < cell * .79);
  };
  const solid = (x, z) => x >= 0 && z >= 0 && x < n && z < n &&
    isWall(lv, x, z) && !roomWall(x, z);

  // Prefer two adjacent coplanar concrete faces. Never span a doorway or corner.
  // A single face is a safe fallback for an unusually crowded seed.
  for (const count of [2, 1]) {
    let best = null;
    for (const i of cells) {
      const cx = i % n, cz = Math.floor(i / n);
      for (const [dx, dz] of DIRS) {
        // Positive tangent prevents duplicate spans.
        const tx = Math.abs(dz), tz = Math.abs(dx);
        const faces = [];
        for (let j = 0; j < count; j++) {
          const x = cx + j * tx, z = cz + j * tz;
          if (!free(x, z) || !solid(x + dx, z + dz)) break;
          faces.push({ x: (x + .5) * cell, z: (z + .5) * cell, index: x + z * n });
        }
        if (faces.length !== count) continue;
        const last = faces[faces.length - 1];
        const x = (faces[0].x + last.x) / 2 + dx * (cell / 2 - GAP);
        const z = (faces[0].z + last.z) / 2 + dz * (cell / 2 - GAP);
        // The entire ink rectangle must lie below the sloping roof, including
        // any low eaves between the ends of a north/south-running wall.
        let ceiling = Infinity;
        for (let j = 0; j <= count * 12; j++) {
          const sample = z + tz * ((j / (count * 12) - .5) * cell * count);
          ceiling = Math.min(ceiling, roofY(sample));
        }
        const height = Math.min(3.22, ceiling - .56, (cell * count - .32) / RATIO);
        if (height <= 0) continue;
        const width = height * RATIO;
        const startDist = Math.hypot(x - (lv.start.x + .5) * cell, z - (lv.start.y + .5) * cell) / cell;
        const openBehind = faces.filter(f => !isWall(lv,
          (f.index % n) - dx, Math.floor(f.index / n) - dz)).length;
        const score = height * 3 + openBehind * .52 - startDist * .055 + rng() * .45;
        if (!best || score > best.score) {
          best = { x, z, width, height, y: .34 + height / 2,
            yaw: Math.atan2(-dx, -dz), faces, wall: [dx, dz], score };
        }
      }
    }
    if (best) return best;
  }
  return null;
}

export function addOgamdoWall({ scene, ...options }) {
  const spot = pickOgamdoWall(options);
  if (!spot) return null;
  const group = new T.Group();
  group.name = 'ogamdo-wall-1934';
  group.position.set(spot.x, spot.y, spot.z);
  group.rotation.y = spot.yaw;
  // Ink only: no opaque backing, frame, collision, target, quiz or reward.
  const ink = new T.MeshLambertMaterial({
    transparent: true, depthWrite: false, alphaTest: .035,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(spot.width, spot.height), ink);
  mesh.visible = false;
  group.add(mesh);
  scene.add(group);
  const url = new URL('../assets/exhibits/ogamdo-1934.png', import.meta.url);
  const retry = new URL(url); retry.searchParams.set('v', 'brush-1');
  const loader = new T.TextureLoader();
  const ready = loadArtworkTexture([url.href, retry.href], u => loader.loadAsync(u)).then(map => {
    if (!map) return false;
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    ink.map = map;
    ink.needsUpdate = true;
    mesh.visible = true;
    return true;
  });
  return { ...spot, group, ready };
}
