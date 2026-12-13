# Brief — Les Prétendants du Résarat (mode polish, game-generalist)

## Promise (step 1)
Jeu de combat 2D mobile : le joueur choisit un Prétendant, affronte un rival en duel
1v1 au meilleur des rounds, gagne en vidant la barre de vie adverse (KO), perd si la
sienne tombe à zéro. Verbe central : frapper/esquiver ; boucle : approcher → frapper →
combo → KO → revanche.

- **Plateforme** : web mobile (navigateur téléphone), canvas + TypeScript/Vite, portrait tactile + clavier.
- **Session** : combats de 1–3 minutes, timer 99 s.
- **Time box chantier** : 6 h initiales + 7 jours de travail continu accordés par l'utilisateur (« full access », internet libre). Travail par phases ci-dessous, preview jouable maintenue en permanence sur http://127.0.0.1:5173.
- **Mode** : `polish` (jeu existant jouable) → steps 1, 5 (assets), 6, 7, 8. Pas de nouvelles features de gameplay hors feedback/feel ; les signatures de coups par perso sont du polish de lisibilité.
- **Not-a-copy** : aucun asset/name/art de BlazBlue/DBFZ ; seuls CC0 libres et illustrations de l'utilisateur. « Style DBFZ » = mécaniques de genre (aériens, projectiles, supers d'assistance) avec thème/art originaux.
- **Copyright/désign empruntés** : Sans-Nom et Oni ont un design signalé `borrowedDesign` à remplacer avant publication (badge en sélection).

## Scope cut list
- Pas de mode histoire, pas de multijoueur réseau, pas de boutique.
- Pas d'édition des 29 planches image non identifiées tant que l'utilisateur ne les a pas nommées (question de précision seulement si blocage).
- Les corps animés CC0 recolorés sont des **stand-ins** ; les vraies frames par personnage viendront des vidéos/planches de l'utilisateur quand elles seront identifiées/envoyées.

## Progress
1 brief: done — ce fichier
2 reference: done — refs/NOTES.md
3 script: skip: polish (pas de script, beats = boucle de combat existante)
4 look: done — LOOK.md verrouillé par l'utilisateur (« libre accès », direction pixel art validée avant)
5 assets: fait (round 1) — 555 frames, 13 corps CC0 distincts recolorés ; round 2 + Komato en workers
6 build: fait (v1) — frames par phase (anticipation/active/recovery), signatures spéciales, 7 thèmes de stage, hitsparks sprite ; polish continu
7 sound: fait (v1) — 3 boucles CC0 réelles + SFX par action + intensité adaptative ; chiptune synth en secours
8 preview: gates OK (build, simtest, simtest_all 13 matchs, probe assets) — preview v1 jouable en ligne

## Roadmap 7 jours (accord utilisateur)
- J1 (fait) : pipeline frames 13 persos distincts, signatures, juice, stages×7, musique, stats sélection, gates.
- J2 : intégrer retours workers (Komato segmenté ?, packs round 2 silhouettes manquantes), Fistbot en démo si utile.
- J3 : expérience sheets générées par IA (1 perso test quantifié) ; adoption seulement si découpage fiable.
- J4 : décors round 2 (dojo/city variants), écran VS avant combat, transitions.
- J5 : équilibrage frame data par retours de jeu, IA par archétype (comportements différenciés).
- J6 : passe feel complète (annonces, slow-mo, sons d'impact par puissance), accessibilité tactile.
- J7 : preview finale complète + gates + rapport ; remplacement des corps stand-in par les frames utilisateur dès qu'il les identifie/envoie (vidéos 5174).
