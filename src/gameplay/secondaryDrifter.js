import { MOBILE_ASTEROID_CONFIG, createMobileAsteroidSystem } from "./mobileAsteroidSystem.js";

export const DRIFTER_ESCORT = Object.freeze({ "zone-2": 14, "zone-3": 8, "zone-4": 8 });
export const ESCORT_SAFE_GAP = .8;
const config = Object.freeze({
  ...MOBILE_ASTEROID_CONFIG, speedPixelsPerSecond: 52, radiusPixels: 18,
  minimumHeadSpawnDistancePixels: 155, minimumFragmentSpawnDistancePixels: 64
});

export function createSecondaryDrifter({ random, onHeadContactStarted } = {}) {
  const rock = createMobileAsteroidSystem({ random, config, onHeadContactStarted, requireSafeLaunch:true });
  let activeSeconds = 0, zone = null, retry = 0;
  function reset(nextZone = null) {
    activeSeconds = 0; retry = 0; zone = nextZone; rock.clear();
  }
  function update(dt, { currentZone, width, height, head, primary, blocked = false, enabled = true }) {
    const delay = DRIFTER_ESCORT[currentZone];
    if (!enabled || !delay || blocked || Math.min(width,height) < 320) {
      reset(currentZone); return rock.snapshot();
    }
    if (zone !== currentZone) reset(currentZone);
    const step = Math.max(0,Number.isFinite(dt) ? dt : 0);
    activeSeconds += step;
    const occupied = primary?.active ? [primary] : [];
    if (!rock.snapshot().active && activeSeconds + 1e-8 >= Math.max(delay,retry)) {
      rock.syncZone({ currentZone }, width, height, head, occupied);
      if (!rock.snapshot().active) retry = activeSeconds + 1.5;
    }
    return rock.update(step,width,height,head,occupied);
  }
  return Object.freeze({ update, reset, snapshot:rock.snapshot });
}
