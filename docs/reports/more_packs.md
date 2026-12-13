# REPORT — packs sprites pixel art animés CC0 supplémentaires

Date : 2026-12-13. Mission : corps animés variés pour le jeu de combat 2D mobile
(`/root/projects/clash`, voir `LOOK.md` / `brief.md`).

Méthode : pages OpenGameArt.org consultées une par une (licence vérifiée dans le
champ « License(s) » de la page du pack), téléchargement direct des fichiers
publiés sur la page (aucune inscription), dézippage dans
`art/free_assets/more_packs/<nom-du-pack>/`, puis vérification Pillow
(tailles, mode, alpha réelle, grilles de frames, bbox).

**6 packs retenus, tous CC0 explicites. Aucun pack CC-BY téléchargé.**
Les packs rejetés pour licence sont en section « Rejetés (licence) »,
non téléchargés. Les CC0 non retenus pour format/priorité sont en section
« Licence CC0 OK mais non retenus ».

## Résumé

| # | Pack (dossier local) | Source | Personnage(s) | Frame | Anims canoniques présentes* |
|---|---|---|---|---|---|
| 1 | `mv-platformer-male/` | MoikMellah | aventurier / ninja (3 bases × 2 outfits) | 32×64 | idle, walk, jump, punch, block, hurt, KO |
| 2 | `punching-queen-beat-em-up/` | Chewbatrij | Queen (femme) + Fistbot (robot) | 74×75 / 76×58 | walk, jump, punch (jab/hook/uppercut), hurt, death |
| 3 | `skeleton/` | khaledpng | squelette armé épée+bouclier | 64×64 (attaque 64×96) | idle, walk, attaques épée, def, death/KO |
| 4 | `soldier-sms/` | Chasersgaming | soldat armé (SMS) | 16×24 | idle, walk, run, punch, kick, jump, hurt |
| 5 | `demon-xeno/` | z11z11 | démon violet | 100×100 (frames individuels) | walk, fight (16 f.) |
| 6 | `ninja-animated/` | Morgan McGuire / DezrasDragons | ninja (mains nues / épée / arc) | 32×32 | idle, run(=walk), jump, attack |

\* canoniques LOOK.md : idle, walk, jump, punch (L), punch2 (M), punch3 (H/uppercut),
kick, block, hurt, ko. « Présentes » = tag/animation source explicite correspondante.

---

## 1. MV Platformer Male (32×64) — `mv-platformer-male/`

- **URL source** : https://opengameart.org/content/mv-platformer-male-32x64
- **Licence exacte** : champ « License(s): CC0 » sur la page ; texte de l'auteur :
  « License is CC0 - do as you wish. »
- **Fichier téléchargé** : `maleBase_0.zip` (349,6 Ko sur la page) →
  `more_packs/mv-platformer-male/mv.zip` (archive conservée) + contenu dézippé sous
  `maleBase/`.
- **Vérification Pillow** : toutes les sheets personnage font 320×640, mode RGBA,
  alpha réelle (extrema 0–255). Grille **32×64**, 10×10 cellules, **55 cellules non
  vides** (rangées 0–5). Sprite typique : bbox ≈ 16×46 px dans la cellule.
- **Structure livrée** (bonus combinatoire) :
  - `maleBase/base/base_{light,dark,undead}.png` — 3 corps de base ;
  - `maleBase/outfit/outfit_{lightArmor,ninja_blue,ninja_red,ninja_gray}.png` ;
  - `maleBase/head/head_*` — cheveux (clair/foncé) et casques ninja ;
  - `maleBase/full/advnt_full.png`, `ninja_full.png` — personnages composites prêts ;
  - `maleBase/frameGuide.png` — planche-guide étiquetée (inestimable pour l'ingestion).
- **Animations** (d'après `frameGuide.png` + description de l'auteur ; rangées de la grille) :
  - Rangée 0 : Idle (col. 0, 1 f.), Walk (col. 1–6, **6 f.**), Crouch (col. 7–9, 3 f.)
  - Rangée 1 : Stand (col. 0, 1 f.), Dmg high (col. 1–2, 2 f.), Dmg low (col. 3–4, 2 f.),
    Dmg crouch (col. 5–6, 2 f.), Jump (col. 7–9, 3 f.)
  - Rangées 2–4 : **Vrt Strike** (col. 0–3, 4 f./variante), **Hrz Strike**
    (col. 4–6, 3 f./variante), **Jab/Punch** (col. 7–8, 2 f./variante),
    **Guard** (col. 9, 1 f./variante), en 3 variantes stand/air/accroupi
    (30 cellules au total — ordre exact des rangées variantes à confirmer à l'ingestion)
  - Rangée 5 : Dmg air (2 f.), KO (**1 sprite allongé** au sol occupant ~3 cellules :
    ne pas le découper en 3 frames)
- **Couverture canonique** : idle ✓, walk ✓, jump ✓, punch ✓ (jab + frappes),
  block ✓ (Guard), hurt ✓ (4 variantes de dégâts), KO ✓ (1 pose, chute non animée —
  enchaîner Dmg air → KO). Kick ✗ (aucune frappe de pied).
- **Qualité à ~60 px** : excellente. Silhouette nette, contours épais, lisible dès
  46 px natifs ; à 60 px c'est propre, à l'écran (~212 px) upscale ×~4,6 en plus
  proche voisin, cohérent avec le Boxer existant.

## 2. Beat em Up Graphics Pack (Punching Queen) — `punching-queen-beat-em-up/`

- **URL source** : https://opengameart.org/content/beat-em-up-graphics-pack
- **Licence exacte** : champ « License(s): CC0 » sur la page ; auteur :
  « Use as you want. Give credit or don't. »
- **Fichier téléchargé** : `punchingqueen_gfx.zip` (383,3 Ko) →
  `more_packs/punching-queen-beat-em-up/beatemup.zip` + dézippé.
  Le pack contient aussi décors, HUD, écrans et hitsparks (hors périmètre corps,
  conservés tels quels). Les personnages utiles sont dans `ingame_spritesheets/`
  (`queen.png/.json` + `queen_shadow.png`, `fistbot.png/.json`).
- **Vérification Pillow** : `queen.png` 2146×75 RGBA alpha 0–255 ; `fistbot.png`
  380×58 RGBA alpha 0–255. Atlas Aseprite JSON : noms d'animations (`frameTags`)
  et durées inclus, frames non rognées — ingestion directe.
- **Queen — 74×75, 29 frames** (bbox sprite : 27–67 px de haut, médiane 62) :
  Walk 3 f. (0–2), Death 6 f. (3–8), Hit 1 f. (3), Jab 1 f. (9), Hook 1 f. (10),
  Uppercut 1 f. (11), Jump 1 f. (12), Jump_Attack 1 f. (13), Throw 1 f. (14),
  versions « +Knuckles » des mêmes poses (Walk+Knuckles 3 f., Hit/Jab/Hook/
  Uppercut/Jump/Jump_Attack +Knuckles 1 f. chacune),
  KnuckleBuster_Charge 1 f. + KnuckleBuster_Punch 1 f. (attaque spéciale),
  Win 2 f. (26–27), Win_Jump 1 f. (28).
  Couverture : walk ✓, jump ✓, punch ✓✓✓ (jab/hook/uppercut = L/M/H naturels),
  hurt ✓, KO ~ (Death 6 f.), spéciale ✓. Idle explicite ✗ (fallback : frame Walk 0),
  kick ✗, block ✗.
- **Fistbot — 76×58, 5 frames** (robot ennemi, bbox 43–54 px) :
  Walk 3 f. (0–2), Hit 1 f. (3), Jab 1 f. (4). Couverture très partielle
  (pas d'idle/jump/ko propres) mais silhouette robot massive au poing démesuré,
  très distincte — utile en rival « boss » avec fallbacks moteur.
- **Qualité à ~60 px** : Queen excellente (native ~62 px, aucun upscale nécessaire) ;
  Fistbot bon (poing géant lisible, antenne/détails fins perdus à 60 px).

## 3. The Skeleton — `skeleton/`

- **URL source** : https://opengameart.org/content/the-skeleton
- **Licence exacte** : champ « License(s): CC0 » sur la page.
- **Fichier téléchargé** : `skeleton_1.zip` (33,1 Ko) →
  `more_packs/skeleton/skeleton.zip` + dézippé sous `skeleton/skeleton/`.
- **Vérification Pillow** : 6 sheets RGBA alpha 0–255, grille horizontale
  **frame 64 px de large** confirmée visuellement (chaque cellule = 1 pose).

  | Fichier | Taille | Frames | Frame |
  |---|---|---|---|
  | `skeleton-idle.png` | 192×64 | 3 | 64×64 |
  | `skeleton-walk.png` | 512×64 | 8 | 64×64 |
  | `skeleton-attack1.png` | 512×96 | 8 | 64×96 (arc d'épée au-dessus) |
  | `skeleton-attack2.png` | 512×96 | 8 | 64×96 |
  | `skeleton-def.png` | 512×64 | 8 | 64×64 |
  | `skeleton-deth.png` | 448×64 | 7 | 64×64 |

- **Couverture canonique** : idle ✓ (3 f.), walk ✓ (8 f.), attaques épée ✓✓
  (attack1/attack2, 8 f. chacune, arc visible — servent de punch2/punch3),
  block ~ (`def` = pose de défense, 8 f.), KO ✓ (`deth`, 7 f. — le fichier est
  nommé « deth »). Jump ✗, kick ✗, hurt ✗ (fallback : def ou 1re frame death).
  Le personnage tient épée + bouclier dans les poses (silhouette armée permanente).
- **Qualité à ~60 px** : bonne. Squelette ~51 px de haut natif, crâne/bouclier
  lisibles à 60 px ; l'arc d'épée blanc des attaques peut se confondre avec un
  effet, mais la pose reste lisible.

## 4. RPG Asset Character 'Soldier' SMS — `soldier-sms/`

- **URL source** : https://opengameart.org/content/rpg-asset-character-soldier-sms
- **Licence exacte** : champ « License(s): CC0 » sur la page ; auteur :
  « Free to use as you want, no credit needed but always appreciated. »
- **Fichier téléchargé** : `SMS RPG Soldier FREE Files.zip` →
  `more_packs/soldier-sms/soldier.zip` + dézippé sous
  `SMS RPG Soldier FREE Files/`.
- **Vérification Pillow** : tout en RGBA alpha 0–255, **frame 16×24** (palette
  Master System). Chaque animation existe en 4 directions (N/E/S/W) ; seule la
  direction **EAST** (profil) sert au combat 2D. Strips horizontaux de 4 frames
  (64×24) pour idle/walk/run/climb/push-pull ; frames uniques (16×24) pour
  punch, kick, hurt, jump. + 2 avatars portrait (normal/angry) hors combat.
- **Animations direction EAST** : Idle 4 f., Walk 4 f., Run 4 f., Climb 4 f.,
  Push/Pull 4 f., Attack Punch 1 f. (dossier « or add knife » — le couteau
  s'ajoute à la pose), Attack Kick 1 f., Hit/Hurt 1 f., Jump 1 f.
- **Couverture canonique** : idle ✓, walk ✓, jump ✓ (1 f.), punch ✓ (1 f.),
  kick ✓ (1 f.), hurt ✓ (1 f.). Block ✗, KO ✗ (fallback : hurt).
- **Qualité à ~60 px** : moyenne. Source minuscule (personnage ~8×24 px dans la
  cellule) : à 60 px, upscale ×2,5 — silhouette casque/soldat reconnaissable,
  mais visage et couteau presque perdus ; à l'écran (~212 px) ce sera très
  pixelisé (×~9). À réserver à un PNJ/rival « petit soldat » ou à assumer le
  rendu 8-bit poussé. C'est le pack le plus fragile des six.

## 5. Demon, walking and fight animation (Xeno) — `demon-xeno/`

- **URL source** : https://opengameart.org/content/demon-walking-and-fight-animation
- **Licence exacte** : champ « License(s): CC0 » sur la page ; mention auteur :
  « Copyright/Attribution Notice: Free License ;) »
- **Fichier téléchargé** : `Xeno.zip` (25 Ko) → `more_packs/demon-xeno/demon.zip`
  + dézippé (`Walk/`, `Fight/`).
- **Vérification Pillow** : **frames individuels PNG 100×100 RGBA alpha 0–255** —
  le format le plus simple à ingérer, aucun découpage. Walk : 4 PNG
  (`Walk/1.png`…`4.png`) ; Fight : **16 PNG** (`Fight/0.png`…`15.png`, attention
  au tri lexical 0,1,10,11…). + 2 GIF previews (`Walk/Gif/Walking.gif`,
  `Fight/Gif/Fight.gif`). Bbox typique : 72×80 px.
- **Animations** : Walk 4 f. ; Fight 16 f. (séquence de combat en boucle :
  griffes — extension visible surtout frames 5–7, la main atteint le bord droit
  de la frame). Page : « Demon, walking and fight, 100x100 pixels ».
- **Couverture canonique** : walk ✓, attaque ~ (fight, griffes : sert de
  punch/kick selon l'usage). Idle ✗ (fallback : Walk/1 ou Fight/0 immobiles),
  jump ✗, block ✗, hurt ✗, KO ✗. C'est un corps **partiel**, pas un set complet.
- **Qualité à ~60 px** : bonne en silhouette (gros démon violet capuché, ~80 px
  natifs, lisible à 60 px), mais **amplitude d'animation faible** : les 16 frames
  de fight se ressemblent beaucoup (petits écarts de bras/griffes). À coupler
  aux transformations du moteur (squash/anticipation de LOOK.md) pour le feel.

## 6. Ninja [Animated] — `ninja-animated/`

- **URL source** : https://opengameart.org/content/ninja-animated-0
- **Licence exacte** : champ « License(s): CC0 » sur la page ; auteur :
  « By Morgan McGuire and DezrasDragons 2018, released into the public domain ».
  (Dérivé du « Ninja » de DezrasDragons, lui aussi CC0.)
- **Fichier téléchargé** : `ninja-black-32x32.png` (4 Ko) →
  `more_packs/ninja-animated/ninja-black-32x32.png`.
- **Vérification Pillow** : 224×384, mode **P avec transparence (index 0)** →
  conversion RGBA : alpha 0–255 réelle. Grille **32×32** : 7 colonnes × 12 rangées,
  **79 cellules non vides / 84**. Sprite ~12×15 px dans sa cellule.
- **Structure** (description de la page : « animated (by column) idle, run, jump,
  attack, swim, other, and climb/crawl… broken into thirds based on the weapon ») :
  - Colonnes : 0 idle, 1 run, 2 jump, 3 attack, 4 swim, 5 other, 6 climb
    (vérifié visuellement : poses horizontales en col. 4–5, corps tourné en col. 6)
  - Rangées : tiers d'arme — rangées 0–3 mains nues, 4–7 épée (katana visible),
    8–11 arc. Cellules vides : col. 2 rangées 3/7/11 (jump = 3 f./variante),
    col. 5 rangées 6/10 (« other » = 3–4 f./variante)
  - Par variante d'arme : idle 4 f., run 4 f., jump 3 f., attack 4 f.
- **Couverture canonique** : idle ✓, walk ✓ (= run, 4 f.), jump ✓ (3 f.),
  attaque ✓ (4 f., épée ou arc selon le tiers). Punch/kick/block/hurt/KO ✗.
  Corps **partiel** mais grille parfaitement régulière et documentée.
- **Qualité à ~60 px** : moyenne. Ninja noir à bandeau rouge : la silhouette
  passe à 60 px (upscale ×4 depuis les ~15 px natifs), mais les détails fins
  (lames, visage) se perdent ; très sombre, dépendant du contraste de fond.
  Différent du ninja MV (pyjama sans arme) : celui-ci est armé épée/arc.

---

## Rejetés (licence) — non téléchargés

1. **Martial Arts Guy — Sprite Animations** (Jerry Kalkhof)
   https://opengameart.org/content/martial-arts-guy-sprite-animations
   Champ licence de la page : « License(s): CC-BY-SA 3.0 ».
   **Rejeté** : CC-BY-SA (partage à l'identique) incompatible avec un usage
   commercial fermé sans copyleft. Idem pour sa version « rendered » :
   https://opengameart.org/content/sprite-animations-martial-arts-guy-rendered
   (« License(s): CC-BY-SA 3.0 »). Non téléchargés.
2. **Wrestling Pack #1** (The Philosopher, Ray/Rey + ring)
   https://opengameart.org/content/wrestling-pack-1
   Champ licence de la page : « License(s): CC-BY-SA 3.0 ».
   **Rejeté** (même raison). Non téléchargé.
3. **Chadmandoo Random Fighter** (pixelcitybros)
   https://opengameart.org/content/chadmandoo-random-fighter
   Champ licence de la page : « License(s): CC-BY 4.0 CC-BY 3.0 CC-BY-SA 4.0
   CC-BY-SA 3.0 GPL 3.0 GPL 2.0 OGA-BY 3.0 CC0 » — huit licences listées, dont
   CC-BY-SA et GPL. **Rejeté** : licence ambiguë/non exclusivement CC0,
   risque juridique inutile alors que des CC0 univoques existent. Non téléchargé.

Note CC-BY simple : **aucun pack CC-BY simple n'a été retenu ni téléchargé** ;
tous les packs installés sont CC0 explicites sur leur page.

## Licence CC0 OK mais non retenus (format / priorité)

- **Wrestling Assets** (Chasersgaming) https://opengameart.org/content/wrestling-assets
  — « License(s): CC0 ». Deux lutteurs (orange/bleu) en une planche composite
  384×366, mais frames **packées à largeurs variables** (~15–22 px, poses
  d'attaque qui débordent), sans grille régulière ni étiquettes d'animation ;
  le 2e fichier (252×190) n'est qu'un fond de ring. Découpage par composantes
  connexes possible mais fragile, et corps de ~24 px de haut. Non installé
  (égard « lutteur/gros » non couvert : Fistbot et le Démon font office de
  silhouettes massives).
- **Spritesheet of a man CC0** (Vander96) https://opengameart.org/content/spritesheet-of-a-man-cc0
  — « License(s): CC0 ». Nombreuses versions d'une même sheet (open v2…v16),
  mais mode P **sans canal alpha** : fonds damier magenta/cyan (couleurs
  dominantes de chaque version), ce qui exigerait un détourage chromatique
  risqué à l'ingestion (contrairement aux packs retenus, tous alpha réelle).
  Non installé.
- **Ninja NPC Sprite Sheet** (Superpowers Asset Packs)
  https://opengameart.org/content/ninja-npc-sprite-sheet — « License(s): CC0 ».
  Sheet 4 directions 64×112 RGBA (grille ~16×16 déductible), ninja vert chibi,
  mais rangées non étiquetées et proportions tête-bébé très éloignées du reste ;
  le Ninja [Animated] retenu est plus régulier/documenté. Non installé.
- **Fighting character template Mustermann 2 (karate)** (Puffolotti)
  https://opengameart.org/content/fighting-character-template-mustermann-2-a001aaaa001-karate
  — « License(s): CC0 ». Livré en 2 GIF seulement (« each of the 2 gifs has 997
  cels »), sans sheets PNG : extraction de frames GIF à risque d'interprétation.
  Non téléchargé.
- **An 8-bit beat-em-up character sprite sheet** (devurandom)
  https://opengameart.org/content/an-8-bit-beat-em-up-character-sprite-sheet
  — « License(s): CC0 ». GIF unique minuscule, redondant avec les packs retenus.
  Non téléchargé.

## Notes d'ingestion pour le parent

- **Prêts tels quels** : MV (garde `frameGuide.png` à côté des sheets),
  Queen/Fistbot (JSON Aseprite avec `frameTags`), Skeleton (découpage 64 px),
  Soldier EAST (strips déjà séparés), Démon (PNG individuels, tri numérique).
- **Conversion requise** : Ninja [Animated] est en mode P → convertir en RGBA
  à l'ingestion (transparence index 0 vérifiée).
- **Manquants transverses** : aucun pack retenu n'a de vraie anim « block »
  hormis MV (Guard) et Skeleton (`def` probable) ; Queen garde ses 1-frame
  attacks (jab/hook/uppercut) à habiller par anticipation/squash moteur ;
  Démon et Ninja [Animated] sont des corps partiels (fallbacks moteur
  punch→idle prévus dans LOOK.md).
- **Silhouettes obtenues** : aventurier, ninja pyjama (MV), femme (Queen),
  robot (Fistbot), squelette armé, soldat armé, démon, ninja épée/arc.
  Non couvertes : lutteur/gros humain (Wrestling Assets CC0 écarté pour
  format ; voir ci-dessus si besoin).
