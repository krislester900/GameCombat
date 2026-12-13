# Crédits assets — Les Prétendants du Résarat

## Art original du projet
- Illustrations des 13 Prétendants (sélection, portraits) : art fourni par l'utilisateur du projet.
- Sprites fixes `public/art/pretendants/pixel/` : générés depuis ces illustrations (pipeline du projet).
- Décors photo `public/stages/scene1.jpg`, `scene2.jpg`, `scene3.jpg` : images fournies par l'utilisateur.

## Templates de personnages animés (tous CC0 — recolorés par palette, découpés et normalisés par `scripts/build_characters.py`)
- **Boxer** (`art/free_assets/boxer/`) : pack « Boxer Game Sprite » CC0 (idle/marche/jab/uppercut/garde/hurt/KO).
- **Streets of Fight** (Brawler Girl, Enemy Punk) : Luis Zuno (@ansimuz), licence CC0 / fichier `public-license.txt` du pack (usage personnel et commercial, modification autorisée). Page : https://opengameart.org/content/streets-of-fight
- **MV Platformer Male 32x64** (aventurier + ninja, full composites) : MoikMellah, CC0 — « License is CC0 - do as you wish ». https://opengameart.org/content/mv-platformer-male-32x64
- **Beat em Up Graphics Pack** (Queen, Queen+Knuckles, hitsparks, explosion, stage_bg/fg) : Chewbatrij, CC0 — « Use as you want ». https://opengameart.org/content/beat-em-up-graphics-pack
- **The Skeleton** : khaledpng, CC0. https://opengameart.org/content/the-skeleton
- **Demon, walking and fight animation (Xeno)** : z11z11, CC0. https://opengameart.org/content/demon-walking-and-fight-animation
- **RPG Asset Character 'Soldier' SMS** : Chasersgaming, CC0. https://opengameart.org/content/rpg-asset-character-soldier-sms
- **Ninja [Animated]** : Morgan McGuire / DezrasDragons, domaine public (CC0). https://opengameart.org/content/ninja-animated-0
- **Komato 8-bit** (`komato_8bits.png`, segmentation par bandes) : CC0 — template Zama (idle/jump/kick/KO haute confiance).
- **Complete Komato Devastator 4 (Alt.)** (femme casquée, grille 174x152 prouvée, segment « adler kick ») : Puffolotti, CC0 — template Tao. https://opengameart.org/content/complete-komato-devastator-4-for-platformers-or-fighting-games-alt

Licence détaillée et preuves par pack : `art/free_assets/more_packs/REPORT.md` et `more_packs2/REPORT.md` ; segmentation Komato : `art/free_assets/komato_extracted/REPORT.md`.

## Décors
- **City Parallax pixel art** (4 couches 240x135) : CC0. https://opengameart.org/content/city-parallax-pixel-art
- **Queen stage_bg / stage_fg** : pack Beat em Up ci-dessus (CC0).
- **Dojo Stage** (plat 480x270), **Mountain Dusk version B** (6 couches), **SpritePilot Backgrounds** (6 scènes en couches parallaxe) : CC0 — YPalmer, Luis Zuno (ansimuz), SpritePilot.
- **Hormelz Melee Character** (arts martiaux complets, grille 126x132 prouvée), **8 Directional Girl / Mari** (Styloo, vrai kick mesuré), **Iron Knight bleu désarmé** (8/8 animations) : CC0 via itch.io (Hormelz / Styloo).
- **Angry Guy** (PNG individuels nommés, ~100 px) : Nemezes, CC0 — https://opengameart.org/content/angry-guy
- **MV Platformer Female** (6 tenues, même gabarit que MV Male) : MoikMellah, CC0.
- **71 monsters animations** (Hensji801, CC0) : 3 monstres retenus en réserve locale (Frostbuck, Mechamane, Chamelord), non intégrés au roster (cycles sans animations de combat étiquetées).
- Décors procéduraux (ciel/city/dojo/peinture canvas) : générés par le code du projet (`src/render/stage.ts`).

## Musique (boucles CC0, `public/music/`)
- `8BitBattleLoop_0.ogg` : « 8-Bit Battle Loop », CC0. https://opengameart.org/content/8-bit-battle-loop
- `battle_music_01-loop.ogg` : « Chiptune Battle Music », CC0. https://opengameart.org/content/chiptune-battle-music
- `fighting_theme.ogg` : « RPG Battle Theme II (Fighting is not an option) », CC0. https://opengameart.org/content/rpg-battle-theme-ii
- Musique chiptune synthétisée de secours : générée par le code (`src/core/audio.ts`).

## Notes
- Aucun asset BlazBlue, Dragon Ball ou autre jeu commercial n'est utilisé (les captures modèles fournies par l'utilisateur servent uniquement de référence de qualité).
- Sans-Nom et Oni portent la mention « DESIGN À REMPLACER » tant que leur design emprunté n'est pas remplacé.
