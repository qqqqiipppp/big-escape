import * as THREE from 'three';
import { loadModel } from './art/models.js';
import { FLOOR, WALL, makeRng } from './maze.js';

const WIDTH = 2.08, DEPTH = 1.38, HEIGHT = .32;
const BACK_GAP = .13;
const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const info = {
  id: 'pieta',
  kind: 'artStudy',
  title: '피에타',
  artist: '미켈란젤로 부오나로티',
  year: '1498~1499년경',
  description: '성모 마리아가 십자가에서 내려진 예수를 무릎 위에 안고 있어요. 대리석 한 덩어리로 만들었는데도 겹겹이 접힌 옷자락과 힘이 풀린 팔은 서로 다른 재질처럼 보여요. 마리아가 펼친 왼손도 찾아보세요.',
  source: {
    label: '3D 스캔 · Scan the World · CC BY-SA 4.0',
    url: new URL('../assets/exhibits/pieta-credit.txt', import.meta.url).href,
  },
};

export async function loadPieta() {
  try {
    return (await loadModel('exhibits/pieta')).scene.clone();
  } catch (error) {
    console.warn('피에타 전시 모델을 불러오지 못했어요.', error);
    return null;
  }
}

// 받침대를 벽 가까이 두고, 정면과 옆에 관람할 공간이 있는 칸을 우선한다.
export function pickPietaSpot(lv, cells, cell, roomWall, avoid, sculptures, seed) {
  const rnd = makeRng((seed ^ 0xc1674e39) >>> 0);
  const n = lv.size;
  const corridor = i => lv.grid[i] === FLOOR && lv.roomOf[i] < 0;
  const offset = cell / 2 - DEPTH / 2 - BACK_GAP;
  let best = null;
  for (const i of cells) {
    const cx = i % n, cz = Math.floor(i / n);
    const x = (cx + .5) * cell, z = (cz + .5) * cell;
    if (avoid.some(o => Math.hypot(x - o.x, z - o.z) < cell * .75)) continue;
    for (const [dx, dz] of directions) {
      const towardWall = dx + dz * n, side = dz - dx * n;
      if (lv.grid[i + towardWall] !== WALL || roomWall(cx + dx, cz + dz)) continue;
      const frontOpen = corridor(i - towardWall);
      const sidesOpen = Number(corridor(i - side)) + Number(corridor(i + side));
      if (!frontOpen && !sidesOpen) continue;
      const px = x + dx * offset, pz = z + dz * offset;
      if (sculptures.some(s => Math.hypot(px - s.x, pz - s.z) < cell)) continue;
      const cornersOpen = Number(corridor(i - towardWall - side)) + Number(corridor(i - towardWall + side));
      const score = Number(frontOpen) * 3 + sidesOpen + cornersOpen * .75 + rnd();
      if (!best || score > best.score) {
        best = {
          x: px, z: pz, yaw: Math.atan2(-dx, -dz), score,
          front: { x: px - dx * DEPTH / 2, z: pz - dz * DEPTH / 2 },
        };
      }
    }
  }
  return best;
}

function pedestal() {
  const bevel = .018, corner = .075;
  const x = WIDTH / 2 - bevel, z = DEPTH / 2 - bevel;
  const shape = new THREE.Shape();
  shape.moveTo(-x + corner, -z);
  shape.lineTo(x - corner, -z);
  shape.quadraticCurveTo(x, -z, x, -z + corner);
  shape.lineTo(x, z - corner);
  shape.quadraticCurveTo(x, z, x - corner, z);
  shape.lineTo(-x + corner, z);
  shape.quadraticCurveTo(-x, z, -x, z - corner);
  shape.lineTo(-x, -z + corner);
  shape.quadraticCurveTo(-x, -z, -x + corner, -z);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: HEIGHT - bevel * 2, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 2, curveSegments: 4,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, bevel, 0);
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0x484945, roughness: .8 }));
}

export function displayPieta(scene, model, solids, spot) {
  const { x, z, yaw } = spot;
  const group = new THREE.Group();
  group.name = info.title;
  group.position.set(x, 0, z);
  group.rotation.y = yaw;
  model.position.y = HEIGHT;
  model.name = '피에타 대리석 모형';
  const light = new THREE.SpotLight(0xfff4e6, 8.5, 4.8, .58, .78, 2);
  light.position.set(-1.05, 2.65, 1.35);
  light.target.position.set(0, .95, 0);
  group.add(pedestal(), model, light, light.target);
  scene.add(group);
  const r = DEPTH / 2 + .025;
  const side = WIDTH / 2 - r;
  const ux = Math.cos(yaw), uz = -Math.sin(yaw);
  for (const offset of [-side, 0, side]) {
    solids.push({ x: x + ux * offset, z: z + uz * offset, r });
  }
  return { ...info, front: spot.front };
}
