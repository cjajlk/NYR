import { createVoidParasite } from "./voidParasite.js";
import { movingCircleContact, parasiteImpulseTarget } from "./voidParasiteCollisions.js";
import { createAstralImpulse } from "./astralImpulse.js";
import { createAstralImpulseCombat } from "./astralImpulseCombat.js";
import { createImpulsePresentation } from "./impulsePresentation.js";
import { createNyrScore } from "./nyrScore.js";
import { createNyrStability } from "./nyrStability.js";
import { MOBILE_ASTEROID_CONFIG } from "./mobileAsteroidSystem.js";
import { findParasiteSpawn, isParasiteSpawnSafe, isParasiteCorridorSafe } from "./voidParasitePlacement.js";

let serial = 0;
// Isolated owner only: no normal mode imports this module. This update owns the
// single impulse advance; hooks probe its unchanged sweep for every FSM portion.
export function createVoidParasiteCombat({ parasiteOptions = {}, energy = createAstralImpulse(),
  score = createNyrScore(), stability = createNyrStability(), readHead = null,
  readState = () => ({ active: true }), canTakeDamage = null,
  audio = { play() {} }, onScore = () => {}, onGameOver = () => {} } = {}) {
  const owner = ++serial;
  let ended = false, frameAllowed = true, lastHead = { x: 0, y: 0 }, candidate = null, parasite;
  let pendingContact = null, lastSize = null, lastZone = null, transitioning = false;
  let lastStability = stability.snapshot().stability;
  const state = () => { const current = readState(); return { ...current, active: !ended && frameAllowed && current.active === true }; };
  const combat = createAstralImpulseCombat({ energy, readHead: readHead ?? (() => lastHead), readState: state,
    onNeutralized(amount, id) {
      const value = amount === 75 ? score.awardNeutralizedParasite() : score.awardNeutralizedDanger();
      presentation.confirmed(id, amount);
      onScore(value, Object.freeze({ amount, id }));
    }
  });
  const presentation = createImpulsePresentation({ combat, audio });
  parasite = createVoidParasite({ ...parasiteOptions,
    requestSpawn: parasiteOptions.requestSpawn ?? (context => findParasiteSpawn(context, context.config)),
    isSpawnSafe(candidate, context) {
      return isParasiteSpawnSafe(candidate, context, context.config) &&
        (!parasiteOptions.isSpawnSafe || parasiteOptions.isSpawnSafe(candidate, context) === true);
    },
    isCorridorValid(context) {
      return isParasiteCorridorSafe(context) &&
        (!parasiteOptions.isCorridorValid || parasiteOptions.isCorridorValid(context) === true);
    },
    detectContact(portion) {
      const fraction = movingCircleContact(portion.headFrom, portion.headTo, portion.from, portion.to,
        MOBILE_ASTEROID_CONFIG.headCollisionRadiusPixels + parasite.snapshot().radius);
      return fraction === null ? null : { fraction };
    },
    detectNeutralization(portion) {
      candidate = parasiteImpulseTarget(portion, `parasite:${owner}:${portion.generation}`, parasite.snapshot().radius);
      if (!candidate) return null;
      const time = combat.firstIntersection(candidate);
      return time === null ? null : { fraction: Math.max(0, Math.min(1, (time - portion.activeFrom) / (portion.activeTo - portion.activeFrom))) };
    },
    onContact(event) {
      // Commit damage only after every portion has had its offensive check.
      // A later neutralization in this same step discards this contact.
      pendingContact = event;
    },
    onNeutralized(event) {
      // The FSM has already removed the actor before any confirmation or score.
      if (parasite.snapshot().phase !== "destroyed" || !candidate) return;
      const target = { ...candidate, impactPosition: event.position };
      if (presentation.intersects(target)) presentation.confirmNeutralized(target.id);
      candidate = null;
    }
  });
  function update(delta, frame = {}) {
    if (ended) return parasite.snapshot();
    const current = readState();
    if (current.transitioning || frame.transitioning) {
      if (!transitioning) interrupt("zone-change");
      transitioning = true;
      return parasite.snapshot();
    }
    transitioning = false;
    const size = Number.isFinite(frame.width) && Number.isFinite(frame.height) ? [frame.width, frame.height] : null;
    const zone = frame.zone ?? current.zone ?? null;
    const changedSize = lastSize && size && (lastSize[0] !== size[0] || lastSize[1] !== size[1]);
    const changedZone = lastZone !== null && zone !== null && lastZone !== zone;
    lastSize = size; lastZone = zone;
    if (changedZone || changedSize || frame.portalEntered || frame.recentered) {
      interrupt(changedZone ? "zone-change" : changedSize ? "resize" : frame.portalEntered ? "portal" : "recenter");
      return parasite.snapshot();
    }
    if (frame.active === false || current.active !== true) {
      interrupt("pause");
      return parasite.snapshot();
    }
    if (!Number.isFinite(delta) || delta <= 0 || !frame.head || !Number.isFinite(frame.head.x) || !Number.isFinite(frame.head.y)) return parasite.snapshot();
    if (stability.snapshot().stability <= 0) { finish(); return parasite.snapshot(); }
    const hp = stability.snapshot().stability;
    if (!canTakeDamage && hp < lastStability) parasite.noteDamage();
    lastStability = hp;
    const dt = Math.min(0.05, delta);
    frameAllowed = true;
    lastHead = { ...frame.head }; candidate = null; pendingContact = null;
    combat.update(dt);
    presentation.update(dt);
    parasite.update(dt, { ...frame, bodyTrail: frame.bodyTrail ?? frame.head.trail, active: true });
    const contact = pendingContact; pendingContact = null;
    if (contact && state().active && parasite.snapshot().phase !== "destroyed" &&
        (canTakeDamage ? canTakeDamage(contact) : !contact.protected)) {
      const before = stability.snapshot().stability;
      // Existing numeric -20 operation and standard damage/statistics callback.
      const after = stability.applyCorruptionContact().stability;
      if (!canTakeDamage && after < before)
        parasite.noteDamage(Math.max(0, parasite.snapshot().activeTime - contact.time));
      lastStability = after;
      if (before > 0 && after === 0) finish();
    }
    return parasite.snapshot();
  }
  function finish() {
    if (ended) return;
    interrupt("game-over");
    onGameOver(Object.freeze({ cause: "void-parasite", stability: 0 }));
  }
  function interrupt(reason) {
    parasite.interrupt(reason); candidate = null; pendingContact = null; frameAllowed = false;
    if (reason !== "pause") presentation.cancel();
    if (reason === "game-over" || reason === "session-end") ended = true;
  }
  return Object.freeze({ update, interrupt,
    trigger: () => stability.snapshot().stability > 0 && presentation.trigger(),
    noteDamage() { if (!canTakeDamage) parasite.noteDamage(); lastStability = stability.snapshot().stability; },
    parasite, combat, presentation, energy, score, stability,
    snapshot: () => Object.freeze({ parasite: parasite.snapshot(), impulse: combat.snapshot(), score: score.snapshot(), stability: stability.snapshot(), ended }) });
}
