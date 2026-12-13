import { BTNS, type InputState } from '../core/input';
import { AIR_MOVE, CHARACTERS, TUNING } from './data';
import { MOVESETS, type Moveset } from './movesets';
import type { Btn, FxEvent, HitData, Move, Palette } from './types';

export const STAGE_W = 2400;
export const GROUND = 620;
export const WALL = 250;

export type FState = 'idle' | 'walk' | 'crouch' | 'jump' | 'attack' | 'hit' | 'block' | 'dash' | 'ko';

export type Fighter = {
  idx: 1 | 2;
  name: string;
  palette: Palette;
  moveset: Moveset;
  charId: string;
  /** position horizontale monde */
  x: number;
  /** hauteur au-dessus du sol, 0 = au sol */
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  state: FState;
  t: number;
  anim: number;
  move: Move | null;
  mt: number;
  mhit: boolean;
  airMoveUsed: boolean;
  hp: number;
  hpMax: number;
  stun: number;
  blocking: boolean;
  airborne: boolean;
  combo: number;
  comboTimer: number;
  /** jauge de super 0..1000, se remplit en frappant/encaissant */
  meter: number;
  airDashed: boolean;
  /** frames de squash après atterrissage (rendu) */
  landT: number;
  flash: number;
  koT: number;
  dashDir: 1 | -1;
};

export type Proj = {
  x: number;
  y: number;
  vx: number;
  life: number;
  owner: 1 | 2;
  hit: HitData;
  w: number;
  h: number;
  t: number;
  color: string;
  vy: number;
  grav: number;
};

export type Rect = { x: number; y: number; w: number; h: number };

/** Partenaire appelé en combat (assist) : entité temporaire qui frappe puis disparaît. */
export type Assist = {
  owner: 1 | 2;
  charId: string;
  palette: Palette;
  kind: 'shot' | 'dash' | 'drop';
  /** position monde ; y = hauteur des pieds au-dessus du sol */
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  t: number;
  hit: HitData;
  hitDone: boolean;
  life: number;
};

/** Largeur de hitbox par personnage (corpulence) — partagée avec le rendu debug. */
export const HURT_W: Record<string, number> = {
  mai: 86, zephyr: 88, dramane: 96, zama: 98, astre: 80, 'sans-nom': 96, oni: 100,
  tao: 82, nuit: 84, yao: 84, directeur: 94, leo: 90, vil: 86,
  'demo-girl': 86, 'demo-boxer': 92,
};

const ASSIST_KIND: Record<string, Assist['kind']> = {
  mai: 'dash',
  zephyr: 'shot',
  astre: 'drop',
  tao: 'drop',
  oni: 'dash',
  dramane: 'dash',
  directeur: 'dash',
};

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** Paramètres de projectile par personnage (vitesse, taille, arc éventuel). */
const PROJ_PARAMS: Record<string, { vx?: number; w?: number; h?: number; life?: number; vy?: number; grav?: number }> = {
  zephyr: { vx: 34, w: 44, h: 44, life: 70 },
  tao: { vx: 11, vy: -4, grav: 0.28, w: 56, h: 56, life: 120 },
  astre: { vx: 17, w: 40, h: 40, life: 80 },
  nuit: { vx: 8, w: 96, h: 96, life: 140 },
  yao: { vx: 15, w: 48, h: 48, life: 85 },
  leo: { vx: 19, w: 50, h: 50, life: 80 },
  vil: { vx: 21, w: 42, h: 42, life: 75 },
};

/** Spéciales de mêlée (dash + frappe) par personnage. */
const SPECIAL_MELEE: Record<string, { range: number; reach: number }> = {
  dramane: { range: 300, reach: 170 },
  oni: { range: 210, reach: 140 },
  directeur: { range: 180, reach: 150 },
};
const bump = (a: Rect, b: Rect) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function makeFighter(idx: 1 | 2, name: string, palette: Palette, x: number, moveset: Moveset, charId: string): Fighter {
  return {
    idx,
    name,
    palette,
    moveset,
    charId,
    x,
    y: 0,
    vx: 0,
    vy: 0,
    facing: idx === 1 ? 1 : -1,
    state: 'idle',
    t: 0,
    anim: Math.random() * 100,
    move: null,
    mt: 0,
    mhit: false,
    airMoveUsed: false,
    hp: TUNING.hp,
    hpMax: TUNING.hp,
    stun: 0,
    blocking: false,
    airborne: false,
    combo: 0,
    comboTimer: 0,
    meter: 0,
    airDashed: false,
    landT: 0,
    flash: 0,
    koT: 0,
    dashDir: 1,
  };
}

export class Sim {
  cfg1 = { id: 'mai', name: CHARACTERS.p1.name, palette: CHARACTERS.p1.palette, moveset: MOVESETS.mai as Moveset };
  cfg2 = { id: 'zephyr', name: CHARACTERS.p2.name, palette: CHARACTERS.p2.palette, moveset: MOVESETS.zephyr as Moveset };
  p1 = makeFighter(1, this.cfg1.name, this.cfg1.palette, 880, this.cfg1.moveset, this.cfg1.id);
  p2 = makeFighter(2, this.cfg2.name, this.cfg2.palette, 1520, this.cfg2.moveset, this.cfg2.id);

  projectiles: Proj[] = [];
  events: FxEvent[] = [];
  assists: Assist[] = [];
  assistCd: number[] = [0, 0];
  assistCfg1 = { id: 'tao', name: 'TAO', palette: CHARACTERS.p1.palette, moveset: MOVESETS.mai as Moveset };
  assistCfg2 = { id: 'zama', name: 'ZAMA', palette: CHARACTERS.p2.palette, moveset: MOVESETS.zephyr as Moveset };

  freeze = 0;
  shake = 0;
  frame = 0;
  timer = TUNING.roundFrames;
  phase: 'intro' | 'fight' | 'ko' = 'intro';
  introT = 0;
  koT = 0;
  winner: 0 | 1 | 2 = 0;
  roundWins: number[] = [0, 0];
  matchWinner: 0 | 1 | 2 = 0;

  reset(): void {
    this.p1 = makeFighter(1, this.cfg1.name, this.cfg1.palette, 880, this.cfg1.moveset, this.cfg1.id);
    this.p2 = makeFighter(2, this.cfg2.name, this.cfg2.palette, 1520, this.cfg2.moveset, this.cfg2.id);
    this.projectiles = [];
    this.events = [];
    this.assists = [];
    this.assistCd = [0, 0];
    this.freeze = 0;
    this.shake = 0;
    this.frame = 0;
    this.timer = TUNING.roundFrames;
    this.phase = 'intro';
    this.introT = 0;
    this.koT = 0;
    this.winner = 0;
    this.roundWins = [0, 0];
    this.matchWinner = 0;
  }

  /** Round suivant (best-of-3) : combattants frais, victoires conservées. */
  nextRound(): void {
    this.p1 = makeFighter(1, this.cfg1.name, this.cfg1.palette, 880, this.cfg1.moveset, this.cfg1.id);
    this.p2 = makeFighter(2, this.cfg2.name, this.cfg2.palette, 1520, this.cfg2.moveset, this.cfg2.id);
    this.projectiles = [];
    this.events = [];
    this.assists = [];
    this.assistCd = [0, 0];
    this.freeze = 0;
    this.shake = 0;
    this.timer = TUNING.roundFrames;
    this.phase = 'intro';
    this.introT = 0;
    this.koT = 0;
    this.winner = 0;
  }

  setCombatants(
    c1: { id: string; name: string; palette: Palette; moveset: Moveset },
    c2: { id: string; name: string; palette: Palette; moveset: Moveset },
    a1?: { id: string; name: string; palette: Palette; moveset: Moveset },
    a2?: { id: string; name: string; palette: Palette; moveset: Moveset },
  ): void {
    this.cfg1 = c1;
    this.cfg2 = c2;
    if (a1) this.assistCfg1 = a1;
    if (a2) this.assistCfg2 = a2;
  }

  step(i1: InputState, i2: InputState): void {
    this.frame++;
    this.events.length = 0;

    if (this.freeze > 0) {
      this.freeze--;
      return;
    }
    this.shake *= 0.86;
    if (this.shake < 0.05) this.shake = 0;

    if (this.phase === 'intro') {
      this.introT++;
      this.p1.anim++;
      this.p2.anim++;
      this.physics(this.p1);
      this.physics(this.p2);
      this.separate();
      if (this.introT >= TUNING.introFrames) this.phase = 'fight';
      return;
    }

    const allow = this.phase === 'fight';

    this.control(this.p1, this.p2, i1, allow);
    this.control(this.p2, this.p1, i2, allow);
    this.physics(this.p1);
    this.physics(this.p2);
    this.separate();
    if (allow) this.hits();
    this.updateProjectiles();
    this.updateAssists();

    if (this.phase === 'fight') {
      this.timer = Math.max(0, this.timer - 1);
      if (this.p1.hp <= 0 || this.p2.hp <= 0 || this.timer <= 0) this.endRound();
    }
    if (this.phase === 'ko') this.koT++;
  }

  /* ------------------------------------------------------------------ */
  /*  Boîtes                                                             */
  /* ------------------------------------------------------------------ */

  hurtBox(f: Fighter): Rect {
    const h =
      f.state === 'crouch' ? 134 : f.state === 'dash' ? 180 : f.airborne ? 176 : 196;
    const w = HURT_W[f.charId] ?? 88;
    return { x: f.x - w / 2, y: GROUND - f.y - h, w, h };
  }

  moveBox(f: Fighter): Rect | null {
    if (!f.move || f.move.projectile) return null;
    const [bx, by, bw, bh] = f.move.box;
    return {
      x: f.facing === 1 ? f.x + bx : f.x - bx - bw,
      y: GROUND - f.y + by,
      w: bw,
      h: bh,
    };
  }

  /* ------------------------------------------------------------------ */
  /*  Machine à états                                                    */
  /* ------------------------------------------------------------------ */

  private control(f: Fighter, o: Fighter, input: InputState, allow: boolean): void {
    f.anim++;
    if (f.flash > 0) f.flash--;
    if (f.landT > 0) f.landT--;
    f.comboTimer++;
    if (f.comboTimer > 44) f.combo = 0;
    f.blocking = false;

    if (f.state === 'ko') {
      f.koT++;
      return;
    }

    if (f.stun > 0) {
      f.stun--;
      if (f.stun === 0) {
        if (f.state === 'block') f.state = 'idle';
        else if (f.state === 'hit') f.state = f.airborne ? 'jump' : 'idle';
      }
    }

    if (allow) this.tryAssist(f, input);

    switch (f.state) {
      case 'attack':
        this.tickAttack(f, o, input, allow);
        break;
      case 'dash':
        this.tickDash(f, input, allow);
        break;
      case 'jump':
        this.tickAir(f, input, allow);
        break;
      case 'hit':
      case 'block':
        break;
      default:
        this.tickNeutral(f, o, input, allow);
        break;
    }
  }

  private tickNeutral(f: Fighter, o: Fighter, input: InputState, allow: boolean): void {
    if (f.stun > 0) return;
    if (!allow) {
      f.state = 'idle';
      f.facing = o.x >= f.x ? 1 : -1;
      return;
    }

    f.facing = o.x >= f.x ? 1 : -1;

    // accroupi : ↓ + bouton = coup bas dédié, sinon garde accroupie en tenant l'arrière
    if (input.held.down) {
      if (this.tryCrouchMove(f, input)) return;
      f.state = 'crouch';
      f.blocking = input.dir() === -f.facing;
      return;
    }

    // les attaques passent avant tout (buffer inclus)
    if (this.tryMove(f, input)) return;

    if (input.dash !== 0) {
      f.state = 'dash';
      f.t = 0;
      f.dashDir = input.dash as 1 | -1;
      f.vx = f.dashDir * TUNING.dashSpeed;
      this.events.push({ kind: 'dash', x: f.x, y: GROUND - 20, dir: f.dashDir, power: 1 });
      return;
    }

    const d = input.dir();
    if (input.held.up) {
      f.state = 'jump';
      f.t = 0;
      f.airborne = true;
      f.airMoveUsed = false;
      f.airDashed = false;
      f.vy = TUNING.jumpVelocity;
      f.vx = d * 3.4;
      this.events.push({ kind: 'whoosh', x: f.x, y: GROUND - 30, dir: d || f.facing, power: 1 });
    } else if (d !== 0) {
      f.state = 'walk';
      const fwd = f.facing;
      f.x += d * (d === fwd ? TUNING.walkForward : TUNING.walkBack);
      f.blocking = d === -fwd;
      if (Math.floor(f.anim) % 16 === 0) {
        this.events.push({ kind: 'step', x: f.x, y: GROUND - 2, dir: f.facing, power: 0, color: f.palette.glow });
      }
    } else {
      f.state = 'idle';
    }
  }

  private tickAir(f: Fighter, input: InputState, allow: boolean): void {
    f.t++;
    // air-dash : double-tap directionnel en l'air (1 par saut)
    if (allow && input.dash !== 0 && !f.airDashed) {
      f.airDashed = true;
      f.vx = input.dash * 13;
      f.vy = Math.max(f.vy, 1.5);
      this.events.push({
        kind: 'dash',
        x: f.x,
        y: GROUND - f.y - 30,
        dir: input.dash as 1 | -1,
        power: 2,
        color: f.palette.glow,
      });
    }
    const d = input.dir();
    if (d !== 0) {
      f.vx = clamp(f.vx + d * TUNING.airDrift, -TUNING.airDriftMax, TUNING.airDriftMax);
    }
    if (allow && !f.airMoveUsed && input.buffered('H')) {
      input.consume('H');
      f.airMoveUsed = true;
      this.start(f, AIR_MOVE);
    }
  }

  private tickDash(f: Fighter, input: InputState, allow: boolean): void {
    f.t++;
    if (allow && f.t >= 5 && this.tryMove(f, input)) return;
    if (f.t >= TUNING.dashFrames) {
      f.state = 'idle';
      f.t = 0;
    }
  }

  private tickAttack(f: Fighter, o: Fighter, input: InputState, allow: boolean): void {
    f.mt++;
    const m = f.move;
    if (!m) {
      f.state = 'idle';
      return;
    }

    if (m.step && f.mt <= (m.stepFrames ?? 0)) f.x += m.step * f.facing;

    if (!m.projectile && m.id === 'S' && f.mt === m.startup) {
      this.specialDashStrike(f, o, m, { range: 900, reach: 210 });
    } else if (m.projectile && f.mt === m.startup) {
      const melee = SPECIAL_MELEE[f.charId];
      if (f.charId === 'oni' && Math.abs(o.x - f.x) < 210 && !o.airborne) this.throwStrike(f, o, m);
      else if (f.charId === 'mai') this.maiTeleport(f, o, m);
      else if (melee) this.specialDashStrike(f, o, m, melee);
      else this.spawnProjectile(f, m);
    }

    if (allow && f.mhit && f.mt >= m.startup) {
      if (this.tryMove(f, input, m.cancel)) return;
    }

    if (f.mt === Math.max(1, m.startup - 1)) {
      this.events.push({
        kind: 'whoosh',
        x: f.x + f.facing * 70,
        y: GROUND - f.y - 120,
        dir: f.facing,
        power: 2,
      });
    }

    if (f.mt >= m.startup + m.active + m.recovery) {
      f.move = null;
      f.mt = 0;
      f.mhit = false;
      f.state = f.airborne ? 'jump' : 'idle';
      f.t = 0;
    }
  }

  private start(f: Fighter, m: Move): void {
    f.state = 'attack';
    f.move = m;
    f.mt = 0;
    f.mhit = false;
    f.t = 0;
  }

  /** Tente de démarrer une attaque depuis le buffer. `only` = annulations autorisées. */
  /** Coup accroupi : variante basse du bouton pressé avec ↓ maintenu. */
  private tryCrouchMove(f: Fighter, input: InputState): boolean {
    for (const b of BTNS) {
      if (!input.buffered(b)) continue;
      const base = f.moveset[b];
      input.consume(b);
      const derived: Move = {
        ...base,
        id: `c${b}`,
        startup: base.startup + 1,
        recovery: Math.max(6, base.recovery - 2),
        step: 0,
        box: [base.box[0], -128, base.box[2] + 10, 46],
        hit: { ...base.hit, damage: Math.round(base.hit.damage * 0.85), launch: 0 },
      };
      this.start(f, derived);
      return true;
    }
    return false;
  }

  /** Super : spéciale chargée (jauge pleine) — gel dramatique puis frappe dévastatrice. */
  private startSuper(f: Fighter): void {
    f.meter = 0;
    const base = f.moveset.S;
    const sm: Move = {
      ...base,
      projectile: false,
      startup: 26,
      active: 34,
      recovery: 24,
      step: 0,
      stepFrames: 0,
      box: [40, -210, 200, 130],
      hit: { ...base.hit, damage: 2600, hitstop: 20, launch: 12, push: 12, chip: 0.2 },
    };
    this.start(f, sm);
    this.freeze = Math.max(this.freeze, 22);
    this.shake = Math.max(this.shake, 10);
    this.events.push({ kind: 'summon', x: f.x, y: GROUND - f.y - 140, dir: f.facing, power: 3, color: f.palette.glow });
  }

  private tryMove(f: Fighter, input: InputState, only?: Btn[]): boolean {
    for (const b of BTNS) {
      if (!input.buffered(b)) continue;
      if (only && !only.includes(b)) continue;
      const m = f.moveset[b];
      if (m.air || f.airborne) continue;
      input.consume(b);
      if (b === 'S' && f.meter >= 1000) {
        this.startSuper(f);
        return true;
      }
      this.start(f, m);
      return true;
    }
    return false;
  }

  /* ------------------------------------------------------------------ */
  /*  Physique                                                           */
  /* ------------------------------------------------------------------ */

  private physics(f: Fighter): void {
    if (f.airborne) {
      f.vy -= TUNING.gravity;
      f.y += f.vy;
      if (f.y <= 0) {
        f.y = 0;
        f.vy = 0;
        f.airborne = false;
        this.land(f);
      }
    }
    f.x += f.vx;
    f.vx *= f.airborne ? 0.995 : 0.84;
    if (Math.abs(f.vx) < 0.15) f.vx = 0;
    const rawX = f.x;
    f.x = clamp(f.x, WALL, STAGE_W - WALL);
    // wall splat : projection assez forte contre le mur = rebond + impact
    if (f.x !== rawX && Math.abs(f.vx) > 7) {
      this.events.push({
        kind: 'blast',
        x: f.x,
        y: GROUND - f.y - 110,
        dir: f.vx > 0 ? 1 : -1,
        power: 1,
        color: f.palette.glow,
      });
      f.vx = -f.vx * 0.35;
      f.flash = Math.max(f.flash, 3);
    }
  }

  private land(f: Fighter): void {
    f.landT = 7;
    f.airDashed = false;
    this.events.push({ kind: 'land', x: f.x, y: GROUND - 4, dir: 1, power: 1, color: f.palette.glow });
    f.airMoveUsed = false;
    if (f.state === 'attack') {
      f.move = null;
      f.mt = 0;
      f.mhit = false;
      f.state = 'idle';
    } else if (f.state === 'jump') {
      f.state = 'idle';
    } else if (f.state === 'hit' && f.stun === 0) {
      f.state = 'idle';
    }
    f.t = 0;
  }

  private separate(): void {
    const dx = this.p2.x - this.p1.x;
    const ad = Math.abs(dx);
    if (ad < TUNING.pushGap) {
      const push = (TUNING.pushGap - ad) / 2;
      const s = dx >= 0 ? 1 : -1;
      this.p1.x -= s * push;
      this.p2.x += s * push;
      this.p1.x = clamp(this.p1.x, WALL, STAGE_W - WALL);
      this.p2.x = clamp(this.p2.x, WALL, STAGE_W - WALL);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Coups                                                              */
  /* ------------------------------------------------------------------ */

  private hits(): void {
    this.checkHit(this.p1, this.p2);
    this.checkHit(this.p2, this.p1);
  }

  private checkHit(a: Fighter, d: Fighter): void {
    const m = a.move;
    if (a.state !== 'attack' || !m || m.projectile || a.mhit) return;
    if (a.mt < m.startup || a.mt >= m.startup + m.active) return;
    const hb = this.moveBox(a);
    if (!hb) return;
    const hu = this.hurtBox(d);
    if (!bump(hb, hu)) return;
    a.mhit = true;
    this.applyHit(a, d, m.hit, a.facing, hb, hu);
  }

  private applyHit(a: Fighter, d: Fighter, hit: HitData, dir: 1 | -1, hb: Rect, hu: Rect): void {
    const px = clamp(hb.x + hb.w / 2, hu.x + 6, hu.x + hu.w - 6);
    const py = clamp(hb.y + hb.h / 2, hu.y + 6, hu.y + hu.h - 6);
    const blocked = d.blocking && !d.airborne && d.state !== 'attack' && d.state !== 'hit';

    if (blocked) {
      const chip = hit.chip ? Math.round(hit.damage * hit.chip) : 0;
      d.hp = Math.max(0, d.hp - chip);
      d.state = 'block';
      d.stun = hit.blockstun;
      d.move = null;
      d.mt = 0;
      d.vx = dir * hit.push * 0.5;
      d.blocking = false;
      this.freeze = Math.max(this.freeze, Math.max(2, Math.round(hit.hitstop * 0.6)));
      this.shake = Math.max(this.shake, 3);
      a.meter = Math.min(1000, a.meter + hit.damage * 0.008);
      this.events.push({ kind: 'block', x: px, y: py, dir, power: 1, color: a.palette.glow });
      return;
    }

    const counter = d.state === 'attack';
    const scaling = Math.max(0.3, 1 - 0.055 * d.combo);
    const dmg = Math.max(1, Math.round(hit.damage * scaling * (counter ? 1.25 : 1)));
    a.meter = Math.min(1000, a.meter + dmg * 0.045);
    d.meter = Math.min(1000, d.meter + dmg * 0.03);
    d.hp = Math.max(0, d.hp - dmg);
    d.combo++;
    d.comboTimer = 0;
    d.state = 'hit';
    d.stun = hit.hitstun;
    d.move = null;
    d.mt = 0;
    d.flash = 5;
    d.vx = dir * hit.push;
    if (hit.launch > 0) {
      d.vy = hit.launch;
      d.airborne = true;
      d.y = Math.max(d.y, 2);
    }
    this.freeze = Math.max(this.freeze, hit.hitstop);
    this.shake = Math.max(this.shake, hit.hitstop * 1.3);
    this.events.push({ kind: 'hit', x: px, y: py, dir, power: hit.hitstop, text: String(dmg), color: a.palette.glow });
    if (counter) {
      this.events.push({ kind: 'counter', x: px, y: py - 44, dir, power: 2, color: a.palette.glow });
    }
    a.x -= dir * 1.5;
  }

  /* ------------------------------------------------------------------ */
  /*  Projectiles                                                        */
  /* ------------------------------------------------------------------ */

  private maiTeleport(f: Fighter, o: Fighter, m: Move): void {
    this.events.push({ kind: 'summon', x: f.x, y: GROUND - f.y - 128, dir: f.facing, power: 2 });
    this.events.push({ kind: 'dash', x: f.x, y: GROUND - 20, dir: f.facing, power: 2 });
    f.x = clamp(o.x - o.facing * 150, WALL, STAGE_W - WALL);
    f.facing = o.x >= f.x ? 1 : -1;
    this.events.push({ kind: 'summon', x: f.x, y: GROUND - f.y - 128, dir: f.facing, power: 2 });
    const hu = this.hurtBox(o);
    const hb: Rect = { x: hu.x - 30, y: hu.y + 20, w: hu.w + 60, h: hu.h - 40 };
    this.applyHit(f, o, m.hit, f.facing, hb, hu);
    this.events.push({ kind: 'blast', x: o.x, y: GROUND - o.y - 120, dir: f.facing, power: 2, color: f.palette.glow });
    f.mhit = true;
  }

  /** Spéciale de mêlée : dash + frappe (chaîne de Dramane, grapple d'Oni, contre du Directeur). */
  private specialDashStrike(f: Fighter, o: Fighter, m: Move, p: { range: number; reach: number }): void {
    this.events.push({ kind: 'summon', x: f.x, y: GROUND - f.y - 128, dir: f.facing, power: 2, color: f.palette.glow });
    this.events.push({ kind: 'dash', x: f.x, y: GROUND - 20, dir: f.facing, power: 2, color: f.palette.glow });
    let nx = clamp(f.x + f.facing * p.range, WALL, STAGE_W - WALL);
    const toward = o.x >= f.x ? 1 : -1;
    if (f.facing === toward) {
      const stopX = o.x - toward * 115;
      nx = toward > 0 ? Math.min(nx, stopX) : Math.max(nx, stopX);
      nx = clamp(nx, WALL, STAGE_W - WALL);
    }
    f.x = nx;
    f.facing = o.x >= f.x ? 1 : -1;
    this.events.push({ kind: 'summon', x: f.x, y: GROUND - f.y - 128, dir: f.facing, power: 2, color: f.palette.glow });
    if (Math.abs(o.x - f.x) < 115 + p.reach) {
      const hu = this.hurtBox(o);
      const hb: Rect = { x: hu.x - p.reach / 2, y: hu.y + 16, w: hu.w + p.reach, h: hu.h - 32 };
      this.applyHit(f, o, m.hit, f.facing, hb, hu);
      this.events.push({ kind: 'blast', x: o.x, y: GROUND - o.y - 120, dir: f.facing, power: 2, color: f.palette.glow });
    }
    f.mhit = true;
  }

  /* ------------------------------------------------------------------ */
  /*  Assists                                                            */
  /* ------------------------------------------------------------------ */

  private tryAssist(f: Fighter, input: InputState): void {
    if (!input.assistCall) return;
    input.assistCall = false;
    if (this.phase !== 'fight') return;
    if (f.state === 'hit' || f.state === 'ko' || f.state === 'attack') return;
    if (this.assistCd[f.idx - 1] > 0) return;
    if (this.assists.some((a) => a.owner === f.idx)) return;
    const cfg = f.idx === 1 ? this.assistCfg1 : this.assistCfg2;
    const target = f.idx === 1 ? this.p2 : this.p1;
    const kind = ASSIST_KIND[cfg.id] ?? 'shot';
    let x = f.x - f.facing * 90;
    let y = f.y;
    let vx = 0;
    let vy = 0;
    if (kind === 'dash') {
      x = f.x - f.facing * 130;
      vx = f.facing * 24;
    } else if (kind === 'drop') {
      x = target.x - f.facing * 300;
      y = 280;
      vx = f.facing * 7;
      vy = 1;
    }
    x = clamp(x, WALL - 60, STAGE_W - WALL + 60);
    this.assists.push({
      owner: f.idx,
      charId: cfg.id,
      palette: cfg.palette,
      kind,
      x,
      y,
      vx,
      vy,
      facing: f.facing,
      t: 0,
      hit: cfg.moveset.S.hit,
      hitDone: false,
      life: 1,
    });
    this.assistCd[f.idx - 1] = 330;
    this.events.push({ kind: 'summon', x, y: GROUND - y - 128, dir: f.facing, power: 2, color: cfg.palette.glow });
  }

  private updateAssists(): void {
    if (this.assistCd[0] > 0) this.assistCd[0]--;
    if (this.assistCd[1] > 0) this.assistCd[1]--;
    for (const a of this.assists) {
      a.t++;
      const owner = a.owner === 1 ? this.p1 : this.p2;
      const target = a.owner === 1 ? this.p2 : this.p1;
      if (a.kind === 'shot') {
        if (a.t === 14) {
          this.projectiles.push({
            x: a.x + a.facing * 70,
            y: GROUND - a.y - 126,
            vx: a.facing * (a.charId === 'zephyr' ? 34 : 14),
            vy: 0,
            grav: 0,
            life: 100,
            owner: a.owner,
            hit: a.hit,
            w: 56,
            h: 56,
            t: 0,
            color: a.palette.glow,
          });
          this.events.push({ kind: 'summon', x: a.x + a.facing * 70, y: GROUND - a.y - 128, dir: a.facing, power: 2, color: a.palette.glow });
        }
        if (a.t > 34) a.life = 0;
      } else if (a.kind === 'dash') {
        a.x += a.vx;
        if (a.x < 60 || a.x > STAGE_W - 60) a.life = 0;
        if (!a.hitDone && this.phase === 'fight') {
          const hb: Rect = { x: a.x - 42, y: GROUND - a.y - 190, w: 84, h: 190 };
          const hu = this.hurtBox(target);
          if (bump(hb, hu)) {
            a.hitDone = true;
            this.applyHit(owner, target, a.hit, a.facing, hb, hu);
            this.events.push({ kind: 'blast', x: target.x, y: GROUND - target.y - 120, dir: a.facing, power: 2, color: a.palette.glow });
          }
        }
        if (a.t > 55) a.life = 0;
      } else {
        a.vy -= 0.55;
        a.x += a.vx;
        a.y += a.vy;
        if (a.y < 0) a.y = 0;
        if (!a.hitDone && this.phase === 'fight') {
          const hb: Rect = { x: a.x - 42, y: GROUND - a.y - 170, w: 84, h: 170 };
          const hu = this.hurtBox(target);
          if (bump(hb, hu)) {
            a.hitDone = true;
            this.applyHit(owner, target, a.hit, a.facing, hb, hu);
            this.events.push({ kind: 'blast', x: target.x, y: GROUND - target.y - 120, dir: a.facing, power: 2, color: a.palette.glow });
          }
        }
        if (a.y <= 0) a.life = 0;
        if (a.t > 130) a.life = 0;
      }
    }
    this.assists = this.assists.filter((a) => a.life > 0);
  }

  /** Projection d'Oni : saisie au corps à corps sur la spéciale, dégâts massifs. */
  private throwStrike(f: Fighter, o: Fighter, m: Move): void {
    f.x = clamp(f.x + f.facing * 26, WALL, STAGE_W - WALL);
    o.x = clamp(f.x + f.facing * 125, WALL, STAGE_W - WALL);
    o.y = 0;
    o.vy = 0;
    o.vx = 0;
    this.events.push({ kind: 'summon', x: f.x, y: GROUND - f.y - 130, dir: f.facing, power: 3, color: f.palette.glow });
    const hu = this.hurtBox(o);
    const hb: Rect = { x: hu.x - 24, y: hu.y + 10, w: hu.w + 48, h: hu.h - 20 };
    this.applyHit(f, o, { ...m.hit, damage: 1500, launch: 10, hitstop: 16, push: 9 }, f.facing, hb, hu);
    this.events.push({ kind: 'blast', x: o.x, y: GROUND - o.y - 120, dir: f.facing, power: 3, color: f.palette.glow });
    f.mhit = true;
  }

  private spawnProjectile(f: Fighter, m: Move): void {
    const P = PROJ_PARAMS[f.charId] ?? {};
    this.projectiles.push({
      x: f.x + f.facing * 68,
      y: GROUND - f.y - 126,
      vx: f.facing * (P.vx ?? 13),
      vy: P.vy ?? 0,
      grav: P.grav ?? 0,
      life: P.life ?? 95,
      owner: f.idx,
      hit: m.hit,
      w: P.w ?? 62,
      h: P.h ?? 62,
      t: 0,
      color: f.palette.glow,
    });
    this.events.push({
      kind: 'summon',
      x: f.x + f.facing * 70,
      y: GROUND - f.y - 128,
      dir: f.facing,
      power: 2,
      color: f.palette.glow,
    });
  }

  private updateProjectiles(): void {
    for (const p of this.projectiles) {
      p.x += p.vx;
      p.vy += p.grav;
      p.y += p.vy;
      p.life--;
      if (p.grav > 0 && p.y >= GROUND - 24) {
        p.life = 0;
        this.events.push({ kind: 'land', x: p.x, y: GROUND - 4, dir: 1, power: 0, color: p.color });
        continue;
      }
      p.t++;
      const target = p.owner === 1 ? this.p2 : this.p1;
      const owner = p.owner === 1 ? this.p1 : this.p2;
      const r: Rect = { x: p.x - p.w / 2, y: p.y - p.h / 2, w: p.w, h: p.h };
      const hu = this.hurtBox(target);
      if (p.life > 0 && bump(r, hu)) {
        p.life = 0;
        const dir: 1 | -1 = p.vx > 0 ? 1 : -1;
        this.applyHit(owner, target, p.hit, dir, r, hu);
        this.events.push({ kind: 'blast', x: p.x, y: p.y, dir, power: 2, color: p.color });
      }
      if (p.x < 80 || p.x > STAGE_W - 80) p.life = 0;
    }
    if (this.projectiles.length) {
      this.projectiles = this.projectiles.filter((p) => p.life > 0);
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Fin de round                                                       */
  /* ------------------------------------------------------------------ */

  private endRound(): void {
    if (this.phase !== 'fight') return;
    this.phase = 'ko';
    this.koT = 0;

    let winner: 0 | 1 | 2 = 0;
    if (this.p1.hp <= 0 && this.p2.hp <= 0) winner = 0;
    else if (this.p2.hp <= 0) winner = 1;
    else if (this.p1.hp <= 0) winner = 2;
    else winner = this.p1.hp === this.p2.hp ? 0 : this.p1.hp > this.p2.hp ? 1 : 2;
    this.winner = winner;

    if (winner > 0) {
      const wi = winner - 1;
      this.roundWins[wi] = (this.roundWins[wi] ?? 0) + 1;
      if ((this.roundWins[wi] ?? 0) >= 2) this.matchWinner = winner;
    }

    const loser = winner === 1 ? this.p2 : winner === 2 ? this.p1 : null;
    if (loser) {
      loser.state = 'ko';
      loser.stun = 0;
      loser.move = null;
      loser.mt = 0;
      loser.vy = 8;
      loser.vx = loser.idx === 1 ? -7 : 7;
      loser.airborne = true;
      loser.y = Math.max(loser.y, 2);
    }

    this.freeze = 16;
    this.shake = 28;
    this.events.push({ kind: 'ko', x: 1200, y: GROUND - 220, dir: 1, power: 3 });
  }
}
