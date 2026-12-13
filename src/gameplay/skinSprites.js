import { SKINS, SKIN_PARTS, SKIN_FORMS } from "./skinCatalog.js";
import { LEVIATHAN_VISUALS } from "./leviathanVisuals.js";
export { SKIN_PARTS, SKIN_FORMS, skinAssetPath } from "./skinCatalog.js";

// These offsets affect drawing only. Trail poses and collision dimensions stay untouched.
const visuals = Object.freeze({
  tete: { width: 48, anchorX: 0.72, anchorY: 0.6, angle: -0.25 },
  ecaille: { width: 26, anchorX: 0.5, anchorY: 0.5, angle: -0.48 },
  queue: { width: 31, anchorX: 0.8, anchorY: 0.6, angle: -0.2 }
});
// Spectre's artwork occupies less of its transparent canvas: enlarge only body scales.
const spectreScaleVisual = Object.freeze({ ...visuals.ecaille, width: 36 });
const lateForms = Object.freeze({
  nocturne: { tete: { width: 52, anchorX: 0.3, anchorY: 0.65, angle: -2.7 },
    ecaille: { ...visuals.ecaille, width: 36, angle: -2.65 },
    queue: { width: 36, anchorX: 0.15, anchorY: 0.75, angle: Math.PI + 0.55 } },
  devoreur: { tete: { width: 58, anchorX: 0.28, anchorY: 0.65, angle: -2.7 },
    ecaille: { ...visuals.ecaille, width: 40, angle: -2.65 },
    queue: { width: 40, anchorX: 0.15, anchorY: 0.75, angle: Math.PI + 0.7 } }
});
// Shared forward-facing sprite landmarks. Only visual scale grows across forms.
const signatureVisual = (index, part) => {
  if (part === "tete") return {width: [48, 57, 68, 79][index], anchorX: .70, anchorY: .50, angle: 0};
  if (part === "queue") return {width: [32, 38, 45, 54][index], anchorX: .80, anchorY: .49, angle: 0};
  return {width: [24, 28, 33, 39][index], anchorX: .54, anchorY: .50, angle: 0};
};
export function createSkinSprites(readEquipped, createImage = () => new Image(), { prewarm = true } = {}) {
  const forms = new Map();
  function load(skin, form) {
    const key = `${skin.id}:${form}`;
    if (!forms.has(key)) {
      const images = SKIN_PARTS.map(part => {
        const image = createImage();
        image.src = skin.forms[form][part];
        return image;
      });
      forms.set(key, images);
    }
    return forms.get(key);
  }
  function draw(context, image, pose, config, boost=1) {
    const artWidth=config.width*boost;
    const height = artWidth * image.naturalHeight / image.naturalWidth;
    context.save();
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.translate(pose.x, pose.y);
    context.rotate(pose.angle + config.angle);
    context.drawImage(image, -artWidth * config.anchorX, -height * config.anchorY, artWidth, height);
    context.restore();
  }
  const ready = images => images?.every(image => image.complete && image.naturalWidth > 0 && image.naturalHeight > 0);
  return (context, state, poses, form, displayBoost=1) => {
    const skin = SKINS.find(item => item.id === readEquipped());
    if (!skin?.forms[form]) return false;
    const index = SKIN_FORMS.indexOf(form);
    let images = load(skin, form);
    if (prewarm && SKIN_FORMS[index + 1]) load(skin, SKIN_FORMS[index + 1]);
    // The previous ready form of this same skin remains visible at an upgrade.
    // The gallery is literal: while its selection loads it does not show another form.
    if (!ready(images) && prewarm) {
      for (let i = index - 1; i >= 0; i--) {
        const previous = forms.get(`${skin.id}:${SKIN_FORMS[i]}`);
        if (ready(previous)) { images = previous; form = SKIN_FORMS[i]; break; }
      }
    }
    if (!ready(images)) return false;
    const bodyVisual = lateForms[form]?.ecaille ?? (form === "spectre" ? spectreScaleVisual : visuals.ecaille);
    const signatureIndex = skin.collection === "astral" ? SKIN_FORMS.indexOf(form) : -1;
    const signature = (key) => signatureIndex < 0 ? null : signatureVisual(signatureIndex, key);
    const leviathan = skin.id === "leviathan_astral" ? LEVIATHAN_VISUALS[form] : null;
    const lightBoost=index=>1+(displayBoost-1)*.7*Math.max(0,1-index/7);
    for (let index = poses.length - 1; index >= 0; index--) {
      const tail = index === poses.length - 1;
      const partIndex = tail ? 4 : 1 + index % 3;
      draw(context, images[partIndex],
        { ...poses[index], angle: poses[index].angle + Math.PI },
        signature(SKIN_PARTS[partIndex]) ?? leviathan?.[SKIN_PARTS[partIndex]] ?? (tail ? (lateForms[form]?.queue ?? visuals.queue) : bodyVisual),tail?1:lightBoost(index));
    }
    draw(context, images[0], { x: state.x, y: state.y, angle: state.heading }, signature("tete") ?? leviathan?.tete ?? lateForms[form]?.tete ?? visuals.tete,displayBoost);
    return true;
  };
}
