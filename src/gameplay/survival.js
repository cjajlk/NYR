import { NYR_PROTOTYPE_CONFIG, MAX_VISIBLE_SEGMENTS } from "./nyrPrototypeConfig.js";

export const CLASSIC_SURVIVAL_STATISTICS_KEY="nyrSurvivalStatisticsV1";
export const STRICT_SURVIVAL_STATISTICS_KEY="nyrSurvivalStrictStatisticsV1";
export const hasLeftSurvivalArena=(head,width,height)=>head.x<0||head.y<0||head.x>width||head.y>height;
export function renderSurvivalBorder(ctx,head,width,height){
  if(width<32||height<32)return;
  const clearance=Math.max(0,Math.min(head.x,head.y,width-head.x,height-head.y));
  const intensity=Math.max(0,1-clearance/62);
  ctx.save();
  ctx.strokeStyle=`rgba(255,136,135,${.28+intensity*.36})`;ctx.lineWidth=2;
  ctx.strokeRect(4,4,width-8,height-8);
  if(intensity>0){
    ctx.strokeStyle=`rgba(255,191,148,${intensity*.65})`;ctx.lineWidth=1.6;
    ctx.beginPath();
    if(head.x<62){ctx.moveTo(6,Math.max(7,head.y-34));ctx.lineTo(6,Math.min(height-7,head.y+34));}
    if(width-head.x<62){ctx.moveTo(width-6,Math.max(7,head.y-34));ctx.lineTo(width-6,Math.min(height-7,head.y+34));}
    if(head.y<62){ctx.moveTo(Math.max(7,head.x-34),6);ctx.lineTo(Math.min(width-7,head.x+34),6);}
    if(height-head.y<62){ctx.moveTo(Math.max(7,head.x-34),height-6);ctx.lineTo(Math.min(width-7,head.x+34),height-6);}
    ctx.stroke();
  }
  ctx.restore();
}

export const SURVIVAL_CHALLENGES = Object.freeze([
  { id: "time", title: "Premier survivant", reward: 50, metric: "activeTime", target: 300 },
  { id: "length", title: "Maître des trajectoires", reward: 75, metric: "maxLength", target: 80 },
  { id: "cycle", title: "Survivant du Vide", reward: 125, metric: "cycles", target: 1 }
].map(Object.freeze));
export const survivalSpeed = cycles => 1 + Math.min(4, Math.max(0, Math.floor(cycles))) * 0.05;

// Physical trail only: skip four neighbours (56 px), radius 10.5 px.
// Only materialized segments participate; never extend a short initialization trail.
export function hasSelfCollision(movement, config = NYR_PROTOTYPE_CONFIG) {
  const radius = config.segmentSpacingPixels * 0.75;
  const trail = movement.trail;
  let travelled = 0, segment = 5;
  const limit = Math.min(MAX_VISIBLE_SEGMENTS, movement.segmentCount);
  for (let i = 1; i < trail.length && segment <= limit; i++) {
    const a = trail[i - 1], b = trail[i];
    const distance = Math.hypot(b.x - a.x, b.y - a.y);
    if (!distance) continue;
    while (segment <= limit && segment * config.segmentSpacingPixels <= travelled + distance) {
      const t = (segment * config.segmentSpacingPixels - travelled) / distance;
      if (Math.hypot(a.x + (b.x - a.x) * t - movement.x,
        a.y + (b.y - a.y) * t - movement.y) <= radius) return true;
      segment++;
    }
    travelled += distance;
  }
  return false;
}

export function createSurvivalRun(readMetrics, wallet) {
  let maxLength = 0, cause = null;
  const rewards = new Map();
  function observe() {
    const run = readMetrics();
    maxLength = Math.max(maxLength, run.segmentCount);
    const metrics = { ...run, maxLength };
    for (const challenge of wallet.recordSurvival(metrics)) rewards.set(challenge.id, challenge);
    return snapshot();
  }
  function snapshot() { return Object.freeze({ maxLength, cause, survival: true, rewards: [...rewards.values()] }); }
  function defeat(reason) { if (cause === null) cause = reason; }
  return Object.freeze({ observe, snapshot, defeat });
}
