# CLASH — vertical slice

Prototype de jeu de combat 2D « anime fighter » (références : BlazBlue × Dragon Ball FighterZ),
pensé pour le tactile et testable directement dans le navigateur du téléphone.

Aucun asset externe : personnages, décor, FX et sons sont générés par le code.
L'objectif de cette tranche verticale est de valider **le moteur et le game feel**, pas l'art.

## Lancer

```bash
npm install
npm run dev
```

Puis ouvrir **http://127.0.0.1:5173** (paysage).

Build de production : `npm run build` → `dist/`.

## Contrôles

Tactile (téléphone) :

- **Joystick flottant** : poser le pouce n'importe où dans la moitié gauche.
- **Double tap** gauche/droite : dash.
- **L / M / H / S** : light, medium, heavy, spécial (projectile).

Clavier (test PC) :

| Action | Touche |
| --- | --- |
| Déplacement | flèches ou WASD |
| Light / Medium / Heavy | J / K / L |
| Spécial | I |

## Ce qui est déjà implémenté

- Simulation **déterministe à pas fixe 60 Hz** (séparée du rendu).
- Machine à états : idle, marche, accroupi, saut, dash, attaque, hitstun, blockstun, KO.
- **Frame data** complète (startup / active / recovery) dans `src/game/data.ts`.
- Buffer d'entrée (9 frames), annulations (cancels) L→M→H→S si le coup touche.
- Hitboxes / hurtboxes, dégâts avec **combo scaling**, chip damage, projection.
- **Hitstop**, screenshake, afterimages, particules, flash, chiffres de dégâts.
- Garde haute et accroupie, lancers, projectiles.
- Caméra dynamique (zoom selon la distance, clamp à la scène).
- Décor procédural en 3 couches de parallaxe + pétales + lune.
- HUD avec barres de vie à retard, timer, compteur de combos, annonces ROUND/FIGHT/K.O.
- IA d'entraînement (approche, garde, saut, attaques).
- SFX synthétisés (WebAudio), zéro fichier.
- Mode debug : bouton **HITBOX** en bas de l'écran.

## Architecture

```
src/
  core/
    input.ts      entrées + buffer + double-tap dash (clavier / tactile / IA)
    audio.ts      SFX synthétisés
  game/
    types.ts      types partagés (Move, HitData, Palette...)
    data.ts       FRAME DATA, palettes, tuning global  <- on tune ici
    sim.ts        moteur de combat (aucune dépendance au DOM)
    ai.ts         adversaire d'entraînement
  render/
    pose.ts       squelette 2D procédural + afterimages
    stage.ts      décor en parallaxe bakée
    fx.ts         particules, sparks, projectiles
    hud.ts        interface de combat
  main.ts         boucle, caméra, contrôles tactiles, overlays
```

`sim.ts` ne touche jamais au canvas : il peut être porté tel quel vers Godot
(GDScript/C#) ou réutilisé pour un mode online à rollback plus tard.

## Régler le jeu

Tout est centralisé dans `src/game/data.ts` :

- `MOVES` : vitesse, portée, dégâts, hitstun, knockback de chaque attaque.
- `TUNING` : vitesse de marche, gravité, saut, durée de round, PV.

Changer une valeur ici suffit à modifier le gameplay, sans toucher au moteur.

## Prochaines étapes

1. Brancher un vrai personnage (dessin ou rig) à la place des silhouettes.
2. Décor du jeu (tes images découpées en calques) à la place du décor procédural.
3. 2e personnage + sélection.
4. Supers avec jauge de tension, garde basse différenciée, throws.
5. Menus, pause, réglages son.
6. Packaging APK (Capacitor) puis, si besoin, portage Godot.
