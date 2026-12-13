# GameCombat — Les Prétendants du Résarat

Jeu de combat 2D « anime fighter » (références de genre : BlazBlue × Dragon Ball FighterZ — mécaniques originales, aucun asset des jeux cités), pensé pour le tactile et testable dans le navigateur du téléphone.

Pixel art animé frame par frame : 13 Prétendants sélectionnables (corps CC0 recolorés par palette, signatures de coups par personnage), assists appelables, supers à jauge, 15 arènes en rotation, musiques CC0 bouclées + SFX synthétisés.

## Lancer

```bash
npm install
npm run dev
```

Puis ouvrir **http://127.0.0.1:5173** (paysage).

Build de production : `npm run build` → `dist/`. Tests moteur : `npx tsx scripts/simtest.ts` et `npx tsx scripts/simtest_all.ts` (13 matchs IA complets).

## Contrôles

Tactile (téléphone) :

- **Joystick flottant** à gauche ; **double tap** gauche/droite : dash (au sol et en l'air).
- **L / M / H / S** : light, medium, heavy, spécial. Marteler L : auto-combo.
- **↓ + L/M/H** : coups accroupis. **A** (bouton doré) : appeler l'assist. **S avec jauge pleine** : super.

Clavier (test PC) : flèches/WASD déplacement, J/K/L light/medium/heavy, I spécial.

## Ce qui est implémenté

- Simulation **déterministe à pas fixe 60 Hz** (`src/game/sim.ts`, sans DOM).
- Frame data par personnage dérivée de son archétype (`src/game/movesets.ts` + réglages individuels), annulations L→M→H→S, auto-combo L.
- Spéciales signature : téléport fumée (Maï), éclair rapide (Zéphyr), dash-chaîne (Dramane), projection (Oni), contre (Directeur), projectiles variés/arcs.
- **Assists** : choix d'un partenaire par joueur en sélection, appel (projectile/dash/plongeon), cooldown, IA qui les utilise.
- **Supers** à jauge (S quand pleine), coups accroupis, air-dash, counter-hit (+25 %), wall splat.
- **Best-of-3 rounds**, hitstop, screenshake, slow-mo KO, caméra zoom + suivi vertical, premier plan 2.5D défilant.
- HUD : barres de vie (jauge super incrustée), timer + score de rounds, compteur de combos, voyant assist.
- IA différenciée par archétype (distance préférée, garde, dash, accroupis, supers).
- 15 thèmes de décor (photos de l'utilisateur, ville parallaxe, dojo, montagne, scènes SpritePilot…), 3 boucles musicales CC0 + chiptune synthétisée de secours.
- Pipeline d'assets : `scripts/build_characters.py` (templates CC0 → frames recolorées par palette), `scripts/video_sprites.py` (analyse vidéos → sprites).
- Écran de sélection (illustrations + stats), écran VS, bouton pause, mode debug HITBOX.

## Architecture

```
src/
  core/     input.ts (entrées, buffer, double-tap), audio.ts (SFX + musique)
  game/     types.ts, data.ts (frame data de base), sim.ts (moteur), ai.ts, roster.ts (13 persos), movesets.ts (profils + réglages), portraits.ts
  render/   pose.ts (sprites animés + transforms), stage.ts (15 décors), fx.ts (particules/projectiles), hud.ts
  main.ts   boucle, caméra, tactile, sélection, VS
public/     art/ (frames des personnages, portraits), stages/, music/, fx/
art/        sources (illustrations de l'utilisateur, vidéos) — les packs bruts CC0 sont dans art/free_assets/ (non versionné, voir docs/reports/)
docs/reports/  provenance et licences des packs d'assets utilisés
scripts/    build_characters.py, video_sprites.py, media_import.py, simtest*.ts
```

## Crédits et licences

Voir `CREDITS.md` (templates CC0, décors, musiques) et `docs/reports/`. Les illustrations des Prétendants sont celles de l'auteur du projet. Aucun asset de jeu commercial n'est utilisé.

## Clés API

Ne jamais commiter `.env` (voir `.env.example` si présent / `CREDITS.md`) : les clés restent locales, hors de `public/` (jamais servies au navigateur).
