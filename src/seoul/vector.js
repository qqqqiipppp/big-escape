import { makeExhibitStudy } from '../attic-safe-study.js';
import { placeSpot } from './tiffin.js';
import { blocked } from './move.js';
import { sameSpace, INTERIORS } from './layout.js';

export const BOX = { x:4.58, z:2.81 };
export const DURATION = 10, COOLDOWN = 30;
// 같은 곳에 있는 가장 가까운 망태할배 쪽 방향 (없으면 null)
export function faceChaser(at, chasers) {
  let best=null, d=Infinity;
  for (const c of chasers) { const e=Math.hypot(c.x-at.x,c.z-at.z); if (c.place===at.place && e<d) { d=e; best=c; } }
  return best && Math.atan2(best.x-at.x,best.z-at.z);
}
export function vectorSet(cfg, game) {
  const study = makeExhibitStudy(cfg.pack,cfg.diff,cfg.seed ^ 0x2c809,
    game.objects.flatMap(o=>[o.question,o.review?.question]).filter(Boolean));
  const state = {study, owned:false, at:null, seconds:0, cooldown:0,
    unlock(){
      if (!study.passed || state.owned) return false;
      state.owned=true;
      game.items.add('vector');
      return true;
    },
    summon(town,p,boxes,fx,fz,chasers){
      if (!state.owned || state.at || state.cooldown || town.bike.riding) return false;
      const place=town.place;
      const spot=placeSpot(boxes,p,fx,fz,(x,z)=>sameSpace(INTERIORS[place],p,x,z) && !blocked(boxes,x,z,.48));
      if (spot.under) return false;
      state.at={...spot,place,yaw:Math.atan2(p.x-spot.x,p.z-spot.z)};
      state.at.yaw=faceChaser(state.at,chasers) ?? state.at.yaw;
      state.seconds=DURATION;
      state.cooldown=COOLDOWN;
      game.items.delete('vector');
      for (const c of chasers) {
        c.stunT=Math.max(c.stunT,DURATION);
        c.follow=null;
        if(c.mode==='chase') { c.mode='patrol'; c.dist=null; c.retargetT=0; c.alertT=0; }
      }
      return true;
    },
    tick(dt){
      const was=state.seconds;
      state.seconds=Math.max(0,was-dt);
      state.cooldown=Math.max(0,state.cooldown-dt);
      return was>0 && !state.seconds;
    },
    pick(place,p){
      const a=state.at;
      if(!a || state.seconds || a.place!==place || Math.hypot(a.x-p.x,a.z-p.z)>1.5 || !sameSpace(INTERIORS[place],p,a.x,a.z)) return false;
      state.at=null;
      game.items.add('vector');
      return true;
    },
  };
  return state;
}
