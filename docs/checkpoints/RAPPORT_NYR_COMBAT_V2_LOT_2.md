# NYR — COMBAT V2 — LOT 2

> Mise à jour du 19 octobre 2026 : voir la section 7 en fin de document. Les sections 1 à 6 ci-dessous conservent le compte rendu historique du 18 octobre et ne décrivent pas l'état courant. La reprise depuis ab60565 a été explicitement autorisée par CJ.
## Collisions, Impulsion astrale et récompense +75

Date : 18 octobre 2026.

**Statut : implémentation locale non validée. Arrêt avant commit et push à la suite d'un échec historique.**

## 1. Audit préalable et conservation

Projet vérifié : E:\cj_project\NYR ; dépôt origin https://github.com/cjajlk/NYR.git ; branche main ; HEAD initial et final : **9d91bda94718d48bbd243b425b56b1af08be5dea**.

Au début, aucun fichier suivi modifié. Trois fichiers locaux du Lot1 étaient présents et non suivis :

- src/gameplay/voidParasite.js.
- tests/automated/voidParasite.test.mjs.
- docs/checkpoints/RAPPORT_NYR_COMBAT_V2_LOT_1.md.

Le code, les paramètres et les tests du Lot1 correspondent à son rapport. **50/50 suites passent avant intervention** : 49 historiques et celle du Lot1. Le canon et les règles docs/work/WORK_RULES.md ont été lus. Le rapport d'étude RAPPORT_NYR_COMBAT_V2_ETUDE_PARASITE.md n'a pas été retrouvé dans le projet ; aucun contenu supposé de ce document n'a été présenté comme vérifié. Les règles explicites du présent cahier et le contrat du Lot1 ont servi de référence.

L'état initial et les empreintes des fichiers suivis et des trois fichiers du Lot1 sont enregistrés dans docs/validation/parasite-lot2/before.json. Aucun travail local n'a été supprimé ou réinitialisé.

## 2. Fichiers de cette intervention

Fichiers suivis modifiés :

| Fichier | Changement local |
|---|---|
| src/gameplay/astralImpulseCombat.js | Catégorie parasite ; premier instant d'intersection ; sonde sans confirmation ; récompense mémorisée par catégorie, +75 pour parasite et +50 pour les quatre catégories historiques |
| src/gameplay/impulsePresentation.js | Montant confirmé passé à la présentation ; +50 par défaut, +75 pour parasite ; position de contact explicite facultative |
| src/gameplay/nyrScore.js | Opération dédiée awardNeutralizedParasite, +75 sans effet secondaire |
| src/gameplay/nyrStability.js | Opération locale applyParasiteContact, −20 avec callback de dégâts existant ; cet ajout à l'API publique provoque le blocage décrit ci-dessous |

Fichier du Lot1 étendu : src/gameplay/voidParasite.js. Ajout de hooks synchrones de neutralisation et de contact, comparaison chronologique des deux événements, retrait avant confirmation et consommation de la portion restante. Les hooks par défaut ne produisent pas d'effet économique ou de dégâts ; le module reste sans import d'environnement ni stockage.

Nouveaux fichiers :

- src/gameplay/voidParasiteCollisions.js : premier contact continu de deux disques mobiles et adaptation des portions de trajectoire au repère temporel du CombatV1.
- src/gameplay/voidParasiteCombat.js : orchestrateur isolé réutilisant les composants existants ; aucune activation par le jeu normal.
- tests/automated/voidParasiteCombat.test.mjs : collisions, priorité, récompenses, présentation, fréquences et isolation.
- Le présent rapport.

Le test et le rapport historiques du Lot1 sont conservés. Les preuves locales supplémentaires dans docs/validation/parasite-lot2/ ne sont pas indexées pour publication.

## 3. Comportement préparé et tests ciblés réussis

### Collisions et dégâts

Solveur continu sur mouvement relatif des deux disques : tête17, parasite12, somme29. Prise en compte du recouvrement initial, de la tangence et des traversées rapides entre deux positions échantillonnées.

Seules les portions charging peuvent produire un contact. Le contact est consommé avant le callback de dommage ; la charge se termine et entre en récupération1,5s. Un contact protégé est lui aussi consommé, sans punition différée. Après un dommage réellement subi, la protection locale0,8s est décrémentée depuis l'instant du dommage, y compris pour le reste de l'image.

Les dégâts passent par le callback before/after du composant Stabilité ; l'orchestrateur notifie une seule fin de partie lorsque le parasite amène la Stabilité à zéro. La protection locale n'est pas lue par les autres dangers et ne modifie pas le bouclier météo. Un garde injectable peut représenter une protection externe applicable.

**Attention : ces comportements passent leurs tests ciblés, mais le raccord choisi à Stabilité n'est pas compatible avec le contrat public historique. L'ensemble n'est donc pas validé.**

### Impulsion et chronologie

Le premier instant d'intersection est comparé au premier contact de charge. Si les deux instants coïncident dans la tolérance numérique minime, la neutralisation l'emporte. Si un dommage survient strictement avant une neutralisation dans la même image, il reste appliqué.

Le parasite est retiré logiquement avant confirmation du score et du feedback. Une simple sonde firstIntersection n'autorise aucun score ; intersects enregistre la candidature puis confirmNeutralized consomme une seule confirmation. La méthode de score dédiée ajoute75 une seule fois. Pas de +50 préalable, recharge d'énergie, Éclats, CJ ou réparation.

Les quatre catégories historiques météorite/onde/corruption/poche restent à50. Les anciens consommateurs de présentation gardent la valeur par défaut50. L'orchestrateur isolé transmet75 explicitement au feedback parasite.

Chaque update de l'orchestrateur avance l'impulsion une seule fois. Les portions de mouvement de la machine à états sont extrapolées dans le repère de l'image entière puis bornées par activeFrom/activeTo. La fin de vie de l'impulsion au milieu d'une image est respectée.

### Vulnérabilité retenue dans le raccord isolé

Les phases vivantes appearing/observing/preparing/charging/recovering peuvent être neutralisées ; waiting/destroyed n'ont pas de cible. Le cahier actuel ne définit pas d'invulnérabilité d'apparition. Ce choix est explicite, sans prétendre le déduire du rapport d'étude absent. Aucune de ces phases, hormis charging, ne peut infliger de dégâts de contact.

## 4. Résultats des tests

| Exécution | Résultat |
|---|---|
| Baseline complète avant changement | **50/50** réussites |
| Passe ciblée CombatV1 géométrie, présentation/audio, Lot1, Lot2 | **4/4** réussites |
| Passe complète après implémentation | **50 réussites /51 ; 1 échec** |

Les nouveaux tests réussis couvrent notamment :

- Deux objets mobiles, trajectoires rapides, tangence, recouvrement et absence d'intersection.
- Contact seulement en charge, dommage20, contact unique et récupération1,5s après réussite ou échec.
- Protection locale, protection externe sans création d'une protection gratuite, autres dangers encore dangereux.
- Callback de dommage réel et GameOver unique.
- Priorité de l'impulsion à l'instant zéro et à un instant non nul ; dommage antérieur conservé si l'impulsion arrive ensuite.
- Retrait dans les cinq phases vivantes, aucune cible en attente ; une seule récompense75.
- Affichage +75 et maintien des quatre récompenses historiques50.
- Sonde sans droit de confirmation ; double confirmation refusée ; énergie non rechargée.
- Portions temporelles correctement repositionnées et fin fractionnelle de l'impulsion.
- Comparaison à une référence à **4000Hz** sur trois scénarios : collision seule, impulsion juste avant contact, impulsion juste après contact. Répétition à30/60/120Hz et avec pas irréguliers7/50/13/29/41ms ; tolérance de comparaison temporelle2µs.
- Pause, reprise sans double avance, portail/zone/resize/recentrage et absence d'accès localStorage.

La passe complète valide encore les autres scénarios historiques, notamment les contrôles et les trois modes via leurs bancs runtime. **Ces succès partiels ne compensent pas le test en échec.**

Journal complet : docs/validation/parasite-lot2/tests-after.txt. Aucun test sur téléphone physique ni prototype jouable supplémentaire.

## 5. Blocage exact et correction recommandée

Échec : **tests/automated/pack20Stability.test.mjs:46**.

Ce test vérifie exactement les quatre clés publiques historiques : snapshot, applyAsteroidContact, applyPureFragment et applyCorruptionContact. L'implémentation locale ajoute une cinquième méthode, **applyParasiteContact**, donc Object.keys(stability) ne correspond plus au contrat V1.

L'ajout que j'ai effectué casse ce contrat historique, même si les dégâts des quatre méthodes initiales n'ont pas été modifiés. Il ne faut pas qualifier le test d'obsolète ni l'affaiblir pour masquer ce changement.

**Correction recommandée, non effectuée après l'arrêt :** conserver l'API StabilitéV1 intacte et injecter dans l'orchestrateur isolé une opération de dommage20 réutilisant le chemin existant approprié et son callback before/after. Réexaminer ce raccord avant toute reprise, sans rendre une méthode supplémentaire non énumérable pour contourner le test. Relancer ensuite toute la suite.

La consigne impose un arrêt avant commit/push en cas de test échoué. Aucun nouveau correctif fonctionnel ni nouvelle passe destinée à contourner cet arrêt n'a été réalisé après le constat.

## 6. Isolation, état Git et publication

L'analyse du graphe d'import normal contient60 modules : aucun voidParasite, voidParasiteCombat ou voidParasiteCollisions n'est accessible depuis src/main.js. src/main.js est inchangé. Aucun ajout à Histoire, Voyage infini, Survie, accueil ou sélection de modes ; aucun contrôle mobile, skin ou vitesse modifié.

Les quatre composants partagés mentionnés sont modifiés localement ; on ne peut pas affirmer une préservation complète du contrat CombatV1 tant que le test de Stabilité échoue. Tous les scénarios du parasite utilisent des instances mémoire et des données synthétiques. Aucun score réel, record, défi, achat ou stockage personnel n'a été modifié. Aucun autre jeu, Hub ou moteur CJ universels modifié.

Git : main, HEAD9d91bda94718d48bbd243b425b56b1af08be5dea inchangé. Fetch effectué avant le constat : origin/main correspondait à HEAD, divergence0/0. Quatre fichiers suivis modifiés et fichiers des deux lots encore locaux/non suivis. L'index n'a pas été modifié.

- git diff --check sur les fichiers suivis : réussi avant le constat.
- git diff --cached --check : non exécuté pour préparer une publication ; aucun fichier n'a été indexé après l'échec.
- **Aucun commit. Aucun push. Aucun nouveau SHA. Aucune publication déclenchée.**
- L'intégrité d'une nouvelle version publique n'a pas été vérifiée puisqu'aucune nouvelle livraison n'a été poussée.

Une nouvelle autorisation de reprise est nécessaire pour corriger le raccord Stabilité et terminer la validation. Aucun Lot3 ni prototype supplémentaire commencé. Travail arrêté après ce rapport.

## 7. Adaptation autorisée du 19 octobre 2026

### Base et périmètre

Base effective : main, HEAD `ab60565ac8f52479115ea8f6faab1f1387e90dbd`, qui contient déjà les Lots 1 et 2 et la correction du contrat Stabilité. La divergence avec les prérequis du nouveau cahier a été signalée avant intervention. CJ a autorisé : « Oui, auditer et adapter l'existant ». Aucun reset, merge, rebase, nettoyage, commit ou push.

Avant adaptation, les 51 suites existantes passent. Les empreintes initiales des sources, tests, ressources et justificatifs locaux ont été enregistrées hors dépôt, dans `work/parasite-lot2-adaptation/` de l'espace de travail Codex. Les justificatifs non suivis dans docs/validation/ sont préservés. Le rapport local RAPPORT_NYR_COMBAT_V2_LOT_3.md apparu pendant l'intervention relate l'arrêt d'un autre travail ; il est laissé intact. Aucun code de prototype ni activation du Lot 3 n'est ajouté ici.

### Fichiers de cette adaptation uniquement

| Fichier | Modification |
|---|---|
| src/gameplay/voidParasite.js | Pause exacte ; invulnérabilité d'apparition ; neutralisation prioritaire ; protection datée à l'instant du contact |
| src/gameplay/voidParasiteCombat.js | Validation réelle du placement ; raccord des protections ; dommage différé à la fin du pas ; détection des transitions et arrêt terminal |
| src/gameplay/voidParasitePlacement.js | Nouveau validateur géométrique et recherche bornée sans placement forcé |
| tests/automated/voidParasite.test.mjs | Attentes de pause adaptées à la nouvelle règle, autres scénarios conservés |
| tests/automated/voidParasiteCombat.test.mjs | Nouvelle vulnérabilité, priorité dans un même pas et comparaisons de cadence |
| tests/automated/voidParasiteSafety.test.mjs | Nouvelle suite placement, pauses, protections, transitions et collisions continues |
| docs/checkpoints/RAPPORT_NYR_COMBAT_V2_LOT_2.md | Présente mise à jour ; historique conservé |

Les modules partagés Combat V1, Stabilité, score et présentation déjà présents dans ab60565 ne sont pas modifiés par cette adaptation. src/main.js, les sauvegardes, monnaies, CJ universels, skins, transformations, sons et ressources restent inchangés.

### Raccordements opérationnels et règles

L'orchestrateur isolé utilise le solveur continu existant, avec rayon de tête issu de MOBILE_ASTEROID_CONFIG (17 px) et parasite de 12 px. Les portions locales sont replacées dans le temps du pas complet. Un croisement entre deux images reste détecté, y compris en diagonale et en tangence. Seule la charge inflige un contact ; il est consommé une seule fois, même protégé, puis récupération de 1,5 seconde.

Le dommage utilise applyCorruptionContact, opération numérique existante de −20 et son callback before/after, sans ajout à l'API Stabilité ni refonte globale. À zéro, l'orchestrateur s'arrête et appelle onGameOver une seule fois ; le futur hôte contrôlé pourra lui fournir son gestionnaire normal de fin de partie. Il n'est pas branché aux parties normales.

Deux modes exclusifs de protection : avec canTakeDamage fourni par l'hôte, ce garde commun est l'autorité et la protection locale n'est pas cumulée. Sans ce garde, le raccord isolé utilise la protection locale de 0,8 seconde, observe les diminutions de Stabilité externes et expose noteDamage pour une notification explicite. Un contact protégé n'est jamais rejoué plus tard. Le bouclier météo n'est pas utilisé comme minuterie globale : sa mise à jour dépend du système météo et des modes. Aucune modification de ce système.

Les dégâts sont engagés après toutes les portions du pas. Une destruction confirmée dans ce même pas les annule, même si son instant géométrique est postérieur au contact ou appartient à la portion de récupération suivante. Un dégât déjà engagé dans un pas antérieur reste acquis. Le retrait interne précède la confirmation et les +75 fixes, une seule fois. Les dangers historiques restent à +50. Aucun autre gain, soin ou multiplicateur.

Vulnérabilité : apparition invulnérable ; observation, préparation, charge et récupération vulnérables ; attente et destruction sans cible. Énergie 20, rayon 110 px, durée 0,4 s, centre fixe et consommation complète conservés.

PAUSE conserve phase, position, cible, vélocité, protection et minuteries ; l'impulsion et sa présentation sont également figées. Reprise sans rattrapage, pas plafonné à 50 ms. Les files de contacts anciens sont nettoyées. Portail, zone, redimensionnement et recentrage interrompent et nettoient ; Game Over et abandon arrêtent définitivement. Une nouvelle partie nécessite une nouvelle instance.

### Placement réellement utilisable par un futur hôte

Le contexte reçoit width/height, head, bodyTrail (ou head.trail), portals et les instantanés facultatifs de dangers. La trace physique du mouvement est vérifiée sur les points et à l'intérieur des segments, pas sur les dimensions des sprites. Une trace absente ou invalide refuse l'apparition ; une trace explicitement vide représente un banc sans corps matérialisé. Les portails actifs utilisent leurs coordonnées réelles.

Distances minimales : tête 220 px, corps 45 px, portails 96 px ; marge 36 px ; dimension minimale du terrain 260 px. Évitement supplémentaire des astéroïdes, poches actives/annoncées, corruptions, météorites et ondes à partir des instantanés disponibles ; couloirs de pluie annoncés et rayon maximal d'onde exclus de façon conservatrice. Possibilité de rectangles bloqués fournis par l'hôte. Les fragments normaux/purs sont aussi évités.

Recherche déterministe de 35 candidats au maximum, uniquement à l'échéance d'apparition ou de nouvelle tentative. Sans candidat sûr : null, nouvelle tentative dans 2 secondes. Aucun repli forcé. Réapparition après destruction : 12 secondes minimum. Les hooks personnalisés peuvent restreindre la sécurité, sans la contourner. Le corridor de charge vérifie terrain et portails ; il ne bloque pas la visée de Nyr et ne prétend pas éviter tous les dangers pendant la charge.

### Validation et limites

Résultat final de la passe complète : **52 suites exécutées, 52 réussites, aucun échec** (51 suites de base et la nouvelle suite de sécurité). Les tests des trois modes, sauvegardes, CJ, Éclats, skins et Combat V1 passent. Journal hors dépôt : `work/parasite-lot2-adaptation/final-tests.txt` dans l'espace Codex. `git diff --check` réussit ; Git signale seulement la normalisation LF/CRLF du poste.

Les trois suites parasite ciblées passent. Couverture ajoutée : seuils et refus de placement, vraie trace physique à 120 segments, instantané réel de portail, candidats tous bloqués, retry non exécuté chaque image, pause dans toutes les phases et au milieu d'une impulsion, protections exclusives, contact protégé consommé, fin de partie unique, interruptions et absence de replay. Croisements et chronologie testés à 30/60/120 Hz, au pas maximal de 50 ms et à cadence irrégulière ; comparaison géométrique avec une référence à 4000 Hz.

Limite explicite : la priorité absolue « dans le même pas » peut produire un dégât différent lorsque deux événements très proches tombent dans des pas distincts à une autre cadence. Les tests distinguent ce comportement demandé d'une erreur de géométrie ; aucune invariance artificielle de ce cas frontière n'est revendiquée.

Aucun essai sur téléphone physique ni nouveau prototype jouable. Les instantanés doivent être fournis dans un même repère et représenter le corps et les portails de l'hôte. La grille bornée peut reporter une apparition malgré un petit espace sûr non échantillonné ; elle ne force jamais un point dangereux. La validation visuelle et l'intégration à un prototype restent hors Lot 2.

Le parasite reste inaccessible depuis le graphe normal de src/main.js et désactivé en Histoire, Voyage infini et Survie. Aucun bouton public ajouté. Aucun Lot 3 commencé par cette adaptation. Attente de l'autorisation explicite de CJ après livraison.

État final : main, HEAD ab60565 inchangé, index vide. Cinq fichiers suivis modifiés par cette adaptation (deux sources, deux tests, ce rapport), deux nouveaux fichiers (placement et test de sécurité). Les fichiers non suivis préexistants docs/validation/ restent identiques par SHA-256. Tous les autres fichiers suivis contrôlés restent identiques à la base par empreinte, y compris le rapport du Lot 1. Le rapport local du Lot 3 est conservé sans modification. Dossier .git conservé. **Aucun commit, push ou publication.**
