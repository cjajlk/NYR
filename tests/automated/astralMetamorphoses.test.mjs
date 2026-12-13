import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSkinSprites } from "../../src/gameplay/skinSprites.js";
import { SKINS, SKIN_FORMS, SKIN_PARTS } from "../../src/gameplay/skinCatalog.js";
import { createWeeklyChallenges, WEEKLY_KEY, getLocalWeek } from "../../src/gameplay/weeklyChallenges.js";
import { createCosmeticsStore } from "../../src/gameplay/cosmetics.js";
const skins=SKINS.filter(s=>s.collection==="astral"&&!s.unlock);
assert.deepEqual(skins.map(x=>x.id),["eclipse","aurore","obsidienne"]);
const allPaths=new Set(), state={x:100,y:50,heading:1.72}, poses=[{x:90,y:39,angle:-.2},{x:75,y:41,angle:.1},{x:65,y:30,angle:.2}];
const pending=[];
const create=()=>{const image={complete:false,naturalWidth:0,naturalHeight:0,src:""};pending.push(image);return image};
const calls=[],noop=()=>{};
const ctx={save:noop,restore:noop,translate:noop,rotate:noop,drawImage:(image,x,y,w,h)=>calls.push({path:image.src,w,h})};
const store=new Map([[WEEKLY_KEY,JSON.stringify({version:1,weekId:getLocalWeek(new Date()).id,balance:2250})]]);
const storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)};
const wallet=createWeeklyChallenges({getStorage:()=>storage});
const cosmetics=createCosmeticsStore(wallet,()=>storage);
for(const [i,skin] of skins.entries()){
  assert.equal(skin.price,750);
  const render=createSkinSprites(()=>skin.id,create,{prewarm:false});
  assert.equal(cosmetics.equip(skin.id),false);
  assert.equal(cosmetics.purchase(skin.id),true);
  assert.equal(cosmetics.purchase(skin.id),false);
  assert.equal(cosmetics.equip(skin.id),true);
  assert.equal(wallet.snapshot().balance,2250-750*(i+1));
  assert.equal(createCosmeticsStore(wallet,()=>storage).snapshot().equipped.skin,skin.id);
  let headSize=0;
  for(const form of SKIN_FORMS){
    const paths=Object.values(skin.forms[form]);
    assert.deepEqual(Object.keys(skin.forms[form]),SKIN_PARTS);
    const start=pending.length;
    calls.length=0;
    assert.equal(render(ctx,state,poses,form),false);
    assert.deepEqual(pending.slice(start).map(img=>img.src),paths);
    for(const image of pending.slice(start)){
      const svg=readFileSync(new URL("../../"+image.src.slice(2), import.meta.url), "utf8");
      const match=svg.match(/width="(\d+)" height="(\d+)"/);
      assert.ok(match); assert.ok(!/<script|<foreignObject|https?:[^"]*\.com/.test(svg));
      Object.assign(image,{complete:true,naturalWidth:+match[1],naturalHeight:+match[2]});
      allPaths.add(image.src);
    }
    assert.equal(render(ctx,state,poses,form),true);
    assert.equal(calls.length,poses.length+1);
    assert.ok(calls.every(call=>paths.includes(call.path)&&call.w>0&&call.h>0));
    assert.ok(calls.at(-1).w>headSize);
    headSize=calls.at(-1).w;
  }
}
assert.equal(allPaths.size,60);
