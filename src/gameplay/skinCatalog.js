import { SOLAR_MASTERY_ID, VOID_MASTERY_ID } from "./zoneMastery.js";
export const STARTER_SKIN_PRICE=300;
export const SKIN_PARTS = Object.freeze(["tete", "ecaille_01", "ecaille_02", "ecaille_03", "queue"]);
export const SKIN_FORMS = Object.freeze(["eclat", "spectre", "nocturne", "devoreur"]);
export const skinAssetPath = (form, part) => `./assets/images/nyr/nyr_${form}_${part}.png`;
const forms = Object.freeze(Object.fromEntries(SKIN_FORMS.map(form => [form,
  Object.freeze(Object.fromEntries(SKIN_PARTS.map(part => [part, skinAssetPath(form, part)])))])));
// Keep the PACK 49 technical ID; displayed names never identify ownership.
const leviathanForms = Object.freeze(Object.fromEntries(SKIN_FORMS.map(form => [form,
  Object.freeze(Object.fromEntries(SKIN_PARTS.map(part =>
    [part, `./assets/images/leviathan/${form}_${part}.png`])))])));
const astral = (id, name, accent, description, unlock=null) => Object.freeze({
  id, name, accent, description, unlock, price: unlock?null:750, collection: "astral",
  forms: Object.freeze(Object.fromEntries(SKIN_FORMS.map(form => [
    form, Object.freeze(Object.fromEntries(SKIN_PARTS.map(part => [
      part, `./assets/images/astral/${id}/${form}_${part}.svg`
    ])))
  ])))
});
export const SKINS = Object.freeze([
  Object.freeze({ id: "classic", name: "CLASSIQUE", price: 0, forms: Object.freeze({}) }),
  Object.freeze({ id: "test", name: "PREMIER SKIN", price: STARTER_SKIN_PRICE, forms }),
  Object.freeze({ id: "leviathan_astral", name: "LÉVIATHAN ASTRAL", price: 750, forms: leviathanForms }),
  astral("eclipse", "ÉCLIPSE", "#f3ca79", "Des croissants dorés couronnent l’armure bleu nuit."),
  astral("aurore", "AURORE", "#8cebd9", "Les rubans turquoise et mauve remontent le long des écailles."),
  astral("obsidienne", "OBSIDIENNE", "#ffae76", "La roche se fissure et laisse apparaître des braises cuivrées."),
  astral(SOLAR_MASTERY_ID, "COURONNE SOLAIRE", "#ffda77", "Une armure de cuivre claire, terminée par un soleil miniature.", "Réussis les quatre défis de zone en Histoire."),
  astral(VOID_MASTERY_ID, "FAILLE DU VIDE", "#e7aaff", "La lumière du Vide fend une armure d’encre.", "Boucle deux cycles dans une même partie de Survie.")
]);
