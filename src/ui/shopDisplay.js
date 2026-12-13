import { SKINS } from "../gameplay/cosmetics.js";
import { SKIN_FORMS } from "../gameplay/skinCatalog.js";
import { createSkinSprites } from "../gameplay/skinSprites.js";
import { renderNyr } from "../gameplay/nyrRenderer.js";

const FORM_LABELS = Object.freeze({ eclat:"Éclat", spectre:"Spectre", nocturne:"Nocturne", devoreur:"Dévoreur" });
const SKIN_DETAILS = Object.freeze({
  classic:"L’armure bleu astral d’origine redessinée, avec quatre couronnes de lumière.",
  test:"À portée dès la fin de l’Histoire. Quatre métamorphoses cosmétiques.",
  leviathan_astral:"Une silhouette astrale et des écailles taillées dans la lumière."
});
const FORM_DESCRIPTIONS = Object.freeze({
  eclipse: ["Deux filets d’or courent sur l’armure.", "Le premier croissant se lève.", "Les croissants s’ouvrent et les écailles se sertissent d’or.", "Une couronne lunaire enveloppe la tête."],
  aurore: ["Des filaments de menthe apparaissent.", "Le ruban mauve rejoint la lumière turquoise.", "Les deux rubans dessinent une crête aux reflets polaires.", "La crête s’ouvre en une couronne d’aurore."],
  obsidienne: ["Une braise perce la pierre sombre.", "Les fissures cuivrées se propagent.", "Des pointes de verre noir encadrent la tête.", "La couronne s’ouvre sur le cœur incandescent."]
});
const el = (tag, cls, label) => {
  const node=document.createElement(tag);
  if(cls) node.className=cls;
  if(label) node.textContent=label;
  return node;
};

export function createShopPanel(cosmetics, readBalance, canInteract) {
  const element=el("section","shop-panel");
  const balance=el("p","shards-balance");
  const list=el("div","shop-list");
  const message=el("p","shop-message");
  message.setAttribute("role","status");
  const collectionTitle=el("h2","shop-collection-title","Collection astrale");
  const stage=el("section","atelier-stage");
  const caption=el("h2","atelier-skin-title");
  const kicker=el("p","atelier-kicker","ATELIER ASTRAL · APERÇU EN MOUVEMENT");
  const canvas=el("canvas","atelier-canvas");
  canvas.width=460;canvas.height=148;
  canvas.setAttribute("aria-label","Aperçu du dragon en entier");
  const controls=el("div","atelier-forms");
  controls.setAttribute("role","group");
  controls.setAttribute("aria-label","Forme à prévisualiser");
  const hint=el("p","atelier-form-note");
  const progression=el("p","atelier-progression");
  const zoomButton=el("button","atelier-tab atelier-zoom","GROS PLAN");
  zoomButton.type="button";
  let closeUp=false;
  let selected=cosmetics.snapshot().equipped.skin,form=SKIN_FORMS[0],ticket=0,lastPaint=-Infinity,wasVisible=false,signature="";
  const sprite=createSkinSprites(()=>selected,undefined,{prewarm:false});
  const motion=window.matchMedia?.("(prefers-reduced-motion: reduce)");
  zoomButton.addEventListener("click",()=>{
    if(!canInteract())return;
    closeUp=!closeUp;lastPaint=-Infinity;refresh();
  });
  const frames=SKIN_FORMS.map(id=>{
    const button=el("button","atelier-tab",FORM_LABELS[id]);button.type="button";
    button.addEventListener("click",()=>{if(canInteract()){form=id;lastPaint=-Infinity;refresh()}});
    controls.append(button);return {id,button};
  });
  const ordered=[...SKINS.filter(skin=>skin.unlock),...SKINS.filter(skin=>skin.collection&&!skin.unlock),...SKINS.filter(skin=>!skin.collection)];
  const cards=ordered.map(skin=>{
    const card=el("article","shop-card");
    card.setAttribute("data-skin",skin.id);
    const name=el("strong","shop-skin-name",skin.name);
    const note=el("p","shop-skin-note",skin.description??SKIN_DETAILS[skin.id]);
    if(skin.unlock)card.setAttribute("data-mastery-skin","true");
    const detail=el("p","shop-skin-price");
    const view=el("button","atelier-tab shop-look","APERÇU");view.type="button";
    view.addEventListener("click",()=>{
      if(!canInteract())return;
      if(selected!==skin.id)form=SKIN_FORMS[0];
      selected=skin.id;lastPaint=-Infinity;
      const parent=element.closest?.(".main-menu");
      if(parent)parent.scrollTop=0;
      refresh();
    });
    const button=el("button","replay-button");button.type="button";
    button.addEventListener("click",()=>{
      if(!canInteract()||button.disabled)return;
      const owned=cosmetics.snapshot().owned.includes(skin.id);
      const success=owned?cosmetics.equip(skin.id):cosmetics.purchase(skin.id);
      message.textContent=success?(owned?"Skin équipé.":"Skin acheté. Tu peux maintenant l’équiper."):"Enregistrement indisponible. Vérifie le solde d’Éclats et réessaie.";
      if(success){selected=skin.id;lastPaint=-Infinity}
      refresh();
    });
    card.append(name,note,detail,view,button);list.append(card);return {skin,card,button,detail,view};
  });
  function paint(now){
    if(!canInteract()||canvas.isConnected===false){ticket=0;return}
    const ctx=canvas.getContext?.("2d");
    if(ctx&&now-lastPaint>=(motion?.matches?125:32)){
      lastPaint=now;
      const t=motion?.matches?0:now/950;
      const count=[8,11,14,17][SKIN_FORMS.indexOf(form)];
      const x=374+Math.cos(t*.6)*7;
      const y=76+Math.sin(t)*8;
      const trace=Array.from({length:85},(_,i)=>({x:x-4*i,y:y+Math.sin(i*.122-t*2)*22*Math.min(1,i*.16)}));
      const heading=Math.atan2(y-trace[1].y,x-trace[1].x);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const formIndex=SKIN_FORMS.indexOf(form);
      const zoom=closeUp?[2.85,2.52,2.23,1.98][formIndex]:[1.93,1.67,1.48,1.36][formIndex];
      ctx.save();
      ctx.translate(canvas.width/2,canvas.height/2);
      ctx.scale(zoom,zoom);
      ctx.translate(closeUp?-(x-22):-(x-count*6.5-6),closeUp?-y:-76);
      let rendered=selected==="classic";
      renderNyr(ctx,{x,y,heading,trail:trace,segmentCount:count,simulationTime:t},{currentForm:form},null,undefined,undefined,undefined,
        selected==="classic"?null:(...args)=>(rendered=sprite(...args)));
      ctx.restore();
      const status=FORM_LABELS[form]+" · "+(rendered?(closeUp?"Gros plan du dragon":"Apparence complète en jeu"):"Chargement de l’apparence…");
      if(hint.textContent!==status)hint.textContent=status;
      const renderedKey=rendered?selected:"loading";
      if(canvas.getAttribute("data-rendered-skin")!==renderedKey)canvas.setAttribute("data-rendered-skin",renderedKey);
    }
    ticket=requestAnimationFrame(paint);
  }
  function refresh(){
    const state=cosmetics.snapshot(),visible=canInteract(),amount=readBalance();
    if(visible&&!wasVisible){selected=state.equipped.skin;closeUp=false;lastPaint=-Infinity}
    wasVisible=visible;
    const nextSignature=JSON.stringify([visible,amount,state.equipped.skin,state.owned,selected,form,closeUp]);
    if(signature===nextSignature)return;
    signature=nextSignature;
    balance.textContent=`✦ ${amount} Éclats`;
    if(visible)hint.textContent=FORM_LABELS[form]+" · Aperçu en mouvement";
    const shown=SKINS.find(skin=>skin.id===selected);
    caption.textContent=shown.name;
    stage.setAttribute("data-skin",shown.id);
    stage.setAttribute("data-close-up",String(closeUp));
    zoomButton.textContent=closeUp?"DRAGON ENTIER":"GROS PLAN";
    zoomButton.setAttribute("aria-label",closeUp?"Revenir au dragon entier":"Afficher le dragon en gros plan");
    zoomButton.setAttribute("aria-pressed",String(closeUp));
    zoomButton.disabled=!visible;
    progression.textContent=FORM_DESCRIPTIONS[shown.id]?.[SKIN_FORMS.indexOf(form)]??"";
    progression.hidden=!progression.textContent;
    for(const {id,button} of frames) button.setAttribute("aria-pressed",String(id===form));
    for(const {skin,card,button,detail,view} of cards){
      const equipped=state.equipped.skin===skin.id,owned=state.owned.includes(skin.id),missing=Math.max(0,(skin.price??0)-amount);
      detail.textContent=equipped?"Équipé":owned?"Dans ta collection":skin.unlock??`${skin.price} Éclats${missing?` · Il manque ${missing}`:""}`;
      button.textContent=equipped?"ÉQUIPÉ":owned?"ÉQUIPER":skin.unlock?"RÉCOMPENSE DE DÉFI":`ACHETER — ${skin.price} ÉCLATS`;
      button.disabled=equipped||!visible||(!owned&&(Boolean(skin.unlock)||missing>0));
      card.setAttribute("data-selected",String(skin.id===selected));
      view.setAttribute("aria-pressed",String(skin.id===selected));
      view.disabled=!visible;
    }
    if(visible&&!ticket&&typeof requestAnimationFrame==="function"&&typeof canvas.getContext==="function")ticket=requestAnimationFrame(paint);
    if(!visible&&ticket&&typeof cancelAnimationFrame==="function"){cancelAnimationFrame(ticket);ticket=0}
  }
  stage.append(kicker,caption,canvas,controls,zoomButton,hint,progression);
  element.append(balance,collectionTitle,list,message,stage);
  refresh();
  return Object.freeze({element,refresh});
}
