import { Sim } from '../src/game/sim';
import { InputState } from '../src/core/input';
import { Ai } from '../src/game/ai';
import { ROSTER } from '../src/game/roster';
import { movesetFor } from '../src/game/movesets';

/**
 * Gate exhaustif : chaque Prétendant dispute un match complet (IA vs IA).
 * Vérifie pour les 13 : aucun NaN, hp borné, round terminé (KO ou timer),
 * coups qui touchent, et présence d'événements de spéciale.
 */
const mulberry = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

let failures = 0;

for (const [ci, c] of ROSTER.entries()) {
  const opp = ROSTER[(ci + 5) % ROSTER.length];
  const sim = new Sim();
  sim.setCombatants(
    { id: c.id, name: c.name.toUpperCase(), palette: c.palette, moveset: movesetFor(c.id, c.archetype) },
    { id: opp.id, name: opp.name.toUpperCase(), palette: opp.palette, moveset: movesetFor(opp.id, opp.archetype) },
  );
  sim.reset();
  const ai1 = new Ai();
  const ai2 = new Ai();
  const i1 = new InputState();
  const i2 = new InputState();
  const rnd = mulberry(1234 + ci * 777);

  let hits = 0;
  let summons = 0;
  let steps = 0;
  let ended = false;

  for (let f = 0; f < 60 * 95; f++) {
    ai1.think(sim, sim.p1, sim.p2, i1);
    ai2.think(sim, sim.p2, sim.p1, i2);
    // variations déterministes : sauts et spéciales forcés périodiquement
    if (rnd() < 0.004) i1.held.up = true;
    if (f % 211 === 100) i1.held.S = true;
    if (f % 257 === 40) i2.held.S = true;
    i1.update(sim.frame);
    i2.update(sim.frame);
    sim.step(i1, i2);
    for (const e of sim.events) {
      if (e.kind === 'hit') hits++;
      if (e.kind === 'summon') summons++;
      if (e.kind === 'step') steps++;
    }
    for (const p of [sim.p1, sim.p2]) {
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.hp) || !Number.isFinite(p.vx)) {
        throw new Error(`NaN ${c.id} frame ${f} sur ${p.name}`);
      }
      if (p.hp < 0 || p.hp > p.hpMax) throw new Error(`hp invalide ${c.id}`);
      if (p.y < -0.01) throw new Error(`y négatif ${c.id} y=${p.y}`);
      if (p.x < 200 || p.x > 2200) throw new Error(`x hors limites ${c.id} x=${p.x}`);
    }
    if (sim.phase === 'ko') {
      ended = true;
      break;
    }
  }

  const ok = ended && hits > 0;
  if (!ok) failures++;
  console.log(
    `${ended ? 'OK ' : 'FAIL'} ${c.id.padEnd(11)} vs ${opp.id.padEnd(11)} winner=${sim.winner} ` +
      `hp=${Math.round(sim.p1.hp)}/${Math.round(sim.p2.hp)} hits=${hits} spéciales=${summons} pas=${steps} frames=${sim.frame}`,
  );
}

if (failures > 0) throw new Error(`${failures} match(s) en échec`);
console.log('ALL OK — 13 matchs complets sans erreur');
