import type { InputState } from '../core/input';
import type { Sim, Fighter } from './sim';
import type { Btn } from './types';
import { ROSTER, type Archetype } from './roster';

type Mode = 'approach' | 'retreat' | 'block' | 'attack' | 'jump' | 'wait' | 'dash';

type Prof = { pref: number; aggro: number; block: number; jump: number; special: number; heavy: number; dash: number };

/** Comportement IA par archétype : distance préférée, agressivité, garde, sauts, spéciales, dash. */
const PROFILES: Record<Archetype, Prof> = {
  zoner: { pref: 560, aggro: 0.5, block: 0.5, jump: 0.12, special: 0.72, heavy: 0.15, dash: 0.05 },
  rushdown: { pref: 170, aggro: 0.82, block: 0.3, jump: 0.18, special: 0.35, heavy: 0.2, dash: 0.3 },
  midrange: { pref: 290, aggro: 0.62, block: 0.45, jump: 0.14, special: 0.5, heavy: 0.25, dash: 0.15 },
  heavy: { pref: 210, aggro: 0.58, block: 0.32, jump: 0.05, special: 0.4, heavy: 0.45, dash: 0.08 },
  aerial: { pref: 320, aggro: 0.6, block: 0.4, jump: 0.42, special: 0.45, heavy: 0.25, dash: 0.1 },
  grappler: { pref: 180, aggro: 0.7, block: 0.3, jump: 0.06, special: 0.5, heavy: 0.5, dash: 0.22 },
  counter: { pref: 390, aggro: 0.45, block: 0.75, jump: 0.1, special: 0.55, heavy: 0.3, dash: 0.05 },
  defensive: { pref: 440, aggro: 0.42, block: 0.8, jump: 0.06, special: 0.6, heavy: 0.2, dash: 0.03 },
  tricky: { pref: 330, aggro: 0.65, block: 0.4, jump: 0.3, special: 0.5, heavy: 0.25, dash: 0.28 },
};

/**
 * IA minimaliste mais crédible : approche, garde, saute, attaque.
 * Volontairement battable — c'est un mannequin d'entraînement, pas un boss.
 */
export class Ai {
  private t = 0;
  private mode: Mode = 'wait';
  private btn: Btn | null = null;
  private btnT = 0;
  private jumpHold = 0;
  private crouchHold = 0;
  private attackCd = 0;
  private dashStep = 0;
  private profKey = '';
  private prof: Prof = PROFILES.midrange;

  reset(): void {
    this.t = 0;
    this.mode = 'wait';
    this.btn = null;
    this.btnT = 0;
    this.jumpHold = 0;
    this.attackCd = 0;
    this.dashStep = 0;
    this.crouchHold = 0;
  }

  private profFor(id: string): Prof {
    if (id !== this.profKey) {
      this.profKey = id;
      const arch = ROSTER.find((p) => p.id === id)?.archetype ?? 'midrange';
      this.prof = PROFILES[arch];
    }
    return this.prof;
  }

  think(sim: Sim, self: Fighter, opp: Fighter, input: InputState): void {
    const h = input.held;
    h.left = false;
    h.right = false;
    h.up = false;
    h.down = false;
    h.L = false;
    h.M = false;
    h.H = false;
    h.S = false;

    if (sim.phase !== 'fight' || self.state === 'hit' || self.state === 'ko') return;

    this.t++;
    if (this.attackCd > 0) this.attackCd--;
    if (this.btnT > 0) {
      this.btnT--;
      if (this.btn) h[this.btn] = true;
    }

    const dx = opp.x - self.x;
    const dist = Math.abs(dx);
    const toward: 1 | -1 = dx >= 0 ? 1 : -1;

    // dash par double-tap simulé (appui, relâche, appui) : InputState détecte le 2e tap
    if (this.dashStep > 0) {
      const s = this.dashStep--;
      if (s % 2 === 1) {
        if (toward === 1) h.right = true;
        else h.left = true;
      }
      return;
    }
    this.profFor(self.charId);

    if (this.t % 7 === 0) this.decide(self, opp, dist);
    if (this.mode === 'attack' && sim.assistCd[self.idx - 1] <= 0 && Math.random() < 0.02) input.assistCall = true;

    if (this.jumpHold > 0) {
      this.jumpHold--;
      if (this.jumpHold === 1 && self.airborne && !self.airDashed && this.prof.dash > 0.15) this.dashStep = 3;
      h.up = true;
      if (toward === 1) h.right = true;
      else h.left = true;
      return;
    }

    if (this.crouchHold > 0) {
      this.crouchHold--;
      h.down = true;
      return;
    }

    switch (this.mode) {
      case 'approach':
        if (toward === 1) h.right = true;
        else h.left = true;
        break;
      case 'retreat':
      case 'block':
        if (toward === 1) h.left = true;
        else h.right = true;
        break;
      case 'jump':
        this.jumpHold = 3;
        break;
      case 'dash':
        this.dashStep = 3;
        break;
      case 'attack':
        if (this.attackCd > 0) {
          if (toward === 1) h.right = true;
          else h.left = true;
        } else {
          this.doAttack(self, dist);
        }
        break;
      default:
        break;
    }
  }

  private decide(self: Fighter, opp: Fighter, dist: number): void {
    const P = this.prof;
    const r = Math.random();
    const threat = opp.state === 'attack' && dist < 320;
    const incoming = opp.airborne && dist < 300;

    if ((threat || incoming) && r < P.block + 0.12) {
      this.mode = 'block';
      return;
    }
    if (!self.airborne && dist > P.pref + 170) {
      this.mode = r < 0.72 ? 'approach' : r < 0.72 + P.jump ? 'jump' : 'wait';
      return;
    }
    if (!self.airborne && dist < P.pref - 150 && P.pref > 340) {
      // zoner/défensif : garder sa distance de prédilection
      this.mode = r < 0.5 ? 'retreat' : r < 0.72 ? 'wait' : 'block';
      return;
    }
    if (!self.airborne && dist > 300 && r < P.dash) {
      this.mode = 'dash';
      return;
    }
    this.mode =
      r < P.aggro ? 'attack' : r < P.aggro + P.block * 0.45 ? 'block' : r < 0.9 ? 'retreat' : 'wait';
  }

  private doAttack(self: Fighter, dist: number): void {
    if (this.attackCd > 0) return;
    const P = this.prof;
    let b: Btn;
    const r = Math.random();
    if (dist > 240) b = r < P.special ? 'S' : r < 0.72 ? 'M' : r < 0.88 ? 'L' : 'H';
    else if (dist > 150) b = r < 0.32 ? 'M' : r < 0.32 + P.heavy * 0.7 ? 'H' : 'L';
    else b = r < 0.38 ? 'L' : r < 0.38 + P.heavy * 0.55 ? 'H' : 'M';

    if (self.meter >= 1000) b = 'S';
    else if (!self.airborne && dist < 280 && Math.random() < 0.28) this.crouchHold = 5;

    if (self.airborne) b = 'H';

    this.btn = b;
    this.btnT = 2;
    this.attackCd = b === 'S' ? 44 + Math.random() * 26 : 16 + Math.random() * 22;
    this.mode = 'wait';
  }
}
