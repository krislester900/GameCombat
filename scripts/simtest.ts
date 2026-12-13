import { Sim } from '../src/game/sim';
import { InputState } from '../src/core/input';
import { Ai } from '../src/game/ai';

const sim = new Sim();
const ai = new Ai();
const i1 = new InputState();
const i2 = new InputState();

let hits = 0;
let blocks = 0;
let koFrame = -1;
let maxCombo = 0;

for (let f = 0; f < 60 * 120; f++) {
  i1.held.right = f % 40 < 26;
  i1.held.left = false;
  i1.held.up = f % 97 < 3;
  i1.held.down = false;
  i1.held.L = f % 23 < 2;
  i1.held.M = f % 31 < 2;
  i1.held.H = f % 47 < 2;
  i1.held.S = f % 71 < 2;

  i1.update(sim.frame);
  ai.think(sim, sim.p2, sim.p1, i2);
  i2.update(sim.frame);
  sim.step(i1, i2);

  for (const e of sim.events) {
    if (e.kind === 'hit') hits++;
    if (e.kind === 'block') blocks++;
  }
  maxCombo = Math.max(maxCombo, sim.p1.combo, sim.p2.combo);

  for (const p of [sim.p1, sim.p2]) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.hp)) {
      throw new Error(`NaN sur ${p.name} frame ${f}`);
    }
    if (p.hp < 0 || p.hp > p.hpMax) throw new Error(`hp invalide ${p.hp}`);
    if (p.y < 0) throw new Error(`y négatif ${p.y}`);
  }
  if (sim.phase === 'ko' && koFrame < 0) koFrame = f;
}

const dist = Math.abs(sim.p1.x - sim.p2.x);
console.log({
  hits,
  blocks,
  koFrame,
  maxCombo,
  hp1: Math.round(sim.p1.hp),
  hp2: Math.round(sim.p2.hp),
  phase: sim.phase,
  timer: sim.timer,
  dist: Math.round(dist),
  p1: [Math.round(sim.p1.x), Math.round(sim.p1.y), sim.p1.state],
  p2: [Math.round(sim.p2.x), Math.round(sim.p2.y), sim.p2.state],
});

if (hits === 0) throw new Error('aucun coup ne touche : hitboxes cassées');
if (koFrame < 0) throw new Error('aucun KO en 2 minutes');
console.log('OK');
