import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createVoidParasiteCombat } from "../../src/gameplay/voidParasiteCombat.js";
import { findParasiteSpawn, isParasiteSpawnSafe, isParasiteCorridorSafe } from "../../src/gameplay/voidParasitePlacement.js";
import { movingCircleContact } from "../../src/gameplay/voidParasiteCollisions.js";
import { createNyrMovement } from "../../src/gameplay/nyrMovement.js";
import { createZoneExitPortal } from "../../src/gameplay/zoneExitPortal.js";
import { createNyrStability } from "../../src/gameplay/nyrStability.js";

const close=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
const far={x:400,y:100},near={x:250,y:100};
const at={x:100,y:100},scene={width:600,height:320,head:{x:500,y:100,trail:[]},portals:[]};
assert.ok(isParasiteSpawnSafe(at,scene));
assert.ok(!isParasiteSpawnSafe(at,{...scene,head:{x:319.999,y:100,trail:[]}}));
assert.ok(isParasiteSpawnSafe(at,{...scene,head:{x:320,y:100,trail:[]}}));
assert.ok(!isParasiteSpawnSafe(at,{...scene,head:{x:500,y:100}}),"missing trail data refuses");
assert.ok(!isParasiteSpawnSafe(at,{...scene,bodyTrail:[{x:100,y:80}]}));
assert.ok(!isParasiteSpawnSafe(at,{...scene,bodyTrail:[{x:144.999,y:50},{x:144.999,y:150}]}),"distance to segment interior, not just vertices");
assert.ok(isParasiteSpawnSafe(at,{...scene,bodyTrail:[{x:145,y:50},{x:145,y:150}]}));
assert.ok(!isParasiteSpawnSafe(at,{...scene,portals:[{active:true,x:195.999,y:100}]}));
assert.ok(isParasiteSpawnSafe(at,{...scene,portals:[{active:true,x:196,y:100}]}));
assert.ok(isParasiteSpawnSafe(at,{...scene,portals:[{active:false,x:100,y:100}]}));
assert.ok(!isParasiteSpawnSafe({x:35.999,y:100},scene));
assert.ok(isParasiteSpawnSafe({x:36,y:100},scene));
assert.equal(findParasiteSpawn({...scene,height:259}),null);
assert.equal(findParasiteSpawn({...scene,transitioning:true}),null);
assert.equal(findParasiteSpawn({...scene,active:false}),null);
assert.equal(findParasiteSpawn({...scene,blockedRects:[{left:0,right:600,top:0,bottom:320}]}),null,"no unsafe fallback");
assert.ok(!isParasiteSpawnSafe(at,{...scene,pocket:{x:100,y:100,radius:52,phase:"warning"}}));
assert.ok(!isParasiteSpawnSafe(at,{...scene,asteroid:{x:100,y:100,radius:24,active:true}}));
assert.ok(!isParasiteSpawnSafe(at,{...scene,fragments:[{x:100,y:100,kind:"corruption"}]}));
assert.ok(!isParasiteSpawnSafe(at,{...scene,hazards:[{x:100,y:100,radius:12}]}));
assert.ok(!isParasiteSpawnSafe(at,{...scene,actionEvents:{event:{kind:"rain",phase:"warning",meteors:[{x:100,y:-45,vx:0,vy:80,radius:14}]}}}));
assert.ok(!isParasiteSpawnSafe(at,{...scene,actionEvents:{event:{kind:"rain",phase:"active",meteors:[{x:100,y:100,vx:80,vy:0,radius:14}]}}}));
assert.ok(!isParasiteSpawnSafe(at,{...scene,actionEvents:{event:{kind:"wave",phase:"warning",x:200,y:100,maximum:120}}}));
assert.ok(!isParasiteCorridorSafe({from:{x:100,y:100},to:{x:300,y:100},frame:{...scene,portals:[{active:true,x:200,y:100}]}}));
{
 const movement=createNyrMovement();movement.reset(600,320);movement.addSegments(116);
 for(let i=0;i<50;i++)movement.update(.05,600,320);
 const head=movement.snapshot(),world={width:600,height:320,head,portals:[]};
 assert.equal(head.segmentCount,120);
 assert.ok(!isParasiteSpawnSafe({x:300,y:160},world),"actual movement trail blocks body");
 const portal=createZoneExitPortal(()=>{});portal.unlock(25,600,320,head,[],null);
 const p=portal.snapshot();assert.ok(p.active);
 assert.ok(!isParasiteSpawnSafe(p,{...world,portals:[p]}),"actual portal position blocks spawn");
 const candidate=findParasiteSpawn(world);if(candidate)assert.ok(isParasiteSpawnSafe(candidate,world));
}
close(movingCircleContact({x:-100,y:-100},{x:100,y:100},{x:0,y:0},{x:0,y:0}),(.5-29/(2*Math.sqrt(20000))));

function rig(options={}){
 let head=far,active=true,transitioning=false;
 const damage=[],scores=[],deaths=[];
 const stability=createNyrStability(options.stabilityConfig,(before,after)=>damage.push({before,after}));
 const r=createVoidParasiteCombat({stability,readHead:()=>head,readState:()=>({active,transitioning}),
  parasiteOptions:{requestSpawn:()=>at,isSpawnSafe:()=>true,isCorridorValid:()=>true},
  onScore:(_,receipt)=>scores.push(receipt),onGameOver:e=>deaths.push(e),...options});
 return Object.assign({damage,scores,deaths,
  step(dt,current=head,previous=current,extra={}){head=current;return r.update(dt,{width:600,height:320,bodyTrail:[],head:current,previousHead:previous,...extra});},
  setHead:p=>{head=p;},active:v=>{active=v;},transition:v=>{transitioning=v;},fill(){while(!r.energy.isReady())r.energy.absorbNormalFragment();}},r);
}
function advance(r,seconds,head=far,step=.05){let left=seconds;while(left>1e-10){const dt=Math.min(left,step);r.step(dt,head);left-=dt;}}
function observed(options){const r=rig(options);advance(r,8.6);assert.equal(r.parasite.snapshot().phase,"observing");r.parasite.drainEvents();return r;}
function charging(options){const r=observed(options);advance(r,.8,near);assert.equal(r.parasite.snapshot().phase,"charging");r.parasite.drainEvents();return r;}

// Each phase freezes, including target, velocity, local shield and impulse time.
for(const phase of ["waiting","appearing","observing","preparing","charging","recovering","destroyed"]){
 const r=rig();
 if(phase!=="waiting")advance(r,phase==="appearing"?8.2:8.6);
 if(["preparing","charging","recovering"].includes(phase))advance(r,phase==="preparing"?.3:phase==="charging"?1:1.8,phase==="recovering"?near:near);
 if(phase==="destroyed")r.parasite.destroy();
 assert.equal(r.parasite.snapshot().phase,phase);
 const before=r.snapshot();r.active(false);r.step(90,far);
 const frozen=r.snapshot();assert.deepEqual({...frozen.parasite,paused:false},before.parasite);assert.deepEqual(frozen.impulse,before.impulse);
 for(let i=0;i<30;i++)r.step(90,far);assert.deepEqual(r.snapshot(),frozen);
 assert.deepEqual(r.parasite.drainEvents(),[],"pause cannot replay queued dangerous events");
 r.active(true);r.step(90,far);close(r.parasite.snapshot().activeTime,before.parasite.activeTime+.05);
 assert.equal(r.damage.length,before.stability.stability===80?1:0);
}
{
 const r=charging();r.fill();r.setHead(far);r.trigger();r.step(.03,far);r.interrupt("pause");const before=r.snapshot();
 r.active(false);r.step(.05,far);assert.deepEqual(r.snapshot(),before);
 r.active(true);r.step(.01,far);close(r.combat.snapshot().elapsed,.04);close(r.parasite.snapshot().elapsed,.04);
}
// Real crossing: both endpoints clear, but the relative path intersects.
for(const hz of [20,30,60,120]){
 const r=charging();r.step(1/hz,{x:0,y:100},{x:200,y:100});assert.equal(r.stability.snapshot().stability,80);assert.equal(r.damage.length,1);
 advance(r,.2,far,1/hz);assert.equal(r.damage.length,1);
}
// Neutralization during recovery in the remainder of the same step also wins.
for(const initial of [20,100]){
 const r=charging({stabilityConfig:{initial,maximum:100}});advance(r,.59,far);const p=r.parasite.snapshot().position;
 r.setHead({x:p.x+21.5,y:p.y});r.fill();r.trigger();r.step(.05,p);
 assert.equal(r.parasite.snapshot().phase,"destroyed");assert.equal(r.damage.length,0);assert.equal(r.deaths.length,0);assert.equal(r.score.snapshot().points,75);
 assert.ok(!r.parasite.drainEvents().some(e=>e.type==="firstContact"));
}
{
 const r=charging();r.step(.001,{x:100,y:100});assert.equal(r.stability.snapshot().stability,80);
 r.setHead(r.parasite.snapshot().position);r.fill();r.trigger();r.step(.01,far);
 assert.equal(r.score.snapshot().points,75);assert.equal(r.stability.snapshot().stability,80,"a prior step's damage is never refunded");
}
// One effective protection policy: local fallback OR injected authoritative guard.
{
 const r=charging();r.stability.applyAsteroidContact();r.step(.05,{x:100,y:100});
 assert.equal(r.stability.snapshot().stability,75);assert.equal(r.damage.length,1,"common preexisting damage activates local fallback");
 advance(r,1,far);assert.equal(r.stability.snapshot().stability,75,"protected contact was consumed");
 const q=charging({canTakeDamage:()=>true});q.parasite.noteDamage();q.step(.05,{x:100,y:100});assert.equal(q.stability.snapshot().stability,80,"injected policy is authoritative, never stacked with local shield");
 let permitted=false;const s=charging({canTakeDamage:()=>permitted});s.step(.05,{x:100,y:100});permitted=true;advance(s,.5,far);assert.equal(s.damage.length,0);
}
{
 const r=charging({stabilityConfig:{initial:20,maximum:100}});r.step(.05,{x:100,y:100});assert.equal(r.deaths.length,1);assert.equal(r.snapshot().ended,true);
 for(let i=0;i<20;i++)r.step(.05,near);assert.equal(r.deaths.length,1);assert.equal(r.trigger(),false);
 const fresh=rig();assert.equal(fresh.stability.snapshot().stability,100);assert.equal(fresh.energy.snapshot().energy,0);assert.equal(fresh.parasite.snapshot().generation,0);
}
for(const reason of ["portal","zone-change","resize","recenter","game-over","session-end"]){
 const r=charging();r.interrupt(reason);r.step(.05,{x:100,y:100});assert.equal(r.damage.length,0);assert.ok(!r.parasite.drainEvents().some(e=>e.type==="firstContact"));
 assert.equal(r.parasite.snapshot().position,null);assert.equal(r.combat.snapshot().active,false);
 if(["game-over","session-end"].includes(reason))assert.ok(r.snapshot().ended);
 else close(r.parasite.snapshot().remaining,7.95);
}
{
 const r=charging();r.step(.05,far,far,{width:601});assert.equal(r.parasite.snapshot().phase,"waiting");close(r.parasite.snapshot().remaining,8);
 const q=charging();q.step(.01,far,far,{zone:"zone-2"});q.step(.01,far,far,{zone:"zone-3"});assert.equal(q.parasite.snapshot().phase,"waiting");
 const s=charging();s.transition(true);s.step(.05,near);assert.equal(s.parasite.snapshot().phase,"waiting");advance(s,2,near);close(s.parasite.snapshot().remaining,8);
 s.transition(false);s.step(.05,near);close(s.parasite.snapshot().remaining,7.95);
}
{
 let attempts=0;
 const r=rig({parasiteOptions:{requestSpawn:()=>{attempts++;return at;},isSpawnSafe:()=>false}});
 advance(r,8);assert.equal(attempts,1);advance(r,1.99);assert.equal(attempts,1);advance(r,.01);assert.equal(attempts,2);assert.equal(r.parasite.snapshot().position,null);
 const p=createVoidParasiteCombat();for(let i=0;i<172;i++)p.update(.05,scene);assert.ok(p.parasite.snapshot().position,"default bounded planner is operational when explicitly updated");
 const before=p.parasite.snapshot().generation;p.parasite.destroy();for(let i=0;i<239;i++)p.update(.05,scene);assert.equal(p.parasite.snapshot().phase,"destroyed");p.update(.05,scene);assert.equal(p.parasite.snapshot().generation,before+1);
}
const main=readFileSync(new URL("../../src/main.js",import.meta.url),"utf8");assert.doesNotMatch(main,/voidParasite/);
console.log("Combat V2 safety: real-trail/portal placement, all-phase pause, same-step absolute priority, protection policy, damage/gameover, 20/30/60/120Hz and lifecycle isolation OK");
