import assert from "node:assert/strict";
import { renderZoneExitPortal, createZoneExitPortal, PORTAL_CONFIG } from "../../src/gameplay/zoneExitPortal.js";
import { createSecondaryDrifter, DRIFTER_ESCORT } from "../../src/gameplay/secondaryDrifter.js";
import { renderActionEvents } from "../../src/gameplay/actionEvents.js";
import { createFragmentSystem } from "../../src/gameplay/fragmentSystem.js";
const head={x:420,y:195,trail:[]},width=844,height=390;
const flight={currentZone:"zone-2",width,height,head,primary:{active:true,x:280,y:210,radius:24}};
for(const hz of [30,60,120]){
 const rock=createSecondaryDrifter({random:()=>.13});
 const tick=(s, options={})=>{for(let i=0;i<Math.round(s*hz);i++)rock.update(1/hz,{...flight,...options});};
 tick(DRIFTER_ESCORT["zone-2"]-.5);
 assert.equal(rock.snapshot().active,false);
 tick(.5);assert.equal(rock.snapshot().active,true);assert.equal(rock.snapshot().radius,18);
 assert.ok(Math.hypot(rock.snapshot().x-head.x,rock.snapshot().y-head.y)>=155);
 tick(1,{blocked:true});assert.equal(rock.snapshot().active,false);
 tick(30,{enabled:false});assert.equal(rock.snapshot().active,false);
 tick(30,{currentZone:"zone-1"});assert.equal(rock.snapshot().active,false);
 tick(30,{height:280});assert.equal(rock.snapshot().active,false);
 tick(8,{currentZone:"zone-3"});assert.equal(rock.snapshot().active,true);
 rock.reset();assert.equal(rock.snapshot().active,false);
}
{
 const a=createSecondaryDrifter({random:()=>.13});
 // Deliberately cover the only proposed entry corridor (fixed RNG never chooses another).
 const right={x:10,y:63,trail:[]}, left={x:830,y:63,trail:[]};
 for(let i=0;i<2400;i++){
   a.update(1/120,{...flight,head:right,primary:{x:left.x,y:left.y,active:true,radius:70}});
 }
 assert.equal(a.snapshot().active,false);
}
function recorded(){
 const calls=[];
 const gradient=()=>({addColorStop(...v){calls.push(["stop",...v]);}});
 const context=new Proxy({}, {get:(target,key)=>target[key]??((...v)=>{
   calls.push([key,...v]);if(key==="createRadialGradient"||key==="createLinearGradient")return gradient();
 })});
 return {calls,context};
}
{
 let entered=0;
 const portal=createZoneExitPortal(()=>entered++,2);
 portal.unlock(2,width,height,head,[]);
 const state=portal.snapshot();
 const a=recorded(),b=recorded(),c=recorded(),d=recorded();
 renderZoneExitPortal(a.context,state,1,2);
 renderZoneExitPortal(b.context,state,2,2);
 renderZoneExitPortal(c.context,state,1,2,true);
 renderZoneExitPortal(d.context,state,2,2,true);
 assert.notDeepEqual(a.calls,b.calls);assert.deepEqual(c.calls,d.calls);
 assert.deepEqual(portal.snapshot(),state);
 portal.update({x:state.x+PORTAL_CONFIG.contactRadius+.01,y:state.y});assert.equal(entered,0);
 portal.update({x:state.x+PORTAL_CONFIG.contactRadius,y:state.y});assert.equal(entered,1);
}
{
 const a=recorded();
 const state={event:{kind:"rain",phase:"active",meteors:[{id:"meteor:1:0",x:60,y:95,radius:14,vx:80,vy:0}]}};
 const before=JSON.stringify(state);
 renderActionEvents(a.context,state,width,height,1);
 assert.equal(JSON.stringify(state),before);
 assert.ok(a.calls.some(c=>c[0]==="quadraticCurveTo"));
 assert.ok(a.calls.filter(c=>c[0]==="arc").length>=5);
}
{
 let f=createFragmentSystem({random:()=>.4,getCurrentZone:()=>"zone-2",onCorruptionContact(){}});
 f.initialize(width,height,head);
 const red=()=>f.snapshot().find(o=>o.kind==="corruption");
 const absorb=n=>{for(let i=0;i<n;i++)f.update({...f.snapshot()[0],trail:[]},width,height);};
 absorb(35);
 const A=red();
 f.advanceCorruption(.5,width,height);const B=red();
 absorb(10);const C=red();
 f.advanceCorruption(.5,width,height);const D=red();
 assert.equal(A.generation,35);assert.equal(C.generation,45);
 assert.notDeepEqual([A.anchorX,A.anchorY],[C.anchorX,C.anchorY]);
 assert.notDeepEqual([B.x-A.x,B.y-A.y],[D.x-C.x,D.y-C.y]);
}
