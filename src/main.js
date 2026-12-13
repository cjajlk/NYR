import { ZONE_MASTERIES } from "./gameplay/zoneMastery.js";
import { skinDisplayBoost } from "./gameplay/classicHeadV2.js";
import { createStoryDetour, renderStoryDetour, STORY_DETOUR } from "./gameplay/storyDetour.js";
import { createStorySkinTrial } from "./gameplay/storySkinTrial.js";
import { createGameplayAudio } from "./systems/gameplayAudio.js";
import { createAstralImpulse } from "./gameplay/astralImpulse.js";
import { createAstralImpulseCombat } from "./gameplay/astralImpulseCombat.js";
import { renderAstralImpulse } from "./gameplay/astralImpulseRenderer.js";
import { createImpulsePresentation } from "./gameplay/impulsePresentation.js";
import { createImpulseDisplay } from "./ui/impulseDisplay.js";
import { createImpulseInput } from "./systems/impulseInput.js";
import { needsLandscape } from "./ui/mobileOrientation.js";
import { createActionEvents, renderActionEvents } from "./gameplay/actionEvents.js";
import { CLASSIC_SURVIVAL_STATISTICS_KEY, STRICT_SURVIVAL_STATISTICS_KEY, hasLeftSurvivalArena, renderSurvivalBorder, createSurvivalRun, hasSelfCollision, survivalSpeed } from "./gameplay/survival.js";
import { createWeeklyChallenges } from "./gameplay/weeklyChallenges.js";
import { createStoryDisplay } from "./ui/storyDisplay.js";
import { createCosmeticsStore } from "./gameplay/cosmetics.js";
import { createSkinSprites } from "./gameplay/skinSprites.js";
import { createPauseDisplay } from "./ui/pauseDisplay.js";
import { createRunStatistics, createStatisticsStore } from "./gameplay/runStatistics.js";
import { createTimeDisplay } from "./ui/timeDisplay.js";
import { createVoidDifficulty } from "./gameplay/voidDifficulty.js";
import { NYR_PROTOTYPE_CONFIG, ZONE_THREE_SPEED_MULTIPLIER } from "./gameplay/nyrPrototypeConfig.js";
import { createZoneTwoObjective, createRelativeZoneObjective, ZONE_TWO_TARGET, ZONE_THREE_TARGET, ZONE_FOUR_TARGET } from "./gameplay/zoneTwoObjective.js";
import { createCorruptionPocket, renderCorruptionPocket } from "./gameplay/corruptionPocket.js";
import { createZoneExitPortal, renderZoneExitPortal } from "./gameplay/zoneExitPortal.js";
import { createNyrCombo } from "./gameplay/nyrCombo.js";
import { createComboDisplay } from "./ui/comboDisplay.js";
import { createReturnMenu } from "./ui/returnMenu.js";
import { createMainMenu } from "./ui/mainMenu.js?v=hubretour1";
import { APP_CONFIG } from "./core/appConfig.js";
import { createDisplayManager } from "./core/displayManager.js";
import { createGameLoop } from "./core/gameLoop.js";
import { beginNewGame, completeJourney, endGame as endRuntimeGame, getRuntimeState, isRuntimeActive, onRuntimeStateChange, resumeRuntime, suspendRuntime } from "./core/runtimeState.js";
import { createZoneOneBackground } from "./core/zoneOneBackground.js";
import { createZoneBackgroundTransition } from "./core/zoneBackgroundTransition.js";
import { createFarStarsParallax } from "./core/farStarsParallax.js";
import { createMidNebulaParallax } from "./core/midNebulaParallax.js";
import { createNearParticlesParallax } from "./core/nearParticlesParallax.js";
import { createDecorativeAsteroidsParallax } from "./core/decorativeAsteroidsParallax.js";
import { createNyrMovement } from "./gameplay/nyrMovement.js";
import { createNyrProgression } from "./gameplay/nyrProgression.js";
import { createNyrScore } from "./gameplay/nyrScore.js";
import { createNyrStability } from "./gameplay/nyrStability.js";
import { createNyrZoneProgression, NYR_ZONES, NYR_ZONE_PROGRESSION_CONFIG } from "./gameplay/nyrZoneProgression.js";
import { createMobileAsteroidSystem } from "./gameplay/mobileAsteroidSystem.js";
import { renderMobileAsteroid } from "./gameplay/mobileAsteroidRenderer.js";
import { createSecondaryDrifter, ESCORT_SAFE_GAP } from "./gameplay/secondaryDrifter.js";
import { renderNyr } from "./gameplay/nyrRenderer.js";
import { createNyrAbsorptionFeedback } from "./gameplay/nyrAbsorptionFeedback.js";
import { createFragmentSystem } from "./gameplay/fragmentSystem.js";
import { renderNormalFragments } from "./gameplay/fragmentRenderer.js";
import { createPointerInput } from "./systems/pointerInput.js";
import { createOrientationOverlay } from "./ui/orientationOverlay.js";
import { createScoreDisplay } from "./ui/scoreDisplay.js";
import { createStabilityDisplay } from "./ui/stabilityDisplay.js";
import { createFullscreenControl } from "./ui/fullscreenControl.js";

function createPreproductionScreen() {
  const screen = document.createElement("section");
  screen.className = "preproduction-screen";
  screen.setAttribute("aria-labelledby", "game-title");

  const canvas = document.createElement("canvas");
  canvas.className = "display-surface";
  canvas.setAttribute("aria-label", "Arène de NYR");

  const label = document.createElement("div");
  label.className = "foundation-label";

  const title = document.createElement("h1");
  title.id = "game-title";
  title.className = "game-title";
  title.textContent = APP_CONFIG.name;

  const slogan = document.createElement("p");
  slogan.className = "tagline";
  slogan.textContent = APP_CONFIG.slogan;

  label.append(title, slogan);
  screen.append(canvas, label);
  return { screen, canvas };
}

const app = document.querySelector("#app");
const statisticsStore = createStatisticsStore();
const storyStatisticsStore = createStatisticsStore(undefined, "nyrStoryStatisticsV1");
const legacySurvivalStatisticsStore = createStatisticsStore(undefined, CLASSIC_SURVIVAL_STATISTICS_KEY);
const survivalStatisticsStore = createStatisticsStore(undefined, STRICT_SURVIVAL_STATISTICS_KEY);
const weeklyChallenges = createWeeklyChallenges();
const cosmetics = createCosmeticsStore(weeklyChallenges);
const trialSkin = createStorySkinTrial(document.documentElement?.dataset?.storySkinTrial === "true",
  () => cosmetics.snapshot().equipped.skin);
const gameplayAudio = createGameplayAudio();
document.addEventListener("pointerdown", () => { void gameplayAudio.unlock(); }, { passive: true });
document.addEventListener("keydown", () => { void gameplayAudio.unlock(); });
window.addEventListener("pagehide", () => gameplayAudio.setHidden(true));
window.addEventListener("pageshow", () => gameplayAudio.setHidden(Boolean(document.hidden)));
document.addEventListener("visibilitychange", () => gameplayAudio.setHidden(Boolean(document.hidden)));
onRuntimeStateChange(state => gameplayAudio.setActive(state.active,
  state.suspensionReasons.some(reason => reason !== "story-narrative")));
window.addEventListener("pagehide", weeklyChallenges.flush);
document.addEventListener("visibilitychange", () => { if (document.hidden) weeklyChallenges.flush(); });

onRuntimeStateChange(() => window.CJGameIntegration?.suspend());
window.getGameState = () => ({ running: window.CJajlkAccount?.isIdentityReady?.() !== false && isRuntimeActive(), paused: !isRuntimeActive() });
function startGame(mode = "infinite", menuPage = "home") {
  const astralImpulse = createAstralImpulse();
  const skinSprites = createSkinSprites(() => trialSkin.resolve(mode));
  const renderSkin = (context,state,poses,form,boost) => {
    const ready=skinSprites(context,state,poses,form,boost);
    if(mode==="story" && canvas.getAttribute){
      const id=ready?trialSkin.resolve(mode):"classic";
      if(canvas.getAttribute("data-rendered-skin")!==id)canvas.setAttribute("data-rendered-skin",id);
    }
    return ready;
  };
  const { screen, canvas } = createPreproductionScreen();
  gameplayAudio.setActive(isRuntimeActive());
  const mainMenu = createMainMenu(selected => {
    if (!["story", "infinite", "survival"].includes(selected) || (selected !== "story" && !weeklyChallenges.storySnapshot().completed)) return;
    replaceSession(false, selected);
  }, statisticsStore.snapshot, weeklyChallenges, cosmetics, menuPage, survivalStatisticsStore.snapshot, gameplayAudio, storyStatisticsStore.snapshot, legacySurvivalStatisticsStore.snapshot);
  let narrativeStage = mode === "story" && getRuntimeState().phase !== "MENU" ? 0 : null;
  let pendingStoryRecord = null;
  let storySaveFailed = false;
  let chapterStart = { time: 0, score: 0 };
  let chapterCombo = 1;
  let completedChapter = 0;
  const performedMasteries=new Set();
  if (narrativeStage !== null) suspendRuntime("story-narrative");
  const storyDisplay = createStoryDisplay(() => {
    const state = getRuntimeState();
    if (disposed || narrativeStage === null || state.suspensionReasons.some(r => r !== "story-narrative")) return;
    if (pendingStoryRecord && !saveStoryRecord()) { syncMenuDisplay(); return; }
    if (narrativeStage === 4) { replaceSession(true); return; }
    narrativeStage = null;
    resumeRuntime("story-narrative");
    gameLoop.resetClock();
    syncDisplayState();
  }, mode === "story" ? trialSkin : null);
  function saveStoryRecord() {
    storySaveFailed = !weeklyChallenges.recordStoryChapter(pendingStoryRecord.chapter, pendingStoryRecord.run, pendingStoryRecord.mastery);
    if (!storySaveFailed) pendingStoryRecord = null;
    return !storySaveFailed;
  }
  function finishChapter(chapter) {
    if (mode !== "story" || chapter !== completedChapter + 1 || !isRuntimeActive()) return;
    completedChapter = chapter;
    const time = movement.snapshot().simulationTime, points = score.snapshot().points;
    const mastery=chapter===4?performedMasteries.has(4)&&stability.snapshot().stability>=75:performedMasteries.has(chapter);
    pendingStoryRecord = { chapter, mastery, run: { time: time - chapterStart.time, score: points - chapterStart.score,
      stability: stability.snapshot().stability, combo: chapterCombo } };
    saveStoryRecord();
    chapterStart = { time, score: points }; chapterCombo = 1;
    narrativeStage = chapter;
    if (chapter === 4) { runStatistics.finish(); completeJourney(); }
    suspendRuntime("story-narrative");
    gameLoop.resetClock();
    syncMenuDisplay();
  }
  const returnMenu = createReturnMenu(() => {
    if (disposed) return;
    if (getRuntimeState().gameOver) { replaceSession(true); return; }
    if (!isRuntimeActive()) return;
    suspendRuntime("user-pause");
    gameLoop.resetClock();
    observeWeekly();
    weeklyChallenges.flush();
    syncMenuDisplay();
  });
  const pauseDisplay = createPauseDisplay(() => {
    if (!canLeavePause()) return;
    resumeRuntime("user-pause");
    gameLoop.resetClock();
    requestDisplaySync();
    syncMenuDisplay();
  }, () => {
    if (!canLeavePause()) return;
    runStatistics.finish();
    replaceSession(true);
  });
  function canLeavePause() {
    const state = getRuntimeState();
    return !disposed && !state.gameOver && state.suspensionReasons.includes("user-pause") &&
      state.suspensionReasons.every(reason => reason === "user-pause");
  }
  let disposed = false;
  const orientationOverlay = createOrientationOverlay();
  const displayManager = createDisplayManager(canvas, screen);
  const zoneOneBackground = createZoneOneBackground();
  const zoneBackgroundTransition = createZoneBackgroundTransition({ zoneOneBackground });
  const farStarsParallax = createFarStarsParallax();
  const midNebulaParallax = createMidNebulaParallax();
  const nearParticlesParallax = createNearParticlesParallax();
  const decorativeAsteroidsParallax = createDecorativeAsteroidsParallax();
  const movement = createNyrMovement();
  let pointerInput = null;
  const impulseCombat = createAstralImpulseCombat({
    energy: astralImpulse, readHead: movement.snapshot,
    readState: () => ({ active: !disposed && isRuntimeActive(), transitioning: zoneBackgroundTransition.isCombatTransitioning() }),
    onNeutralized(amount, id) {
      if(mode==='story'&&completedChapter===2&&/^(corruption|pocket):/.test(id))performedMasteries.add(3);
      scoreDisplay.update(score.awardNeutralizedDanger());
      impulsePresentation.confirmed(id);
    }
  });
  const motionPreference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const impulsePresentation = createImpulsePresentation({ combat: impulseCombat, audio: gameplayAudio,
    reducedMotion: () => Boolean(motionPreference?.matches) });
  const impulseDisplay = createImpulseDisplay({ story: mode === "story", mobile: needsLandscape({
    width: 1, height: 2, navigator: window.navigator ?? globalThis.navigator,
    matchMedia: window.matchMedia?.bind(window)
  }) });
  const canUseImpulse = () => !disposed && isRuntimeActive() && !zoneBackgroundTransition.isCombatTransitioning();
  const impulseInput = createImpulseInput({ button: impulseDisplay.button, canAttack: canUseImpulse,
    attack() { impulsePresentation.trigger(); syncImpulseDisplay(); } });
  function syncImpulseDisplay() {
    impulseDisplay.update(astralImpulse.snapshot(), !disposed && isRuntimeActive(),
      canUseImpulse() && !impulseCombat.isActive());
  }
  const unsubscribeImpulse = onRuntimeStateChange(state => {
    if (!state.active) impulseInput.reset();
    syncImpulseDisplay();
  });
  const runStatistics = createRunStatistics(() => ({
    score: score.snapshot().points,
    activeTime: movement.snapshot().simulationTime,
    normalFragments: progression.snapshot().normalFragmentsAbsorbed,
    combo: combo.snapshot().multiplier,
    form: progression.snapshot().currentForm,
    length: movement.snapshot().segmentCount
  }), mode === "story" ? storyStatisticsStore : mode === "survival" ? survivalStatisticsStore : statisticsStore);
  const survivalRun = mode === "survival" ? createSurvivalRun(() => ({ ...runStatistics.snapshot(), segmentCount: movement.snapshot().segmentCount }), weeklyChallenges) : null;
  const readRun = () => ({ ...runStatistics.snapshot(), ...survivalRun?.snapshot() });
  const observeWeekly = mode === "survival" ? () => survivalRun.observe() : weeklyChallenges.trackRun(runStatistics.snapshot);
  let simulationClock = 0, lastDamageAt = -Infinity, lastEscortDamageAt = -Infinity;
  const stability = createNyrStability(undefined, (before, after) => {
    lastDamageAt = simulationClock;
    runStatistics.damage(before, after);
    actionEvents.noteDamage();
  });
  const storyDetour = createStoryDetour({
    onReward(){
      if(!isRuntimeActive())return;
      if(mode==='story'&&completedChapter===0&&!storyDetour.snapshot().crossed)performedMasteries.add(1);
      stability.applyPureFragment();gameplayAudio.play("pure");runStatistics.pure();
      astralImpulse.grantBonusEnergy(STORY_DETOUR.charge);syncImpulseDisplay();
    },
    onContact(){
      if(!isRuntimeActive())return;
      stability.applyCorruptionContact();gameplayAudio.play("corruption");
      if(stability.snapshot().stability===0)endGame();
    }
  });
  const actionEvents = createActionEvents({
    initialDelay: zone=>mode==="story"&&zone===NYR_ZONES.ZONE_2?10:null,
    onRainCleared(zone){
      if(mode==="story"&&completedChapter===1&&zone===NYR_ZONES.ZONE_2&&isRuntimeActive())performedMasteries.add(2);
    },
    onDamage(amount) {
      if (!isRuntimeActive()) return;
      if (amount === 25) stability.applyAsteroidContact();
      else stability.applyCorruptionContact();
      gameplayAudio.play(amount === 25 ? "collision" : "corruption");
      if (stability.snapshot().stability === 0) endGame();
    },
    onDodge() {
      if (isRuntimeActive()) scoreDisplay.update(score.awardDodge());
    }
  });
  const mobileAsteroid = createMobileAsteroidSystem({
    onHeadContactStarted() {
      if (simulationClock - lastEscortDamageAt < ESCORT_SAFE_GAP) return;
      stability.applyAsteroidContact();
      gameplayAudio.play("collision");
      if (stability.snapshot().stability === 0) endGame();
    }
  });
  const secondaryDrifter = createSecondaryDrifter({
    onHeadContactStarted() {
      if (!isRuntimeActive() || simulationClock - lastDamageAt < ESCORT_SAFE_GAP) return;
      lastEscortDamageAt = simulationClock;
      stability.applyAsteroidContact();
      gameplayAudio.play("collision");
      if (stability.snapshot().stability === 0) endGame();
    }
  });
  const progression = createNyrProgression();
  const voidDifficulty = createVoidDifficulty();
  const zoneTwoObjective = createZoneTwoObjective();
  const zoneThreeObjective = createRelativeZoneObjective();
  const zoneFourObjective = createRelativeZoneObjective();
  const zoneOneObjective = createRelativeZoneObjective();
  zoneOneObjective.enter(0);
  const zoneProgression = createNyrZoneProgression({
    onZoneTwoReached(zoneState) {
      exitPortal.reset();
      zoneTwoObjective.enter(progression.snapshot().normalFragmentsAbsorbed);
      combo.reset();
      zoneBackgroundTransition.sync(zoneState);
    }
  });
  const portal = createZoneExitPortal(() => {
    impulsePresentation.cancel(); pointerInput?.reset();
    actionEvents.reset();
    gameplayAudio.play("portal");
    const zoneState = zoneProgression.sync(progression.snapshot(), true);
    mobileAsteroid.syncZone(zoneState, displaySize.cssWidth, displaySize.cssHeight,
      movement.snapshot(), fragmentSystem.snapshot());
    finishChapter(1);
  });
  const exitPortal = createZoneExitPortal(() => {
    impulsePresentation.cancel(); pointerInput?.reset();
    actionEvents.reset();
    gameplayAudio.play("portal");
    zoneThreePortal.reset();
    zoneThreeObjective.enter(progression.snapshot().normalFragmentsAbsorbed);
    combo.reset();
    zoneBackgroundTransition.sync(zoneProgression.enterZoneThree());
    finishChapter(2);
  }, ZONE_TWO_TARGET);
  const zoneThreePortal = createZoneExitPortal(() => {
    if (!isRuntimeActive() || zoneProgression.snapshot().currentZone !== NYR_ZONES.ZONE_3) return;
    impulsePresentation.cancel(); pointerInput?.reset();
    actionEvents.reset();
    gameplayAudio.play("portal");
    combo.reset();
    zoneFourPortal.reset();
    zoneFourObjective.enter(progression.snapshot().normalFragmentsAbsorbed);
    voidDifficulty.enter(movement.snapshot().simulationTime);
    fragmentSystem.enterVoid();
    zoneBackgroundTransition.sync(zoneProgression.enterZoneFour());
    finishChapter(3);
  }, ZONE_THREE_TARGET);
  const zoneFourPortal = createZoneExitPortal(() => {
    if (!isRuntimeActive() || zoneProgression.snapshot().currentZone !== NYR_ZONES.ZONE_4) return;
    impulsePresentation.cancel(); pointerInput?.reset();
    actionEvents.reset();
    gameplayAudio.play("portal");
    if (mode === "story") { finishChapter(4); return; }
    combo.reset();
    const count = progression.snapshot().normalFragmentsAbsorbed;
    zoneOneObjective.enter(count);
    portal.reset();
    zoneBackgroundTransition.sync(zoneProgression.enterZoneOne(count));
    runStatistics.cycle();
  }, ZONE_FOUR_TARGET);
  const pocket = createCorruptionPocket(() => {
    if (!isRuntimeActive()) return;
    gameplayAudio.play("corruption");
    stability.applyCorruptionContact();
    if (stability.snapshot().stability === 0) endGame();
  });
  function pocketObstacles() {
    return [...fragmentSystem.snapshot(), ...[mobileAsteroid.snapshot(), portal.snapshot(), exitPortal.snapshot(), zoneThreePortal.snapshot(), zoneFourPortal.snapshot()].filter(o => o.active)];
  }
  const combo = createNyrCombo();
  const comboDisplay = createComboDisplay();
  function endGame(cause = "Stabilité épuisée") {
    if (!isRuntimeActive()) return;
    astralImpulse.reset();
    impulsePresentation.cancel(); pointerInput?.reset();
    actionEvents.reset();
    gameplayAudio.play("death");
    survivalRun?.observe();
    survivalRun?.defeat(cause);
    runStatistics.finish();
    combo.reset();
    endRuntimeGame();
  }
  const score = createNyrScore();
  const scoreDisplay = createScoreDisplay();
  const timeDisplay = createTimeDisplay();
  const fragmentsDisplay = document.createElement("output");
  fragmentsDisplay.className = "fragments-display";
  fragmentsDisplay.setAttribute("aria-label", "Fragments normaux");
  const stabilityDisplay = createStabilityDisplay(undefined, replayGame, () => replaceSession(true));
  scoreDisplay.update(score.snapshot());
  const absorptionFeedback = createNyrAbsorptionFeedback();
  const fragmentSystem = createFragmentSystem({
    variedCorruption: mode !== "survival",
    getSpawnExclusions: () => {
      if(mode!=="story")return [];
      const detour=storyDetour.snapshot();
      return detour.phase==="open"?[{...detour,radius:STORY_DETOUR.radius+27}]:[];
    },
    getCurrentZone: () => zoneProgression.snapshot().currentZone,
    getVoidCorruptionInterval: () => voidDifficulty.snapshot().corruptionInterval,
    onCorruptionContact() {
      if (!isRuntimeActive()) return false;
      gameplayAudio.play("corruption");
      stability.applyCorruptionContact();
      if (stability.snapshot().stability === 0) endGame();
      return isRuntimeActive();
    },
    onPureAbsorbed() {
      if (isRuntimeActive()) {
        if(mode==="story"&&completedChapter===3)performedMasteries.add(4);
        gameplayAudio.play("pure");stability.applyPureFragment();runStatistics.pure();
      }
    },
    onAbsorbed() {
      astralImpulse.absorbNormalFragment();
      gameplayAudio.play("fragment");
      movement.addSegments(1);
      const lastForm=progression.snapshot().currentForm;
      const progressionState = progression.recordNormalFragmentAbsorption();
      if(progressionState.currentForm!==lastForm)gameplayAudio.play(`transform_${progressionState.currentForm}`);
      const zoneState = zoneProgression.sync(progressionState);
      mobileAsteroid.syncZone(
        zoneState,
        displaySize.cssWidth,
        displaySize.cssHeight,
        movement.snapshot(),
        fragmentSystem.snapshot()
      );
      if (zoneState.currentZone === NYR_ZONES.ZONE_1) portal.unlock(zoneOneObjective.sync(progressionState.normalFragmentsAbsorbed).absorbed, displaySize.cssWidth, displaySize.cssHeight,
        movement.snapshot(), fragmentSystem.snapshot(), mobileAsteroid.snapshot());
      const objective = zoneTwoObjective.sync(progressionState.normalFragmentsAbsorbed);
      if (zoneState.currentZone === NYR_ZONES.ZONE_2 && objective.entryCount !== null) {
        const hazard = pocket.snapshot();
        exitPortal.unlock(objective.absorbed, displaySize.cssWidth, displaySize.cssHeight,
          movement.snapshot(), [...fragmentSystem.snapshot(),
            ...(["warning", "active"].includes(hazard.phase) ? [hazard] : [])], mobileAsteroid.snapshot());
      }
      if (zoneProgression.snapshot().currentZone === NYR_ZONES.ZONE_3) {
        const objectiveThree = zoneThreeObjective.sync(progressionState.normalFragmentsAbsorbed);
        const hazard = pocket.snapshot();
        zoneThreePortal.unlock(objectiveThree.absorbed, displaySize.cssWidth, displaySize.cssHeight,
          movement.snapshot(), [...fragmentSystem.snapshot(),
            ...(["warning", "active"].includes(hazard.phase) ? [hazard] : [])], mobileAsteroid.snapshot());
      }
      if (zoneState.currentZone === NYR_ZONES.ZONE_4) {
        const objectiveFour = zoneFourObjective.sync(progressionState.normalFragmentsAbsorbed);
        const hazard = pocket.snapshot();
        zoneFourPortal.unlock(objectiveFour.absorbed, displaySize.cssWidth, displaySize.cssHeight,
          movement.snapshot(), [...fragmentSystem.snapshot(),
            ...(["warning", "active"].includes(hazard.phase) ? [hazard] : [])], mobileAsteroid.snapshot());
      }
      const updatedScore = score.awardNormalFragment(combo.absorb());
      chapterCombo = Math.max(chapterCombo, combo.snapshot().multiplier);
      scoreDisplay.update(updatedScore);
      runStatistics.progress();
      absorptionFeedback.trigger(progression.snapshot().currentForm);
    }
  });
  let displaySize = { cssWidth: 1, cssHeight: 1, pixelRatio: 1 };
  let playableSize = null;

  app.replaceChildren(screen, orientationOverlay.element, scoreDisplay.element);
  app.append(stabilityDisplay.element, stabilityDisplay.gameOverElement);
  app.append(mainMenu.element, returnMenu.element, comboDisplay.element, timeDisplay.element);
  app.append(pauseDisplay.element, fragmentsDisplay);
  app.append(storyDisplay.element, impulseDisplay.element, impulseDisplay.hint);


  function syncOrientationState(shouldSuspend) {
    orientationOverlay.setVisible(shouldSuspend);
    for (const child of app.children) {
      if (child !== orientationOverlay.element) child.inert = shouldSuspend;
    }
    if (shouldSuspend) document.activeElement?.blur?.();

    if (shouldSuspend) {
      suspendRuntime("portrait-orientation");
    } else {
      resumeRuntime("portrait-orientation");
    }

    document.body.dataset.runtimeState = isRuntimeActive() ? "active" : "suspended";
    stabilityDisplay.update(stability.snapshot(), getRuntimeState(), readRun());
    syncMenuDisplay();
  }

  function syncMenuDisplay() {
    const state = getRuntimeState();
    const menu = state.phase === "MENU";
    const narrative = narrativeStage !== null;
    syncImpulseDisplay();
    storyDisplay.update(narrativeStage, state.suspensionReasons.includes("portrait-orientation"), weeklyChallenges.storySnapshot(), storySaveFailed,
      narrative?weeklyChallenges.masterySnapshot():[]);
    mainMenu.update(menu, state.suspensionReasons.includes("portrait-orientation"));
    returnMenu.update(state);
    pauseDisplay.update(state);
    fullscreenControl.update(state);
    if(mode==="story"){
      const chapter=Math.min(3,completedChapter);
      const objective=[zoneOneObjective,zoneTwoObjective,zoneThreeObjective,zoneFourObjective][chapter];
      const target=[NYR_ZONE_PROGRESSION_CONFIG.zoneTwoThresholdFragments,ZONE_TWO_TARGET,ZONE_THREE_TARGET,ZONE_FOUR_TARGET][chapter];
      const ready=[portal,exitPortal,zoneThreePortal,zoneFourPortal][chapter].snapshot().active;
      const feat=ZONE_MASTERIES[chapter];
      const label=completedChapter===4?"HISTOIRE TERMINÉE":`CH. ${chapter+1}/4 · ${ready?"REJOINS LE VORTEX":`FRAGMENTS ${Math.min(target,objective.snapshot().absorbed)}/${target}`}`;
      if(fragmentsDisplay.textContent!==label)fragmentsDisplay.textContent=label;
      fragmentsDisplay.title=feat.label;
    }else{
      const label=`FRAGMENTS ${progression.snapshot().normalFragmentsAbsorbed}`;
      if(fragmentsDisplay.textContent!==label)fragmentsDisplay.textContent=label;
    }
    fragmentsDisplay.hidden = menu || state.suspensionReasons.includes("portrait-orientation");
    if (state.gameOver || state.journeyComplete) combo.reset();
    if (state.gameOver || state.journeyComplete) { actionEvents.reset(); astralImpulse.reset(); impulsePresentation.cancel(); pointerInput?.reset(); }
    comboDisplay.update(combo.snapshot(), state);
    scoreDisplay.element.hidden = menu;
    timeDisplay.update(movement.snapshot().simulationTime, state);
    if (menu) stabilityDisplay.element.hidden = true;
    screen.children[1].hidden = menu || narrative;
    if (narrative) {
      stabilityDisplay.element.hidden = true;
      stabilityDisplay.gameOverElement.hidden = true;
      scoreDisplay.element.hidden = timeDisplay.element.hidden = fragmentsDisplay.hidden = comboDisplay.element.hidden = true;
    }
  }

  function syncDisplayState() {
    const previousSize = displaySize;
    displaySize = displayManager.resize();
    if (previousSize.cssWidth !== displaySize.cssWidth || previousSize.cssHeight !== displaySize.cssHeight) {
      impulsePresentation.cancel();
      pointerInput?.reset();
    }
    syncOrientationState(needsLandscape({ width: window.innerWidth, height: window.innerHeight,
      surfaceWidth: displaySize.cssWidth, surfaceHeight: displaySize.cssHeight,
      navigator: window.navigator ?? globalThis.navigator, matchMedia: window.matchMedia?.bind(window) }));
    if (!isRuntimeActive()) return;
    if (!playableSize) {
      movement.reset(displaySize.cssWidth, displaySize.cssHeight);
      fragmentSystem.initialize(displaySize.cssWidth, displaySize.cssHeight, movement.snapshot());
      playableSize = displaySize;
      return;
    }
    if (playableSize.cssWidth === displaySize.cssWidth &&
        playableSize.cssHeight === displaySize.cssHeight) return;
    if (isRuntimeActive() && movement.snapshot().trail.length) {
      const offset = movement.fitViewport(displaySize.cssWidth, displaySize.cssHeight);
      fragmentSystem.translate(offset);
      storyDetour.translate(offset);
      storyDetour.fit(displaySize.cssWidth,displaySize.cssHeight);
      mobileAsteroid.translate(offset);
      secondaryDrifter.reset();
      portal.translate(offset);
      pocket.translate(offset);
      exitPortal.translate(offset);
      zoneThreePortal.translate(offset);
      zoneFourPortal.translate(offset);
      const hazard = pocket.snapshot();
      exitPortal.revalidate(displaySize.cssWidth, displaySize.cssHeight, movement.snapshot(),
        [...fragmentSystem.snapshot(), ...(["warning", "active"].includes(hazard.phase) ? [hazard] : [])],
        mobileAsteroid.snapshot());
      zoneThreePortal.revalidate(displaySize.cssWidth, displaySize.cssHeight, movement.snapshot(),
        [...fragmentSystem.snapshot(), ...(["warning", "active"].includes(hazard.phase) ? [hazard] : [])],
        mobileAsteroid.snapshot());
      zoneFourPortal.revalidate(displaySize.cssWidth, displaySize.cssHeight, movement.snapshot(),
        [...fragmentSystem.snapshot(), ...(["warning", "active"].includes(hazard.phase) ? [hazard] : [])],
        mobileAsteroid.snapshot());
      pocket.revalidate(displaySize.cssWidth, displaySize.cssHeight, movement.snapshot(), pocketObstacles());
      portal.revalidate(displaySize.cssWidth, displaySize.cssHeight, movement.snapshot(),
        fragmentSystem.snapshot(), mobileAsteroid.snapshot());
      fragmentSystem.revalidate(displaySize.cssWidth, displaySize.cssHeight, movement.snapshot());
      mobileAsteroid.revalidate(
        displaySize.cssWidth,
        displaySize.cssHeight,
        movement.snapshot(),
        fragmentSystem.snapshot()
      );
    }
    playableSize = displaySize;
  }

  let displaySyncPending = false;
  function requestDisplaySync() {
    /* Suspend portrait immediately, even before the next animation frame. */
    if (needsLandscape({ width: window.innerWidth, height: window.innerHeight,
      navigator: window.navigator ?? globalThis.navigator, matchMedia: window.matchMedia?.bind(window) })) syncOrientationState(true);
    displaySyncPending = true;
  }
  function flushDisplaySync() {
    if (!displaySyncPending) return;
    displaySyncPending = false;
    syncDisplayState();
  }
  window.addEventListener("resize", requestDisplaySync);
  window.addEventListener("orientationchange", requestDisplaySync);
  window.visualViewport?.addEventListener("resize", requestDisplaySync);
  const fullscreenControl = createFullscreenControl(requestDisplaySync);
  app.append(fullscreenControl.element);
  syncDisplayState();
  pointerInput = createPointerInput(canvas, movement);

  function replayGame() {
    replaceSession(false);
  }

  function replaceSession(toMenu, selectedMode = mode) {
    if (disposed) return;
    const state = getRuntimeState();
    const menu = state.phase === "MENU";
    if (state.suspensionReasons.some(reason => reason !== "main-menu" && !(toMenu && ["user-pause", "story-narrative"].includes(reason)))) return;
    if (toMenu ? menu : (!state.gameOver && !state.journeyComplete && !menu)) return;
    observeWeekly();
    weeklyChallenges.flush();
    disposed = true;
    astralImpulse.reset();
    impulsePresentation.cancel(); pointerInput?.reset();
    actionEvents.reset();
    gameplayAudio.setActive(false, true);
    gameLoop.stop();
    pointerInput.destroy();
    impulseInput.destroy();
    unsubscribeImpulse();
    fullscreenControl.destroy();
    window.removeEventListener("resize", requestDisplaySync);
    window.removeEventListener("orientationchange", requestDisplaySync);
    window.visualViewport?.removeEventListener("resize", requestDisplaySync);
    if (toMenu) suspendRuntime("main-menu");
    else if (menu) resumeRuntime("main-menu");
    resumeRuntime("user-pause");
    resumeRuntime("story-narrative");
    if (state.gameOver || state.journeyComplete) beginNewGame();
    startGame(selectedMode, toMenu && (mode === "story" || mode === "survival") ? "modes" : "home");
  }

  const gameLoop = createGameLoop({
    isActive: isRuntimeActive,
    update(deltaSeconds) {
      flushDisplaySync();
      if (!isRuntimeActive()) return;
      simulationClock += deltaSeconds;
      impulseDisplay.advance(deltaSeconds);
      combo.update(deltaSeconds);
      zoneBackgroundTransition.update(deltaSeconds);
      farStarsParallax.update(deltaSeconds);
      midNebulaParallax.update(deltaSeconds);
      nearParticlesParallax.update(deltaSeconds);
      decorativeAsteroidsParallax.update(deltaSeconds);
      absorptionFeedback.update(deltaSeconds);
      const headBeforeMovement = movement.snapshot();
      const strictSurvival=mode==="survival";
      movement.update(deltaSeconds, displaySize.cssWidth, displaySize.cssHeight,
        strictSurvival ? survivalSpeed(runStatistics.snapshot().cycles) :
        zoneProgression.snapshot().currentZone === NYR_ZONES.ZONE_4
          ? voidDifficulty.snapshot().speed / NYR_PROTOTYPE_CONFIG.speedPixelsPerSecond
          : zoneProgression.snapshot().currentZone === NYR_ZONES.ZONE_3 ? ZONE_THREE_SPEED_MULTIPLIER : 1,
        !strictSurvival);
      const headAfterMovement = movement.snapshot();
      if(strictSurvival && hasLeftSurvivalArena(headAfterMovement,displaySize.cssWidth,displaySize.cssHeight)){
        endGame("Sortie d’arène");return;
      }
      if (Math.hypot(headAfterMovement.x - headBeforeMovement.x, headAfterMovement.y - headBeforeMovement.y) > 40) {
        actionEvents.reset(); secondaryDrifter.reset(); impulsePresentation.cancel(); pointerInput?.reset();
        /* Recentering must not simulate contact with an item, danger or portal. */
        return;
      }
      if (mode !== "survival" && zoneProgression.snapshot().currentZone === NYR_ZONES.ZONE_4) {
        voidDifficulty.sync(movement.snapshot().simulationTime);
      }
      if (mode === "survival" && hasSelfCollision(movement.snapshot())) { endGame("Autocollision"); return; }
      survivalRun?.observe();
      const impulseWasActive = impulseCombat.isActive();
      /* Only an active attack needs portal priority over the original fragment order. */
      if (impulseWasActive) {
        portal.update(movement.snapshot()); exitPortal.update(movement.snapshot());
        zoneThreePortal.update(movement.snapshot()); zoneFourPortal.update(movement.snapshot());
        if (!isRuntimeActive()) return;
      }
      impulseCombat.update(deltaSeconds);
      impulsePresentation.update(deltaSeconds);
      fragmentSystem.advanceCorruption(deltaSeconds, displaySize.cssWidth, displaySize.cssHeight);
      fragmentSystem.update(movement.snapshot(), displaySize.cssWidth, displaySize.cssHeight, impulsePresentation);
      if (!isRuntimeActive()) return;
      if (!impulseWasActive) {
        portal.update(movement.snapshot());
        exitPortal.update(movement.snapshot());
        zoneThreePortal.update(movement.snapshot());
        zoneFourPortal.update(movement.snapshot());
      }
      if (!isRuntimeActive()) return;
      mobileAsteroid.update(
        deltaSeconds,
        displaySize.cssWidth,
        displaySize.cssHeight,
        movement.snapshot(),
        fragmentSystem.snapshot()
      );
      if (!isRuntimeActive()) return;
      pocket.update(deltaSeconds, zoneProgression.snapshot().currentZone,
        displaySize.cssWidth, displaySize.cssHeight, movement.snapshot(), pocketObstacles(), voidDifficulty.snapshot().pocketCooldown, impulsePresentation);
      if (!isRuntimeActive()) return;
      const head = movement.snapshot();
      if(mode==="story"){
        const currentDetour=storyDetour.snapshot();
        if(currentDetour.phase==="waiting" || currentDetour.phase==="open"){
          const jumped=Math.hypot(head.x-headBeforeMovement.x,head.y-headBeforeMovement.y)>40;
          if(!jumped)storyDetour.update({
            count:progression.snapshot().normalFragmentsAbsorbed,
            width:displaySize.cssWidth,height:displaySize.cssHeight,head,previous:headBeforeMovement,
            occupied:currentDetour.phase==="waiting"?fragmentSystem.snapshot():[],
            allowed:completedChapter===0&&!portal.snapshot().active
          });
        }
      }
      if (!isRuntimeActive()) return;
      actionEvents.update(deltaSeconds, {
        zone: zoneProgression.snapshot().currentZone, width: displaySize.cssWidth, height: displaySize.cssHeight,
        head, enabled: mode !== "survival", impulse: impulsePresentation,
        blocked: [portal, exitPortal, zoneThreePortal, zoneFourPortal].some(item => {
          const p = item.snapshot();
          return p.active && Math.hypot(head.x - p.x, head.y - p.y) < 100;
        })
      });
      if (!isRuntimeActive()) return;
      secondaryDrifter.update(deltaSeconds, {
        currentZone: zoneProgression.snapshot().currentZone, width:displaySize.cssWidth, height:displaySize.cssHeight,
        head, primary:mobileAsteroid.snapshot(), enabled: mode !== "survival",
        blocked:actionEvents.hasEvent() ||
          [portal,exitPortal,zoneThreePortal,zoneFourPortal].some(item=>item.snapshot().active)
      });
    },
    render() {
      window.CJGameIntegration?.tick(performance.now(), 'nyr');
      if (getRuntimeState().gameOver) runStatistics.finish();
      observeWeekly();
      if (!isRuntimeActive()) weeklyChallenges.flush();
      /* Also resize while portrait or Game Over keeps update suspended. */
      flushDisplaySync();
      stabilityDisplay.update(stability.snapshot(), getRuntimeState(), readRun());
      zoneBackgroundTransition.render(
        displayManager.context,
        displaySize.cssWidth,
        displaySize.cssHeight
      );
      farStarsParallax.render(
        displayManager.context,
        displaySize.cssWidth,
        displaySize.cssHeight
      );
      midNebulaParallax.render(
        displayManager.context,
        displaySize.cssWidth,
        displaySize.cssHeight
      );
      nearParticlesParallax.render(
        displayManager.context,
        displaySize.cssWidth,
        displaySize.cssHeight
      );
      decorativeAsteroidsParallax.render(
        displayManager.context,
        displaySize.cssWidth,
        displaySize.cssHeight
      );
      syncMenuDisplay();
      if (getRuntimeState().phase === "MENU") return;
      if (zoneProgression.snapshot().currentZone !== NYR_ZONES.ZONE_1) {
        renderCorruptionPocket(displayManager.context, pocket.snapshot());
      }
      if(mode==="survival")renderSurvivalBorder(displayManager.context,movement.snapshot(),displaySize.cssWidth,displaySize.cssHeight);
      const visualTime = movement.snapshot().simulationTime, reduceEffects = Boolean(motionPreference?.matches);
      [portal,exitPortal,zoneThreePortal,zoneFourPortal].forEach((item,index)=>
        renderZoneExitPortal(displayManager.context,item.snapshot(),visualTime,index,reduceEffects));
      if(mode==="story")renderStoryDetour(displayManager.context,storyDetour.snapshot(),visualTime,reduceEffects);
      renderMobileAsteroid(displayManager.context, mobileAsteroid.snapshot(),undefined,visualTime,"drifter",reduceEffects);
      renderMobileAsteroid(displayManager.context, secondaryDrifter.snapshot(),undefined,visualTime,"escort",reduceEffects);
      renderNormalFragments(displayManager.context, fragmentSystem.snapshot());
      renderActionEvents(displayManager.context, actionEvents.snapshot(), displaySize.cssWidth, displaySize.cssHeight,visualTime,reduceEffects);
      renderAstralImpulse(displayManager.context, impulseCombat.snapshot(), Boolean(motionPreference?.matches));
      impulsePresentation.render(displayManager.context);
      renderNyr(
        displayManager.context,
        movement.snapshot(),
        progression.snapshot(),
        absorptionFeedback.snapshot(), undefined, undefined, undefined, renderSkin,
        skinDisplayBoost(displaySize.cssWidth,displaySize.cssHeight)
      );
    }
  });

  gameLoop.start();
}

if (app) {
  suspendRuntime("main-menu");
  startGame();
}
