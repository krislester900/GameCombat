import type { Btn, Move, Palette } from './types';

/**
 * FRAME DATA — le cœur du jeu.
 * Modifier ces valeurs change le gameplay sans toucher au moteur.
 * Unités : frames à 60 fps.
 *
 *   startup  : frames avant que la hitbox existe
 *   active   : frames où la hitbox existe
 *   recovery : frames de récupération (vulnérable)
 */
export const MOVES: Record<Btn, Move> = {
  L: {
    id: 'L',
    label: 'LIGHT',
    startup: 4,
    active: 3,
    recovery: 8,
    air: false,
    cancel: ['L', 'M', 'S'], // auto-combo : marteler L enchaîne L-L-L
    box: [52, -176, 106, 54],
    kind: 'punch',
    hit: { damage: 300, hitstun: 15, blockstun: 10, hitstop: 7, push: 5.5, launch: 0 },
  },
  M: {
    id: 'M',
    label: 'MEDIUM',
    startup: 7,
    active: 4,
    recovery: 13,
    air: false,
    cancel: ['H', 'S'],
    box: [56, -152, 130, 68],
    kind: 'kick',
    step: 3,
    stepFrames: 2,
    hit: { damage: 580, hitstun: 18, blockstun: 12, hitstop: 9, push: 7, launch: 0 },
  },
  H: {
    id: 'H',
    label: 'HEAVY',
    startup: 11,
    active: 5,
    recovery: 20,
    air: false,
    cancel: ['S'],
    box: [48, -198, 148, 94],
    kind: 'punch',
    step: 4,
    stepFrames: 3,
    hit: { damage: 900, hitstun: 24, blockstun: 15, hitstop: 13, push: 9.5, launch: 11 },
  },
  S: {
    id: 'S',
    label: 'SPECIAL',
    startup: 15,
    active: 1,
    recovery: 24,
    air: false,
    cancel: [],
    box: [0, 0, 0, 0],
    kind: 'special',
    projectile: true,
    hit: {
      damage: 820,
      hitstun: 24,
      blockstun: 16,
      hitstop: 10,
      push: 10,
      launch: 6,
      chip: 0.12,
    },
  },
};

/** Attaque aérienne unique (j.H) : le coup qui donne le "jump-in". */
export const AIR_MOVE: Move = {
  id: 'jH',
  label: 'AIR',
  startup: 9,
  active: 4,
  recovery: 12,
  air: true,
  cancel: [],
  box: [44, -180, 124, 118],
  kind: 'air',
  hit: { damage: 700, hitstun: 20, blockstun: 12, hitstop: 10, push: 7, launch: 0 },
};

export const P1_PALETTE: Palette = {
  // Maï « Fumée » (voir roster.ts)
  main: '#8d7fc7',
  mainDark: '#4c4179',
  skin: '#f0c9a8',
  hair: '#2c2838',
  accent: '#1c1a26',
  glow: '#cfc4ff',
};

export const P2_PALETTE: Palette = {
  // Zéphyr (voir roster.ts)
  main: '#3fa9ff',
  mainDark: '#1663b8',
  skin: '#ffd8bd',
  hair: '#274b6e',
  accent: '#0a2547',
  glow: '#9fe0ff',
};

export const CHARACTERS = {
  p1: { name: 'MAÏ', palette: P1_PALETTE },
  p2: { name: 'ZÉPHYR', palette: P2_PALETTE },
};

/** Réglages globaux de gameplay — tout est ici pour tuner vite. */
export const TUNING = {
  hp: 10000,
  walkForward: 4.6,
  walkBack: 3.2,
  dashSpeed: 10.5,
  dashFrames: 13,
  jumpVelocity: 21,
  gravity: 1.05,
  airDrift: 0.28,
  airDriftMax: 5.4,
  pushGap: 88,
  roundFrames: 99 * 60,
  introFrames: 96,
  koFrames: 150,
};
