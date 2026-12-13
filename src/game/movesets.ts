import { MOVES } from './data';
import type { Archetype } from './roster';
import type { Btn, HitData, Move } from './types';

/**
 * Movesets par personnage — les DONNÉES DE MOUVEMENT.
 *
 * Chaque Prétendant a sa propre frame data (vitesse, dégâts, portée,
 * annulations), dérivée de sa fiche de combat (voir roster.ts) puis
 * affinée à partir des planches frame par frame du joueur.
 *
 * Pour ajouter un personnage : copier un bloc et ajuster les chiffres.
 */

type Fav = Omit<Partial<Move>, 'hit'> & { hit?: Partial<HitData> };

function tweaked(id: Btn, fav: Fav): Move {
  const base = MOVES[id];
  return { ...base, ...fav, hit: { ...base.hit, ...(fav.hit ?? {}) } };
}

export type MovesetId = 'mai' | 'zephyr';

export const MOVESETS: Record<MovesetId, Record<Btn, Move>> = {
  mai: {
    // Zoner : projectiles et pièges, faible au corps à corps.
    L: tweaked('L', {
      startup: 5, recovery: 9,
      hit: { damage: 240, hitstun: 14, blockstun: 9, hitstop: 6, push: 5 },
    }),
    M: tweaked('M', {
      startup: 9, recovery: 15, step: 2,
      hit: { damage: 520, hitstun: 17, blockstun: 11, hitstop: 8, push: 6.5 },
    }),
    H: tweaked('H', {
      startup: 13, recovery: 22,
      hit: { damage: 760, hitstun: 22, blockstun: 14, hitstop: 11, push: 8.5, launch: 6 },
    }),
    S: tweaked('S', {
      startup: 17, recovery: 27,
      hit: { damage: 980, hitstun: 27, blockstun: 18, hitstop: 11, push: 11, launch: 7, chip: 0.15 },
    }),
  },
  zephyr: {
    // Rushdown : coups rapides, dash, dégâts faibles.
    L: tweaked('L', {
      startup: 3, recovery: 6,
      hit: { damage: 260, hitstun: 13, blockstun: 8, hitstop: 6, push: 5 },
    }),
    M: tweaked('M', {
      startup: 6, recovery: 11, step: 4, stepFrames: 2,
      hit: { damage: 470, hitstun: 16, blockstun: 10, hitstop: 8, push: 6.5 },
    }),
    H: tweaked('H', {
      startup: 9, recovery: 16, step: 5,
      hit: { damage: 700, hitstun: 21, blockstun: 13, hitstop: 11, push: 8.5, launch: 9 },
    }),
    S: tweaked('S', {
      startup: 12, recovery: 20,
      hit: { damage: 620, hitstun: 20, blockstun: 13, hitstop: 9, push: 8, launch: 5, chip: 0.1 },
    }),
  },
};

export type Moveset = Record<Btn, Move>;

/* Profils par archétype : frame data dérivée des fiches de combat du roster. */
const ARCH: Record<Archetype, Record<Btn, Fav>> = {
  zoner: {
    L: { startup: 6, recovery: 10, hit: { damage: 220 } },
    M: { startup: 11, recovery: 17, step: 2, hit: { damage: 480 } },
    H: { startup: 15, recovery: 24, hit: { damage: 720, launch: 5 } },
    S: { startup: 16, recovery: 26, hit: { damage: 1020, chip: 0.18 } },
  },
  rushdown: {
    L: { startup: 3, recovery: 6, hit: { damage: 280 } },
    M: { startup: 6, recovery: 10, step: 4, stepFrames: 2, hit: { damage: 500 } },
    H: { startup: 9, recovery: 15, step: 5, hit: { damage: 680, launch: 8 } },
    S: { startup: 11, recovery: 19, step: 3, hit: { damage: 640 } },
  },
  midrange: {
    L: { startup: 4, recovery: 8, hit: { damage: 290 } },
    M: { startup: 8, recovery: 13, step: 5, hit: { damage: 560 } },
    H: { startup: 11, recovery: 19, step: 5, hit: { damage: 820, launch: 9 } },
    S: { startup: 14, recovery: 23, hit: { damage: 900 } },
  },
  heavy: {
    L: { startup: 6, recovery: 11, hit: { damage: 340 } },
    M: { startup: 10, recovery: 16, step: 2, hit: { damage: 640 } },
    H: { startup: 14, recovery: 24, step: 3, hit: { damage: 1080, launch: 13, hitstop: 16 } },
    S: { startup: 17, recovery: 28, hit: { damage: 980, chip: 0.15 } },
  },
  aerial: {
    L: { startup: 4, recovery: 8, hit: { damage: 270 } },
    M: { startup: 8, recovery: 12, step: 2, hit: { damage: 540 } },
    H: { startup: 10, recovery: 17, step: 3, hit: { damage: 780, launch: 14 } },
    S: { startup: 13, recovery: 22, hit: { damage: 860 } },
  },
  grappler: {
    L: { startup: 5, recovery: 9, hit: { damage: 320 } },
    M: { startup: 9, recovery: 14, step: 6, hit: { damage: 600 } },
    H: { startup: 12, recovery: 20, step: 7, hit: { damage: 950, launch: 7, push: 12 } },
    S: { startup: 12, recovery: 24, hit: { damage: 880 } },
  },
  counter: {
    L: { startup: 5, recovery: 8, hit: { damage: 260 } },
    M: { startup: 9, recovery: 13, step: 2, hit: { damage: 540 } },
    H: { startup: 13, recovery: 18, step: 2, hit: { damage: 920, launch: 10 } },
    S: { startup: 15, recovery: 26, hit: { damage: 940, chip: 0.22 } },
  },
  defensive: {
    L: { startup: 5, recovery: 10, hit: { damage: 240 } },
    M: { startup: 9, recovery: 15, step: 1, hit: { damage: 470 } },
    H: { startup: 13, recovery: 21, step: 2, hit: { damage: 760, launch: 6 } },
    S: { startup: 16, recovery: 27, hit: { damage: 880, chip: 0.25 } },
  },
  tricky: {
    L: { startup: 4, recovery: 7, hit: { damage: 250 } },
    M: { startup: 7, recovery: 11, step: 4, hit: { damage: 500 } },
    H: { startup: 10, recovery: 16, step: 4, hit: { damage: 730, launch: 8 } },
    S: { startup: 12, recovery: 20, step: 2, hit: { damage: 790 } },
  },
};

/* Réglages individuels par personnage, appliqués par-dessus le profil d'archétype. */
const CHAR_TUNE: Partial<Record<string, Partial<Record<Btn, Fav>>>> = {
  dramane: { L: { hit: { damage: 330 } }, H: { startup: 9 } },
  zama: { H: { hit: { damage: 1120, launch: 14 } }, S: { startup: 19 } },
  astre: { H: { hit: { launch: 16 } }, S: { startup: 11 }, M: { step: 4 } },
  'sans-nom': { L: { startup: 7 }, H: { startup: 15, recovery: 26, hit: { damage: 1040 } } },
  oni: { M: { step: 8 }, H: { hit: { push: 13 } }, S: { startup: 10 } },
  tao: { S: { hit: { damage: 960 } }, L: { recovery: 12 } },
  nuit: { H: { startup: 11, hit: { damage: 980 } }, S: { hit: { chip: 0.26 } } },
  yao: { L: { startup: 3 }, M: { stepFrames: 2 }, H: { recovery: 14 } },
  directeur: { H: { hit: { blockstun: 18 } }, S: { startup: 18, hit: { chip: 0.3 } } },
  leo: { L: { hit: { damage: 300 } }, M: { startup: 5 }, S: { startup: 10 } },
  vil: { H: { startup: 9 }, S: { step: 4, hit: { damage: 840 } } },
};

/** Moveset du personnage : dédié (Maï/Zéphyr) ou dérivé de son archétype. */
export function movesetFor(id: string, archetype: Archetype): Moveset {
  const dedicated = MOVESETS[id as keyof typeof MOVESETS];
  if (dedicated) return dedicated;
  const p = ARCH[archetype];
  const tune = CHAR_TUNE[id];
  const merge = (b: Btn): Fav => {
    const base = p[b];
    const t = tune?.[b];
    return t ? { ...base, ...t, hit: { ...base.hit, ...t.hit } } : base;
  };
  return { L: tweaked('L', merge('L')), M: tweaked('M', merge('M')), H: tweaked('H', merge('H')), S: tweaked('S', merge('S')) };
}

/** Statistiques affichées en sélection (1..5), dérivées du profil. */
export function statsFor(archetype: Archetype): { pow: number; spd: number; rng: number } {
  const ms = movesetFor('_x', archetype);
  const moves = [ms.L, ms.M, ms.H, ms.S];
  const avgDmg = moves.reduce((a, m) => a + m.hit.damage, 0) / 4;
  const avgStart = moves.reduce((a, m) => a + m.startup, 0) / 4;
  const reach = Math.max(...moves.map((m) => m.box[2] + (m.step ?? 0) * 10));
  const cl = (v: number) => Math.max(1, Math.min(5, Math.round(v)));
  return { pow: cl(avgDmg / 160), spd: cl(6 - (avgStart - 4) / 2.2), rng: cl(reach / 48) };
}

/** Moveset générique pour les personnages sans moveset dédié (à affiner). */
export const FALLBACK_MOVESET: Moveset = { ...MOVES };
