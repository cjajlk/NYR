import { VOID_PARASITE_CONFIG } from "./voidParasite.js";

const point = p => Boolean(p && Number.isFinite(p.x) && Number.isFinite(p.y));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function segmentDistance(p, a, b) {
  const x = b.x - a.x, y = b.y - a.y, length = x * x + y * y;
  const t = length ? Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / length)) : 0;
  return Math.hypot(p.x - a.x - t * x, p.y - a.y - t * y);
}
function terrain(p, frame, config) {
  return point(p) && Number.isFinite(frame.width) && Number.isFinite(frame.height) &&
    Math.min(frame.width, frame.height) >= config.minimumDimension &&
    p.x >= config.edgeMargin && p.y >= config.edgeMargin &&
    p.x <= frame.width - config.edgeMargin && p.y <= frame.height - config.edgeMargin;
}
function portalsSafe(a, b, frame, config) {
  return (frame.portals ?? []).every(portal => !portal.active ||
    (point(portal) && segmentDistance(portal, a, b) >= config.spawnPortalDistance));
}
function hazardsSafe(p, frame, config) {
  const gap = config.radius + 16;
  const hazards = [...(frame.hazards ?? [])];
  if (frame.asteroid?.active) hazards.push(frame.asteroid);
  if (["warning", "active"].includes(frame.pocket?.phase)) hazards.push(frame.pocket);
  for (const hazard of hazards) {
    if (hazard.active === false || ["inactive", "cooldown"].includes(hazard.phase)) continue;
    if (!point(hazard) || !Number.isFinite(hazard.radius) || hazard.radius < 0 || distance(p, hazard) < hazard.radius + gap) return false;
  }
  const event = frame.actionEvents?.event;
  if (event?.kind === "wave") {
    if (!point(event) || !Number.isFinite(event.maximum) || distance(p, event) < event.maximum + gap) return false;
  } else if (event?.kind === "rain") {
    for (const meteor of event.meteors) {
      if (meteor.done) continue;
      if (!point(meteor) || !Number.isFinite(meteor.radius)) return false;
      if (event.phase === "warning") {
        const a = meteor.vx ? { x: 0, y: meteor.y } : { x: meteor.x, y: 0 };
        const b = meteor.vx ? { x: frame.width, y: meteor.y } : { x: meteor.x, y: frame.height };
        if (segmentDistance(p, a, b) < meteor.radius + gap) return false;
      } else if (distance(p, meteor) < meteor.radius + gap) return false;
    }
  }
  return (frame.fragments ?? []).every(fragment => point(fragment) && distance(p, fragment) >=
    (fragment.kind === "corruption" ? 8 + gap : 32));
}

/* Snapshots only. Missing physical trail data refuses placement; an explicitly
 * empty trail is valid for a controlled fixture with no materialized body.
 * No visual sprite dimensions, retries, timers, storage or global state here.
 */
export function isParasiteSpawnSafe(candidate, frame, config = VOID_PARASITE_CONFIG) {
  if (frame.transitioning || frame.active === false || !terrain(candidate, frame, config) ||
      !point(frame.head) || distance(candidate, frame.head) < config.spawnHeadDistance) return false;
  const trail = frame.bodyTrail ?? frame.head.trail;
  if (!Array.isArray(trail) || trail.length > 2048 || !trail.every(point)) return false;
  if (trail.some(p => distance(candidate, p) < config.spawnBodyDistance)) return false;
  for (let i = 1; i < trail.length; i++)
    if (segmentDistance(candidate, trail[i - 1], trail[i]) < config.spawnBodyDistance) return false;
  if (!portalsSafe(candidate, candidate, frame, config) || !hazardsSafe(candidate, frame, config)) return false;
  return (frame.blockedRects ?? []).every(r => Number.isFinite(r.left) && Number.isFinite(r.right) &&
    Number.isFinite(r.top) && Number.isFinite(r.bottom) &&
    (candidate.x + config.radius < r.left || candidate.x - config.radius > r.right ||
      candidate.y + config.radius < r.top || candidate.y - config.radius > r.bottom));
}

export function findParasiteSpawn(frame, config = VOID_PARASITE_CONFIG) {
  if (!Number.isFinite(frame.width) || !Number.isFinite(frame.height) ||
      Math.min(frame.width, frame.height) < config.minimumDimension) return null;
  // At most 35 deterministic candidates, only when the FSM requests a retry.
  for (let row = 0; row < 5; row++) for (let column = 0; column < 7; column++) {
    const candidate = { x: config.edgeMargin + (frame.width - 2 * config.edgeMargin) * column / 6,
      y: config.edgeMargin + (frame.height - 2 * config.edgeMargin) * row / 4 };
    if (isParasiteSpawnSafe(candidate, frame, config)) return Object.freeze(candidate);
  }
  return null;
}

export function isParasiteCorridorSafe({ from, to, frame, config = VOID_PARASITE_CONFIG }) {
  return terrain(from, frame, config) && terrain(to, frame, config) && portalsSafe(from, to, frame, config);
}
