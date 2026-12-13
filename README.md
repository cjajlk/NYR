# NYR

**Absorbez. Grandissez. Survivez.**

[▶ Jouer à NYR](https://cjajlk.github.io/NYR/) · [CJAJLK Games](https://cjajlk.github.io/cjajlkGames-V2-test/v2/)

Pilotez un dragon-serpent astral : absorbez des fragments, faites évoluer ses quatre formes et traversez les vortex.

## Modes

- **Histoire** : quatre chapitres, avec un défi facultatif par zone. Terminez l’Histoire pour débloquer Voyage infini et Survie.
- **Voyage infini** : enchaînez les cycles et améliorez votre meilleur score. Le retour près du centre reste possible en quittant l’écran.
- **Survie** : évitez votre corps et le bord de l’arène. Quitter l’arène termine la partie. Les anciens records, réalisés avec recentrage, se consultent séparément dans **Statistiques → Survie · archives** lorsqu’ils existent.

## Contrôles et collection

- PC : dirigez NYR avec la souris. Mobile : touchez et glissez en paysage.
- Utilisez **Espace** ou le bouton à l’écran pour déclencher l’Impulsion lorsqu’elle est chargée.
- Les skins sont cosmétiques. Le Premier Skin coûte 300 Éclats ; à la première validation de fin d’Histoire, le solde est complété si nécessaire pour les joueurs qui ne le possèdent pas.
- La **Couronne solaire** récompense les quatre défis de zone. La **Faille du Vide** se gagne en terminant deux cycles dans une même partie de Survie.
- **Options** : musique et effets sonores indépendants. La nappe astrale s’arrête en pause et reprend à la reprise de la partie.

## Profil et sauvegardes

NYR reprend le pseudo du Hub et lui transmet le temps de jeu actif, visible dans **Mes aventures**. En pause, dans les menus ou en portrait, le compteur ne tourne pas. Les CJ sont gérés par le Hub ; les achats de NYR se font en Éclats. Les sauvegardes de progression restent locales à ce navigateur.

## Développement

Servez le dossier en HTTP et ouvrez `index.html`. Lancez les tests avec `node --test tests/automated/*.test.mjs`.

- [Direction du jeu](docs/canon/NYR_DIRECTION_V1_CANON_2026-09-09.txt)
- [Archives de développement](docs/checkpoints/)
- Audio original de synthèse : `scripts/generateAstralAudio.py`.
