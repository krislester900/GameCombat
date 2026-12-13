# LOOK.md — verrouillé (direction validée par l'utilisateur : pixel art en combat)

- **Style combat** : sprites pixel art animés frame par frame, `imageSmoothingEnabled=false`, contours nets.
- **Sélection/menus** : illustrations complètes de l'utilisateur (non découpées), vignettes adaptées.
- **Corps animés** : templates CC0 (Boxer, Streets of Fight, packs additionnels vérifiés CC0) — normalisés par ingestion :
  - hauteur personnage (bbox alpha union du set) ramenée à une même hauteur interne pour tous les templates ;
  - ancrage pieds en bas de frame, padding latéral pour les coups étendus ;
  - **recoloration palette** : luminance source préservée, teintes vêtements remplacées par la palette du Prétendant (main/mainDark), peau et cheveux adaptés (skin/hair), accent = couleur du Sceau.
- **Anims canoniques requises** : idle, walk, jump, punch (L), punch2 (M), punch3 (H/uppercut), kick, block, hurt, ko. Fallbacks moteur : anim manquante → punch → idle.
- **Feel** : anticipation/squash par transformation sur les frames, hit-stop sur impact, caméra shake + léger zoom sur gros coups, ralenti KO, afterimages sur dash/téléport, particules d'impact aux couleurs du personnage, compteur de combo, dégâts flottants.
- **Décors** : images de scènes de l'utilisateur + décors peints canvas (parallaxe), jamais un aplat unique.
- **Audio** : chiptune procédural + SFX synthétisés par action (aucun asset audio tiers sans licence vérifiée).
- **Échelle** : personnages dessinés ~212 px de haut à l'écran (réglable en un chiffre dans pose.ts).
