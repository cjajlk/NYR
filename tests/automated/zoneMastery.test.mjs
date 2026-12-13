import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {readFileSync} from "node:fs";
import {createActionEvents} from "../../src/gameplay/actionEvents.js";
import {createWeeklyChallenges,WEEKLY_KEY} from "../../src/gameplay/weeklyChallenges.js";
import {SKINS} from "../../src/gameplay/skinCatalog.js";
import {createCosmeticsStore} from "../../src/gameplay/cosmetics.js";
import {isRuntimeActive} from "../../src/core/runtimeState.js";
import {SOLAR_MASTERY_ID,VOID_MASTERY_ID} from "../../src/gameplay/zoneMastery.js";

export function verifyRecenter({app,frame,hz,mode}){
  const menu=()=>app.children.find(e=>e.className==="main-menu");
  const modeList=()=>menu().children.find(e=>e.className==="mode-selection");
  menu().children.find(e=>e.textContent==="JOUER").emit("click");
  modeList().children.find(e=>e.textContent===({story:"HISTOIRE",infinite:"VOYAGE INFINI",survival:"SURVIE"})[mode]).emit("click");
  const game=globalThis.probe;
  assert.equal(game.mode,mode);
  if(mode==="story")game.storyDisplay.element.children[0].children.find(c=>c.textContent==="CONTINUER").emit("click");
  assert.ok(isRuntimeActive());
  frame();frame();
  game.movement.addSegments(20);
  let wrap=false;
  for(let i=0;i<hz*15;i++){
    const before=game.movement.snapshot(),hp=game.stability.snapshot().stability,points=game.score.snapshot().points;
    game.movement.aimAt(1800,before.y);
    frame();
    const after=game.movement.snapshot();
    if(mode==="survival"&&!isRuntimeActive()){
      assert.ok(after.x>940,"strict mode ends on the real edge, not at the old reset point");
      assert.equal(game.stabilityDisplay.gameOverElement.children[1].textContent,"Sortie d’arène");
      assert.equal(after.segmentCount,before.segmentCount);
      assert.equal(game.score.snapshot().points,points);
      assert.equal(game.stability.snapshot().stability,hp);
      assert.ok(after.trail.length>2);
      const old=localStorage.getItem("nyrSurvivalStatisticsV1");
      assert.equal(old,null);
      assert.equal(JSON.parse(localStorage.getItem("nyrSurvivalStrictStatisticsV1")).totals.completedRuns,1);
      const frozen=game.movement.snapshot();frame();frame();
      assert.deepEqual(game.movement.snapshot(),frozen);wrap=true;break;
    }
    if(after.x<before.x-40){
      assert.equal(after.x,940*.38);assert.equal(after.y,196);
      assert.ok(Math.abs((after.simulationTime-before.simulationTime)-1/hz)<1e-8);
      assert.equal(after.segmentCount,before.segmentCount);
      assert.equal(game.stability.snapshot().stability,hp);
      assert.equal(game.score.snapshot().points,points);
      assert.ok(isRuntimeActive());
      assert.ok(after.trail.length<=2);wrap=true;break;
    }
  }
  assert.equal(wrap,true);
}
if(!process.env.NYR_RECENTER_MODE){
  for(const mode of ["story","infinite","survival"])for(const hz of [30,60,120]){
    const r=spawnSync(process.execPath,[fileURLToPath(new URL("./pack30Replay.test.mjs",import.meta.url)),String(hz)],
      {encoding:"utf8",env:{...process.env,NYR_RECENTER_MODE:mode}});
    assert.equal(r.status,0,r.stderr);
  }
  const memory=new Map();let reject=false;
  const storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>{if(reject)throw Error("quota");memory.set(k,v);}};
  let date=new Date(2026,11,13,16);
  const options={getStorage:()=>storage,now:()=>date};
  let wallet=createWeeklyChallenges(options);
  assert.equal(wallet.purchaseSkin(SOLAR_MASTERY_ID),false);assert.equal(wallet.purchaseSkin(VOID_MASTERY_ID),false);
  const run={stability:100,combo:2,time:70,score:400};
  for(let i=1;i<=4;i++)assert.equal(wallet.recordStoryChapter(i,run,i!==2),true);
  assert.ok(!wallet.snapshot().ownedSkins.includes(SOLAR_MASTERY_ID));
  const balance=wallet.snapshot().balance;
  reject=true;assert.equal(wallet.recordStoryChapter(2,run,true),false);
  assert.ok(!wallet.snapshot().ownedSkins.includes(SOLAR_MASTERY_ID));
  reject=false;assert.equal(wallet.recordStoryChapter(2,run,true),true);
  assert.equal(wallet.snapshot().balance,balance);
  wallet.recordStoryChapter(2,run,true);assert.equal(wallet.snapshot().ownedSkins.filter(v=>v===SOLAR_MASTERY_ID).length,1);
  wallet.recordSurvival({cycles:1});assert.ok(!wallet.snapshot().ownedSkins.includes(VOID_MASTERY_ID));
  const afterOne=wallet.snapshot().balance;
  wallet.recordSurvival({cycles:2});assert.equal(wallet.snapshot().balance,afterOne);
  date=new Date(2026,11,14,16);wallet=createWeeklyChallenges(options);
  assert.ok(wallet.masterySnapshot().every(x=>x.completed));
  assert.equal(createCosmeticsStore(wallet,()=>storage).equip(VOID_MASTERY_ID),true);
  assert.deepEqual(wallet.snapshot().ownedSkins,[SOLAR_MASTERY_ID,VOID_MASTERY_ID]);
  assert.equal(JSON.parse(memory.get(WEEKLY_KEY)).ownedSkins.length,2);
  for(const skin of SKINS.filter(s=>s.unlock)){
    assert.equal(skin.price,null);
    for(const parts of Object.values(skin.forms))for(const path of Object.values(parts))
      assert.match(readFileSync(new URL("../../"+path.slice(2), import.meta.url),"utf8"),/^<svg/);
  }
  let cleared=0;
  const event=createActionEvents({random:()=>.4,initialDelay:()=>.05,onRainCleared:()=>cleared++});
  const base={zone:"zone-2",width:940,height:392,head:{x:50,y:195}};
  for(let i=0;i<960;i++)event.update(1/60,base);
  assert.equal(cleared,1);
  event.reset();for(let i=0;i<100;i++)event.update(1/60,base);event.reset();
  assert.equal(cleared,1,"reset during rain does not validate mastery");
}
