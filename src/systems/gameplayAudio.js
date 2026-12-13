export const GAMEPLAY_SOUNDS = Object.freeze({
  fragment1: "nyr_fragment_absorb_1", fragment2: "nyr_fragment_absorb_2",
  fragment3: "nyr_fragment_absorb_3", pure: "nyr_fragment_pur",
  collision: "nyr_collision", corruption: "nyr_corruption_hit",
  portal: "nyr_portal_enter", death: "nyr_death", movement: "nyr_movement_loop",
  impulse: "nyr_impulse", impulseNeutralized: "nyr_impulse_neutralized",
  transform_spectre: "nyr_transform_spectre", transform_nocturne: "nyr_transform_nocturne",
  transform_devoreur: "nyr_transform_devoreur"
});
export const AUDIO_REVISION = "audio-20261213";
export const ASTRAL_MUSIC_URL = new URL(`../../assets/audio/music/nyr_nappe_astrale.mp3?v=${AUDIO_REVISION}`, import.meta.url);
export const AUDIO_PREFERENCES_KEY = "nyrAudioPreferencesV1";

export function createGameplayAudio({
  Context = globalThis.AudioContext ?? globalThis.webkitAudioContext,
  fetchAudio = globalThis.fetch?.bind(globalThis),
  getStorage = () => globalThis.localStorage
} = {}) {
  let context = null, master = null, mix = null, movement = null;
  let active = false, enabled = true, musicEnabled = true, hidden = false, variant = 0;
  let music = null, musicGain = null, musicBuffer = null, musicLoading = null, musicAnchor = 0, musicOffset = 0;
  try {
    const preferences = JSON.parse(getStorage()?.getItem(AUDIO_PREFERENCES_KEY) ?? "null");
    if (preferences?.version === 1 && typeof preferences.enabled === "boolean") {
      enabled = preferences.enabled;
      // Preserve silence for anyone who muted the older all-sound switch.
      musicEnabled = typeof preferences.musicEnabled === "boolean" ? preferences.musicEnabled : enabled;
    }
  } catch { /* Unavailable storage keeps the existing default and gameplay working. */ }
  let loading = null;
  const buffers = new Map(), voices = new Set();
  const impulseVoices = new Set();
  function stopImpulse() {
    for (const voice of impulseVoices) { try { voice.stop(); } catch {} }
    impulseVoices.clear();
  }

  function stopMovement() {
    if (!movement) return;
    try { movement.stop(); } catch {}
    movement = null;
  }
  function silenceEffects() {
    stopMovement();
    for (const voice of voices) { try { voice.stop(); } catch {} }
    voices.clear();
    impulseVoices.clear();
  }
  function syncMovement() {
    if (!active || !enabled || hidden || context?.state !== "running") { stopMovement(); return; }
    if (movement || !buffers.has("movement")) return;
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffers.get("movement"); source.loop = true;
    gain.gain.setValueAtTime(0, context.currentTime);
    gain.gain.linearRampToValueAtTime(0.055, context.currentTime + 0.25);
    source.connect(gain); gain.connect(master);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    source.start(); movement = source;
  }
  function stopMusic() {
    if (!music) return;
    const source=music;music=null;musicGain=null;
    const duration=musicBuffer?.duration ?? 0;
    if(duration>0)musicOffset=(musicOffset+Math.max(0,context.currentTime-musicAnchor))%duration;
    try{source.stop();}catch{}
  }
  async function ensureMusic(){
    if(!musicEnabled||!active||hidden||!context||!fetchAudio||musicBuffer)return;
    if(!musicLoading)musicLoading=(async()=>{
      try{
        const response=await fetchAudio(ASTRAL_MUSIC_URL);
        if(response.ok)musicBuffer=await context.decodeAudioData(await response.arrayBuffer());
      }catch{ /* Missing music never blocks play or sound effects. */ }
    })();
    await musicLoading;
    if(musicBuffer)syncMusic();
    else musicLoading=null;
  }
  function syncMusic(){
    if(!musicEnabled||!active||hidden||context?.state!=="running"){
      stopMusic();return;
    }
    if(!musicBuffer){ if(!musicLoading)void ensureMusic();return; }
    if(music)return;
    try{
      const source=context.createBufferSource(), gain=context.createGain();
      source.buffer=musicBuffer;source.loop=true;
      gain.gain.setValueAtTime(0,context.currentTime);
      gain.gain.linearRampToValueAtTime(0.16,context.currentTime+.38);
      source.connect(gain);gain.connect(mix);
      source.onended=()=>{source.disconnect();gain.disconnect();};
      musicAnchor=context.currentTime;source.start(0,musicOffset);music=source;musicGain=gain;
    }catch{ /* No audio device also means no impact on the game loop. */ }
  }
  function silence(){silenceEffects();stopMusic();}
  function persistPreferences(){
    try{getStorage()?.setItem(AUDIO_PREFERENCES_KEY, JSON.stringify({version:1,enabled,musicEnabled}));}catch{}
  }
  async function unlock() {
    if (!Context || !fetchAudio) return false;
    try {
      if (!context) {
        context = new Context(); master = context.createGain();mix=context.createGain();
        master.gain.value = 0.65;master.connect(mix);mix.connect(context.destination);
        if (context.createDynamicsCompressor) {
          const limiter = context.createDynamicsCompressor();
          limiter.threshold.value = -12; limiter.knee.value = 12;
          limiter.ratio.value = 8; limiter.attack.value = 0.003; limiter.release.value = 0.15;
          mix.disconnect();mix.connect(limiter);limiter.connect(context.destination);
        }
      }
      // Called from a real pointer/key gesture, including after mobile interruption.
      await context.resume();
      if (!loading) loading = Promise.all(Object.entries(GAMEPLAY_SOUNDS).map(async ([key, name]) => {
        try {
          const response = await fetchAudio(new URL(`../../assets/audio/sfx/${name}.wav?v=${AUDIO_REVISION}`, import.meta.url));
          if (!response.ok) return;
          buffers.set(key, await context.decodeAudioData(await response.arrayBuffer()));
        } catch { /* A missing sound must never interrupt gameplay. */ }
      }));
      await loading;
      syncMovement();syncMusic();return context.state === "running";
    } catch { return false; }
  }
  function play(kind) {
    if (!active || !enabled || hidden || context?.state !== "running") return false;
    const key = kind === "fragment" ? `fragment${variant++ % 3 + 1}` : kind;
    const buffer = buffers.get(key);
    // Do not replay missed events once loading/unlock finishes.
    const isImpulse = key === "impulse" || key === "impulseNeutralized";
    if (!buffer || voices.size >= 12 || (isImpulse && impulseVoices.size >= 2)) return false;
    try {
      const source = context.createBufferSource(); source.buffer = buffer;
      source.connect(master); voices.add(source);
      if (isImpulse) impulseVoices.add(source);
      source.onended = () => { voices.delete(source); impulseVoices.delete(source); source.disconnect(); };
      source.start();
      if((key==="collision"||key==="corruption"||key.startsWith("transform_"))&&musicGain?.gain.cancelScheduledValues){
        const g=musicGain.gain,t=context.currentTime;
        g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);
        g.linearRampToValueAtTime(.085,t+.035);
        g.linearRampToValueAtTime(.16,t+(key.startsWith("transform_") ? .72 : .36));
      }
      return true;
    } catch { return false; }
  }
  function setActive(value, stopEffects = false) {
    active = Boolean(value);
    if (stopEffects) silence();
    syncMovement();syncMusic();
  }
  function setHidden(value) { hidden = Boolean(value); if (hidden) silence(); syncMovement();syncMusic(); }
  function setEnabled(value) {
    enabled=Boolean(value);persistPreferences();
    if(!enabled)silenceEffects();
    syncMovement();
  }
  function setMusicEnabled(value){
    musicEnabled=Boolean(value);persistPreferences();syncMusic();
  }
  return Object.freeze({ unlock, play, setActive, setHidden, setEnabled, setMusicEnabled, silence, stopImpulse,
    isEnabled: () => enabled, isMusicEnabled:()=>musicEnabled });
}
