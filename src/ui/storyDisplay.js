import { ZONE_MASTERIES } from "../gameplay/zoneMastery.js";
import { STORY_CHAPTERS, STORY_OBJECTIVES } from "../gameplay/storyProgression.js";
const NARRATION = [
  "Au cœur d'un espace presque éteint, quelque chose s'éveille.\nUne présence minuscule. Un éclat vivant.\nIl ne connaît ni son origine, ni sa destination.\nMais les fragments dispersés dans le vide l'appellent.",
  "Nyr grandit.\nChaque fragment absorbé semble réveiller quelque chose en lui.\nEt le portail devant lui paraît déjà le connaître.",
  "La Nébuleuse porte une autre énergie.\nUne corruption s'est répandue parmi les fragments.\nPour survivre, Nyr change.\nMais cette transformation ressemble moins à une évolution qu'à un souvenir.",
  "Les souvenirs reviennent par fragments.\nNyr comprend enfin : il n'est pas étranger à cet univers brisé.\nLes fragments faisaient autrefois partie d'une même énergie.\nEt lui aussi.",
  "Au cœur du Vide, Nyr retrouve ce qu'il cherchait depuis son éveil.\nIl croyait chercher des fragments.\nIl récupérait les morceaux de lui-même."
];
export function createStoryDisplay(onContinue, skinTrial = null) {
  const element = document.createElement("section"); element.className = "story-overlay";
  const card = document.createElement("div"); card.className = "story-card";
  const title = document.createElement("h2");
  const text = document.createElement("p"); text.className = "story-text";
  const objectives = document.createElement("p"); objectives.className = "story-objectives";
  const status = document.createElement("p"); status.setAttribute("role", "status");
  const button = document.createElement("button"); button.type = "button"; button.className = "replay-button";
  let available = false;
  button.addEventListener("click", () => { if (available) onContinue(); });
  card.append(title, text, objectives, status, button); element.append(card);
  let trialBox=null;
  if(skinTrial?.options.length){
    trialBox=document.createElement("fieldset");trialBox.className="story-trial";
    const legend=document.createElement("legend");legend.textContent="Apparence d’essai · sans achat";
    trialBox.append(legend);
    const picks=skinTrial.options.map(option=>{
      const pick=document.createElement("button");pick.className="atelier-tab";pick.type="button";pick.textContent=option.label;
      pick.addEventListener("click",()=>{
        if(!available||trialBox.hidden)return;
        skinTrial.set(option.value);
        refreshPicks();
      });
      trialBox.append(pick);
      return {pick,value:option.value};
    });
    function refreshPicks(){
      for(const {pick,value} of picks)pick.setAttribute("aria-pressed",String(skinTrial.selected()===value));
    }
    refreshPicks();
    card.insertBefore(trialBox,button);
  }
  function update(stage, portrait, saved, failed = false, mastery = []) {
    available = stage !== null && !portrait;
    element.hidden = !available; button.disabled = !available;
    if(trialBox)trialBox.hidden=!available||stage===4;
    if (stage === null) return;
    title.textContent = stage === 4 ? "HISTOIRE TERMINÉE" : STORY_CHAPTERS[stage];
    text.textContent = stage===0 ? NARRATION[stage]+"\n\nGuide Nyr avec la souris ou le doigt. Ouvre le vortex avec 25 fragments ordinaires. Traverse les quatre zones pour terminer l’Histoire. L’Impulsion se charge en absorbant des fragments. Après 12 fragments, un détour facultatif s’ouvre : vise la brèche verte pour gagner de la stabilité et 3 charges." : NARRATION[stage];
    objectives.hidden = stage === 4;
    const feat=ZONE_MASTERIES[stage];
    const mastered=mastery.some(item=>item.id===feat?.id&&item.completed);
    objectives.textContent = (feat?`Défi de zone · ${mastered?"✓ ":""}${feat.title} : ${feat.label}\n\n`:"")+
      "Objectifs facultatifs · 25 Éclats chacun, une seule fois\n" + STORY_OBJECTIVES.map(o =>
      `${saved.rewarded[`${stage + 1}:${o.id}`] ? "✓ Déjà récompensé · " : ""}${o.label}`).join("\n");
    status.textContent = failed ? "Sauvegarde indisponible. Réessayez pour conserver votre progression." : stage === 4 ? "VOYAGE INFINI ET SURVIE DÉBLOQUÉS · PREMIER SKIN À 300 ÉCLATS EN BOUTIQUE" + (mastery.length===4&&mastery.every(feat=>feat.completed)?" · COURONNE SOLAIRE DÉBLOQUÉE":"") : "";
    button.textContent = failed ? "RÉESSAYER" : stage === 4 ? "RETOUR AUX MODES" : "CONTINUER";
  }
  update(null, false, { rewarded: {} });
  return Object.freeze({ element, update });
}
