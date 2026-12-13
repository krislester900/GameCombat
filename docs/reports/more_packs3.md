# more_packs3 — Monstres combattants + Décors de stages CC0

Contenu produit (aucun fichier hors de `more_packs3/` n'a été touché) :

- `monsters/<Nom>/frame_00.png … frame_11.png` — 3 monstres × 12 frames découpées en 80×80 natifs.
- `stages/dojo-ypalmer/` — pack Dojo Stage (YPalmer, itch.io, CC0).
- `stages/mountain-dusk-ansimuz/` — pack Mountain Dusk Parallax (ansimuz, itch.io, CC0).
- `stages/night-city-spritepilot/` — pack SpritePilot Backgrounds (CC0), scène Night City en tête.
- Ce rapport.

---

# Partie A — Choix de 3 monstres « combattants »

## Source et méthode

- Source : `more_packs2/71-monsters-animations/Animations/Animations/` — 71 fichiers PNG de 320×320.
- Découpage vérifié par Pillow, fichier par fichier : grille 4 colonnes × 4 lignes de cellules 80×80,
  lecture ligne par ligne (rangée-major). Les frames 12–15 (4ᵉ ligne) sont **vides (alpha nul) pour les 71 monstres**,
  et les frames 00–11 sont toutes non vides : le cycle utile est donc bien 4×3 = 12 frames, comme annoncé.
- Pour chaque monstre et chaque frame (cellule 80×80), métriques calculées avec Pillow sur le canal alpha (seuil > 10) :
  - `bbox` dans la cellule, largeur/hauteur du sprite natif, surface opaque (nombre de pixels alpha > 10) ;
  - `sym_iou` : IoU entre la silhouette (crop bbox binarisé) et son miroir horizontal — proche de 1 = frontal/symétrique,
    bas = profil marqué ;
  - `cx_spread` : étendue du centroïde horizontal sur les 12 frames (déplacement du corps) ;
  - extension de largeur : `w_max / w_med − 1` (en %) et frame la plus large ;
  - différence en pixels vs frame 00 (changement de pose réel, y compris les extensions internes au bbox).
- Les 71 monstres ont été analysés ainsi ; le tableau complet des métriques résumé est en **Annexe A**.
  Un contrôle visuel (planches contact des 12 frames) a ensuite été fait sur les candidats.
- Constat général : beaucoup de cycles sont des « bob » d'idle quasi statiques — pour de nombreux monstres,
  les frames 00, 04 et 08 sont **pixel-identiques**, et la seule pose réellement distincte se concentre souvent
  en **f09–f10** (c'est là qu'on a cherché l'extension/attaque, puis vérifié visuellement ce que cette pose est vraiment :
  coup de tête, bras/lame étendus… ou chute sur le côté, rotation, battement d'ailes — voir les écartés).

## Critères de sélection (« combattants »)

1. **Gros et lisible à ~60 px** : hauteur médiane native élevée (le sprite tient dans une cellule 80×80,
   donc h_med proche de 60 = sprite presque plein cadre, net une fois réduit à ~60 px ;
   contrôle visuel fait à 60×60 sur les frames 00/09/10/11 des élus).
2. **Profil** pour un jeu de combat de côté : `sym_iou` médian bas, silhouette orientée vers la droite.
3. **Une frame d'extension identifiable dans les 12** : largeur max nettement au-dessus de la médiane,
   centroïde déplacé, et pose visiblement différente (tête/bras/lame qui s'étend vers l'adversaire).

## Les 3 élus

### 1. Frostbuck — cerf quadrupède à grands bois (profil, charge frontale)

- `sym_iou` médian **0,36** (profil franc, tourné à droite), h_med **61 px** (parmi les plus grands),
  extension **+39 %** de largeur en f10 (41 → 57 px), centroïde décalé de 5,6 px.
- **Frame d'attaque probable : f09–f10.** Le cerf baisse la tête et projette ses bois bleus vers l'avant/droite :
  la bbox s'élargit (x monte à 76–77 au lieu de 59), la hauteur baisse de 61 à 58, la symétrie chute à 0,18–0,20.
  C'est la seule pose distincte du cycle — lisible comme un coup de tête / charge.
- À 60 px : silhouette marron/bois cyan très lisible, la charge f09–f10 reste nette.

| frame | bbox (x0,y0)-(x1,y1) | taille | surface px | sym_iou |
|---|---|---|---|---|
| f00 | (18,4)-(59,65) | 41×61 | 1133 | 0,36 |
| f01 | (19,5)-(59,66) | 40×61 | 1125 | 0,33 |
| f02 | (18,4)-(59,65) | 41×61 | 1133 | 0,36 |
| f03 | (17,4)-(59,65) | 42×61 | 1137 | 0,40 |
| f04 | (18,4)-(59,65) | 41×61 | 1133 | 0,36 |
| f05 | (18,4)-(59,65) | 41×61 | 1133 | 0,36 |
| f06 | (18,4)-(59,65) | 41×61 | 1133 | 0,36 |
| f07 | (18,4)-(59,65) | 41×61 | 1133 | 0,36 |
| f08 | (17,4)-(58,65) | 41×61 | 1133 | 0,36 |
| f09 | (20,8)-(76,66) | 56×58 | 1178 | 0,20 |
| f10 | (20,7)-(77,65) | 57×58 | 1186 | 0,18 |
| f11 | (17,4)-(59,65) | 42×61 | 1137 | 0,40 |

### 2. Mechamane — lion cyborg à bras-lame mécanique (le plus grand)

- h_med **63 px** (maximum du pack, ex æquo), `sym_iou` médian **0,39** (3/4 profil, queue et sac à dos mécaniques
  cassent la symétrie), extension **+17 %** en f09 (42 → 49 px).
- **Frame d'attaque probable : f09** (puis f10 en retour). Le bras mécanique droit s'étend à l'horizontale vers la droite
  avec une lame grise nette ; en f10 le bras redescend en diagonale (largeur revenue à 42, surface en baisse car le bras
  devient plus fin). Le reste du cycle (f00–f08, f11) est un idle/marcho statique — les frames 00/04–08 sont identiques.
- À 60 px : rouge/orange vif, la lame horizontale de f09 se voit encore.
- Usage combat : bipède à mi-corps humain, la lame f09 fait office de coup étendu ; f01–f03/f11 (léger pas) peuvent
  servir d'amorce de déplacement.

| frame | bbox (x0,y0)-(x1,y1) | taille | surface px | sym_iou |
|---|---|---|---|---|
| f00 | (12,5)-(54,68) | 42×63 | 1283 | 0,39 |
| f01 | (13,6)-(54,68) | 41×62 | 1286 | 0,42 |
| f02 | (13,5)-(52,68) | 39×63 | 1269 | 0,38 |
| f03 | (14,5)-(55,66) | 41×61 | 1253 | 0,45 |
| f04 | (12,5)-(54,68) | 42×63 | 1283 | 0,39 |
| f05 | (12,5)-(54,68) | 42×63 | 1283 | 0,39 |
| f06 | (12,5)-(54,68) | 42×63 | 1283 | 0,39 |
| f07 | (12,5)-(54,68) | 42×63 | 1283 | 0,39 |
| f08 | (12,5)-(54,68) | 42×63 | 1283 | 0,39 |
| f09 | (13,6)-(62,68) | 49×62 | 1224 | 0,43 |
| f10 | (13,5)-(55,68) | 42×63 | 1190 | 0,36 |
| f11 | (14,5)-(55,66) | 41×61 | 1253 | 0,45 |

### 3. Chamelord — lézard humanoïde vert (profil bipède, griffes en avant)

- h_med **59 px**, `sym_iou` **0,46** (profil tourné à droite, grosse queue enroulée à gauche),
  plus grande surface opaque du trio (~1 520 px) : silhouette pleine et lisible à 60 px.
- **Frame d'extension probable : f09.** Les deux bras/serres s'étendent vers l'avant (droite) ;
  la bbox se décale de +2 px à droite et la surface monte à 1 557 px (les bras sortent du volume corporel) ;
  c'est aussi la frame la plus différente de f00 du cycle (1 131 pixels modifiés). Honnêteté métrique :
  la **largeur bbox ne change pas** (53 px constants) car les bras s'étendent à l'intérieur de l'encombrement
  tête-à-queue — l'extension est une pose interne, pas un élargissement de silhouette. Visuellement, f09 se lit
  sans ambiguïté comme un coup de griffes.
- À 60 px : vert clair sur fond sombre, la pose f09 reste reconnaissable (bras horizontaux vers la droite).

| frame | bbox (x0,y0)-(x1,y1) | taille | surface px | sym_iou |
|---|---|---|---|---|
| f00 | (12,8)-(65,69) | 53×61 | 1517 | 0,45 |
| f01 | (12,7)-(65,65) | 53×58 | 1524 | 0,47 |
| f02 | (12,8)-(65,67) | 53×59 | 1516 | 0,46 |
| f03 | (12,8)-(65,67) | 53×59 | 1480 | 0,44 |
| f04 | (12,8)-(65,67) | 53×59 | 1518 | 0,46 |
| f05 | (12,8)-(65,67) | 53×59 | 1518 | 0,46 |
| f06 | (12,8)-(65,67) | 53×59 | 1518 | 0,46 |
| f07 | (12,8)-(65,67) | 53×59 | 1518 | 0,46 |
| f08 | (12,8)-(65,69) | 53×61 | 1517 | 0,45 |
| f09 | (14,7)-(67,65) | 53×58 | 1557 | 0,42 |
| f10 | (13,8)-(66,67) | 53×59 | 1480 | 0,44 |
| f11 | (10,7)-(63,66) | 53×59 | 1516 | 0,46 |

## Candidats écartés (et pourquoi)

| Monstre | Métriques clés | Verdict |
|---|---|---|
| Bearcaster | h_med 56, +32 % (f01), cx_spread 9,8, sym 0,69 | Bonne extension de baguette (f01/f10), mais sprite **frontal** (sym 0,69), pas un profil de côté ; f01 est surtout un pas de marche. |
| Cherininja | h_med 54, sym 0,56, f09 bras tendu | Le coup de poing f09 est net, mais frontal, silhouette **étroite (26 px)** et sombre (violet) : moins lisible à 60 px sur fond sombre. |
| Tyraskull | h_med 51, sym 0,24, w 59 | Excellent profil de dinosaure, mais **aucune frame distincte** (morsure non visible, tout le cycle est le même bob). |
| Snowdrifter | h_med 60, sym 0,28, +7 % (f10) | Grand profil, mais f09–f10 ne montrent qu'une écharpe/un plateau ambigus — pas d'extension d'attaque identifiable. |
| Spearlotl | h_med 42, sym 0,33 | Lancier de profil, mais la lance est **déjà étendue dans les 12 frames** : aucune frame ne se distingue comme « le » coup. |
| Icyguin | +74 % (f09), h_med 33 | Extension record **trompeuse** : f09–f10, le pingouin **bascule/chute sur le côté** (pose « KO » involontaire), et il est petit (33 px). Écarté comme combattant. |
| Azureflame | h_med 51, +26 % (f09), sym 0,47 | Oiseau frontal ; l'« extension » f01/f05/f09 est un **battement d'aile latéral**, pas un coup vers l'adversaire. |

## Limites (à ne pas oublier avant intégration)

- **Aucune frame n'est étiquetée** : les cycles sont des boucles de profil non annotées. « Attaque » ci-dessus =
  pose f09/f10 **interprétée visuellement** (extension vers l'adversaire), pas une donnée du pack.
  Il n'y a **ni garde/block, ni KO, ni hitstun, ni recul, ni projectile** étiquetés — tout état de combat
  autre que idle + un coup devra être bricolé (flip, squash, translation, flash).
- Les 3 élus sont **tous tournés vers la droite** : prévoir un flip horizontal pour le joueur de gauche.
- Ancre au sol variable : le bas de bbox bouge de quelques pixels entre frames (Frostbuck 65–66, Mechamane 66–68,
  Chamelord 65–69) — aligner sur le bas de la bbox par frame, pas sur un offset fixe.
- Beaucoup de frames sont dupliquées (ex. Mechamane f00 = f04 = f05 = f06 = f07 = f08) : la vraie boucle
  exploitable est courte (idle 3–4 poses + 1–2 poses de coup). Ne pas jouer les 12 frames telles quelles en continu.
- Frostbuck est **quadrupède** : sa hitbox « coup de tête » ne se comporte pas comme les bras des deux bipèdes.

## Fichiers livrés — Partie A

```
monsters/Frostbuck/frame_00.png … frame_11.png   (80×80 RGBA natifs, découpés aux cellules d'origine)
monsters/Mechamane/frame_00.png … frame_11.png
monsters/Chamelord/frame_00.png … frame_11.png
```

---

# Partie B — Décors de stages CC0 supplémentaires

Méthode : pages vérifiées une par une (licence citée sur la page, revérifiée le 13/12/2026),
téléchargement **sans inscription** (lien zip direct pour SpritePilot ; flux public itch.io
« prix libre = 0 » pour les deux packs itch — aucun compte, aucun paiement).
Tailles/modes/alpha contrôlés avec Pillow sur chaque PNG livré.

## Pack 1 — `stages/dojo-ypalmer/` · Dojo de nuit (thème arène/dojo)

- **Page** : https://ypalmer.itch.io/dojo-stage-game-asset (auteur : YPalmer)
- **Licence exacte (page)** : métadonnée itch « *Asset license: Creative Commons Zero v1.0 Universal* » et texte :
  « *License: CC0. Free for personal and commercial use. No attribution required.* »
  L'auteur précise aussi, pour un jeu de combat : « *I stop doing my fighting game project and just want to share
  this… Its a pixel stage level made for parallax effect in mind. Consist of three layers.* »
- **Fichiers téléchargés** (tels que publiés) :

  | Fichier | Taille | Mode | Alpha |
  |---|---|---|---|
  | `Dojo_stage.png` | 480×270 | RGBA | opaque (255 partout) |
  | `dojo_stage_layers.png` | 1280×1280 | RGBA | 0–255 (zones transparentes) |

- **Couches** : `dojo_stage_layers.png` n'est **pas** 3 fichiers séparés mais une seule planche 1280×1280
  où les 3 couches sont empilées verticalement avec du transparent entre elles (bandes alpha mesurées) :
  ciel+mer+lune `y 0–301`, mur du dojo (shoji, panneaux dragons, bannière) `y 426–725`,
  et un bateau en premier plan `y 857–964` (x 3–365 seulement).
  **Découpage fourni par mes soins** (originaux intacts à côté) :
  `layer1_sky_sea.png` (1280×302), `layer2_dojo_wall.png` (1280×300), `layer3_boat_fg.png` (1280×108), tous RGBA.
- **Jugement d'usage comme fond de stage** : **excellent, et le plus « stage de combat » des trois packs.**
  Le plat `Dojo_stage.png` est un **16:9 exact** (480×270, ×4 = 1920×1080) : intérieur de dojo la nuit,
  ouverture centrale sur la mer et la lune, plancher bois en bas d'écran qui donne une **ligne de sol naturelle**
  (~20 dernières lignes) où poser les combattants. En parallaxe, empiler ciel (lointain) → mur → plancher/bateau
  donne une vraie profondeur d'arène. Réserves : (1) les 3 bandes de la planche ont des hauteurs différentes —
  à aligner à la main avant usage ; (2) la bande « bateau » n'existe qu'à gauche et n'apparaît pas dans le plat :
  la réserver à un élément de premier plan ponctuel, pas à un sol défilant ; (3) le plat est sombre (bleu nuit) :
  les monstres clairs (Chamelord) s'y liront très bien, prévoir le contraste pour les sprites sombres.

## Pack 2 — `stages/mountain-dusk-ansimuz/` · Montagnes au crépuscule/coucher de soleil

- **Page** : https://ansimuz.itch.io/mountain-dusk-parallax-background (auteur : ansimuz / Luis Zuno)
- **Licence exacte (page)** : métadonnée itch « *Asset license: Creative Commons Zero v1.0 Universal* ».
  Le PDF de licence **inclus dans le zip** confirme : « *All assets included in this package are licensed under
  the Creative Commons Zero (CC0) license, which means you can use them freely in any project, whether personal
  or commercial, without the need for attribution.* » (signé Luis Zuno aka Ansimuz).
- **Fichiers** : téléchargés dans `_raw/` — `MountainDuskGodot.zip` (7,9 Mio, projet Godot, non dépacké tel quel)
  et `Super Mountain Dusk Files.zip` (2,5 Mio), dépacké dans `files/Super Mountain Dusk Files/`
  (hors macOS `__MACOSX`/`.DS_Store`). Contenu image utile, par version (tout en RGBA à alpha sauf mention contraire) :

  | Version | Preview | Couches PNG (tailles) |
  |---|---|---|
  | **Version B — recommandée** | 320×240, soleil rose sur pics violets | `sky`, `far-mountains`, `middle-mountains`, `far-trees`, `near-trees`, `myst` — **tous 320×240 uniformes**, alpha 0–255 sauf `sky` opaque |
  | Version A | 320×240, rocher rouge et lune | `sky` 320×240 opaque, `mountains` 320×240, `trees` 240×240, `far-mountains` 160×240, `far-clouds` 128×240, `near-clouds` 144×240 |
  | Version C (canyon désert) | 320×240 | `sky` 32×240 opaque (tuile !), `far-mountains` 208×240, `clouds`/`canyon`/`front` 320×240 |
  | Old Version | — | `parallax-mountain-bg` 272×160 **RGB sans alpha**, `…-montain-far` 272×160, `…-mountains`/`…-trees`/`…-foreground-trees` 544×160 (RGBA) |

  Plus : sources Aseprite (`.ase`), un PSD (Old), et le PDF de licence ci-dessus.
- **Jugement d'usage comme fond de stage** : la **Version B est exactement le thème « coucher de soleil montagne »**
  (gros soleil orange derrière un pic violet/rose, brume, forêts sombres au premier plan) et ses 6 couches
  **uniformes 320×240 bouclent horizontalement** (annoncé « perfectly looped » sur la page) : parallaxe propre.
  Réserves : (1) format **4:3 (320×240), pas 16:9** — pour un écran 16:9 il faudra recadrer (ex. 320×180,
  en perdant du ciel ou des arbres) ou accepter des bandes ; (2) pas de sol plat : le bas est une forêt sombre,
  il faudra poser les combattants sur une ligne de sol ajoutée (ou devant la couche `near-trees` en l'utilisant
  comme fond, jamais en premier plan défilant sinon elle masquera les pieds) ; (3) les versions A/C ont des
  largeurs de couches hétérogènes (jusqu'à la tuile `sky` de 32 px de large en C) — préférez B pour un usage direct.

## Pack 3 — `stages/night-city-spritepilot/` · Ville de nuit en parallaxe (16:9 prêt)

- **Page** : https://spritepilot.com/free-game-assets/backgrounds (auteur : SpritePilot)
- **Lien direct (sans inscription)** : https://spritepilot.com/free-assets/backgrounds/spritepilot-backgrounds-pack.zip
- **Licence exacte (page)** : « *All six scenes and every file here are released under CC0 1.0: use them in any
  project, commercial or not, change them and share them, without asking and without crediting anyone.* »
  Le `LICENSE.txt` **dans le zip** dit de même : « *CC0 1.0 Universal (public domain dedication)… Credit is not required.* »
- **Fichiers** : zip téléchargé dans `_raw/spritepilot-backgrounds-pack.zip` (294 928 o), dépacké dans
  `files/spritepilot-backgrounds-pack/` (+ `LICENSE.txt`, `README.txt`). Le pack contient **6 scènes** au même format ;
  la scène **Night City** (notre cible) :

  | Fichier | Taille | Mode | Alpha |
  |---|---|---|---|
  | `night-city/night-city-1-sky.png` | 384×216 | RGBA | opaque |
  | `night-city/night-city-2-far.png` | 384×216 | RGBA | 0–255 |
  | `night-city/night-city-3-middle.png` | 384×216 | RGBA | 0–255 |
  | `night-city/night-city-4-near.png` | 384×216 | RGBA | 0–255 |
  | `night-city/night-city.png` (composite) | 384×216 | RGBA | opaque |
  | `night-city/night-city-4x.png` | 1536×864 | RGBA | opaque |

  Bonus dans le même zip (même format 384×216, 4 couches + composite + 4×, vérifiés) :
  `beach/`, `cave/`, `desert/`, `forest/`, `snow-mountains/` — utilisables comme décors alternatifs immédiats.
- **Couches & vitesses conseillées (README)** : ciel 0 → far 0,2 → middle 0,5 → near 1,0 ;
  répétition horizontale sans couture (contrôlé visuellement : composite tuilé ×2, raccord invisible).
- **Jugement d'usage comme fond de stage** : **le plus « plug-and-play » des trois** — 16:9 exact
  (384×216, ×5 = 1920×1080 pile), couches séparées propres (alpha binaire, pas de franges), vitesses de
  parallaxe documentées. La couche `near` est un **toit-terrasse avec rambarde** en bas d'écran :
  la ligne du toit peut porter les combattants (combat « sur un toit »), à condition d'aligner les pieds
  sur cette rambarde plutôt qu'en bas de l'image. Palette bleu nuit + fenêtres chaudes : bon contraste
  pour Frostbuck/Chamelord/Mechamane (tous clairs/chromatiques). Réserve : le thème est « rooftop calme »,
  moins « arène » que le dojo — parfait en décor de stage secondaire/variante nuit.

## Tableau récapitulatif — Partie B

| Pack | Thème | Format écran | Couches séparées | Usage stage recommandé |
|---|---|---|---|---|
| dojo-ypalmer | Dojo/arène de nuit | 480×270 (16:9) plat ; planche 1280×1280 à découper | oui, après mon découpage (3 bandes) | **Stage principal intérieur** : sol bois naturel, profondeur mer/lune |
| mountain-dusk-ansimuz | Montagne crépuscule/soleil couchant | 320×240 (4:3) | oui (version B uniforme) | **Stage extérieur coucher de soleil** : recadrer 16:9, ajouter un sol |
| night-city-spritepilot | Ville nuit / rooftop | 384×216 (16:9) | oui, prêtes (4 couches + vitesses) | **Stage nuit urbain** : combat sur toit, parallaxe immédiate |

---

# Annexe A — Les 71 monstres analysés (résumé par monstre)

`h_med`/`w_med` = hauteur/largeur médianes du sprite natif sur 12 frames ; `ext` = extension de largeur
maximale vs médiane (+ frame) ; `sym` = symétrie horizontale médiane (bas = profil) ; `cx` = étendue du centroïde X (px).

| Monstre | h_med | h_max | w_med | w_max | ext | sym | cx |
|---|---|---|---|---|---|---|---|
| Abdux | 32 | 32 | 54 | 54 | +0% (f00) | 0.90 | 0.0 |
| Aquacuda | 21 | 21 | 48 | 48 | +0% (f00) | 0.64 | 4.2 |
| Arcticcube | 41 | 41 | 32 | 33 | +5% (f08) | 0.71 | 4.2 |
| Armorgoblin | 37 | 39 | 29 | 31 | +7% (f10) | 0.65 | 0.8 |
| Auroradream | 63 | 63 | 62 | 62 | +0% (f00) | 0.92 | 0.4 |
| Azureflame | 51 | 55 | 42 | 53 | +26% (f09) | 0.47 | 6.5 |
| Bandanaberry | 28 | 28 | 22 | 22 | +0% (f00) | 0.56 | 0.2 |
| Barbuff | 39 | 39 | 38 | 38 | +0% (f00) | 0.64 | 3.3 |
| Basticlaw | 48 | 48 | 51 | 51 | +0% (f00) | 0.97 | 0.2 |
| Bearcaster | 56 | 57 | 31 | 41 | +32% (f01) | 0.69 | 9.8 |
| Bladesnail | 42 | 44 | 58 | 60 | +3% (f09) | 0.65 | 0.5 |
| Bluelotl | 25 | 25 | 49 | 49 | +0% (f00) | 0.44 | 0.2 |
| Browshroom | 28 | 28 | 21 | 29 | +38% (f09) | 0.90 | 6.0 |
| Carabash | 30 | 34 | 50 | 50 | +0% (f01) | 0.42 | 1.9 |
| Chamelord | 59 | 61 | 53 | 53 | +0% (f00) | 0.46 | 0.7 |
| Cherininja | 54 | 54 | 26 | 28 | +8% (f03) | 0.56 | 5.1 |
| Cloudlady | 61 | 61 | 64 | 64 | +0% (f00) | 0.54 | 0.4 |
| Cubhyena | 29 | 29 | 34 | 34 | +0% (f00) | 0.34 | 0.4 |
| Deerie | 37 | 37 | 34 | 41 | +21% (f09) | 0.27 | 1.7 |
| Emberiris | 26 | 27 | 21 | 22 | +5% (f02) | 0.84 | 1.1 |
| Flamefloat | 62 | 62 | 34 | 34 | +0% (f00) | 0.98 | 0.1 |
| Flameorb | 28 | 30 | 34 | 37 | +10% (f02) | 0.72 | 1.8 |
| Fortcrab | 38 | 38 | 33 | 33 | +0% (f00) | 1.00 | 0.1 |
| Froggoo | 20 | 27 | 39 | 55 | +41% (f10) | 0.42 | 4.7 |
| Frostbuck | 61 | 61 | 41 | 57 | +39% (f10) | 0.36 | 5.6 |
| Frostytoon | 41 | 41 | 37 | 42 | +14% (f10) | 0.41 | 1.1 |
| Gemsclor | 36 | 37 | 40 | 42 | +4% (f02) | 0.39 | 0.9 |
| Glaciermite | 49 | 49 | 51 | 51 | +0% (f00) | 0.43 | 0.5 |
| Glidepillar | 38 | 38 | 32 | 33 | +3% (f00) | 0.52 | 1.4 |
| Icerant | 25 | 25 | 43 | 43 | +0% (f00) | 0.64 | 0.2 |
| Icyguin | 33 | 33 | 19 | 33 | +74% (f09) | 0.73 | 5.4 |
| Inariflame | 44 | 44 | 54 | 54 | +0% (f00) | 0.44 | 0.2 |
| Jewelstinger | 46 | 46 | 58 | 58 | +0% (f00) | 0.30 | 0.1 |
| Jumpider | 19 | 19 | 25 | 25 | +0% (f00) | 0.64 | 0.4 |
| Lanterngull | 48 | 52 | 34 | 34 | +2% (f00) | 0.50 | 0.7 |
| Ledlarva | 19 | 20 | 42 | 42 | +0% (f00) | 0.71 | 0.1 |
| Lizardle | 23 | 23 | 56 | 56 | +0% (f00) | 0.50 | 0.1 |
| Luminbug | 34 | 39 | 39 | 39 | +0% (f00) | 0.56 | 0.7 |
| Mechamane | 63 | 63 | 42 | 49 | +17% (f09) | 0.39 | 2.4 |
| Orbitron | 29 | 29 | 57 | 57 | +0% (f00) | 0.89 | 0.0 |
| Palmor | 58 | 58 | 60 | 60 | +0% (f00) | 0.34 | 0.6 |
| Pebblenail | 36 | 37 | 47 | 48 | +2% (f03) | 0.52 | 0.9 |
| Poodlemix | 35 | 35 | 39 | 39 | +0% (f00) | 0.60 | 0.9 |
| Pufflow | 24 | 24 | 29 | 29 | +0% (f00) | 0.70 | 2.0 |
| Pyrokit | 28 | 28 | 41 | 41 | +0% (f00) | 0.36 | 0.2 |
| Raptoskull | 32 | 34 | 43 | 43 | +0% (f00) | 0.45 | 0.1 |
| Rosewing | 44 | 44 | 33 | 39 | +18% (f00) | 0.55 | 5.9 |
| Scorchbeak | 57 | 63 | 45 | 45 | +0% (f00) | 0.58 | 1.2 |
| Shadejaw | 39 | 39 | 60 | 60 | +0% (f00) | 0.49 | 8.9 |
| Shockeel | 15 | 17 | 58 | 58 | +0% (f00) | 0.77 | 3.1 |
| Sludgebucket | 50 | 50 | 54 | 54 | +0% (f00) | 0.25 | 0.4 |
| Snarlpaw | 37 | 37 | 50 | 50 | +0% (f00) | 0.43 | 0.7 |
| Snowdrifter | 60 | 60 | 59 | 63 | +7% (f10) | 0.28 | 1.0 |
| Sombractus | 51 | 51 | 34 | 34 | +0% (f00) | 0.89 | 0.1 |
| Sparkcoil | 43 | 47 | 44 | 44 | +0% (f00) | 0.61 | 0.3 |
| Spearlotl | 42 | 44 | 49 | 52 | +6% (f03) | 0.33 | 0.9 |
| Springtail | 58 | 58 | 37 | 39 | +5% (f01) | 0.65 | 0.0 |
| Starbear | 36 | 36 | 22 | 23 | +4% (f01) | 0.77 | 0.3 |
| Tangerusk | 26 | 26 | 34 | 34 | +0% (f01) | 0.47 | 1.8 |
| Torchowl | 42 | 42 | 34 | 35 | +1% (f00) | 0.33 | 2.2 |
| Tropicool | 32 | 32 | 22 | 32 | +46% (f09) | 0.92 | 4.4 |
| Turtlwheel | 31 | 34 | 49 | 49 | +0% (f00) | 0.47 | 2.1 |
| Tyraskull | 51 | 53 | 59 | 59 | +0% (f00) | 0.24 | 0.2 |
| Urndrake | 42 | 42 | 38 | 38 | +0% (f00) | 0.49 | 1.2 |
| Voltcat | 26 | 26 | 32 | 33 | +3% (f01) | 0.46 | 0.6 |
| Waxlit | 35 | 36 | 14 | 14 | +0% (f00) | 0.96 | 0.1 |
| Widoweb | 27 | 27 | 34 | 34 | +0% (f00) | 0.56 | 0.6 |
| Wingcocoon | 34 | 34 | 32 | 33 | +5% (f00) | 0.76 | 2.7 |
| Wizcap | 56 | 56 | 33 | 34 | +3% (f03) | 0.70 | 0.1 |
| Woodchip | 32 | 36 | 47 | 51 | +8% (f03) | 0.39 | 3.9 |
| Zapfin | 17 | 17 | 39 | 39 | +0% (f00) | 0.59 | 3.1 |

# Vérifications effectuées

- Monstres : 71 fichiers analysés individuellement (Pillow) ; 36 frames extraites revérifiées (80×80, RGBA) ;
  lisibilité à 60×60 contrôlée visuellement sur les 3 élus.
- Stages : chaque PNG des 3 packs rouvert avec Pillow (taille/mode/extrema d'alpha consignés ci-dessus) ;
  previews/composites regardés ; couture horizontale du pack SpritePilot contrôlée visuellement (tuile ×2) ;
  licences relues sur les pages d'origine **et** dans les fichiers de licence inclus aux zips ansimuz/SpritePilot.
- Note d'attribution (non requise sous CC0, mais courtoisie) : YPalmer, Luis Zuno (ansimuz), SpritePilot.
