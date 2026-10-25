# NYR Combat V2 — Lot 3 : prototype local et arrêt de validation

Date : 19 octobre 2026.

## Statut : prototype préparé, validation finale bloquée

HEAD initial et final relevé : `ab60565ac8f52479115ea8f6faab1f1387e90dbd`, branche main. État initial : seuls les justificatifs locaux préexistants dans docs/validation/ étaient non suivis ; aucune modification des sources.

Lors du contrôle final, deux changements étrangers à cette intervention ont été détectés :

- src/gameplay/voidParasite.js modifié (horodatage Windows relevé : 19 octobre, 14:20:38, Europe/Paris).
- src/gameplay/voidParasitePlacement.js nouvellement apparu, même horodatage.

Le diff du premier change la pause, la vulnérabilité pendant l'apparition, la priorité temporelle neutralisation/contact et noteDamage. Ces changements sont fonctionnels et ne correspondent à aucune écriture effectuée pour ce prototype. Leur origine n'est pas établie. Ils ont été laissés intacts. Aucun retour arrière, écrasement, fusion ou validation de ces modifications n'a été effectué. Travail arrêté ; il faut clarifier leur origine et choisir une base stable avant de reprendre les tests.

## Travail préparé

Tous les fichiers du prototype sont dans `_local/parasite/`, localement exclus de Git par `.git/info/exclude` :

- index.html, style.css, app.js : page autonome, terrain et panneau phase/distance/Stabilité/énergie/contacts/neutralisations/score.
- session.js : session en mémoire, fragments, comparaison avec/sans parasite, pause et redimensionnement.
- placement.js : recherche bornée à 35 candidats ; marges tête 220, corps 45, portails 96, bords 36 ; rejet des dangers et zones d'interface. Le module Lot 1 assure le délai de deux secondes actives après refus. Vérification conservatrice du corridor.
- server.cjs : serveur restreint au graphe d'import statique du laboratoire. Routes accueil, src/main.js et documents refusées. Jeton de chemin aléatoire, absence de cache, CSP interdisant connexions et scripts externes. Écoute boucle locale par défaut.
- LANCER_PC.cmd et LANCER_SAMSUNG_WIFI.cmd : lanceurs relatifs, Node requis.
- prototype.test.mjs, browser-tests.cjs : tests locaux et preuves, non destinés à la publication.

Réutilisation sans modification par cette intervention : mouvement natif (95 px/s, virage limité), contrôle souris/doigt, entrée Impulsion Espace/bouton, runtime en mémoire, rendu Nyr forme I, rendu d'impulsion, orchestrateur et FSM des Lots 1/2. Alternative flèches et pause P/Echap limitées au laboratoire. Aucun import de src/main.js, moteur CJ, stockage, économie, défis ou records. Aucun son initialisé.

Parasite procédural : noyau violet sombre, deux crochets, liseré cyan, préparation avec trajectoire, charge et traînée courte, récupération atténuée. Destruction et +75 réutilisent la présentation existante, limitée à trois effets. Un seul parasite. Fragments de test : énergie uniquement, aucun gain persistant, croissance ou économie.

## Résultats enregistrés, à revalider sur une base stabilisée

- 51/51 fichiers de tests historiques réussis, zéro échec ou ignoré ; 47,11 secondes. Journal : _local/parasite/historical-tests.txt.
- Test local du prototype : 1/1 fichier réussi. Assertions de marges, exclusions, 35 candidats maximum, refus et délai actif, corridor, pause, redimensionnement, comparaison des mouvements avec/sans parasite et graphe sans stockage. Journal : prototype-tests.txt.
- Navigateur Edge headless, profils neufs, getters de localStorage/sessionStorage/IndexedDB interdits : cinq formats 568 × 320, 667 × 375, 844 × 390, 932 × 430, 1280 × 720. Aucun accès au stockage, aucune erreur JavaScript, aucun débordement de page détecté.
- Souris, flèches, tactile, pause, gel du temps actif, passage portrait puis retour paysage sans reprise automatique : contrôlés.
- Parcours automatisé en 844 × 390 : fragments collectés, activation de l'impulsion par deuxième doigt, une neutralisation, score 75, Stabilité 100. Phases observées : attente, apparition, observation, préparation, charge, destruction. Ce parcours ne démontre pas à lui seul la perte de Stabilité ou la récupération ; les tests des Lots 1/2 couvrent ces cas sur leur base validée.
- Cadence du navigateur de test : p95 des intervalles de 20,1 à 20,3 ms ; p95 de mise à jour mesuré environ 0,1 ms. Témoin sans parasite : 150 images sur trois secondes et mise à jour p95 environ 0,1 ms. Échantillons courts, pas de benchmark Samsung ni de garantie de fluidité réelle ; rendu non isolé dans le coût de mise à jour.
- Routes refusées vérifiées : racine, index du jeu, src/main.js, documents, y compris src/main.js sous le préfixe à jeton.

Les premières passes de l'automatisation attendaient le libellé initial Jouer, changé par le redimensionnement mobile ; le sélecteur a été corrigé. Le libellé Pause et les instructions permanentes ont aussi été ajustés dans la page locale uniquement.

Les sources partagées ayant changé pendant cette intervention à l'insu de ce travail, ces résultats ne constituent PAS une certification de l'état final actuel. Aucun nouveau test n'est lancé après détection du conflit.

## Captures locales

Dans _local/parasite/ : mobile-844.png, pc-1280.png, parasite-preparation.png. Preuves émulées, non validation physique.

## Lancement à reprendre après clarification du conflit

PC : lancer `_local/parasite/LANCER_PC.cmd` depuis ce projet. Node doit être disponible. Ouvrir l'adresse complète affichée dans le terminal (port 8323, jeton renouvelé à chaque démarrage). Ne pas ouvrir directement index.html en file://. Fermer le serveur avec Ctrl+C après test. Le serveur ouvert pendant cette intervention a été arrêté.

Samsung sur réseau privé : PC et téléphone sur le même Wi-Fi ; lancer `_local/parasite/LANCER_SAMSUNG_WIFI.cmd`. Ce lanceur écoute sur le réseau local au port 8324 et affiche les adresses IPv4 disponibles. Sur Chrome Samsung, ouvrir l'adresse correspondant à l'IPv4 Wi-Fi du PC, jeton compris. En cas de demande Windows, n'autoriser Node que sur le réseau privé. Ne créer aucune redirection de port sur le routeur. Tester en paysage, fermer le terminal ensuite. Cette procédure n'a pas été validée sur un Samsung physique ; aucune connexion ADB disponible n'a été identifiée.

Ce serveur ne sert ni l'accueil ni les profils. Son origine IP/port est distincte du site GitHub Pages, et le graphe du laboratoire n'utilise aucune API de sauvegarde. Les essais automatisés utilisent exclusivement des profils éphémères. Aucun accès aux données personnelles de CJ effectué. Aucun serveur LAN lancé ici, aucune règle de pare-feu modifiée.

## Exclusion publique et état final

Aucun lien ajouté à l'accueil. Dossier _local ignoré localement par Git et non ajouté à l'index ; aucun commit, push ou déploiement. L'exclusion locale doit être conservée : une future publication ne devra jamais forcer son ajout ou copier tout le répertoire de travail. Les tests du prototype restent également locaux afin de ne pas publier une suite dépendant de fichiers exclus.

État final relevé : src/gameplay/voidParasite.js modifié par une origine inconnue ; src/gameplay/voidParasitePlacement.js non suivi, origine inconnue ; docs/validation/ préexistant non suivi ; présent rapport ajouté. Le prototype ignoré reste sur disque, sans modification volontaire des sources partagées. Aucun autre jeu, Hub ou CJ modifié.

Points à valider : origine des changements concurrents ; base exacte à conserver ; nouvelle passe complète sur cette base ; essai humain de la lisibilité et de l'esquive ; deux doigts sur Samsung ; fluidité et confort sur appareil réel.

Lot 3 non déclaré validé. Aucun Lot 4 commencé. Arrêt après ce rapport.
