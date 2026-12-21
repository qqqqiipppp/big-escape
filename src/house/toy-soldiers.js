// One reusable set of three stationary toy figures. World units are metres.
import { START } from './layout.js';
import { blocked, groundAt, PHYS } from './physics.js';

export const SOLDIERS = Object.freeze({ id: 'toySoldiers', stun: 5, cooldown: 7, radius: .25, height: .21, pick: .60 });

export function makeSoldierSet() {
  const d = .52, fx = -Math.sin(START.yaw), fz = -Math.cos(START.yaw);
  return { owned: false, at: { x: START.x + d * fx, y: START.y, z: START.z + d * fz, yaw: Math.atan2(-fx, -fz) }, cooldownT: 0 };
}
export function unlockSoldiers(set) {
  if (set.owned) return false;
  set.owned = true; set.at = null; return true;
}
export const canDropSoldiers = s => s.owned && !s.at && s.cooldownT <= 0;
export function nearSoldiers(s, p) {
  return !!s.at && Math.abs(s.at.y - p.y) < .30 && Math.hypot(s.at.x - p.x, s.at.z - p.z) < SOLDIERS.pick;
}
export function pickSoldiers(s, p) {
  if (!s.owned || !nearSoldiers(s, p)) return false;
  s.at = null; return true;
}

// Find a flat, clear and reachable place in front of the player. Do not put the
// toy on a staircase edge, inside furniture, or through a wall. A failed drop
// leaves the item in the inventory with no cooldown or effect.
export function soldierDropSpot(world, body, fx, fz) {
  if (!body.ground || body.climb) return null;
  const len = Math.hypot(fx, fz);
  if (len < .001) return null;
  fx /= len; fz /= len;
  const r = SOLDIERS.radius, h = SOLDIERS.height;
  function flat(x, z, y) {
    if (!Number.isFinite(y) || Math.abs(y - body.y) > .035 || blocked(world, x, z, y, h, r)) return false;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const g = groundAt(world, x + r * .89 * Math.cos(a), z + r * .89 * Math.sin(a), y);
      if (!Number.isFinite(g) || Math.abs(g - y) > .025) return false;
    }
    // Same-height path back to the player's feet, so the set is recoverable.
    for (let i = 1; i <= 5; i++) {
      const t = i / 5, a = body.x + (x - body.x) * t, b = body.z + (z - body.z) * t;
      if (blocked(world, a, b, body.y, PHYS.crouchHeight, PHYS.radius)) return false;
    }
    return true;
  }
  for (const d of [.52, .42, .34]) for (const a of [0, .45, -.45, .90, -.90]) {
    const c = Math.cos(a), s = Math.sin(a), dx = fx * c - fz * s, dz = fz * c + fx * s;
    const x = body.x + dx * d, z = body.z + dz * d, y = groundAt(world, x, z, body.y);
    if (flat(x, z, y)) return { x, y, z, yaw: Math.atan2(fx, fz) };
  }
  return null;
}

export function dropSoldiers(set, spot, chasers = []) {
  if (!canDropSoldiers(set) || !spot) return false;
  set.at = { ...spot }; set.cooldownT = SOLDIERS.cooldown;
  // The large pursuer (Vicky) alone is frozen. No projectiles or damage.
  for (const c of chasers) if (c.type === 'large') c.stunT = Math.max(c.stunT || 0, SOLDIERS.stun);
  return true;
}
export function tickSoldiers(set, dt) {
  if (dt > 0) set.cooldownT = Math.max(0, set.cooldownT - dt);
}
