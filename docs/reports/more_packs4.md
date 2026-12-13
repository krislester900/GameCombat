# REPORT — more_packs4 : combattants latéraux animés CC0, round 4 (nouveau & meilleur)

Date : 2026-12-13. Mission : trouver **du nouveau** (ne pas re-télécharger les packs
des rounds 1–3 : Boxer, Brawler Girl/Punk, MV male/ninja, Punching Queen/Fistbot,
Skeleton, Demon Xeno, Soldier SMS, Ninja 32px, Komato + Devastator 4, SumoHulk,
Knight NES, Troll/Ogre, 71 Monsters) — personnages de combat **en profil latéral,
animés, CC0/domaine public uniquement**, sprite natif ≥ 44 px si possible,
set complet idle/walk/jump/punch/kick/block/hurt/KO (≥ 6/8 visé), priorité femme
avec vrais coups de pied, puis homme d'arts martiaux, puis silhouettes variées.
Écritures **uniquement** dans `art/free_assets/more_packs4/`, aucun `src/` touché.

Méthode : pages source consultées une par une (itch.io + OpenGameArt), licence
relevée sur la page (citation exacte ci-dessous), téléchargement direct sans
inscription (pour itch.io gratuit « prix libre = 0 » : flux public
purchase→download_url→file, aucun compte), dézippage, puis vérification Pillow
(tailles, modes, alpha, grilles **prouvées** par occupation de cellules /
comptages JSON / GIF, bbox par frame, contrôles visuels sur frames clés
kick/punch/death).

**Budget téléchargement : 36 612 851 octets = 36,61 Mo décimaux (34,92 Mio)
≤ 130 Mo.** Détail : packs retenus 34 806 605 o (34,81 Mo) + inspections
rejetées 1 806 246 o (kiddolink 91 280, Jampa 106 593, DojoJim 10 639,
Moustache Man 1 555 674, previews rgsdev 42 060). **Aucun pack > 40 Mo**
(max : Hormelz Melee 14,08 Mo). Archives : les zips Hormelz Girl (10,32 Mo)
et Melee (14,08 Mo) ont été **supprimés après extraction vérifiée**
(384/384 et 798/798 fichiers présents) ; le zip Iron Knight (8,96 Mo < 10 Mo)
est conservé, ainsi que tous les petits zips (< 1 Mo).

**8 packs retenus, tous CC0 explicites sur leur page. Aucun CC-BY, CC-BY-SA,
GPL ou multi-licence ambiguë téléchargé.** Couverture « core-8 » =
idle, walk, jump, punch, kick, block, hurt, KO (les variantes punch2/punch3
sont données en mapping canonique).

## Résumé

| # | Pack (dossier local) | Source | Personnage | Frame / sprite natif | Core-8 |
|---|---|---|---|---|---|
| 1 | `hormelz-girl-mari/` | Hormelz (d'après Styloo, « Mari »), itch.io | **femme** jupe noire, cheveux bruns | 256×256, sprite ≈ 87–96 px | **5/8** (idle, walk, jump, punch, kick ; pas de block/hurt/KO étiquetés) |
| 2 | `hormelz-melee-character/` | Hormelz, itch.io | **homme arts martiaux** orange/ceinture | 126×132, sprite ≈ 71–82 px | **7/8** (tout sauf block) |
| 3 | `hormelz-iron-knight-blue/` | Hormelz, itch.io | chevalier bleu désarmé | 256×256, sprite ≈ 47–50 px | **8/8** |
| 4 | `oga-angry-guy/` | Nemezes, OpenGameArt | homme en colère (débardeur vert) | PNG individuels ≈ 96–115 px canvas, sprite ≈ 94–105 px | **6/8** (pas de hurt/KO) |
| 5 | `oga-mv-platformer-female/` | MoikMellah, OpenGameArt | **femme** (base + 6 tenues complètes) | grille 32×64, sprite debout ≈ 43 px base / 44–45 habillée | **7/8** (pas de kick) |
| 6 | `luizmelo-martial-hero-1/` | LuizMelo, itch.io | épéiste martial rouge | 200×200, sprite idle ≈ 51 px | **6/8** (attaques épée ; pas de kick/block) |
| 7 | `luizmelo-martial-hero-2/` | LuizMelo, itch.io | épéiste martial (variante 2) | 200×200, sprite idle ≈ 55 px | **6/8** |
| 8 | `luizmelo-martial-hero-3/` | LuizMelo, itch.io | épéiste martial (variante 3) | 126×126, sprite debout ≈ 40 px ⚠ | **7/8** (punch/punch2/punch3 ; pas de kick/block) |

⚠ Réserves de hauteur (critère ≥ 44 px) : MV Female debout ≈ 43–45 px (au seuil,
voir §5) ; Martial Hero 3 debout ≈ 40 px (< 44, voir §8). Les deux sont retenus
pour complétude/silhouette avec réserve explicite — à trancher à l'ingestion.

Conventions Hormelz (packs 1–3) : chaque animation est un **dossier**, avec des
sheets par direction `_dir1…_dir8`. Pour le combat latéral : **dir6 = Right**
(profil vers la droite, vérifié visuellement) et dir2 = Left. Les autres
directions (face, dos, diagonales) sont livrées mais inutiles ici.

---

## 1. Hormelz Girl — « 8 Directional Girl Character » (Mari, par Styloo) — `hormelz-girl-mari/`

- **URL source** : https://hormelz.itch.io/8-directional-girl-character
- **Licence exacte (page)** : « *This asset has a Creative Commons Zero(CC0)
  license, the same as the original. Free for the community to use.* »
  (+ champ itch « Asset license: Creative Commons Zero v1.0 Universal »).
  Page : « *please pay any respects to the original creator **Styloo** here* »
  (https://styloo.itch.io/mari) — attribution non requise sous CC0, courtoisie notée.
- **Fichier téléchargé** : `StylOo_Redo.zip` = **10 317 608 o** (9,8 Mio annoncés),
  dézippé sous `StylOo_Redo/` (384 fichiers ; archive supprimée ensuite, > 10 Mo).
  Le fichier `Styl0o_Redo.aseprite` (6,7 Mo, source éditable) n'a **pas** été
  téléchargé : doublon des sheets PNG.
- **Vérification Pillow** : sheets dir6 en **RGBA, alpha réelle 0–255**, cellule
  **256×256**. Pour les **16 animations**, le nombre de frames du JSON d'atlas
  (`frames[]`, rects 256×256) est **exactement égal** au nombre de cellules
  occupées de la sheet dir6 (grille prouvée dans les deux sens, 16/16).
  Sprite : hauteur médiane par anim 83–96 px (idle 94, walk 91, jump 83) » 44 px.
  Largeurs max : idle 30 px, **kickhd 81 px**, attackbad 80 px — extensions de
  jambe mesurées.
- **Animations livrées** (dossiers réels → nom marketing de la page) :
  `anim_walkwHD` (Walk, 36 f. dir6), `runHD_001` (Run, 21 f.),
  `iddle_001` (Idle, 23 f.), `iddleattack_001` (Ready Idle, 23 f.),
  `jumpHD_001` (Jump, 32 f.), `kickhd_001` (Kick Attack, 23 f.),
  `attackdoubleHD_001` (Kick Combo ou Combo, 35 f.), `attackHD_001` (Punch ou
  Combo, 22 f.), `attackbadHD_001` (Combo ou Kick Combo, 35 f.),
  `crouch_HD_001` (Crouch, 11 f.), `crouchiddle_001` (Crouch Idle, 23 f.),
  `uncrouchHD_001` (Crouch Pose/Stand, 11 f.), `coolposes_001` (Pose, 50 f.),
  `poselol_001` (Pose, 25 f.), `moneyHD_001` (Money, 242 f. — hors combat),
  `sitheart_001` (Sit, 31 f.). Chaque dossier contient PNG + JSON + GIF par
  direction (dir1–dir8).
- **Mapping canonique (dir6, frame = cellule 256×256, ordre JSON rangée-major)** :
  idle = `iddle_001` (23 f.) · walk = `anim_walkwHD` (36 f., longue boucle —
  choisir la sous-boucle de marche à l'ingestion ; run = `runHD_001`, 21 f.) ·
  jump = `jumpHD_001` (32 f.) · punch = `attackHD_001` (22 f., bras tendu
  horizontal vérifié visuellement) · punch2 = `attackdoubleHD_001` (35 f., bras
  tendu vérifié ; « Combo ») · kick = **`kickhd_001` (23 f., jambe horizontale
  tendue vérifiée visuellement sur la frame la plus large — vrai coup de pied
  de profil)** · kick2/attaque spéciale = `attackbadHD_001` (35 f., sa frame
  la plus large montre une jambe en diagonale arrière basse — plutôt kick
  combo/sweep que punch, à classer visuellement) · block = ✗ (aucun dossier
  block ; `iddleattack_001` Ready Idle a les bras levés en garde — fallback
  block provisoire acceptable visuellement, non étiqueté) · hurt = ✗ · ko = ✗.
- **Couverture core-8 : 5/8** (idle, walk, jump, punch, kick). C'est **la femme
  combattante à vrais kicks** de ce round : le kick n'est pas inféré d'une
  marche, il est mesuré (extension 30→81 px) et vu.
- **Qualité à ~60 px** : très bonne en silhouette (fille brune jupe noire très
  lisible de profil), mais le sprite (~90 px) occupe le haut-centre de la
  cellule 256 : **recentrage par bbox alpha par frame obligatoire**. À 60 px
  (réduction_native ~0,65×) propre ; le pack est riche en frames (boucles
  généreuses) — ne pas tout jouer tel quel.
- **Ingestion** : `StylOo_Redo/<anim>/*_dir6.png` + JSON frère (rects 256×256,
  durées incluses) — découpage trivial ; flip horizontal pour le côté gauche
  (ou dir2). Exclure `moneyHD_001` / `sitheart_001` / poses.

## 2. Hormelz Melee — « Free 8-Directional Melee Character » — `hormelz-melee-character/`

- **URL source** : https://hormelz.itch.io/8-directional-melee-character
- **Licence exacte (page)** : « *The asset license, which you can learn more
  about by clicking on the "More information" tab, is **Creative Commons
  Zero(CC0)**! This basically means you can use this assist in any way you
  like without attribution.* » (+ métadonnée itch CC0 v1.0). « *Contains over
  30 free animations!* », « *Name your own price* » (gratuit).
- **Fichier téléchargé** : `MeleeCharacter.zip` = **14 079 663 o** (13 Mo annoncés),
  dézippé sous `MeleeCharacter/` (798 fichiers ; archive supprimée ensuite).
- **Vérification Pillow — grille prouvée 40/40** : sheets dir6 RGBA alpha 0–255,
  cellule **126×132** (toutes les tailles de sheets sont divisibles par 126 en
  largeur et 132 en hauteur). Pour **chacune des 40 animations livrées**, le
  nombre de cellules occupées de la sheet dir6 est **exactement égal** au nombre
  de frames du GIF dir2 frère. Sprite : idle hMéd 82, walk 77, jab 76–80,
  front kick 77, high kick 75, die 69 px » 44 px. Profil latéral pur confirmé
  visuellement (dir6 : idle/marche de profil, jab bras tendu, front kick jambe
  horizontale, high kick jambe haute).
- **Défaut connu du pack** : tous les JSON sont **vides (0 octet)** — signalé
  aussi en commentaire de la page (« *All of the json files are blank* ») et
  les GIF dir2 sont rognés à 116×131 (décalage d'export signalé par l'auteur).
  **Ingestion : ignorer JSON et GIF, découper les PNG en grille 126×132
  rangée-major** (preuve ci-dessus), canvas de la page : « *Canvas size:
  126x132* ».
- **Animations (40 dossiers, comptages dir6)** : Idle1 31, FightIdle 34,
  WalkFoward 24, WalkBack 23, strafes 10–18, Run1 12 / Run2 22 / RunForward 14 /
  RunBack 13, Jump1 25 / Jump2 38 / RunningJump 25, LeftJab 15, RightJab 11,
  LeftHook 16, RightHook 14, StraightRight 25, ElbowPunching 23, Combo 27,
  FrontKick 29, FrontKick2 25, SideKick 20, HighKick 33, FlyingKick 48,
  StompKick 29, HitBody 21, HitHead 18, HitHeadLight 12, Die1 65, Die2 63,
  Battlecry 51, Fireball 48, rolls/dash/slide 16–37, Push 37, Pull 15.
  (Dossier `NotUsed` vide.)
- **Mapping canonique (dir6)** : idle = `Idle1` (31 f.) ou `FightIdle` (34 f.,
  stance de combat) · walk = `WalkFoward` (24 f.) · jump = `Jump1` (25 f.) ·
  punch = `LeftJab`/`RightJab` · punch2 = `LeftHook`/`RightHook`/`StraightRight`/
  `ElbowPunching` · punch3 = `Combo` (27 f.) · kick = `FrontKick` (29 f.,
  variantes FrontKick2/SideKick/HighKick/FlyingKick/StompKick) · block = ✗
  (aucun dossier Block/Guard) · hurt = `HitBody`/`HitHead`/`HitHeadLight` ·
  ko = `Die1`/`Die2`.
- **Couverture core-8 : 7/8** (tout sauf block). **Meilleur homme d'arts
  martiaux du round** : punches et kicks nommés, séparés, de profil.
- **Qualité à ~60 px** : excellente. Artiste martial orange à bandeau, ceinture
  rouge, silhouette trapue très lisible ; natif 71–82 px → réduction ~0,8× à
  60 px sans perte. Style « pixel » doux (contours nets, pas de crunch 8-bit).
- **Ingestion** : `MeleeCharacter/<Anim>/Boxer__<Anim>_dir6.png`, grille
  126×132 rangée-major, ancres au sol : bas de bbox par frame (les hauteurs
  varient 66–92 px selon anim).

## 3. Hormelz Iron Knight — chevalier bleu désarmé — `hormelz-iron-knight-blue/`

- **URL source** : https://hormelz.itch.io/8-directional-iron-knight
- **Licence exacte (page)** : « *The asset license, which you can learn more
  about by clicking on the "More information" tab, is set to **Creative
  Commons Zero**.* » (+ métadonnée itch CC0). Bundle gratuit :
  « *Knight-Only - Free ALL Animations - Unarmed Blue Knight* ». Les bundles
  armés (77/137 Mo) sont payants (3 $) et **non téléchargés**.
- **Fichier téléchargé** : `Knight-Only_BlueKnightUnarmed.zip` = **8 957 545 o**
  (8,5 Mo annoncés, < 10 Mo → archive conservée), dézippé sous
  `BlueKnightUnarmed/` (596 fichiers). La version HiRez gratuite (13 Mo) n'a
  pas été téléchargée : la version « low » contient déjà des cellules 256×256.
- **Vérification Pillow** : 35 dossiers d'animation ; sheets dir6 RGBA alpha
  0–255, cellule **256×256**, **JSON frames == cellules occupées pour les 35
  animations** (preuve par comptage). Sprite debout ≈ 47–50 px (Idle 48,
  WalkFoward 50, Jump 47, Kick 47, Slash 48, Die 48) » 44 px, mais **garde
  accroupie** : CrouchGuard/InGuard/Crouch ≈ 37–45 px (poses volontairement
  basses). Les GIF contiennent les 8 directions concaténées (frames GIF =
  8 × frames JSON, vérifié) — ne pas les utiliser comme compteurs.
- **Mapping canonique (dir6)** : idle = `Idle` (25 f.) [+ `Idle_001` 37 f.] ·
  walk = `WalkFoward` (11 f.) [WalkBack 12, StrafeLeft 13, StrafeRight 11] ·
  jump = `Jump` (9 f.) [+ RunningJump 8] · punch = `Slash` (15 f., **mains
  nues** — bundle Knight-Only sans épée/bouclier) · punch2 = `BackSlash`
  (17 f.) · punch3 = `SpinAttack` (12 f.) · kick = `Kick` (12 f.) · block =
  `GuardIdle` (14 f.) / `InGuard` (6 f.) / `CrouchGuard` (5 f.) · hurt =
  `Damaged` (7 f.) [+ Damaged_001 10 f., CrouchDamaged 5 f.] · ko = `Die`
  (23 f.) [+ Die_001 39 f.]. Bonus : Cast/BigCast, PowerUp, crouch complet.
- **Couverture core-8 : 8/8** — le seul pack complet du round.
- **Qualité à ~60 px** : bonne. Chevalier bleu compact (~48 px natifs dans une
  cellule 256 : **recentrage bbox obligatoire**), lisible en dir6 (3/4 latéral
  type HD-2D, pas un profil pur plat — à assumer comme les autres packs
  8-dir du genre). À 60 px : upscale ×1,25 seulement.
- **Ingestion** : `BlueKnightUnarmed/<Anim>/BlueKnight_Unarmed_export_<Anim>_dir6.png`
  + JSON (rects 256, durées). Privilégier les variantes sans suffixe `_001`
  (doublons de cycle).

## 4. Angry Guy — `oga-angry-guy/`

- **URL source** : https://opengameart.org/content/angry-guy (auteur Nemezes)
- **Licence exacte (page)** : champ « *License(s): CC0* » ; texte auteur :
  « *You can use this whenever you want. If you wanna credit me, just credit:
  Nemezes.* » Page : « *Animations: idle, walk, walk back (optional), punch,
  punch 2, kick, jump, jump punch, block, land.* »
- **Fichier téléchargé** : `angryGuy.zip` = **506 472 o**, conservé + dézippé :
  **PNG individuels nommés par animation** au premier niveau du dossier
  (`oga-angry-guy/idle_000.png`, etc.) — format le plus simple à ingérer.
- **Vérification Pillow** : PNG RGBA alpha 0–255 (canvas propre à chaque anim :
  idle 68×105, walk 76×108, punch 94×101, punch2 91×101, kick 82×106,
  jump 68×115, jump_punch 93×106, block 55×97, landed 54×96).
  Sprite : hauteurs médianes **94–105 px** (idle 104, walk 104,5, kick 104,5,
  punch 99) »» 44 px. Largeurs médianes : punch 87,5 / punch2 81,5 (bras
  tendu) vs idle 61 — extensions mesurées. Profil latéral **confirmé
  visuellement** (kick_003 : jambe haute horizontale ; punch_003 : poing
  géant tendu). ⚠ Petits artefacts colorés (points roses/jaunes) visibles en
  bas de certains frames d'origine (punch/kick) : à nettoyer à l'ingestion.
- **Frames par animation (fichiers)** : idle_000–008 (**9**), walk_000–011
  (**12**), walkback_optional_*b (**12**), punch_000–005 (**6**),
  punch2_000–005 (**6**), kick_000–005 (**6**), jump_000–014 (**15**),
  jump_punch_000–005 (**6**), block_000 (**1**), landed_000 (**1**).
- **Mapping canonique** : idle = `idle_*` · walk = `walk_*` · jump = `jump_*`
  (+ `landed_000` en réception) · punch = `punch_*` · punch2 = `punch2_*`
  (punch3 = `jump_punch_*` en aérien) · kick = `kick_*` (6 f., vrai kick
  latéral vu) · block = `block_000` (1 f. seulement) · hurt = ✗ · ko = ✗
  (fallbacks moteur).
- **Couverture core-8 : 6/8** (idle, walk, jump, punch, kick, block).
- **Qualité à ~60 px** : très bonne lisibilité (homme en colère, débardeur
  blanc/short vert, gros poings). Style **dessin main propre** (non pixel
  crunchy) : à 60 px (réduction ~0,6×) les contours restent nets ; la
  cohérence avec les packs pixel 16-bit reste à juger côté moteur.
- **Ingestion** : aligner le **bas de bbox** par frame (canvas hétérogènes
  par animation), tri numérique des suffixes.

## 5. MV Platformer Female (32×64) — `oga-mv-platformer-female/`

- **URL source** : https://opengameart.org/content/mv-platformer-female-32x64
  (auteur MoikMellah). Sœur du MV Male déjà installé (round 1) — **ce pack
  féminin n'avait pas été téléchargé**.
- **Licence exacte (page)** : champ « *License(s): CC0* » ; texte auteur :
  « *License is CC0 - do as you wish. Attribution not necessary (but always
  appreciated).* »
- **Fichier téléchargé** : `mvHumanWoman.zip` = **842 868 o**, conservé +
  dézippé sous `mvHumanWoman/` (bases 4 carnations, 6 tenues complètes
  warrior/knight/mage/cleric/ninja/thief, hair/hats/outfits séparés combinables,
  `frameGuide.png` inclus).
- **Vérification Pillow** : sheets **320×640 RGBA alpha 0–255**, grille
  **32×64 prouvée : 55 cellules occupées** sur chaque sheet (base_* et full/*),
  exactement comme le MV Male du round 1 (même gabarit). Hauteur debout :
  **43 px sur base, 44–45 px sur les tenues complètes** (idle warrior 44, ninja
  45, knight 44) — **au seuil des 44 px** ; médiane toutes cellules 41–45
  (abaissée par crouch/KO). ⚠ Réserve hauteur à assumer (upscale ~1,4× vers 60 px).
- **Structure (lue sur `frameGuide.png`, étiquettes de la planche)** :
  Rangée 0 : Idle col.0 (1 f.), Walk col.1–6 (6 f.), Crouch col.7–9 (3 f.) ·
  Rangée 1 : Stand col.0 (1 f.), Dmg high col.1–2 (2 f.), Dmg low col.3–4 (2 f.),
  Dmg crouch col.5–6 (2 f.), Jump col.7–9 (3 f.) ·
  Rangées 2–4 (variantes stand/air/crouch) : Vrt Strike col.0–3 (4 f.),
  Hrz Strike col.4–6 (3 f.), Jab/Punch col.7–8 (2 f.), Guard col.9 (1 f.) ·
  Rangée 5 : Dmg air col.0–1 (2 f.), KO col.2–4 (**1 sprite allongé** occupant
  ~3 cellules — ne pas découper en 3 frames). Total 10+10+30+2+3(KO) = 55 ✓.
- **Mapping canonique** : idle = (0,0) · walk = rangée 0 col.1–6 · jump =
  rangée 1 col.7–9 · punch = Jab/Punch rangée 2 col.7–8 · punch2 = Hrz Strike
  rangée 2 col.4–6 · punch3 = Vrt Strike rangée 2 col.0–3 · kick = ✗ (aucune
  frappe de pied nommée) · block = Guard rangée 2 col.9 · hurt = Dmg high/low/
  crouch rangée 1 · ko = KO rangée 5 col.2–4.
- **Couverture core-8 : 7/8** (tout sauf kick) — **femme complète** (base +
  tenues/genres combinables, cheveux/chapeaux séparés).
- **Qualité à ~60 px** : bonne (même famille visuelle que le MV Male installé :
  cohérence immédiate). Silhouette fine (~16 px de large native debout) :
  détails perdus à 60 px, contour par contre très lisible.
- **Ingestion** : découpage 32×64 rangée-major selon la grille ci-dessus,
  garder `frameGuide.png` à côté des sheets ; ancre au sol = bas de cellule.

## 6. Martial Hero (LuizMelo 1) — `luizmelo-martial-hero-1/`

- **URL source** : https://luizmelo.itch.io/martial-hero
- **Licence exacte (page)** : « *This package can be used freely and
  commercially - CC0(creative commons zero). Credits are not required but I
  would appreciate it.* » (+ métadonnée itch CC0). Le `License.txt` **dans le
  zip** confirme : « *This pack - Martial Hero Asset Pack is Creative Commons
  Zero (CC-0). Can be used in commercial and non-commercial projects.* »
- **Fichier téléchargé** : `Martial Hero.zip` = **33 768 o**, conservé +
  dézippé sous `Martial Hero/Sprites/` (une sheet par animation).
- **Vérification Pillow** : sheets RGBA alpha 0–255, hauteur 200 px, **cellule
  200×200 prouvée** par les largeurs/comptages page (Idle 1600/8, Run 1600/8,
  Attack1 1200/6, Attack2 1200/6, Take Hit 800/4, Death 1200/6 — runs alpha
  espacés de 200 px vérifiés pour Idle). **Écart page↔sheet** : la page annonce
  Jump 4 f. / Fall 4 f., mais les sheets font 400 px avec **2 runs alpha**
  (centres x≈95 et 295) → **Jump 2 f., Fall 2 f. réels** (la page compte
  probablement jump+fall ensemble). Sprite idle : hMéd 50,5 px, larg. 37 px »
  44 px. Attaques : larg. max 107–109 px (grand arc blanc, voir ci-dessous).
- **Frames (prouvés)** : Idle 8, Run 8, Jump 2, Fall 2, Attack1 6, Attack2 6,
  Take Hit 4 (livré aussi en « white silhouette », doublon de variante),
  Death 6.
- **Mapping canonique** : idle = `Idle` · walk = `Run` (8 f.) · jump = `Jump`
  (+ `Fall` en descente) · punch = `Attack1` ~épée · punch2 = `Attack2` ~épée ·
  punch3 = (variante d'Attack2) · kick = ✗ · block = ✗ · hurt = `Take Hit` ·
  ko = `Death`.
- **Couverture core-8 : 6/8** (idle, walk, jump, punch, hurt, KO).
- **Qualité / style** : épéiste rouge de profil. ⚠ Les frames d'attaque
  contiennent un **énorme arc de slash blanc intégré** (vu visuellement : le
  crescent occupe l'essentiel de la frame 200×200, corps en bord gauche).
  Utilisable comme **attaque d'épée avec FX baked-in** (punch/punch2), pas
  comme coup de poing nu ; ne pas utiliser la largeur de frame comme hitbox.
- **Ingestion** : strips déjà séparés par animation, découpage 200×200
  rangée unique ; `Take Hit - white silhouette.png` = variante flash à garder
  ou ignorer.

## 7. Martial Hero 2 — `luizmelo-martial-hero-2/`

- **URL source** : https://luizmelo.itch.io/martial-hero-2
- **Licence exacte (page)** : « *This package can be used freely and
  commercially - CC0(creative commons zero).* » Le `License.txt` du zip :
  « *This pack - Martial Hero 2 is Creative Commons Zero (CC-0).* »
- **Fichier téléchargé** : `Martial Hero 2.zip` = **28 880 o**, conservé +
  dézippé sous `Martial Hero 2/Sprites/`.
- **Vérification Pillow** : cellule **200×200 prouvée** (Idle 800/4, Run 1600/8,
  Jump 400/2, Fall 400/2, Attack1 800/4, Attack2 800/4, Take hit 600/3,
  Death 1400/7 — tous conformes à la page). Sprite idle hMéd **55 px** (l'auteur
  répond « 33x56 px » en commentaire de page : corps ~33×56) » 44 px.
  Attaques : larg. max 94–96 px (arc d'épée).
- **Mapping canonique** : idle = `Idle` (4 f.) · walk = `Run` (8 f.) · jump =
  `Jump` (2 f.) + `Fall` (2 f.) · punch = `Attack1` ~épée · punch2 = `Attack2`
  ~épée · kick = ✗ · block = ✗ · hurt = `Take hit` (3 f.) · ko = `Death` (7 f.).
- **Couverture core-8 : 6/8.** Même réserve « arc blanc d'épée intégré » qu'au §6
  (attaque = coup d'épée, pas poing nu).
- **Qualité à ~60 px** : bonne (sprite ~55 px natif, quasi 1:1). Silhouette
  distincte du §6 (couleurs/pose).

## 8. Martial Hero 3 — `luizmelo-martial-hero-3/` ⚠ réserve hauteur

- **URL source** : https://luizmelo.itch.io/martial-hero-3
- **Licence exacte (page)** : « *This package can be used freely and
  commercially - CC0(creative commons zero).* » `License.txt` du zip :
  « *This pack - Martial Hero 3 Asset Pack is Creative Commons Zero (CC-0).* »
- **Fichier téléchargé** : `Martial Hero 3.zip` = **39 801 o**, conservé +
  dézippé sous `Martial Hero 3/Sprite/` (+ `Preview.png`).
- **Vérification Pillow** : cellule **126×126 prouvée** (Idle 1260/10, Run
  1008/8, Going Up/Down 378/3, Attack1 882/7, Attack2 756/6, Attack3 1134/9,
  Take Hit 378/3, Death 1386/11 — tous conformes à la page). Sheets RGBA alpha
  0–255. ⚠ **Sprite debout ≈ 40 px** (Idle hMéd 40/max 41, Run 39, Take Hit 39)
  : **sous le seuil de 44 px** ; Going Up/Down ≈ 51–55 px, Death max 55 px.
  Retenu pour sa complétude (7/8, trois attaques nommées) malgré ce hors-critère.
- **Mapping canonique** : idle = `Idle` (10 f.) · walk = `Run` (8 f.) · jump =
  `Going Up` (3 f.) + `Going Down` (3 f.) · punch = `Attack1` · punch2 =
  `Attack2` · punch3 = `Attack3` (toutes épée + arc blanc) · kick = ✗ ·
  block = ✗ · hurt = `Take Hit` (3 f.) · ko = `Death` (11 f.).
- **Couverture core-8 : 7/8** (tout sauf kick/block), **hauteur < 44 px debout**.

---

## Rejetés (licence) — non téléchargés

Vérifiés sur leur page source ; CC-BY (même simple), CC-BY-SA, GPL, licences
custom non-CC0 ou **payants** (la mission exige des pages asset **gratuites** CC0) :

1. **Martial Arts Fighter** (Rancic) — https://rancic.itch.io/martial-arts-fighter
   — métadonnée « Asset license: Creative Commons Attribution v4.0
   International », page : « *Licensed under CC BY 4 … you must give credit* ».
   **Rejeté licence CC-BY** (le gratuit contenait pourtant idle/run/jab/punch/
   front kick/death, 50 px — excellent sur le papier, mais hors CC0).
2. **Woman Warrior** (Dreamir) — https://dreamir.itch.io/woman-warrior —
   animations riches (Idle Block, Block, Hit, Death, Jump, Walk, Attack1-3…)
   mais : fichier gratuit = **démo seule (26 Ko)**, complet « *if you pay $3
   USD or more* », et **aucune licence CC0 trouvée sur la page**. Rejeté
   (payant + licence non-CC0).
3. **Pixel Dark Tournament** (Riclmbr) — https://riclmbr.itch.io/pixel-dark-tournament-fighting-game-kit-379-pixel-art-assets
   — texte « CC0 » et 12 fighters 96×96 complets (block les deux, kick, hurt,
   knockdown, dizzy…), mais **payant ($4.54)** : non téléchargeable gratuitement.
   Rejeté (prix) — à reconsidérer seulement si un budget d'achat existe.
4. **Pixel-Art Characters - Fighters** (RaulDiaz) — https://rauldiaz.itch.io/pixel-art-characters-fighters
   — 8 personnages 64×64 dont KarateWoman/KungFuWoman/BoxerWoman, 23 anims
   (Block, Right/Left Punch, Right/Left Kick…) : **payant (6,00 €)** et aucune
   licence CC0 énoncée sur la page. Rejeté.
5. **Pixel Karate / Kung Fu** (Animatix) — https://animatixofficial.itch.io/pixel-karate-kung-fu-character-sprite-sheet
   — 48×48, Idle/Kick/Punch Jab/Cross/Death présents, mais **payant ($1.50)** et
   licence custom (« *You may not redistribute it or resell this asset* »), pas
   CC0. Rejeté.
6. **Godinez Fighter** (siwoku) — https://siwoku.itch.io/godinez-fighter —
   set complet annoncé (Idle/Guard/Walk/Jab/Cross/Elbow/Kick/Knock/KO…) mais
   **le complet est payant ($1)** ; le gratuit ne contient qu'Idle/Run/Jump et
   le personnage fait **13×22 px** (« *Character Size is 13 by 22 pixels* »).
   Rejeté (payant + taille).
7. **Mr.J / Iron Warrior** (JKLLIN) — https://jkllin.itch.io/mrj-melee-fighter
   et https://jkllin.itch.io/iron-warrior — sheets 50×50/60×50 très complètes
   (block complet, hurt, death…), mais licence page : « *Credit "JKLLIN"
   required. No resale or redistribution* » — **pas CC0** (Iron Warrior en plus
   payant $6.99). Rejetés licence.
8. **Wuxia Fistmaster** (hsdsz) — https://hsdsz.itch.io/wuxia-fistmaster-2d-animated-martial-arts-character-pack
   — 66 animations punches/kicks/défense/mort superbes, mais licence custom
   (« *You may not resell, redistribute, share or sublicense…* »), complet
   **payant ($15)**. Rejeté.
9. **Fully Animated Woman Fighter 64x64** (PixelTears) —
   https://pixeltears.itch.io/fully-animated-woman-fighter-character —
   listée **$1** sur itch : payante, licence CC0 non vérifiée. Rejeté.
10. **Star - Martial Artist / Star - Fighter 2** (Mandi Paugh, OGA) —
    https://opengameart.org/content/star-martial-artist (GPL 2.0/GPL 3.0) et
    …/star-fighter-2 (GPL + CC-BY-SA, déjà rejeté round 2). Rejetés licence.
11. **Karate Fighters** (Fusion-Forged) — $4, licence custom non-CC0. Rejeté.

## Rejetés (format / complétude / taille) — CC0 vérifié

### Téléchargés pour inspection, mesurés, puis **supprimés** (métriques conservées ici)

- **Animated Character Base — Swordsman** (kiddolink, itch, CC0 métadonnée
  « *Asset license: Creative Commons Zero* », zip 91 280 o) : sheet 1760×1024
  + GIFs 176×128 (idle 8 f., run 16 f., jump 1, attack épée 10, hurt 1,
  fall 1, jump-to-fall 4), sprite idle ~64 px » 44. **Rejeté complétude 5/8**
  (idle, walk=run, jump, punch=attaque épée, hurt ; pas de kick/block/KO) —
  template d'épéiste, redondant avec les Martial Hero. Copie supprimée.
- **Jampa Beat'em up Guys** (Nemezes, OGA CC0 « License(s): CC0 », 2 PNG
  1211×857 RGBA) : planches **étiquetées dans l'image** (walk 9 f., jump,
  falling, jump kick jambe horizontale, idle, punch1 2 f., punch2 3 f. —
  vérifié visuellement sur Guy1), dessin main charmant, sprites grands.
  **Rejeté complétude 5/8** (idle, walk, jump, punch, kick aérien ; pas de
  block/hurt/KO) + frames packées irrégulières (texte incrusté dans la sheet).
  Copie supprimée.
- **Dojo Jim** (awesomeduck, OGA CC0, zip 10 639 o, 25 frames 64×64 RGBA
  sprite 52–60 px) : **rejeté format** — personnage « blob » rond vu de face /
  4 directions mélangées (contact sheet vérifié), ordre non étiqueté, annonces
  page limitées à « walking in 4 directions and punch… ». Pas un profil latéral
  de combattant. Copie supprimée.
- **Fighter Moustache Man** (Nemezes, OGA CC0, zip 1 555 674 o, dossiers par
  anim, frames ~200×200 sprite ~185 px) : **rejeté complétude 4/8** (idle
  StandIdle1/2, walk, jump/falling, punch/atack/jumpPunch ; pas de kick/block/
  hurt/KO) + tête caricaturale énorme en 3/4 frontal (vérifié visuellement).
  Même auteur/base qu'Angry Guy (§4), qui le remplace mieux. Copie supprimée.
- **Character Prototype Animated** (rgsdev, OGA/itch CC0 « License(s): CC0 » /
  « License is CC0 », zip 24–25 Mo **non téléchargé**) : previews GIF
  téléchargées pour inspection (42 060 o) = **mannequin blanc frontal sur fond
  noir** (idle/attack vus) — personnage-prototype frontal, pas un profil pixel
  de combat. Rejeté format, gros zip épargné.

### CC0 non téléchargés (motifs vérifiés sur la page)

- **8 Directional Knight Character** (Hormelz, CC0) — 30+ anims gratuites en
  3 rar (15 Mo au total : Basic 2,7 + AdvCombat 6,7 + ExMovement 5,6) :
  **non téléchargé, redondant** avec l'Iron Knight §3 (même concept
  « Knight-Only désarmé », Iron en mieux : un seul zip, JSON + aseprite,
  Guard/CrouchGuard nommés). Les versions Sword/Shield (15 Mo) sont payantes.
- **8 Directional Greatsword Knight** (Hormelz, CC0) : gratuits seulement
  Idle/Walk/Slash (3 anims) ; le reste (Block, Kicks, Death…) est le pack
  premium payant ($4). Rejeté (gratuit incomplet).
- **Free Pixel Samurai** (CyanGlaz, CC0) : idle/attack/block seulement (3 anims,
  walk/run/jump promis « si ça marche »). Rejeté complétude.
- **Brawler/Kung Fu Man Chasersgaming** (OGA/itch CC0) : sets complets
  (idle/walk/punch/kick/jump/hurt…) mais **16×24 px, sprite ~21 px < 44** —
  même famille déjà installée (Soldier SMS, Knight NES). Rejetés taille.
- **Tasen Maeja / Generic woman / Alien ninja** (Puffolotti, OGA CC0) :
  séquences GIF de 561 à ~2900 cels **sans sheets PNG ni mapping frame→anim**
  (motif déjà appliqué rounds 1–2). Non téléchargés.

## Inventaire local final (`more_packs4/`)

```
REPORT.md
hormelz-girl-mari/            StylOo_Redo/ (16 anims × 8 dir, PNG+JSON+GIF)   [zip supprimé]
hormelz-melee-character/      MeleeCharacter/ (40 anims × 8 dir)              [zip supprimé]
hormelz-iron-knight-blue/     BlueKnightUnarmed/ (35 anims × 8 dir) + zip conservé (8,96 Mo)
oga-angry-guy/                angryGuy.zip + 74 PNG individuels nommés
oga-mv-platformer-female/     mvHumanWoman.zip + mvHumanWoman/ (bases, full/, frameGuide.png)
luizmelo-martial-hero-1/      Martial Hero.zip + Martial Hero/Sprites/
luizmelo-martial-hero-2/      Martial Hero 2.zip + Martial Hero 2/Sprites/
luizmelo-martial-hero-3/      Martial Hero 3.zip + Martial Hero 3/Sprite/
```
Empreinte dézippée totale ≈ 62 Mio (les sheets Hormelz 256 px sont volumineuses ;
les GIF de preview 8-dir concaténés peuvent être purgés si besoin d'espace).

## Notes d'ingestion pour le parent (prêtes à l'emploi)

- **Priorité immédiate** : Melee (§2, homme martial 7/8, grille 126×132 prouvée
  40/40, dir6) et Girl (§1, femme + vrai kick prouvé, JSON par anim, dir6) —
  ce sont les deux silhouettes « arts martiaux » qui manquaient.
- **Complet unique** : Iron Knight (§3, 8/8) — chevalier désarmé 3/4, recentrage
  bbox obligatoire (sprite ~48 px dans cellule 256).
- **Femme complète (sans kick)** : MV Female (§5, 7/8, grille 32×64 = même
  gabarit que le MV Male déjà installé, `frameGuide.png` à conserver) —
  hauteur debout 43–45 px au seuil.
- **Bloc-notes** : Angry Guy (§4, PNG nommés, 6/8, sprite ~100 px, nettoyer les
  artefacts de pieds) ; LuizMelo 1/2/3 (§6–8, épéistes à arc blanc baked-in :
  attaques épée seulement, MH1 Jump/Fall = 2 f. réels malgré la page, MH3
  sprite debout ~40 px ⚠).
- **Manquants transverses restants** : block chez Melee/Girl/LuizMelo (fallbacks :
  Ready Idle Girl, stance FightIdle Melee) ; hurt/KO chez Girl et Angry Guy ;
  aucun de ces packs ne fournit de « vraie femme à kicks » hormis la Girl §1
  (kick prouvé) — les femmes des rounds précédents restent Queen (sans kick)
  et la Devastator 4 (kick « adler » documenté).
- **Téléchargé total : 36,61 Mo ≤ 130 Mo** ; aucun pack > 40 Mo ; écritures
  limitées à `more_packs4/`.
