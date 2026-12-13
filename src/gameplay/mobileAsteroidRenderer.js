import { MOBILE_ASTEROID_CONFIG } from "./mobileAsteroidSystem.js";
import { drawAstralRock } from "./meteorArt.js";

export function renderMobileAsteroid(context, asteroid, config = MOBILE_ASTEROID_CONFIG, time=0, kind="drifter", reducedMotion=false) {
  if (!asteroid.active) return false;
  drawAstralRock(context, {...asteroid,radius:asteroid.radius ?? config.radiusPixels},time,kind,reducedMotion);
  return true;
}
