import type { Btn } from '../core/input';

export type { Btn };

export type HitData = {
  damage: number;
  /** frames d'étourdissement encaissés */
  hitstun: number;
  blockstun: number;
  /** frames de gel global (game feel) */
  hitstop: number;
  /** vélocité horizontale appliquée à la victime (px/frame) */
  push: number;
  /** vélocité verticale vers le haut (px/frame), 0 = pas de lancer */
  launch: number;
  /** part des dégâts qui passe en garde (0 = aucun chip) */
  chip?: number;
};

export type MoveKind = 'punch' | 'kick' | 'special' | 'air';

export type Move = {
  id: Btn | 'jH' | `c${Btn}`;
  label: string;
  startup: number;
  active: number;
  recovery: number;
  /** utilisable en l'air */
  air: boolean;
  /** attaques dans lesquelles on peut annuler si le coup a touché */
  cancel: Btn[];
  /** [x, y, largeur, hauteur] relatif aux pieds, tourné vers la droite, y négatif = vers le haut */
  box: [number, number, number, number];
  hit: HitData;
  /** pas en avant pendant le startup */
  step?: number;
  stepFrames?: number;
  /** tire un projectile au lieu d'avoir une hitbox */
  projectile?: boolean;
  kind: MoveKind;
};

export type Palette = {
  main: string;
  mainDark: string;
  skin: string;
  hair: string;
  accent: string;
  glow: string;
};

export type FxKind = 'hit' | 'block' | 'whoosh' | 'dash' | 'land' | 'blast' | 'ko' | 'summon' | 'step' | 'counter';

export type FxEvent = {
  kind: FxKind;
  /** coordonnées monde absolues (px canvas) */
  x: number;
  y: number;
  dir: number;
  power: number;
  text?: string;
  /** couleur du personnage auteur de l'événement (particules assorties) */
  color?: string;
};
