# REPORT — packs sprites pixel art animés CC0 (round 2 : silhouettes manquantes)

Date : 2026-12-13. Mission : combler les silhouettes absentes du round 1
(`more_packs/REPORT.md`) pour le jeu de combat 2D mobile
(`/root/projects/clash`, voir `LOOK.md`) : 1) gros lutteur/bruiser musclé en grille
régulière avec alpha, 2) chevalier armuré/guerrier en armure, 3) femme combattante
avec de **vrais coups de pied** animés, 4) créature/bête jouable, 5) grand boss massif.

Méthode : pages OpenGameArt.org consultées une par une par curl (champ
« License(s) » relevé sur la page, citation exacte ci-dessous), téléchargement
direct des fichiers publiés sur la page (aucune inscription), dézippage dans
`art/free_assets/more_packs2/<nom-du-pack>/`, puis vérification Pillow
(tailles, mode, alpha réelle, grilles testées par occupation des cellules) —
plus, pour les cas ambigus, **preuve pixel-exacte** sheet↔GIF et contrôle visuel
des frames clés (kick, strips). Aucun code `src/` touché ; écritures uniquement
dans `more_packs2/`.

**5 packs retenus, tous CC0 explicites sur leur page. Aucun CC-BY, CC-BY-SA,
GPL ou multi-licence ambiguë téléchargé.** Les rejetés sont en fin de rapport.
**Aucun pack « grand boss massif assemblé » prêt à l'emploi n'a été trouvé en
CC0** (voir §5 et rejetés format : Pixel Bosses est en pièces détachées) —
couverture boss = échelle moteur sur les plus gros monstres du pack 5.

## Résumé

| # | Pack (dossier local) | Priorité | Source | Frame vérifiée | Canoniques présents* |
|---|---|---|---|---|---|
| 1 | `sumohulk-brawler/` | 1 bruiser | Eris, « Sprite sheet - sidescoller cycles » | 16×16 (sheet ×4 : 64×64), 36 frames | idle, walk, jump, punch, **kick** |
| 2 | `knight-nes/` | 2 chevalier armuré | Chasersgaming, RPG Knight (NES) | 16×24 strips EAST | idle, walk, run, jump, attaque épée, hurt |
| 3 | `komato-devastator4-female/` | 3 femme + vrai kick | Puffolotti, Komato Devastator 4 (Alt.) | **174×152**, grille 30×33 prouvée, 976 frames (R1 seul) | idle, walk, air, attaques debout, **adler kick**, gethit |
| 4 | `troll-ogre-animated/` | 4 créature humanoïde | Umz, Troll [Animated] Classic Hero Edit | sheet packée ~20×22/frame (pas de grille) | idle/run/attaque massue (à confirmer visuellement) |
| 5 | `71-monsters-animations/` | 4 créature/bête (+ boss par échelle) | Hensji801, 71 monsters animations | **80×80**, 12 frames/monstre × 71 | cycle idle/walk 12 f. (non étiqueté) |

\* canoniques LOOK.md : idle, walk, jump, punch (L), punch2 (M), punch3 (H),
kick, block, hurt, ko. Détail par pack ci-dessous ; « ~ » = présent mais non
borné/étiqueté dans la source.

---

## 1. SumoHulk — Brawler — Boxerman (le bruiser) — `sumohulk-brawler/`

- **URL source** : https://opengameart.org/content/sprite-sheet-sidescoller-cycles
- **Licence exacte** : champ « License(s): CC0 » sur la page ; texte de l'auteur :
  « Attribution Instructions: Not mandatory, but post a link here if you want to
  show something. »
- **Fichier téléchargé** : `SumoHulkBrawler_byEris.zip` (82 569 o, 82,6 Ko annoncés)
  → `more_packs2/sumohulk-brawler/SumoHulkBrawler_byEris.zip` (archive conservée)
  + dézippé sous `SumoHulkBrawler/`.
- **Vérification Pillow** :
  - `sumoHulk_spriteSheet.png` 96×144 **RGBA, alpha réelle 0–255** ; grille
    **16×16**, 6 col × 9 rangées, **36 cellules non vides** (rangées : 4,6,3,3,4,4,3,3,6).
    Bbox sprite dans la cellule : larg. 11–16 px, haut. 14–16 px (remplit la cellule).
  - `sumoHulk_spriteSheet_x4.png` 384×576, même motif en cellules **64×64** (×4 nearest).
  - 9 GIF animés 64×64 mode P (transparence) : Climb 4 f., Fall 3 f., Idle 4 f.,
    Jump 3 f., **Kick 3 f.**, Punch 3 f., Talking 4 f., Walk 6 f., WalkGun 6 f.
    Total **36 frames = exactement les 36 cellules non vides** de la sheet.
  - **Appariement prouvé par diff pixel (alpha, diff = 0)** GIF×4 ↔ cellules sheet :
    Idle = rangée 0, Walk = rangée 1, Punch = rangée 6, **Kick = rangée 7**
    (sa frame 0 est la stance commune partagée avec Punch), WalkGun = rangée 8
    (pistolet visible). Restent rangées 2–3 (3 f. : Jump/Fall) et 4–5 (4 f. :
    Climb/Talking) à départager visuellement à l'ingestion (comptages identiques).
- **Couverture canonique** : idle ✓ (4 f.), walk ✓ (6 f.), jump ✓ (1 des rangées
  2/3, 3 f.), punch ✓ (3 f., poing étendu frame 3), **kick ✓ (3 f., jambe
  horizontale frame 3 — vérifié visuellement)**, punch2/punch3 ~ (une seule anim
  punch, pas de variantes L/M/H), block ✗, hurt ✗, KO ✗.
- **Silhouette / lisibilité ~60 px** : gros humain massif (torse vert, short,
  cheveux noirs façon sumo/frankenstein minimal). **Réserve majeure : personnage
  frontal** (face caméra, marche/punch de face ; seul le kick passe en profil
  jambe tendue) — dans un combat de profil il fera face au spectateur, à réserver
  prototype/silhouette massive. Natif 16 px : à 60 px upscale ×3,75, bloc vert
  très lisible mais détails grossiers ; à ~212 px écran, ×13 depuis le natif
  (rendu 8-bit minimal assumé façon Soldier SMS du round 1).

## 2. RPG Character 'Knight' (NES) — le chevalier armuré — `knight-nes/`

- **URL source** : https://opengameart.org/content/rpg-character-knight-nes
- **Licence exacte** : champ « License(s): CC0 » sur la page ; notice auteur :
  « Free to use as you wish, no credit required but appreciated. :) »
- **Fichier téléchargé** : `NES Knight Free Version.zip` (88 934 o, 88,9 Ko annoncés)
  → `more_packs2/knight-nes/` + dézippé sous `NES Knight Free Version/`.
  (L'autre fichier de la page, `Knight Sprite Sheet 1 NES.zip` 11,6 Ko — sheet
  4 directions sans strips — n'a pas été pris : la version découpée le remplace.)
- **Vérification Pillow (dossier `… PNG/…`, direction EAST = profil droit)** :
  tout en **16×24 RGBA alpha réelle 0–255**, strips prêts comme le Soldier SMS
  du round 1 (même auteur/système) :
  Idle strip 64×24 (4 f.), Walk 64×24 (4 f.), Run 64×24 (4 f.), Climb 64×24 (4 f.),
  Push 64×24 (4 f.), Attack strip 96×24 (**6 cellules** malgré le nom « strip4 »,
  l'arc d'épée déborde frame 3–4), Single Attack 16×24 (1 f.), Hit 16×24 (1 f.),
  Jump 16×24 (1 f.) + avatar. Bbox sprite typique ~10×21 px (Hit : (3,2)–(13,23)).
  ⚠ Les doublons `… BMP/` ont une alpha opaque (255,255 mesuré) : **n'utiliser
  que les versions PNG**.
- **Animations décrites sur la page** : « Idle, Walk, Run, Push, Attack,
  Hit/Hurt (16x24 pixels) », 4 directions — le zip ajoute les strips
  Run/Climb/Jump observés ci-dessus. Contrôle visuel EAST : chevalier gris
  armuré de profil, heaume, épée + large arc de slash blanc sur l'attaque.
- **Couverture canonique** : idle ✓ (4 f.), walk ✓ (4 f.), jump ✓ (1 f.),
  punch ✓~ (attaque épée 6 cellules ; sert de punch/punch2, pas de coup de poing
  nu), punch3 ~ (même séquence), kick ✗, block ✗ (Push ≠ garde), hurt ✓ (1 f.),
  KO ✗ (fallback hurt).
- **Lisibilité ~60 px** : moyenne-faible. Source minuscule (~10×21 px) : à 60 px
  upscale ×2,5, silhouette heaume/épée reconnaissable et arc d'attaque très
  visible ; visage et finitions perdus. À ~212 px écran ce sera très pixelisé
  (×~10) — assumer le rendu NES 16×24, cohérent avec le Soldier SMS déjà installé.
  Redondance d'échelle/auteur avec ce dernier, mais silhouette distincte
  (armure complète + épée vs soldat au couteau).

## 3. Complete Komato Devastator 4 (Alt.) — femme au VRAI kick — `komato-devastator4-female/`

- **URL source** : https://opengameart.org/content/complete-komato-devastator-4-for-platformers-or-fighting-games-alt
- **Licence exacte** : champ « License(s): CC0 » sur la page (pas de notice
  d'attribution séparée). Citations de la page :
  « This is a fit female komato devastator of average height, wearing a classic
  helmet » ; sections R/L1 documentées :
  « 245-370 Idle and communication · 371-410 standing attacks · 411-457 pistol
  ground · 458-481 rifle throw · **483-506 adler kick** · 507-528 rifle grab ·
  529-620 walk · 621-689 gethit · 690-721 crouch actions · 722-797 Air actions ·
  798-852 pistol air… »
  ⚠ **Contradiction relevée sur la même page** : copier-coller résiduel
  « As said above this is a huge male… » plus loin. Retenir la description
  initiale (femme, casque classique) ; visuellement la silhouette casquée est
  androgyne — à valider par le parent si le genre affiché compte.
- **Fichiers téléchargés (R1 seul = facing right, hands-free)** :
  `R1-Spritesheet.png` (1 700 836 o) + `R1-Sequence.gif` (1 934 585 o)
  → `more_packs2/komato-devastator4-female/`. Les sets L1 (miroir), R2/L2
  (avec gun) et R3/L3 (hatchet) de la même page n'ont **pas** été téléchargés :
  le moteur miroite, et le set mains libres est celui du kick.
- **Vérification Pillow — grille prouvée, pas supposée** :
  - GIF : 174×152, mode P avec transparence, **976 frames**.
  - Sheet : 5220×5016, mode P alpha 0–255. **5220/174 = 30 colonnes,
    5016/152 = 33 rangées → 990 cellules, dont 976 non vides = exactement les
    976 frames du GIF.**
  - **Diff pixel RGBA sheet↔GIF = 0,0** (cellule rangée-major, 30 colonnes vs
    frame GIF du même index) aux indices testés 0, 245, 371, **483**, 500, 529,
    621, 975 : le mapping index → cellule est donc certain à l'ingestion.
  - **Kick vérifié doublement** : frames 483–506 (24 cels « adler kick »),
    bbox max larg. **103 px** (vs idle max 78, walk max 77 sur échantillons) et
    inspection visuelle : jambe tendue horizontale à droite sur les frames
    centrales — vrai coup de pied, pas une marche.
  - Sprite natif : ~80 px de haut dans la cellule 174×152 (idle échantillons
    bbox 61–78 × 80–82).
- **Couverture canonique (R1 hands-free)** : idle ✓ (segment 245–370, large :
  sous-cycle respiration à choisir dans le segment à l'ingestion), walk ✓
  (529–620), jump ~ (pas de segment « jump » isolé : puiser dans « Air actions »
  722–797), punch ✓ (standing attacks 371–410), punch2/punch3 ~ (plusieurs
  attaques debout dans le segment, à trier), **kick ✓✓ (483–506, 24 cels)**,
  block ~ (page annonce des « guards » sans segment borné dans la liste R1 :
  à repérer visuellement), hurt ✓ (gethit 621–689), KO ✗ (aucun segment death).
- **Lisibilité ~60 px** : bonne. Natif ~80 px de haut → réduction ~0,75× à 60 px,
  silhouette casque/plume verte + armure nette ; détails fins (équipement dorsal,
  pixels résiduels que l'auteur signale sur ses sets : « mistakes i overlooked
  and redundant cels ») à nettoyer au tri. Style pré-rendu pixel alien type Iji,
  plus « réaliste » que les templates 16–32 px des autres packs : cohérence
  visuelle avec le reste à juger à l'ingestion. Coût : 976 cels livrés pour
  ~8 animations utiles (tri indispensable), 3,5 Mo locaux sheet+GIF.

## 4. Troll [Animated] — Classic Hero Edit — `troll-ogre-animated/`

- **URL source** : https://opengameart.org/content/troll-animated-classic-hero-edit
- **Licence exacte** : champ « License(s): CC0 » sur la page ; notice auteur :
  « Public Domain, Umz Games if you want » ; « Based on [Classic Hero] ».
- **Fichier téléchargé** : `Ogre-All.png` (7 427 o, 7,4 Ko annoncés)
  → `more_packs2/troll-ogre-animated/Ogre-All.png`. (`Ogre-Sheet.psd`
  83,4 Ko de la même page non téléchargé : source retouchable, pas un sprite prêt.)
- **Vérification Pillow** : 247×181 **RGBA alpha réelle 0–255**, bbox alpha
  (10,3)–(242,176). **Pas de grille régulière divisible** : sheet packée de
  frames rognées séparées par des gouttières transparentes — 6 bandes colonnes
  (départs x = 10, 51, 90, 130, 171, 212 ; encre larg. 19–30 px) × 6 bandes
  rangées (départs y = 3, 33, 64, 93, 123, 154 ; encre haut. 22–23 px),
  soit ~24 sprites lisibles (rangées : 5, 6, 6, 5, 1, 1 en lecture visuelle),
  sprite ~20–26 × ~22 px.
- **Animations** : aucun label de rangée sur la page ; les previews nommées
  (`Ogre-Attack.gif`, `Ogre-Idle-Run.gif`, `Ogre-Swim.gif`) et un commentaire
  (« the 'hit' sprite ») confirment idle/run, attaque et hit présents quelque
  part dans la sheet. Lecture visuelle : troll vert trapu à massue brune
  (coup de massue bas-droit en rangée 3), poses horizontales façons swim,
  petit sprite isolé en rangée 3 col. 5 (hit probable). **À confirmer frame par
  frame à l'ingestion** (segmentation par gouttières : découper aux milieux des
  bandes ci-dessus).
- **Couverture canonique (prudente)** : idle ~, walk/run ~, jump ~ (poses
  décollées), punch ~ (massue, pas poing), punch2/punch3 ✗, kick ✗, block ✗,
  hurt ~ (petit sprite isolé), KO ✗.
- **Lisibilité ~60 px** : moyenne. Natif ~22 px de haut (upscale ×2,7 à 60 px) :
  silhouette massue/gros corps lue, yeux/visage perdus en partie. Même famille
  de gabarit que le Ninja 32 px déjà installé (Classic Hero) — échelle cohérente.

## 5. 71 Monsters Animations — bibliothèque de créatures — `71-monsters-animations/`

- **URL source** : https://opengameart.org/content/71-monsters-animations
- **Licence exacte** : champ « License(s): CC0 » sur la page ; texte auteur :
  « Here are 71 monster animations I created for my game project, which was
  canceled. I am making all of them available for free. »
- **Fichier téléchargé** : `animations.zip` (299 888 o, 299,9 Ko annoncés)
  → `more_packs2/71-monsters-animations/animations.zip` (conservé) + dézippé :
  71 PNG sous `Animations/Animations/<Nom>.png`.
- **Vérification Pillow** : **71/71 PNG 320×320 RGBA alpha réelle 0–255**.
  Grille prouvée par occupation : frame **80×80**, 4 col × 3 rangées =
  **12 frames par monstre** (rangée 4 vide : bbox alpha max y ≈ 228 < 240 sur
  échantillons ; cellules 80×80 non vides = exactement 12 pour les 71 monstres ;
  le test 40×40 donne 48 = 12×4 sous-cellules, cohérent). Plus gros sprites
  (max larg.×haut. sur frames) : Auroradream 62×63, Cloudlady 64×61,
  Snowdrifter 63×60, Palmor 60×58, Frostbuck 57×61, Chamelord 53×61,
  Tyraskull 59×53, Mechamane 49×63.
- **Animations** : **aucun label** (ni par frame, ni par rangée ; un seul PNG
  par monstre). Inspection visuelle (Tyraskull, Armorgoblin) : série de
  12 frames de **profil droit**, variations jambes/tête = cycle locomotion/idle
  présumé ; pas de frame d'attaque/hurt distincte repérée sur les échantillons.
- **Couverture canonique** : idle ~ et walk ~ (même cycle 12 f. non séparé),
  jump ✗, punch ✗, punch2/punch3 ✗, kick ✗, block ✗, hurt ✗, KO ✗
  (fallbacks moteur ; aucune attaque propre identifiable sans tri visuel des
  71 sujets, frame par frame).
- **Lisibilité ~60 px** : **la meilleure du lot**. Sprite natif 50–64 px dans
  frame 80 → quasi 1:1 à 60 px, silhouettes de créatures très distinctes
  (dinosaure-squelette Tyraskull, gobelin armuré Armorgoblin vus visuellement,
  71 designs au total). **Rôle boss** : aucun géant natif (max 64 px) ; les
  candidats « massif » sont Auroradream/Cloudlady/Snowdrifter/Tyraskull, à
  grossir par le facteur d'échelle du moteur (pose.ts) plutôt que par un pack dédié.
- **Ingestion** : découpage 80×80 (4×3) trivial ; choisir 1–3 monstres, trier
  idle/walk visuellement dans les 12 frames ; le reste du pack (68 PNG) sert de
  bibliothèque de silhouettes pour rivaux/PNJ.

---

## Rejetés (licence) — non téléchargés

Mission « CC0/domaine public **uniquement** » : rejetés CC-BY (même simple),
CC-BY-SA, GPL et multi-licences ambiguës, vérifiés dans le champ
« License(s) » de chaque page :

1. **Wrestling Pack #1** (LUNARSIGNALS, lutteurs Ray/Rey) —
   https://opengameart.org/content/wrestling-pack-1 —
   « License(s): CC-BY-SA 3.0 ». Rejeté : copyleft SA.
2. **Star - Fighter 2** (femme combattante, Mandi Paugh) —
   https://opengameart.org/content/star-fighter-2 —
   licences listées « GPL 2.0, GPL 3.0, CC-BY 3.0, CC-BY-SA 3.0 ». Rejeté :
   GPL/SA, ambigu.
3. **Animated Orc & Goblin 16Bit** (Deco) —
   https://opengameart.org/content/animated-orc-goblin-16bit —
   « License(s): CC-BY-SA 4.0, GPL 3.0 ». Rejeté.
4. **4 Direction Animated Warrior** (Calciumtrice, guerrier 4-dir. avec idle/
   move/attack/death) — https://opengameart.org/content/4-direction-animated-warrior —
   « License(s): CC-BY 4.0 ». Rejeté (pas CC0).
5. **Animated Warrior** et **Animated Goblins** (Calciumtrice) —
   https://opengameart.org/content/animated-warrior ,
   https://opengameart.org/content/animated-goblins —
   « usable under Creative Commons Attribution 3.0 license ». Rejetés (CC-BY).
6. **Golem animations** (irmirx, golem de pierre — candidat boss séduisant) —
   https://opengameart.org/content/golem-animations — « License(s): CC-BY 3.0 ».
   Rejeté (CC-BY).
7. **Trolls** (AntumDeluge, d'après Muscleman/Ogre de Tuomo Untinen) —
   https://opengameart.org/content/trolls-0 — CC-BY 3.0 (et idle/walk seuls).
   Rejeté.
8. **Woman Warrior 2D Sprite** (CraftPix) —
   https://opengameart.org/content/woman-warrior-2d-sprite — « OGA-BY 3.0 ».
   Rejeté (pas CC0).
9. **Female Warrior** (Moonlighthiker) —
   https://opengameart.org/content/female-warrior — « CC-BY-SA 4.0 ». Rejeté.
10. **Pixel Art Bosses** (Admurin — idle/move/attack A/B/hurt détaillés,
    128×128, excellents sur le papier) —
    https://opengameart.org/content/pixel-art-bosses — « License(s): CC-BY 4.0 ».
    Rejeté (pas CC0) : c'est le pack boss que la mission aurait voulu, mais sa
    licence l'exclut.
11. **Boss Lobster** (Spring Spring) —
    https://opengameart.org/content/boss-lobster — licences multiples listées
    dont « CC-BY-SA 4.0, CC-BY-SA 3.0 » à côté du CC0. Rejeté : ambigu.

## Rejetés (format CC0) — les CC0 non retenus et pourquoi

**Téléchargés, vérifiés Pillow + visuellement, puis retirés du projet :**

- **Blue Knight with Animations** (GreatDog_ARt) —
  https://opengameart.org/content/blue-knight-with-animations — « License(s): CC0 ».
  Couverture tentante et supérieure à l'annonce page (dossiers réels : Idle loop
  2 f., Walk loop 4 f., **Jump 5 f.**, **Shield Block 10 f.**, Underhand Attack
  5 f., Upperhand Attack 6 f., Die 7 f. ; frames **943×900 RGBA**, bbox idle
  535×489). **Rejeté format** : personnage **100 % frontal** (toutes animations
  face caméra, épée/bouclier de face) et dessin **vectoriel lisse** non pixel —
  incompatible avec le combat de profil pixel art de LOOK.md. Copie locale
  supprimée.
- **Pixel Bosses. Yes!** (Monster Logix Studio) —
  https://opengameart.org/content/pixel-bosses-yes — « License(s): CC0 ».
  `Bosses.png` 640×400 RGBA vérifié. **Rejeté format** : seuls l'escargot à catapulte
  (8 frames assemblées, haut-gauche) est livré en frames prêtes ; dragon+chevalier
  et lézard sont **explosés en pièces détachées éparses** (ailes, corps, têtes
  séparés, l'auteur invitant à réassembler : « attach it to your own creatures »)
  + pastilles palette. Pas d'animation assemblée réutilisable telle quelle. Copie
  supprimée.
- **Classic Knight [Animated]** (Disthron) —
  https://opengameart.org/content/classic-knight-animated — « License(s): CC0 ».
  `Ye_Oldy_Knight_Guy.png` 175×141 RGBA vérifié : chevalier de profil à plume,
  épée/bouclier, visuellement séduisant. **Non retenu** : sheet packée rognée
  sans grille ni labels (rangées non bornées), même famille/template que le
  Troll déjà retenu ; le Knight NES (pack 2) offre des strips réguliers
  étiquetés. Copie locale supprimée.

**Non téléchargés (licence CC0 vérifiée sur la page, rejet format/taille) :**

- **Knight 2D Platformer Sprites [48x48]** (Kthulhu1947) —
  https://opengameart.org/content/knight-2d-platformer-sprites-48x48 — CC0.
  Testé hors projet (zip 4,3 Ko) : Stand 1 f., Walk 192×48 (4 f.), Jump, Fall,
  Attack, PitDeath en 48×48 RGBA — mais personnage **frontal en habits violets
  sans armure ni heaume** : silhouette « chevalier » absente. Non installé.
- **Knight and knight animation** (ChiliGames) —
  https://opengameart.org/content/knight-and-knight-animation — CC0, anims
  Running/attack/dead/idle/jump/defend/casting annoncées. **Non téléchargé** :
  fichier unique **Knights.zip 105,2 Mo** (EPS/Ai/PSD + sheets « rather big in
  size so might have trouble opening it » selon l'auteur) — disproportionné
  pour l'ingestion mobile.
- **RPG Character (Knight)** (3DPyramid) —
  https://opengameart.org/content/rpg-character-knight — CC0, « Attack Death
  Hit Idle Run ». **Non téléchargé** : zip 24,6 Mo, seule preview publique =
  image promo frontale chibi ; orientation/frame des animations invérifiables
  sans le gros téléchargement.
- **Dark Knight 2D Character Sprites** (comphonia) —
  https://opengameart.org/content/dark-knight-2d-character-sprites — CC0,
  37 animations listées (dont Kick/Block). **Non téléchargé** : rendu 3D
  réaliste texturé (« rendered from 3d models »), zip 29,1 Mo — style et taille
  incompatibles avec les templates pixel du projet.
- **Tasen soldier/commander Maeja for fighting games** (Puffolotti, femme) —
  https://opengameart.org/content/tasen-soldiercommander-maeja-for-fighting-games —
  CC0 ; page : deuxième style « includes several bare handed punches and kicks »,
  2886 cels, sheets 8-bits 1,0/1,6 Mo. **Non téléchargé** : **aucun mapping
  frame→animation** (un commentateur de la page demande exactement ça) —
  ingestion aveugle ; le pack 3 retenu a les plages documentées + preuve de grille.
- **Generic woman / Alien ninja (femme) / Tasen soldiers MK (femelle)**
  (Puffolotti) — CC0, GIF uniquement (561 à ~2900 cels en GIF séquence).
  **Non téléchargés** : même motif que le rejet Mustermann du round 1
  (extraction de frames GIF sans sheets PNG ni bornes).
- **50+ Monsters Pack 2D** (isaiah658) —
  https://opengameart.org/content/50-monsters-pack-2d — CC0. **Non téléchargé** :
  sprites **statiques** front/back 64×64 (+ palette alternative), pas de frames
  d'animation — le pack 5 retenu couvre les créatures animées.
- **Skeleton Knight** (sonild) — https://opengameart.org/content/skeleton-knight —
  CC0, zip 19,2 Mo. **Non téléchargé** : silhouette squelette armé déjà couverte
  par « The Skeleton » du round 1.

## Notes d'ingestion pour le parent

- **Prêts presque tels quels** : Knight NES (strips EAST PNG 16×24, ignorer les
  BMP opaques), 71 Monsters (frames 80×80 4×3, choisir le sujet), SumoHulk
  (grille 16×16 ou ×4 64×64 ; lignes Idle/Walk/Punch/Kick/WalkGun prouvées par
  diff pixel, Jump/Fall et Climb/Talking à départager visuellement).
- **Komato Dev4 (pack 3)** : grille row-major 30 colonnes **prouvée pixel-exacte**
  (index GIF = index cellule). Ingestion = découper les segments documentés
  (idle 245–370 à sous-choisir, attaques 371–410, **kick 483–506**, walk 529–620,
  gethit 621–689, air 722–797), ignorer le reste des 976 cels, miroir moteur pour
  la gauche (set L1 non téléchargé volontairement). Points d'attention : page
  source contradictoire sur le genre (« fit female » vs « huge male » en
  copier-coller), style pré-rendu différent des templates pixel, cels redondants
  signalés par l'auteur.
- **Troll (pack 4)** : segmentation manuelle par gouttières (bandes x/y listées
  au §4), labels d'animation à établir visuellement — pack le plus fragile des
  cinq, comme le Soldier SMS l'était au round 1.
- **Manquants transverses après ce round** : aucun pack retenu n'offre de
  **block** natif borné (le « Shield Block » du Blue Knight rejeté était le seul
  block explicite trouvé en CC0 — frontal), ni de **KO** animé étiqueté, ni de
  variantes punch L/M/H séparées (à fabriquer par anticipation/squash moteur,
  cf. LOOK.md). La **femme** reste couverte par Queen/MV (round 1, sans kick) +
  Komato Dev4 (kick prouvé, silhouette casquée androgyne). Le **boss massif
  dédié** reste sans pack assemblé CC0 : candidats = plus gros monstres du
  pack 5 grossis par échelle moteur.
- **Inventaire local** : 5 dossiers, ~4,6 Mo au total
  (`71-monsters-animations` 608 Ko, `knight-nes` 300 Ko, `komato-devastator4-female`
  3 550 Ko, `sumohulk-brawler` 158 Ko, `troll-ogre-animated` 7 Ko — archives
  d'origine conservées dans chaque dossier quand la source en fournit une).
  Aucune autre écriture dans le projet.
