import { LEVELS, ROOMS, roomAt } from './layout.js';
import { buildNav, nodeAt, flow, pathTo } from './nav.js';
import { canSee, noGo } from './chaser.js';
import { chaseDiff, PROTECT } from '../chase-tuning.js';

const allowed = id => id === 'parents' || id === 'hall2';
export function makeAnger(Wd, diff) {
  const tune = chaseDiff(diff), y = LEVELS.U;
  const def = { label: '버럭이', r: .21, h: .56, stairs: false };
  const nav = buildNav(Wd, { ...def, avoid: noGo(), noRooms: ROOMS.filter(r => !allowed(r.id)).map(r => r.id) });
  // Allow clearance for arms at open doors and keep away from the landing.
  for (let i=0; i<nav.N; i++) {
    const x=nav.px[i], z=nav.pz[i];
    if (x<5.32 || z>7.65 || (x>6.67 && z>5)) nav.pass[i]=0;
  }
  const at = (x,z,r=.25) => nodeAt(nav,x,y,z,r);
  const circuit = [[10,3.9],[6.1,3.85],[6,6.2],[6,1.4],[6.15,3.8]].map(([x,z])=>at(x,z,1));
  let node=circuit[0], index=0, path=[], timer=0, refresh=0, cooldown=0, wasBath=false;
  const c = { type:'anger', def, x:nav.px[node], y, z:nav.pz[node], yaw:-Math.PI/2,
    mode:'patrol', stomp:0, moving:false, noticeT:0, Wd,
    sightBoxes: Wd.solid.filter(b=>['wall','slab','flap'].includes(b.kind)) };
  function target(goal) {
    // Finish the current edge before changing direction.
    const next=path[0] ?? node;
    const route=pathTo(nav,flow(nav,goal),next);
    if (!route) return false;
    path=next===node ? route.slice(1) : route;
    return true;
  }
  function leave(seconds=4) {
    c.stomp=0; c.mode='patrol'; c.noticeT=0; cooldown=seconds; index=0;
    target(circuit[0]);
  }
  c.backOff=()=>leave(PROTECT.retreat);
  c.step=(p,dt,hidden=false)=>{
    const room=roomAt(p.x,p.y,p.z)?.id;
    const bath=room==='bath';
    const valid=!hidden && allowed(room) && Math.abs(p.y-y)<.8 && p.z<7.72;
    const distance=()=>Math.hypot(c.x-p.x,c.z-p.z);
    cooldown=Math.max(0,cooldown-dt);
    c.moving=false;
    if ((bath && !wasBath) || (c.mode==='chase' && !valid)) leave();
    wasBath=bath;
    if (c.stomp>0) { c.stomp=Math.max(0,c.stomp-dt); return false; }
    if (valid && !cooldown && c.mode==='patrol' && distance()<3.5*tune.sight && canSee(c,p) && at(p.x,p.z)>=0) {
      c.mode='chase'; c.noticeT=tune.notice; timer=2.5; refresh=0;
    }
    if (c.mode==='chase') {
      if (c.noticeT>0) {
        c.noticeT=Math.max(0,c.noticeT-dt);
        c.yaw=Math.atan2(p.x-c.x,p.z-c.z);
        return false;
      }
      timer-=dt; refresh-=dt;
      if (timer<=0 || (refresh<=0 && (!canSee(c,p) || !target(at(p.x,p.z))))) {
        leave();
        c.stomp=.54;
        return false;
      }
      if (refresh<=0) refresh=.2;
    }
    if (!path.length && c.mode==='patrol') {
      index=(index+1)%circuit.length;
      if (bath && index===2) index++;
      target(circuit[index]);
    }
    let budget=dt*(c.mode==='chase'?1.48:cooldown?.72:.44)*tune.speed;
    while (budget>0 && path.length) {
      const id=path[0],dx=nav.px[id]-c.x,dz=nav.pz[id]-c.z,d=Math.hypot(dx,dz);
      if (d>1e-7) {
        const scale=Math.min(1,budget/d);
        c.yaw=Math.atan2(dx,dz); c.moving=true; c.x+=dx*scale; c.z+=dz*scale;
      }
      if (budget<d) break;
      budget-=d; node=path.shift();
    }
    return valid && c.mode==='chase' && Math.abs(p.y-y)<.3 && distance()<.31 && canSee(c,p);
  };
  return c;
}
