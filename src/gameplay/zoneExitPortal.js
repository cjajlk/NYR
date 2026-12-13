import { NYR_ZONE_PROGRESSION_CONFIG } from "./nyrZoneProgression.js";
export const PORTAL_CONFIG = Object.freeze({ radius: 28, contactRadius: 24, margin: 56 });
export function createZoneExitPortal(onEnter, threshold = NYR_ZONE_PROGRESSION_CONFIG.zoneTwoThresholdFragments) {
  let state = { active: false, used: false, x: 0, y: 0 };
  let readyForContact = true;
  function reset() {
    state = { active: false, used: false, x: 0, y: 0 };
    readyForContact = true;
  }
  function place(width, height, head, fragments, asteroid) {
    const margin = Math.min(PORTAL_CONFIG.margin, width / 4, height / 4);
    const occupied = [...(head.trail ?? []), ...fragments];
    if (asteroid?.active) occupied.push(asteroid);
    let best;
    for (let row = 0; row <= 4; row++) for (let column = 0; column <= 6; column++) {
      const point = { x: margin + (width - 2 * margin) * column / 6,
        y: margin + (height - 2 * margin) * row / 4 };
      const distance = Math.hypot(point.x - head.x, point.y - head.y);
      const clearance = Math.min(...occupied.map(p => Math.hypot(point.x - p.x, point.y - p.y) - (p.radius ?? 0)), 1000);
      const safe = distance >= 140 && clearance >= 60;
      const rank = (safe ? 10000 : 0) + Math.min(distance, 250) + Math.min(clearance, 120);
      if (!best || rank > best.rank) best = { ...point, rank };
    }
    state.x = best.x; state.y = best.y;
  }
  function unlock(count, width, height, head, fragments, asteroid) {
    if (state.active || state.used || count < threshold) return;
    place(width, height, head, fragments, asteroid);
    state.active = true;
  }
  function update(head) {
    if (!state.active) return;
    const touching = Math.hypot(head.x - state.x, head.y - state.y) <= PORTAL_CONFIG.contactRadius;
    if (!readyForContact) { if (!touching) readyForContact = true; return; }
    if (!touching) return;
    state.active = false; state.used = true;
    onEnter();
  }
  function translate(offset) {
    if (!state.active) return;
    state.x += offset.x; state.y += offset.y;
  }
  function revalidate(width, height, head, fragments, asteroid) {
    if (!state.active) return;
    const margin = Math.min(PORTAL_CONFIG.margin, width / 4, height / 4);
    if (state.x < margin || state.x > width - margin || state.y < margin || state.y > height - margin) {
      place(width, height, head, fragments, asteroid);
    }
    // A resize is never an entry gesture: require separation if it overlaps Nyr.
    readyForContact = Math.hypot(head.x - state.x, head.y - state.y) > PORTAL_CONFIG.contactRadius;
  }
  return Object.freeze({ reset, unlock, update, translate, revalidate, snapshot: () => Object.freeze({ ...state }) });
}
const VORTEX_COLORS = [
  ["#f3edff", "#a68cff", "#7971ff", "124,115,255"],
  ["#e6fcff", "#77eaff", "#399df1", "83,207,255"],
  ["#fff1fa", "#f4a6ee", "#b563ed", "206,105,244"],
  ["#fff6de", "#f2c877", "#d46eaf", "238,160,169"]
];

export function renderZoneExitPortal(context, portal, time = 0, zoneIndex = 0, reducedMotion = false) {
  if (!portal.active) return false;
  const r = PORTAL_CONFIG.radius, [light, accent, mid, haze] = VORTEX_COLORS[zoneIndex] ?? VORTEX_COLORS[0];
  const phase = reducedMotion ? 0 : (time % 24) * Math.PI / 3;
  const tau = Math.PI * 2;
  context.save();
  context.translate(portal.x, portal.y);
  const halo = context.createRadialGradient(0, 0, 0, 0, 0, r * 1.52);
  halo.addColorStop(0, "#050417"); halo.addColorStop(.31, "#0b0826");
  halo.addColorStop(.64, `rgba(${haze},.30)`); halo.addColorStop(1, `rgba(${haze},0)`);
  context.fillStyle = halo;
  context.beginPath(); context.arc(0, 0, r * 1.52, 0, tau); context.fill();
  context.lineCap = "round";
  for (let arm = 0; arm < 3; arm++) {
    const start = phase + arm * tau / 3;
    for (let layer = 0; layer < 3; layer++) {
      context.beginPath();
      for (let i = 0; i <= 23; i++) {
        const t = i / 23, a = start - t * 5.3, ri = 4 + r * .98 * t;
        const x = Math.cos(a) * ri, y = Math.sin(a) * ri * .91;
        if (i === 0) context.moveTo(x, y); else context.lineTo(x, y);
      }
      context.strokeStyle = [mid, accent, light][layer];
      context.globalAlpha = [.26,.82,.72][layer]; context.lineWidth = [7,3.2,.95][layer];
      context.stroke();
    }
  }
  context.globalAlpha = 1;
  context.beginPath(); context.arc(0, 0, 5.8, 0, tau);
  context.fillStyle = "#080517"; context.fill();
  context.strokeStyle = accent; context.lineWidth = 1.15; context.stroke();
  for (let i = 0; i < (reducedMotion ? 4 : 9); i++) {
    const t = ((i / 9 - phase * .055) % 1 + 1) % 1;
    const a = i * 2.4 + phase * .72, ri = 13 + 28 * t;
    context.globalAlpha = .29 + .61 * (1 - t);
    context.fillStyle = i % 3 ? light : accent;
    context.beginPath(); context.arc(Math.cos(a) * ri, Math.sin(a) * ri * .91, 1 + (1 - t) * 1.2, 0, tau); context.fill();
  }
  context.restore();
  return true;
}
