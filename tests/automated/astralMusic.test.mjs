import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createGameplayAudio,GAMEPLAY_SOUNDS,AUDIO_PREFERENCES_KEY,ASTRAL_MUSIC_URL } from "../../src/systems/gameplayAudio.js";
let instance;
class AudioContext {
  constructor(){instance=this;this.state="suspended";this.currentTime=20;this.sources=[];this.ramps=[];}
  async resume(){this.state="running";}
  createGain(){
    const ramps=this.ramps;
    return {gain:{value:1,setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v,t){ramps.push([v,t]);},cancelScheduledValues(){}},connect(){},disconnect(){}};
  }
  createBufferSource(){
    const x={start(_when,offset){this.offset=offset;this.started=true},stop(){this.stopped=true;this.onended?.()},connect(){},disconnect(){}};
    this.sources.push(x);return x;
  }
  async decodeAudioData(data){return data;}
}
const bank=new Map();
const getStorage=()=>({getItem:k=>bank.get(k),setItem:(k,v)=>bank.set(k,v)});
const wanted=[];
const fetchAudio=async url=>{
  wanted.push(url.pathname);
  const bytes=readFileSync(url);
  return {ok:true,arrayBuffer:async()=>({duration:url.pathname.endsWith(".mp3")?48:1,bytes})};
};
const audio=createGameplayAudio({Context:AudioContext,fetchAudio,getStorage});
await audio.unlock();
assert.equal(wanted.filter(s=>s.endsWith(".mp3")).length,0,"music not downloaded in a menu");
assert.equal(instance.sources.length,0);
audio.setActive(true);await new Promise(r=>setImmediate(r));
assert.equal(wanted.length,Object.keys(GAMEPLAY_SOUNDS).length+1);
const playing=()=>instance.sources.filter(s=>s.started&&!s.stopped);
const music=()=>playing().filter(s=>s.loop&&s.buffer.duration===48);
assert.equal(music().length,1);assert.equal(music()[0].offset,0);
assert.equal(audio.play("collision"),true);assert.ok(instance.ramps.some(([v])=>v===.085),"danger brings down the background only");
instance.currentTime=22;
audio.setActive(false,true);assert.equal(playing().length,0);
audio.setActive(true);assert.equal(music()[0].offset,2);
audio.setEnabled(false);assert.equal(music().length,1);assert.equal(audio.play("collision"),false);
audio.setMusicEnabled(false);assert.equal(playing().length,0);
audio.setEnabled(true);assert.equal(audio.play("transform_spectre"),true);
assert.equal(audio.play("transform_nocturne"),true);assert.equal(audio.play("transform_devoreur"),true);
assert.equal(music().length,0);
audio.setMusicEnabled(true);assert.equal(music().length,1);
audio.setHidden(true);assert.equal(playing().length,0);
audio.setHidden(false);assert.equal(music().length,1);
assert.deepEqual(JSON.parse(bank.get(AUDIO_PREFERENCES_KEY)),{version:1,enabled:true,musicEnabled:true});
bank.set(AUDIO_PREFERENCES_KEY,JSON.stringify({version:1,enabled:false}));
const migrated=createGameplayAudio({Context:null,getStorage});
assert.equal(migrated.isEnabled(),false);assert.equal(migrated.isMusicEnabled(),false);
const keys=["transform_spectre","transform_nocturne","transform_devoreur"];
assert.equal(new Set(keys.map(k=>GAMEPLAY_SOUNDS[k])).size,3);
assert.ok(readFileSync(ASTRAL_MUSIC_URL).length<450_000);
