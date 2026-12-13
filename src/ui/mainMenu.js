import { createChallengesPanel } from "./challengesDisplay.js";
import { createShopPanel } from "./shopDisplay.js";
import { createStatisticsPanel } from "./statisticsDisplay.js";
export function createMainMenu(onPlay, readTotals = () => ({}), weekly = null, cosmetics = null, initialPage = "home", readSurvivalTotals = () => ({}), audio = null, readStoryTotals = () => ({}), readLegacySurvivalTotals = () => ({})) {
  const element = document.createElement("div");
  element.className = "main-menu";
  const identity = document.createElement('p');
  if (identity.dataset) identity.dataset.cjPseudo = '';
  identity.className='menu-pseudo';
  identity.textContent = window.CJajlkAccount?.getDisplayPseudo?.() || 'Joueur';
  const identityLink = document.createElement('a');
  identityLink.href = 'https://cjajlk.github.io/cjajlkGames-V2-test/v2/#profil'; identityLink.className='menu-profile-link'; identityLink.textContent = 'Profil CJAJLK Games';
  const hubReturn = document.createElement("a");
  hubReturn.href = "https://cjajlk.github.io/cjajlkGames-V2-test/v2/#jeux";
  hubReturn.dataset.cjReturn = "games";
  hubReturn.setAttribute("style", "display:inline-flex;box-sizing:border-box;align-items:center;justify-content:center;max-width:100%;min-height:44px;padding:4px 10px;margin:2px 0;color:inherit;background:rgba(95,105,155,.12);border:1px solid rgba(160,168,200,.55);border-radius:8px;font:inherit;font-size:.81rem;line-height:1.2;text-decoration:none;white-space:nowrap;vertical-align:middle;touch-action:manipulation");
  hubReturn.textContent = "← Retour au Hub";
  const title = document.createElement("h1");
  const about = document.createElement("p");
  about.textContent = "NYR";
  let available = false;
  let page = initialPage, statsMode = "infinite";
  function command(label, action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "replay-button";
    button.textContent = label;
    button.addEventListener("click", () => {
      if (!available || button.hidden || button.disabled) return;
      action();
    });
    return button;
  }
  function launch(mode) {
    if ((mode === "infinite" || mode === "survival") && !weekly?.storySnapshot().completed) return;
    available = false;
    refresh();
    onPlay(mode);
  }
  const play = command("JOUER", () => navigate("modes"));
  const modes = document.createElement("section"); modes.className = "mode-selection";
  const story = command("HISTOIRE", () => launch("story"));
  const storyDescription = document.createElement("p"); storyDescription.textContent = "Découvrez l'origine de Nyr.";
  const infinite = command("VOYAGE INFINI", () => launch("infinite"));
  const infiniteDescription = document.createElement("p"); infiniteDescription.textContent = "Survivez. Grandissez. Allez toujours plus loin.";
  const lock = document.createElement("p"); lock.className = "mode-lock";
  lock.textContent = "Terminez l'Histoire pour débloquer ce mode.";
  const survival = command("SURVIE", () => launch("survival"));
  const survivalDescription = document.createElement("p");
  survivalDescription.textContent = "Évite ton corps et les bords. Une sortie d’arène termine la partie.";
  modes.append(story, storyDescription, infinite, infiniteDescription, survival, survivalDescription, lock);
  const options = command("OPTIONS", () => navigate("options"));
  const information = command("À PROPOS", () => navigate("about"));
  const statistics = command("STATISTIQUES", () => navigate("statistics"));
  const panel = createStatisticsPanel(readTotals);
  const survivalPanel = createStatisticsPanel(readSurvivalTotals, true);
  const storyPanel=createStatisticsPanel(readStoryTotals);
  const legacyPanel=createStatisticsPanel(readLegacySurvivalTotals,true);
  const hasLegacy=(readLegacySurvivalTotals().completedRuns??0)>0;
  const statsTabs=document.createElement("div");statsTabs.className="stats-tabs";
  statsTabs.setAttribute("role","group");statsTabs.setAttribute("aria-label","Mode des statistiques");
  const statsControls=[["infinite","Voyage infini",panel],["story","Histoire",storyPanel],["survival","Survie",survivalPanel],...(hasLegacy?[["legacy","Survie · archives",legacyPanel]]:[])].map(([key,label,grid])=>{
    const button=document.createElement("button");button.type="button";button.className="atelier-tab";button.textContent=label;
    button.addEventListener("click",()=>{if(page==="statistics"&&available){statsMode=key;refresh()}});
    statsTabs.append(button);return {key,button,grid};
  });
  const statNote=document.createElement("p");statNote.className="atelier-section-note stats-note";statNote.textContent="Records locaux séparés par mode. Le temps partagé reste dans Mes aventures.";
  const pilotHelp=document.createElement("p");pilotHelp.className="atelier-section-note pilot-help";
  pilotHelp.textContent="Pilote à la souris ou en glissant sur l’écran. Absorbe 25 fragments ordinaires pour ouvrir le premier portail. À 20 fragments, l’Impulsion est prête (Espace ou bouton) : elle neutralise brièvement certains dangers, pas ton propre corps.";

  const challenges = command("DÉFIS", () => navigate("challenges"));
  const challengePanel = weekly ? createChallengesPanel(weekly, () => available && page === "challenges") : null;
  const shop = command("BOUTIQUE", () => navigate("shop"));
  play.className += " menu-play";
  shop.className += " menu-shop";
  challenges.className += " menu-challenges";
  statistics.className += " menu-statistics";
  options.className += " menu-options";
  information.className += " menu-about";
  const shopPanel = cosmetics ? createShopPanel(cosmetics, () => weekly?.snapshot().balance ?? 0, () => available && page === "shop") : null;
  const back = command("RETOUR", () => navigate("home"));
  back.className += " menu-back";
  element.append(title, play, options, information, about, back, statistics, panel.element);
  if (challengePanel) element.append(challenges, challengePanel.element);
  if (shopPanel) element.append(shop, shopPanel.element);
  element.append(modes, survivalPanel.element, storyPanel.element, statsTabs, statNote, pilotHelp);
  if(hasLegacy)element.append(legacyPanel.element);
  element.append(identity, identityLink, hubReturn);
  const audioOptions = document.createElement("section");
  audioOptions.className = "audio-options";
  const sound = command("", () => {
    if (page !== "options" || !audio) return;
    audio.setEnabled(!audio.isEnabled());
    void audio.unlock();
    refresh();
  });
  sound.className += " audio-options-toggle";
  const music=command("",()=>{
    if(page!=="options"||!audio?.setMusicEnabled)return;
    audio.setMusicEnabled(!audio.isMusicEnabled());
    void audio.unlock();refresh();
  });
  music.className+=" audio-options-toggle music-options-toggle";
  const audioHelp=document.createElement("p");audioHelp.className="atelier-section-note";
  audioHelp.textContent="La musique et les effets se règlent séparément. Ces choix sont gardés sur cet appareil.";
  audioOptions.append(sound,music,audioHelp);
  element.append(audioOptions);
  function navigate(next) {
    page = next;
    element.scrollTop = 0;
    refresh();
  }
  function refresh() {
    audioOptions.hidden = !audio || page !== "options";
    sound.hidden = !audio || page !== "options";
    sound.disabled = !available;
    sound.textContent = audio?.isEnabled() ? "EFFETS : ON" : "EFFETS : OFF";
    sound.setAttribute("aria-pressed", String(Boolean(audio?.isEnabled())));
    sound.setAttribute("aria-label", audio?.isEnabled() ? "Couper les effets sonores" : "Activer les effets sonores");
    music.hidden=!audio?.setMusicEnabled||page!=="options";
    music.disabled=!available;
    const musicOn=Boolean(audio?.isMusicEnabled?.());
    music.textContent=musicOn?"MUSIQUE : ON":"MUSIQUE : OFF";
    music.setAttribute("aria-pressed",String(musicOn));
    music.setAttribute("aria-label",musicOn?"Couper la musique":"Activer la musique");
    element.setAttribute("data-page", page);
    title.textContent = page === "home" ? "NYR" : page === "options" ? "OPTIONS" : page === "statistics" ? "STATISTIQUES" : page === "challenges" ? "DÉFIS" : page === "shop" ? "BOUTIQUE" : "À PROPOS";
    if (page === "modes") title.textContent = "MODES";
    modes.hidden = page !== "modes";
    story.hidden = infinite.hidden = survival.hidden = page !== "modes";
    story.disabled = !available;
    lock.hidden = Boolean(weekly?.storySnapshot().completed);
    infinite.disabled = survival.disabled = !available || !lock.hidden;
    for (const button of [play, options, information, statistics, challenges, shop]) button.hidden = page !== "home";
    if (shopPanel) {
      shopPanel.element.hidden = page !== "shop";
      if (page === "shop") shopPanel.refresh();
    }
    if (challengePanel) {
      challengePanel.element.hidden = page !== "challenges";
      if (page === "challenges") challengePanel.refresh();
    }
    statsTabs.hidden=statNote.hidden=page!=="statistics";
    statsTabs.setAttribute("data-archive",String(hasLegacy));
    if(page==="statistics")statNote.textContent=statsMode==="survival"?"Survie : sortie d’arène éliminatoire, nouveaux records séparés."
      :statsMode==="legacy"?"Records historiques, réalisés quand le retour au centre était possible.": "Records locaux séparés par mode. Le temps partagé reste dans Mes aventures.";
    for(const {key,button,grid} of statsControls){
      grid.element.hidden=page!=="statistics"||statsMode!==key;
      button.setAttribute("aria-pressed",String(statsMode===key));
      if(!grid.element.hidden)grid.refresh();
    }
    pilotHelp.hidden=page!=="modes"&&page!=="options";
    identity.hidden=identityLink.hidden=page!=="home"&&page!=="options";
    hubReturn.hidden = page !== "home";
    hubReturn.style.display = hubReturn.hidden ? "none" : "inline-flex";
    about.hidden = page !== "about";
    back.hidden = page === "home";
    for (const button of [play, options, information, back, statistics, challenges, shop]) button.disabled = !available;
  }
  function update(menu, portrait) {
    available = menu && !portrait;
    element.hidden = !available;
    refresh();
  }
  refresh();
  return Object.freeze({ element, update });
}
