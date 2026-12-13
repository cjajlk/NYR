import { ZONE_MASTERIES, SOLAR_MASTERY_ID, VOID_MASTERY_ID } from "../gameplay/zoneMastery.js";
export function createChallengesPanel(weekly, canInteract) {
  const element = document.createElement("section"); element.className = "challenges-panel";
  const balance = document.createElement("div"); balance.className = "shards-balance";
  const period = document.createElement("div"); period.className = "challenge-period";
  const list = document.createElement("div"); list.className = "challenges-list";
  const message = document.createElement("p"); message.className = "challenge-message"; message.setAttribute("role", "status");
  const head = document.createElement("h2");head.className="atelier-section-title";head.textContent="Défis de la semaine";
  const footer = document.createElement("section");footer.className="survival-cards";
  const survivalHead=document.createElement("h2");survivalHead.className="atelier-section-title";survivalHead.textContent="Prestiges de Survie";
  const survivalNote=document.createElement("p");survivalNote.className="atelier-section-note";survivalNote.textContent="Récompenses automatiques, une seule fois.";
  const survivalList=document.createElement("div");survivalList.className="challenges-list";
  const survivalCards=(weekly.survivalSnapshot?.()||[]).map(c=>{
    const card=document.createElement("article");card.className="challenge-card";
    const title=document.createElement("strong"),target=document.createElement("span"),reward=document.createElement("span"),status=document.createElement("span");
    title.textContent=c.title;
    target.textContent=c.id==="time"?"5 minutes en une partie":c.id==="length"?"80 segments en une partie":"Un cycle complet";
    reward.textContent=`+${c.reward} Éclats`;reward.className="challenge-reward";
    status.className="challenge-status";
    card.append(title,target,reward,status);survivalList.append(card);return {card,status};
  });
  footer.append(survivalHead,survivalNote,survivalList);
  const mastery=document.createElement("section");mastery.className="survival-cards zone-masteries";
  const masteryTitle=document.createElement("h2");masteryTitle.className="atelier-section-title";masteryTitle.textContent="Maîtrise des quatre zones · Histoire";
  const masteryNote=document.createElement("p");masteryNote.className="atelier-section-note";
  const masteryList=document.createElement("div");masteryList.className="challenges-list";
  const masteryRows=ZONE_MASTERIES.map(item=>{
    const row=document.createElement("article");row.className="challenge-card";
    const title=document.createElement("strong"),goal=document.createElement("span"),status=document.createElement("span");
    title.textContent=`Zone ${item.chapter} · ${item.title}`;goal.textContent=item.label;status.className="challenge-status";
    row.append(title,goal,status);masteryList.append(row);return {row,status};
  });
  const voidNote=document.createElement("p");voidNote.className="atelier-section-note";
  mastery.append(masteryTitle,masteryNote,masteryList);
  footer.append(voidNote);
  element.append(balance, period, list, message,head,mastery,footer);
  const cards = [];
  let shownWeek = null, previous = "";
  for (const challenge of weekly.snapshot().challenges) {
    const card = document.createElement("article"); card.className = "challenge-card";
    const title = document.createElement("strong"), progress = document.createElement("span"), reward = document.createElement("span"), status = document.createElement("span"), button = document.createElement("button");
    title.textContent = challenge.title; reward.textContent = `+${challenge.reward} Éclats`;
    reward.className="challenge-reward";status.className="challenge-status";
    const bar=document.createElement("progress");bar.className="challenge-meter";bar.max=challenge.target;
    bar.setAttribute("aria-label",challenge.title);
    button.type = "button"; button.className = "replay-button"; button.textContent = "RÉCUPÉRER";
    button.addEventListener("click", () => {
      if (!canInteract() || button.hidden || button.disabled) return;
      const expectedWeek = shownWeek;
      button.disabled = true;
      const success = weekly.claim(challenge.id, expectedWeek);
      message.textContent = success ? "Récompense récupérée." : "Récupération indisponible. Vérifiez la semaine et le stockage local.";
      previous = ""; refresh();
    });
    card.append(title, progress, bar, reward, status, button); list.append(card);
    cards.push({ card, progress, bar, status, button });
  }
  function refresh() {
    const view = weekly.snapshot();
    const survival=weekly.survivalSnapshot?.()||[];
    const feats=weekly.masterySnapshot?.()||[];
    const signature = JSON.stringify([view,survival,feats]);
    if (signature === previous) return;
    previous = signature;
    if (shownWeek !== view.week.id) message.textContent = "";
    shownWeek = view.week.id;
    balance.textContent = `✦ ${view.balance} Éclats`;
    period.textContent = `Semaine du ${view.week.start} au ${view.week.end}`;
    const done=feats.filter(c=>c.completed).length;
    masteryNote.textContent=view.ownedSkins?.includes(SOLAR_MASTERY_ID)?"Couronne solaire débloquée.":`${done}/4 · Termine ces défis pour gagner la Couronne solaire.`;
    voidNote.textContent=view.ownedSkins?.includes(VOID_MASTERY_ID)?"Faille du Vide débloquée.":"Faille du Vide · Deux cycles en une partie de Survie.";
    masteryRows.forEach(({row,status},i)=>{
      const completed=Boolean(feats[i]?.completed);
      row.setAttribute("data-status",completed?"claimed":"progress");
      status.textContent=completed?"ACCOMPLI":"À ACCOMPLIR";
    });
    survival.forEach((c,i)=>{
      if(!survivalCards[i])return;
      survivalCards[i].status.textContent=c.completed?"ACCOMPLI":"À ACCOMPLIR";
      survivalCards[i].card.setAttribute("data-status",c.completed?"claimed":"progress");
    });
    view.challenges.forEach((c, i) => {
      cards[i].bar.value=c.progress;
      cards[i].card.setAttribute("data-status",c.claimed?"claimed":c.completed?"available":"progress");
      cards[i].progress.textContent = c.unit === "min" ? `${Math.floor(c.progress / 60)} / ${c.target / 60} min` : `${Math.floor(c.progress)} / ${c.target} ${c.unit}`;
      cards[i].status.textContent = c.claimed ? "RÉCUPÉRÉ" : c.completed ? "TERMINÉ — À RÉCUPÉRER" : "EN COURS";
      cards[i].button.hidden = !c.completed || c.claimed;
      cards[i].button.disabled = !c.completed || c.claimed;
    });
  }
  refresh();
  return Object.freeze({ element, refresh });
}
