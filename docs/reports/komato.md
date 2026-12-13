# Komato 8-bit — analyse et segmentation (komato_extracted)

Source : `../komato_8bits.png` — 5940×18540, mode P (palette, transparence par index), 7,1 Mo.
Analyse par bandes horizontales uniquement (voir §Méthode) : **aucune conversion RGBA de l'image
entière, aucun `numpy` pleine image**. Tous les exports sont des crops natifs 198×180
(dépaquetage palette → RGBA, ni recoloration, ni redimensionnement).

## Conclusion en une phrase

La grille 198×180 (30×103) est **exacte**, mais la planche n'est **pas** un assemblage de cycles
courts « 1 rangée = 1 animation » : c'est un **flux raster continu de 3072 cellules** (frames
consécutives, ordre lecture rangée par rangée) découpé en tranches de 30. Les vraies animations
sont des **segments du flux**, qui commencent/finissent souvent **au milieu d'une rangée ou à
cheval sur deux rangées**. Le mapping utile pour Clash est donc segment→animation (§4–5), pas
rangée→animation. Les rangées candidates (§3) sont exportées dans `candidates/` pour inspection.

## 1. Méthode

- `analyze.py` : pour chaque rangée `r` (103), crop bande 5940×180 depuis l'image palette,
  conversion RGBA **de la bande seule** (~4 Mo), puis par cellule (30) : masque alpha>10 →
  bbox. Bande libérée avant la rangée suivante. Idem `export_candidates.py`,
  `make_review.py`, `make_strips.py` (bandes uniquement ; les planches contact vivent dans `review/`).
- Grille vérifiée arithmétiquement : 5940/198 = 30 colonnes exactement, 18540/180 = 103 rangées
  exactement. Validation géométrique sur les 3072 cellules remplies : x0min=0, x1max=197,
  topmin=0, basmax=179 → aucun débordement systématique (1 cellule touche x=0, 2 touchent y=0 :
  rognage négligeable, possiblement 3 frames d'extension extrême).
- Métriques par cellule remplie : `w`,`h` bbox ; `bottom_gap = 180 − bas_exclusif` (0 = touche le
  bord bas de la cellule ; ~25 = sol habituel) ; `asym = |centre_bbox − centre_cellule|`,
  `asym_signée` (+ = sprite décalé à droite) ; `top`. Agrégats rangée (`metrics_rows.json/.csv`,
  détail cellule `metrics_cells.json`) : n rempli, runs de colonnes, médianes/max/σ de w, h,
  bottom_gap, asym, nb de doublons consécutifs exacts (hash SHA1 du crop RGBA).
- Inspection visuelle de contrôle : planches contact 3 cellules/rangée (`review/sheet_*.png`),
  strips détaillées des rangées candidates (`review/strips/*.png`), et ~35 cellules clés
  relues en natif 198×180 (`review/inspect/`). Les rôles §4–5 ne sont « HIGH » que si
  métriques + natif concordent.

## 2. Structure réelle du flux (preuves)

1. **Aucune rangée « cycle court »** : 102 rangées ont leurs 30 cellules remplies, la dernière
   (102) en a 12 (`runs=0-11`) ; total 3072 = 102×30+12. Aucune cellule vide, aucun trou.
2. **Aucun doublon consécutif exact** (0 sur 3071 transitions) : pas de frames « tenues » copiées.
3. **Sol quasi constant** : bottom_gap médian de rangée = 25 pour l'écrasante majorité
   (2596/3072 cellules entre 22 et 28) → ancrage sol à y≈155 dans la cellule de 180.
   Les exceptions sont des **segments localisés** (jump/plongeon/chute), pas des rangées entières.
4. **Transitions en pleine rangée** (vues en strips) : garde→fente r007c29/r008, kick→garde
   r042c15+, garde→plongeon r047c20+, KO au milieu de r100 (debout c00-03 → chute c04-12 →
   couché c13-18 → debout/saut c19-29), etc.
5. **Segments à cheval sur les bords** : relevé fin r050c28-29 → début r051c00-01 (r050c29 et
   r051c00 ont les mêmes métriques 90×72 bg53) ; relevé r079c28-29 → r080c00 ; relevé r093c24-29 → r094 (airborne) ;
   stride r010c13→r011c09. Une rangée n'est donc pas une unité d'animation.
6. **asym_signée est surtout un ancrage** : r019 = +18 constant, r090 = +26 constant,
   r017 = −10,5 constant → décalage d'ancrage du clip (orientation/arme), **pas** un penché
   hurt. À l'inverse une asym qui *varie* dans un segment peut signaler un basculement.

Distributions globales (médianes par rangée) : w médiane 70–103 (méd. 81,5), w max/cellule ≤156,
h médiane 82,5–122, bottom_gap médian 19–44,5 (méd. 25), asym médiane 1,5–26 (méd. 5,5).

## 3. Rangées candidates exportées (`candidates/rowNN/colNN.png`, 43 rangées, 1272 crops)

Union des extrêmes des classements (plus larges, plus étroites/stables, plus hautes, plus
relevées, plus asymétriques, plus variables) + rangées contenant les segments vérifiés visuellement.

| rangée | rôle dominant proposé | confiance | preuve métrique courte |
|---|---|---|---|
| 000 | idle (garde) | HIGH | n=30 w=72/78 h=106 bg=25±0.6 asym=-4 σw=2 relevées=0 plates=0 |
| 003 | idle/garde stable | HIGH | n=30 w=72/79 h=104 bg=24±1.3 asym=+2 σw=4 relevées=0 plates=0 |
| 006 | idle/garde stable | MEDIUM | n=30 w=71/82 h=102 bg=25±0.9 asym=-3 σw=5 relevées=0 plates=0 |
| 007 | garde → fente (punch2) | MEDIUM | n=30 w=76/114 h=102 bg=26±1.8 asym=+2 σw=9 relevées=0 plates=0 |
| 008 | fente basse / garde | MEDIUM | n=30 w=80/112 h=107 bg=25±1.8 asym=+7 σw=13 relevées=0 plates=0 |
| 009 | dynamique au sol | MEDIUM | n=30 w=70/116 h=100 bg=24±2.8 asym=+5 σw=15 relevées=0 plates=0 |
| 010 | walk/run (segment c13→) | MEDIUM | n=30 w=84/116 h=108 bg=25±2.9 asym=+0 σw=19 relevées=0 plates=0 |
| 011 | walk/run → bas | MEDIUM | n=30 w=84/119 h=96 bg=25±1.7 asym=-4 σw=18 relevées=0 plates=0 |
| 019 | garde profil debout | MEDIUM | n=30 w=82/90 h=114 bg=25±0.0 asym=+18 σw=6 relevées=0 plates=0 |
| 021 | block frontal | MEDIUM-HIGH | n=30 w=74/80 h=106 bg=25±0.5 asym=-8 σw=4 relevées=0 plates=0 |
| 025 | garde → windup punch | MEDIUM | n=30 w=81/112 h=104 bg=25±0.6 asym=+2 σw=14 relevées=0 plates=0 |
| 026 | punch apex c00 | MEDIUM | n=30 w=81/113 h=105 bg=25±0.6 asym=+2 σw=12 relevées=0 plates=0 |
| 029 | frappe au sol / lunge (punch3?) | LOW | n=30 w=86/146 h=104 bg=25±1.9 asym=-1 σw=18 relevées=0 plates=0 |
| 030 | jump segment c06-14 | HIGH | n=30 w=84/107 h=102 bg=25±9.3 asym=+0 σw=12 relevées=5 plates=0 |
| 040 | kicks répétés | MEDIUM-HIGH | n=30 w=100/124 h=107 bg=25±1.1 asym=-9 σw=16 relevées=0 plates=0 |
| 041 | kick haut répété | MEDIUM-HIGH | n=30 w=94/136 h=114 bg=25±1.4 asym=-11 σw=23 relevées=0 plates=0 |
| 042 | attaque puis garde | MEDIUM | n=30 w=102/132 h=112 bg=25±1.8 asym=-14 σw=18 relevées=0 plates=0 |
| 044 | kick segment c25-29 | HIGH | n=30 w=82/139 h=108 bg=25±2.5 asym=-6 σw=18 relevées=0 plates=0 |
| 045 | extensions répétées | MEDIUM | n=30 w=79/133 h=102 bg=25±1.8 asym=-2 σw=22 relevées=0 plates=0 |
| 046 | kick/fente diagonale | MEDIUM | n=30 w=100/133 h=99 bg=25±1.0 asym=+4 σw=20 relevées=0 plates=0 |
| 047 | garde → plongeon | MEDIUM | n=30 w=86/139 h=98 bg=25±6.4 asym=+0 σw=23 relevées=3 plates=0 |
| 055 | penché arrière (hurt?) | LOW | n=30 w=90/100 h=102 bg=26±1.0 asym=-12 σw=10 relevées=0 plates=0 |
| 059 | accroupi bas | MEDIUM | n=30 w=78/103 h=86 bg=25±0.6 asym=-0 σw=9 relevées=0 plates=0 |
| 065 | accroupi bas stable | MEDIUM | n=30 w=80/97 h=88 bg=25±0.2 asym=+2 σw=6 relevées=0 plates=0 |
| 071 | sweep bas c16-17 | MEDIUM | n=30 w=92/130 h=89 bg=25±1.1 asym=+3 σw=20 relevées=0 plates=2 |
| 072 | sweep/bas | MEDIUM | n=30 w=82/141 h=88 bg=25±1.2 asym=-2 σw=23 relevées=0 plates=0 |
| 074 | frappe basse | MEDIUM | n=30 w=80/129 h=97 bg=24±1.5 asym=+1 σw=21 relevées=0 plates=0 |
| 077 | relevé c12-14 + garde | MEDIUM | n=30 w=92/134 h=84 bg=25±5.5 asym=+9 σw=16 relevées=3 plates=0 |
| 080 | chute/couché puis relevé | MEDIUM-HIGH | n=30 w=90/126 h=84 bg=25±10.7 asym=-2 σw=20 relevées=2 plates=5 |
| 081 | couché/bas → debout | MEDIUM | n=30 w=102/132 h=108 bg=26±9.0 asym=+5 σw=20 relevées=2 plates=0 |
| 087 | plongeon c10-24 | MEDIUM-HIGH | n=30 w=90/137 h=112 bg=36±15.8 asym=+2 σw=18 relevées=14 plates=0 |
| 088 | plongeon c11-29 | MEDIUM-HIGH | n=30 w=81/134 h=116 bg=35±16.3 asym=+11 σw=19 relevées=13 plates=0 |
| 090 | garde accroupie (pas hurt) | MEDIUM | n=30 w=92/119 h=113 bg=24±0.6 asym=+26 σw=11 relevées=0 plates=0 |
| 091 | kneel/garde frontale | MEDIUM | n=30 w=93/109 h=102 bg=24±0.3 asym=+10 σw=8 relevées=0 plates=0 |
| 092 | garde → plongeon c16-19 | MEDIUM | n=30 w=100/131 h=102 bg=24±11.9 asym=+22 σw=16 relevées=4 plates=0 |
| 093 | garde → relevé c24+→r94 | MEDIUM-HIGH | n=30 w=89/129 h=104 bg=24±10.5 asym=+22 σw=13 relevées=6 plates=0 |
| 094 | airborne dominant | MEDIUM-HIGH | n=30 w=82/141 h=109 bg=44±11.0 asym=-2 σw=20 relevées=20 plates=0 |
| 095 | plongeon c00-11 → garde | MEDIUM | n=30 w=92/133 h=112 bg=24±10.8 asym=-2 σw=22 relevées=8 plates=0 |
| 097 | relevé horizontal c21-24 | MEDIUM | n=30 w=79/149 h=115 bg=28±16.9 asym=+4 σw=27 relevées=5 plates=2 |
| 098 | relevé c05-15 | MEDIUM | n=30 w=89/118 h=96 bg=27±16.7 asym=+6 σw=14 relevées=11 plates=0 |
| 100 | KO couché c13-18 | HIGH | n=30 w=103/124 h=85 bg=28±13.8 asym=-11 σw=18 relevées=9 plates=9 |
| 101 | KO couché c12-15 | MEDIUM-HIGH | n=30 w=99/156 h=92 bg=30±10.6 asym=+2 σw=22 relevées=6 plates=4 |
| 102 | garde, fin de flux | MEDIUM | n=12 w=80/86 h=110 bg=26±3.3 asym=+11 σw=5 relevées=0 plates=0, runs=0-11 |

## 4. Template proposé (`chosen/<anim>/frame_NNN.png`, 84 frames, copies des crops candidates)

Provenance frame par frame : `chosen/PROVENANCE.txt`. Segments en ordre raster (un segment peut
franchir une bordure de rangée ; les frames restent en crops natifs 198×180).

| anim | segment source | frames | confiance | preuve |
|---|---|---|---|---|
| idle | r00 c00-07 | 8 | **HIGH** | bbox identique 71×110 bg26 sur c00-05, σw rangée 2,3 (plus stable), natif = garde debout, micro-variation seulement |
| walk | r10 c13 → r11 c09 | 27 | MEDIUM | w 89→55 (passage) puis 55→104 (foulée), h≈91-112, bg 22-26 constant au sol ; natif r10c15/r11c05 = stride. Bémol : frontal puis profil (le personnage tourne) |
| jump | r30 c06-14 | 9 | **HIGH** | trajectoire complète : bg 32→37→43→47→50→**53 (c11)**→52→39→28, h 142→119 ; natif c11 = airborne jambes repliées, reads « saut vertical » |
| punch | r25 c28-29 → r26 c00-01 | 4 | MEDIUM | pic de largeur c00 (w113, asym +20,5) puis rétractation c01 ; natif c00 = bras tendu à hauteur d'épaule, corps en fente |
| punch2 | r07 c29 → r08 c00-02 | 4 | MEDIUM-LOW | fente basse : w114/112, bg30/34 (pied arrière décollé), natif r08c00 = bras avant bas en dash |
| punch3 | r29 c00-03 | 4 | **LOW** | extension au sol w146 en c02, natif c02 = corps horizontal, bras droit vers le sol : « frappe au sol » plausible mais peut être un dash/crawl — à valider |
| kick | r44 c25-29 | 5 | **HIGH** | chambre c26 (w68) → extension c28 **w139, jambe droite horizontale en natif** → retraît c29 (w73) ; rangée σw=17,9 |
| block | r21 c12-19 | 8 | MEDIUM-HIGH | rangée quasi identique d'un bout à l'autre (w74-79, h104-107, bg25-26) ; natif c15 = frontal, deux boucliers/lames levés de chaque côté de la tête |
| hurt | r55 c12-19 | 8 | **LOW** | penché arrière homogène (asym −11,5 médiane, natif c15 = buste renversé) ; aucun autre segment ne colle mieux, mais « idle penché » reste possible — **ne pas intégrer sans validation humaine** |
| ko | r100 c12-18 | 7 | **HIGH** | chute c12 (h71) → couché c13-16 (**h39-40, w122-124, top115**, natif = corps au sol face contre terre) → début de relevé c17-18 |

Réserve template : un vrai « hurt » de réaction (coup reçu) n'a pas été identifié de façon
probante ; `hurt` ci-dessus est inclus comme placeholder explicitement marqué LOW (à retirer
si l'humain ne le valide pas). De même punch2/punch3 sont des frappes de bras observées, pas des
variantes de combo nommées.

## 5. Lecture par rôle (rangée → rôle, avec les réserves du §2)

- **idle** : la pose de garde debout homogène existe en de nombreuses variantes de rangée
  (r000, r003, r006 : w médiane 71-72, σw 2,3-4,5, bg σ<1,3). r000 retenue (la plus stable, début du flux).
- **walk** : aucun cycle de marche « propre en une rangée » ; le meilleur stride continu est
  r010c13→r011c09 (voir §4). Les rangées r008-r011 mélangent garde/stride/bas : ce sont des
  clips de déplacement (marche/course avec rotation), pas des cycles bouclables tels quels.
- **attaques au sol** : extensions latérales (w_max 130-156) concentrées r029, r040-48, r071-77.
  Natif tranche : r040/r041 = kicks répétés (chambre genou / pied haut), r044c28 = kick franc,
  r046c18/r042c05 = jambe en diagonale basse, r071-72 = sweep bas (jambe au ras du sol, corps
  accroupi — **pas** un KO malgré h=65-66). Les rangées 59-68 (h médiane 85-93) sont des
  accroupis/gardes basses homogènes, pas des attaques.
- **jump** : seul vrai saut vertical franc = segment r030c06-14. Les autres cellules
  « relevées » (r087, r088, r094, r095, r097, r098, r100c21-23, r101c01-06) sont des
  **plongeons/corps horizontaux en l'air** (natif r087c19, r088c27, r094c18) : utilisables
  comme « dive attack », pas comme poses de saut neutre.
- **hurt** : l'asymétrie de rangée est trompeuse (§2.6). Aucun segment de réaction franche
  n'est probant en natif ; r055 (penché) est le moins mauvais candidat, confiance LOW.
- **block** : r090 (accroupi homogène) et r019 (profil, lame levée) sont des gardes ; la
  pose de blocage la plus lisible est la **frontale boucliers levés de r021** (retenue).
- **KO** : seuls les segments couchés au sol plats comptent : r100c13-18 (h39-40, retenu),
  r101c12-15 (h45-62, w128-156), épisodes brefs r080c11-18 / r081c00-08. Leurs rangées
  contiennent aussi debout/saut : ne pas prendre la rangée entière.

## 6. Incertitudes et validation humaine restant à faire

1. **punch2 / punch3 / hurt (LOW à MEDIUM-LOW)** : regarder `chosen/punch2`, `chosen/punch3`,
   `chosen/hurt` en animation ; décider si ce sont des frappes de bras ou des dash/sweep.
2. **walk** : le segment change d'orientation (frontal→profil) ; pour un beat-'em-up de profil
   il faudra peut-être ne garder que r011c00-09 (profil) ou retourner/accepter le 3/4.
3. **block vs garde** : r021 est frontal boucliers levés ; si le jeu est de profil, préfère
   éventuellement r090 (accroupi, poing devant le visage) — à arbitrer visuellement.
4. **Rangées seulement échantillonnées** (3 cellules/rangée sur les planches contact) :
   r012-r028, r031-r039, r048-r054, r056-r069, r073-r086, r089, r096, r099 peuvent contenir
   d'autres segments intéressants (ex. relevés brefs r048c04, r053c21-22, r077c12-14 déjà
   repérés en métriques). Les strips détaillées §1 ne couvrent que les rangées candidates.
5. **Ancrage jeu** : le sol sprite est à bottom_gap≈25 (y≈155/180), pas au bord bas de la
   cellule ; l'asymétrie d'ancrage varie par clip (±26) — aligner par bbox bas/centre plutôt
   que par cellule si le moteur le permet, sinon décaler par animation.
6. **Palette** : exports RGBA désindexés (alpha binaire 0/255 partout) ; couleurs inchangées.
   Si le moteur attend du P ou du RGB332, reconvertir à l'intégration (hors périmètre ici).

## 7. Table complète des 103 rangées

`n` = cellules remplies ; `bottom_gap` en px depuis le bas de la cellule (25≈sol) ;
`asym`signée : + = sprite à droite du centre cellule. « relevées » = cellules bg≥40 ;
« plates » = cellules h≤65. Runs : toutes `0-29` sauf r102 (`0-11`).

| rangée | n | w médiane/max | h médiane | bottom_gap méd (±σ) | asym méd (signée) | σw | relevées≥40 / plates≤65 | profil | lecture visuelle (si inspectée) |
|---|---|---|---|---|---|---|---|---|---|
| 000 | 30 | 72/78 | 106 | 25 (±0.6) | 3.5 (-3.5) | 2.3 | 0/0 | stable homogène (garde) | garde debout homogène 30/30 |
| 001 | 30 | 72/88 | 102 | 25 (±0.5) | 4.0 (-4.0) | 4.7 | 0/0 | stable homogène (garde) | — |
| 002 | 30 | 73/85 | 104 | 24 (±1.1) | 3.5 (-0.8) | 5.1 | 0/0 | stable homogène (garde) | — |
| 003 | 30 | 72/79 | 104 | 24 (±1.3) | 1.5 (+1.5) | 3.6 | 0/0 | stable homogène (garde) | garde debout homogène |
| 004 | 30 | 80/93 | 98 | 25 (±0.4) | 1.8 (-1.8) | 8.6 | 0/0 | garde debout, variations modérées | — |
| 005 | 30 | 75/90 | 100 | 25 (±0.9) | 4.8 (-4.8) | 5.4 | 0/0 | stable homogène (garde) | — |
| 006 | 30 | 71/82 | 102 | 25 (±0.9) | 2.8 (-2.8) | 4.5 | 0/0 | stable homogène (garde) | garde debout homogène |
| 007 | 30 | 76/114 | 102 | 26 (±1.8) | 1.8 (+1.5) | 8.6 | 0/0 | garde debout, variations modérées | garde puis fente c29 |
| 008 | 30 | 80/112 | 107 | 25 (±1.8) | 7.2 (+7.2) | 12.9 | 0/0 | debout dynamique modéré | fente basse puis garde |
| 009 | 30 | 70/116 | 100 | 24 (±2.8) | 5.0 (+5.0) | 14.7 | 0/0 | debout dynamique modéré | dynamique au sol |
| 010 | 30 | 84/116 | 108 | 25 (±2.9) | 4.8 (+0.5) | 19.1 | 0/0 | dynamique au sol (extensions latérales) | stride marche/course c13→r11 |
| 011 | 30 | 84/119 | 96 | 25 (±1.7) | 7.2 (-3.8) | 18.0 | 0/0 | dynamique au sol (extensions latérales) | stride puis bas c13-14 |
| 012 | 30 | 76/84 | 103 | 25 (±0.9) | 7.0 (-6.8) | 6.3 | 0/0 | stable homogène (garde) | — |
| 013 | 30 | 74/96 | 105 | 25 (±1.3) | 6.0 (-6.0) | 7.0 | 0/0 | garde debout, variations modérées | — |
| 014 | 30 | 77/96 | 107 | 25 (±0.7) | 8.5 (-8.5) | 5.7 | 0/0 | stable homogène (garde) | — |
| 015 | 30 | 72/105 | 104 | 25 (±0.8) | 8.0 (-6.2) | 12.5 | 0/0 | debout dynamique modéré | — |
| 016 | 30 | 77/102 | 97 | 25 (±0.2) | 2.0 (+2.0) | 7.1 | 0/0 | garde debout, variations modérées | — |
| 017 | 30 | 74/94 | 101 | 25 (±0.2) | 10.5 (-10.5) | 6.1 | 0/0 | stable homogène (garde) | — |
| 018 | 30 | 86/101 | 112 | 25 (±0.8) | 10.5 (+10.5) | 10.3 | 0/0 | garde debout, variations modérées | — |
| 019 | 30 | 82/90 | 114 | 25 (±0.0) | 18.0 (+18.0) | 5.9 | 0/0 | stable homogène (garde) | profil debout homogène, ancré +18 |
| 020 | 30 | 72/92 | 115 | 25 (±0.6) | 6.8 (+5.8) | 8.2 | 0/0 | garde debout, variations modérées | — |
| 021 | 30 | 74/80 | 106 | 25 (±0.5) | 9.0 (-8.0) | 3.8 | 0/0 | stable homogène (garde) | block frontal (boucliers levés) |
| 022 | 30 | 78/97 | 106 | 25 (±0.6) | 9.5 (-9.5) | 7.8 | 0/0 | garde debout, variations modérées | — |
| 023 | 30 | 76/99 | 107 | 25 (±0.7) | 3.8 (-1.2) | 9.0 | 0/0 | garde debout, variations modérées | — |
| 024 | 30 | 81/99 | 108 | 25 (±0.4) | 4.8 (+0.0) | 8.1 | 0/0 | garde debout, variations modérées | — |
| 025 | 30 | 81/112 | 104 | 25 (±0.6) | 3.2 (+1.5) | 14.0 | 0/0 | debout dynamique modéré | garde, préparation frappe en fin |
| 026 | 30 | 81/113 | 105 | 25 (±0.6) | 3.5 (+2.2) | 11.8 | 0/0 | garde debout, variations modérées | apex frappe c00 puis garde |
| 027 | 30 | 76/97 | 106 | 25 (±1.0) | 2.5 (+1.0) | 9.1 | 0/0 | garde debout, variations modérées | — |
| 028 | 30 | 79/109 | 100 | 25 (±0.4) | 4.2 (-0.5) | 12.3 | 0/0 | debout dynamique modéré | — |
| 029 | 30 | 86/146 | 104 | 25 (±1.9) | 6.0 (-1.0) | 17.7 | 0/0 | dynamique au sol (extensions latérales) | fente au sol c00-03 |
| 030 | 30 | 84/107 | 102 | 25 (±9.3) | 5.2 (+0.5) | 11.9 | 5/0 | mixte : segment relevé/couché dans la rangée | saut c06-14 au milieu de garde |
| 031 | 30 | 85/100 | 104 | 25 (±1.1) | 4.5 (+3.8) | 8.6 | 0/0 | garde debout, variations modérées | — |
| 032 | 30 | 77/96 | 106 | 25 (±0.6) | 2.8 (-0.2) | 7.6 | 0/0 | garde debout, variations modérées | — |
| 033 | 30 | 79/94 | 106 | 25 (±0.5) | 3.2 (+2.8) | 5.7 | 0/0 | stable homogène (garde) | — |
| 034 | 30 | 84/112 | 110 | 25 (±0.5) | 4.2 (+4.2) | 10.4 | 0/0 | garde debout, variations modérées | — |
| 035 | 30 | 77/110 | 104 | 25 (±1.1) | 3.0 (+2.2) | 13.3 | 0/0 | debout dynamique modéré | — |
| 036 | 30 | 82/122 | 102 | 25 (±1.2) | 2.8 (+0.5) | 13.8 | 0/0 | debout dynamique modéré | — |
| 037 | 30 | 81/107 | 106 | 25 (±0.7) | 5.5 (-1.2) | 10.8 | 0/0 | garde debout, variations modérées | — |
| 038 | 30 | 82/107 | 108 | 25 (±0.7) | 5.5 (-1.2) | 10.9 | 0/0 | garde debout, variations modérées | — |
| 039 | 30 | 89/110 | 107 | 25 (±0.4) | 1.5 (-1.5) | 12.1 | 0/0 | debout dynamique modéré | — |
| 040 | 30 | 100/124 | 107 | 25 (±1.1) | 8.8 (-8.8) | 16.5 | 0/0 | dynamique au sol (extensions latérales) | coups de pied répétés |
| 041 | 30 | 94/136 | 114 | 25 (±1.4) | 11.0 (-11.0) | 23.2 | 0/0 | dynamique au sol (extensions latérales) | kick haut répété c00-02 |
| 042 | 30 | 102/132 | 112 | 25 (±1.8) | 14.2 (-14.2) | 17.9 | 0/0 | dynamique au sol (extensions latérales) | dynamique puis garde c15+ |
| 043 | 30 | 84/129 | 100 | 26 (±3.0) | 3.5 (-2.2) | 19.6 | 0/0 | debout dynamique modéré | — |
| 044 | 30 | 82/139 | 108 | 25 (±2.5) | 5.5 (-5.5) | 17.9 | 0/0 | dynamique au sol (extensions latérales) | kick franc c26-29 (apex c28) |
| 045 | 30 | 79/133 | 102 | 25 (±1.8) | 5.0 (-2.2) | 22.4 | 0/0 | dynamique au sol (extensions latérales) | extensions pied/bras répétées |
| 046 | 30 | 100/133 | 99 | 25 (±1.0) | 6.5 (+3.5) | 20.4 | 0/0 | dynamique au sol (extensions latérales) | kick/fente diagonale |
| 047 | 30 | 86/139 | 98 | 25 (±6.4) | 5.8 (+0.0) | 22.5 | 3/0 | mixte : segment relevé/couché dans la rangée | garde puis plongeon c20+ |
| 048 | 30 | 78/133 | 100 | 26 (±3.1) | 6.5 (+2.2) | 18.5 | 0/0 | debout dynamique modéré | — |
| 049 | 30 | 85/124 | 100 | 25 (±0.6) | 3.8 (+3.5) | 12.4 | 0/0 | debout dynamique modéré | — |
| 050 | 30 | 80/102 | 102 | 25 (±6.5) | 3.5 (+2.8) | 9.5 | 2/0 | mixte : segment relevé/couché dans la rangée | — |
| 051 | 30 | 94/107 | 98 | 25 (±6.1) | 5.2 (+4.8) | 9.3 | 2/0 | mixte : segment relevé/couché dans la rangée | — |
| 052 | 30 | 86/116 | 102 | 25 (±0.8) | 9.2 (+4.2) | 8.4 | 0/0 | garde debout, variations modérées | — |
| 053 | 30 | 90/129 | 104 | 25 (±6.4) | 8.5 (-5.2) | 12.4 | 2/0 | mixte : segment relevé/couché dans la rangée | — |
| 054 | 30 | 83/107 | 105 | 24 (±1.1) | 9.0 (-1.8) | 8.5 | 0/0 | garde debout, variations modérées | — |
| 055 | 30 | 90/100 | 102 | 26 (±1.0) | 11.5 (-11.5) | 9.7 | 0/0 | garde debout, variations modérées | penché en arrière homogène (?) |
| 056 | 30 | 75/104 | 100 | 25 (±1.4) | 6.0 (-5.8) | 9.7 | 0/0 | garde debout, variations modérées | — |
| 057 | 30 | 76/90 | 102 | 25 (±0.7) | 5.5 (-5.5) | 4.5 | 0/0 | stable homogène (garde) | — |
| 058 | 30 | 79/101 | 100 | 25 (±1.4) | 4.5 (-1.5) | 5.5 | 0/0 | stable homogène (garde) | — |
| 059 | 30 | 78/103 | 86 | 25 (±0.6) | 2.0 (-0.2) | 8.6 | 0/0 | accroupi/bas homogène | accroupi bas homogène |
| 060 | 30 | 84/97 | 92 | 25 (±0.0) | 3.5 (+3.5) | 6.5 | 0/0 | accroupi/bas homogène | — |
| 061 | 30 | 84/104 | 86 | 25 (±0.3) | 5.5 (+5.5) | 8.0 | 0/0 | accroupi/bas homogène | — |
| 062 | 30 | 84/104 | 85 | 25 (±0.4) | 5.5 (+5.5) | 7.8 | 0/0 | accroupi/bas homogène | — |
| 063 | 30 | 82/111 | 87 | 25 (±1.1) | 8.0 (+5.8) | 10.5 | 0/0 | accroupi/bas homogène | — |
| 064 | 30 | 77/112 | 94 | 25 (±1.3) | 7.2 (+4.5) | 11.2 | 0/0 | accroupi/bas homogène | — |
| 065 | 30 | 80/97 | 88 | 25 (±0.2) | 2.0 (+1.5) | 6.0 | 0/0 | accroupi/bas homogène | accroupi bas stable |
| 066 | 30 | 79/96 | 99 | 25 (±0.6) | 2.2 (+2.2) | 7.8 | 0/0 | garde debout, variations modérées | — |
| 067 | 30 | 84/100 | 86 | 24 (±0.6) | 5.8 (+5.8) | 7.2 | 0/0 | accroupi/bas homogène | — |
| 068 | 30 | 78/108 | 86 | 25 (±0.6) | 2.8 (+0.2) | 10.5 | 0/0 | accroupi/bas homogène | — |
| 069 | 30 | 82/125 | 92 | 25 (±0.7) | 8.2 (-4.8) | 17.2 | 0/0 | accroupi/bas homogène | — |
| 070 | 30 | 84/125 | 96 | 25 (±0.9) | 9.0 (-4.8) | 17.0 | 0/0 | dynamique au sol (extensions latérales) | — |
| 071 | 30 | 92/130 | 89 | 25 (±1.1) | 5.2 (+2.8) | 19.5 | 0/2 | mixte : segment relevé/couché dans la rangée | sweep bas c16-17 |
| 072 | 30 | 82/141 | 88 | 25 (±1.2) | 2.8 (-1.5) | 23.1 | 0/0 | accroupi/bas homogène | sweep/bas, extension c20 |
| 073 | 30 | 78/133 | 93 | 25 (±1.5) | 4.2 (+0.0) | 22.6 | 0/0 | accroupi/bas homogène | — |
| 074 | 30 | 80/129 | 97 | 24 (±1.5) | 4.2 (+1.2) | 21.0 | 0/0 | dynamique au sol (extensions latérales) | frappe basse c11 |
| 075 | 30 | 77/127 | 82 | 25 (±0.9) | 2.0 (-1.8) | 14.3 | 0/0 | accroupi/bas homogène | — |
| 076 | 30 | 85/107 | 83 | 24 (±1.0) | 3.2 (-1.2) | 10.0 | 0/0 | accroupi/bas homogène | — |
| 077 | 30 | 92/134 | 84 | 25 (±5.5) | 9.0 (+8.8) | 16.3 | 3/0 | mixte : segment relevé/couché dans la rangée | segment relevé c12-14 puis garde |
| 078 | 30 | 85/110 | 94 | 24 (±2.8) | 13.5 (+13.5) | 9.3 | 0/0 | garde debout, variations modérées | — |
| 079 | 30 | 76/98 | 108 | 26 (±6.3) | 6.0 (+3.5) | 9.5 | 2/0 | mixte : segment relevé/couché dans la rangée | — |
| 080 | 30 | 90/126 | 84 | 25 (±10.7) | 5.5 (-2.0) | 19.9 | 2/5 | mixte : segment relevé/couché dans la rangée | chute/couché c11-18, relevé après |
| 081 | 30 | 102/132 | 108 | 26 (±9.0) | 6.8 (+4.8) | 20.2 | 2/0 | mixte : segment relevé/couché dans la rangée | couché/bas puis debout dynamique |
| 082 | 30 | 74/110 | 116 | 24 (±12.0) | 3.2 (+1.5) | 11.6 | 2/0 | mixte : segment relevé/couché dans la rangée | — |
| 083 | 30 | 79/117 | 122 | 22 (±6.4) | 4.5 (+4.5) | 13.9 | 0/0 | mixte vertical (bas variable) | — |
| 084 | 30 | 79/114 | 120 | 20 (±3.7) | 5.5 (+5.5) | 11.9 | 0/0 | garde debout, variations modérées | — |
| 085 | 30 | 86/127 | 120 | 21 (±6.5) | 4.0 (+0.2) | 16.6 | 0/0 | mixte vertical (bas variable) | — |
| 086 | 30 | 88/143 | 114 | 24 (±12.5) | 3.8 (+2.2) | 20.9 | 6/0 | mixte : segment relevé/couché dans la rangée | — |
| 087 | 30 | 90/137 | 112 | 36 (±15.8) | 3.8 (+2.0) | 18.1 | 14/0 | mixte : segment relevé/couché dans la rangée | plongeon relevé c10-24 |
| 088 | 30 | 81/134 | 116 | 35 (±16.3) | 11.2 (+11.2) | 19.0 | 13/0 | mixte : segment relevé/couché dans la rangée | plongeon relevé c11-29 |
| 089 | 30 | 78/137 | 101 | 25 (±9.1) | 8.0 (+7.0) | 15.8 | 5/0 | mixte : segment relevé/couché dans la rangée | — |
| 090 | 30 | 92/119 | 113 | 24 (±0.6) | 26.0 (+26.0) | 11.3 | 0/0 | garde debout, variations modérées | garde accroupie homogène, ancrée +26 |
| 091 | 30 | 93/109 | 102 | 24 (±0.3) | 10.2 (+10.2) | 7.8 | 0/0 | garde debout, variations modérées | frontale : kneel c00 / garde c15 |
| 092 | 30 | 100/131 | 102 | 24 (±11.9) | 21.5 (+21.5) | 16.1 | 4/0 | mixte : segment relevé/couché dans la rangée | garde puis plongeon c16-19 |
| 093 | 30 | 89/129 | 104 | 24 (±10.5) | 21.8 (+21.8) | 13.4 | 6/0 | mixte : segment relevé/couché dans la rangée | garde puis relevé c24+ (→r94) |
| 094 | 30 | 82/141 | 109 | 44 (±11.0) | 3.0 (-2.5) | 19.7 | 20/0 | mixte : segment relevé/couché dans la rangée | airborne/plongeon dominant |
| 095 | 30 | 92/133 | 112 | 24 (±10.8) | 6.2 (-2.0) | 21.9 | 8/0 | mixte : segment relevé/couché dans la rangée | plongeon c00-11 puis garde |
| 096 | 30 | 84/107 | 122 | 19 (±9.5) | 3.0 (-0.5) | 8.6 | 0/0 | mixte vertical (bas variable) | — |
| 097 | 30 | 79/149 | 115 | 28 (±16.9) | 4.5 (+4.0) | 27.0 | 5/2 | mixte : segment relevé/couché dans la rangée | relevé horizontal c21-24 |
| 098 | 30 | 89/118 | 96 | 27 (±16.7) | 8.0 (+6.2) | 14.4 | 11/0 | mixte : segment relevé/couché dans la rangée | segment relevé c05-15 |
| 099 | 30 | 82/100 | 100 | 25 (±9.4) | 6.5 (+5.0) | 7.6 | 10/0 | mixte : segment relevé/couché dans la rangée | — |
| 100 | 30 | 103/124 | 85 | 28 (±13.8) | 11.2 (-11.0) | 17.8 | 9/9 | mixte : segment relevé/couché dans la rangée | KO couché c13-18 (+chute, +saut c21-23) |
| 101 | 30 | 99/156 | 92 | 30 (±10.6) | 8.0 (+1.8) | 22.5 | 6/4 | mixte : segment relevé/couché dans la rangée | KO couché c12-15 puis relevé |
| 102 | 12 | 80/86 | 110 | 26 (±3.3) | 10.8 (+10.8) | 4.8 | 0/0 | fin de liste (12 cellules) | garde, fin de flux (12 cellules) |

## 8. Fichiers livrés (périmètre respecté : écriture uniquement dans komato_extracted/)

- `metrics_rows.json`, `metrics_rows.csv`, `metrics_cells.json` — métriques complètes.
- `candidates/rowNN/colNN.png` — 1272 crops (§3).
- `chosen/<anim>/frame_NNN.png` + `chosen/PROVENANCE.txt` — template §4 (84 frames).
- `analyze.py`, `export_candidates.py`, `make_review.py`, `make_strips.py`, `make_report.py`, logs.
- `review/` — planches contact, strips et cellules inspectées en natif (preuves visuelles).
- Ce rapport : `REPORT.md`.
