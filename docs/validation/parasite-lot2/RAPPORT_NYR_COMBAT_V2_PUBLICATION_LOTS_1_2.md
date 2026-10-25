# NYR Combat V2 — Publication des Lots 1 et 2

Date : 18 octobre 2026.

## Résultat

Commit unique : `ab60565ac8f52479115ea8f6faab1f1387e90dbd`.

Message : `NYR Combat V2 - Void Parasite AI and isolated combat foundations`.

Push réussi sur `origin/main` de `cjajlk/NYR`. HEAD local, origin/main et référence distante sont identiques. Départ : `9d91bda94718d48bbd243b425b56b1af08be5dea`.

GitHub Pages : déploiement terminé avec succès pour ce SHA : https://github.com/cjajlk/NYR/actions/runs/39152319228 . Site : https://cjajlk.github.io/NYR/ .

## Correction PACK 20

Stabilité est restaurée au contenu exact du HEAD initial, avec ses quatre méthodes historiques : snapshot, applyAsteroidContact, applyPureFragment, applyCorruptionContact. Aucune méthode masquée ; PACK 20 inchangé.

Le raccord isolé réutilise applyCorruptionContact pour sa seule opération numérique de perte de 20 points et son callback standard before/after. Aucun effet d'entité corruption n'est déclenché. Protection locale de 0,8 seconde, contact unique par charge, statistiques via callbacks et Game Over unique conservés.

## Tests

- 11/11 fichiers de tests ciblés : PACK 20, Lot 1, Lot 2, Combat V1.
- Suite complète : 51/51 fichiers de tests réussis, zéro échec, zéro ignoré, environ 45,26 secondes.
- Contrôles de syntaxe des modules applicatifs et tests inclus : réussis.
- git diff --check et git diff --cached --check : réussis avant commit.
- Neutralisation prioritaire à instant égal, dégâts uniques, récompense parasite +75 unique et récompenses historiques +50 : vérifiés par tests automatisés.
- Graphe normal : 60 modules, aucun des trois modules du parasite accessible depuis src/main.js.

Après déploiement : 70 fichiers publics comparés octet par octet au commit (index, sources et fichiers de ce commit), tous conformes. Six lancements publics effectués dans des contextes Edge headless isolés : Histoire, Voyage infini et Survie, chacun en 1440 × 900 et 844 × 390 tactile émulé. Aucun événement pageerror, aucune réponse HTTP en erreur hors favicon, aucune requête vers un module voidParasite. Une progression synthétique de test débloque les modes ; aucune sauvegarde personnelle utilisée.

## Fichiers inclus : 11

- src/gameplay/astralImpulseCombat.js
- src/gameplay/impulsePresentation.js
- src/gameplay/nyrScore.js
- src/gameplay/voidParasite.js
- src/gameplay/voidParasiteCollisions.js
- src/gameplay/voidParasiteCombat.js
- tests/automated/voidParasite.test.mjs
- tests/automated/voidParasiteCombat.test.mjs
- docs/checkpoints/RAPPORT_NYR_COMBAT_V2_LOT_1.md
- docs/checkpoints/RAPPORT_NYR_COMBAT_V2_LOT_2.md
- docs/checkpoints/RAPPORT_NYR_COMBAT_V2_CORRECTION_PACK20.md

## État et limites

Aucune modification suivie restante après commit ; seuls les justificatifs locaux dans docs/validation/ restent non suivis et exclus de la publication, dont le présent rapport, les journaux et le vérificateur public. Aucun cache, capture ou donnée personnelle inclus dans le commit.

Le parasite reste inaccessible dans Histoire, Voyage infini et Survie. Aucune commande, skin ou vitesse modifiés. Aucun autre jeu, Hub, CJ universels ou sauvegarde personnelle modifié.

Validation navigateur automatisée et mobile émulé uniquement : aucun essai sur téléphone physique revendiqué. Les lancements publics sont des contrôles courts de chargement, pas des parties humaines complètes. Le rapport d'étude cité précédemment n'a pas été retrouvé ; cette limite reste documentée dans les rapports techniques. Aucun nouveau prototype jouable ni Lot 3 développé.

Travail arrêté après publication et vérifications.
