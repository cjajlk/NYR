import assert from "node:assert/strict";
import { drawClassicHeadV2, skinDisplayBoost } from "../../src/gameplay/classicHeadV2.js";
import { createSkinSprites } from "../../src/gameplay/skinSprites.js";
assert.equal(skinDisplayBoost(844,390),1.14);
assert.equal(skinDisplayBoost(1280,720),1);
assert.equal(skinDisplayBoost(844,250),1);
const record=()=>{
 const calls=[];
 const ctx=new Proxy({},{
   get:(_,key)=>(...args)=>{calls.push([key,...args]);},
   set:()=>true
 });
 return {calls,ctx};
};
const forms=["eclat","spectre","nocturne","devoreur"];
let size=0;
for(const form of forms){
 const r=record();drawClassicHeadV2(r.ctx,form);
 const next=r.calls.find(c=>c[0]==="scale")[1];
 assert.ok(next>size);size=next;
 assert.equal(r.calls.filter(c=>c[0]==="ellipse").length,2);
}
const render=createSkinSprites(()=>"eclipse",()=>({complete:true,naturalWidth:120,naturalHeight:70}));
const frame=Object.freeze({x:100,y:100,heading:1.02});
const poses=Object.freeze(Array.from({length:10},(_,i)=>Object.freeze({x:100+i*9,y:123,angle:0})));
const a=record(),b=record();
render(a.ctx,frame,poses,"eclat",1);render(b.ctx,frame,poses,"eclat",1.14);
assert.deepEqual(a.calls.filter(c=>c[0]==="translate"),b.calls.filter(c=>c[0]==="translate"),"art boost does not zoom or move world points");
const images=r=>r.calls.filter(c=>c[0]==="drawImage");
assert.equal(images(a)[0][4],images(b)[0][4],"tail retains scale");
assert.ok(Math.abs(images(b).at(-1)[4]/images(a).at(-1)[4]-1.14)<1e-10);
