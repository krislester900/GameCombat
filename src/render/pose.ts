import { GROUND, HURT_W, type Assist, type Fighter } from '../game/sim';
import type { Palette } from '../game/types';

export type Pt = { x: number; y: number };

/** Angles en radians. 0 = membre qui pend vers le bas, positif = vers l'avant (+x local). */
export type Pose = {
  lean: number;
  hipY: number;
  head: number;
  armB: [number, number];
  armF: [number, number];
  legB: [number, number];
  legF: [number, number];
  rot: number;
  squash: number;
};

const copyPose = (p: Pose): Pose => ({
  lean: p.lean,
  hipY: p.hipY,
  head: p.head,
  armB: [p.armB[0], p.armB[1]],
  armF: [p.armF[0], p.armF[1]],
  legB: [p.legB[0], p.legB[1]],
  legF: [p.legF[0], p.legF[1]],
  rot: p.rot,
  squash: p.squash,
});

const easeOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const BASE: Pose = {
  lean: 0,
  hipY: -92,
  head: 0,
  armB: [-0.24, 0.2],
  armF: [0.22, 0.16],
  legB: [-0.1, 0.07],
  legF: [0.1, -0.07],
  rot: 0,
  squash: 1,
};

export function poseFor(f: Fighter): Pose {
  const p = copyPose(BASE);
  const breathe = Math.sin(f.anim * 0.055) * 1.6;

  if (f.state === 'ko') {
    p.rot = -1.45 * Math.min(1, f.koT / 26);
    p.armF = [0.9, 0.5];
    p.armB = [-0.7, -0.4];
    p.legF = [0.5, 0.3];
    p.legB = [-0.2, 0.25];
    p.lean = 0.2;
    return p;
  }

  switch (f.state) {
    case 'idle': {
      p.hipY += breathe;
      p.armF[0] += breathe * 0.01;
      p.armB[0] -= breathe * 0.01;
      p.lean = 0.05 + breathe * 0.004;
      if (f.blocking) {
        p.armF = [0.85, -1.0];
        p.armB = [0.95, -1.1];
        p.lean = 0.12;
      }
      break;
    }
    case 'walk': {
      const ph = Math.sin(f.anim * 0.3);
      p.legF = [0.42 * ph, -0.22 * ph - 0.05];
      p.legB = [-0.42 * ph, 0.22 * ph - 0.05];
      p.armF = [0.22 - 0.3 * ph, 0.16];
      p.armB = [-0.24 + 0.3 * ph, 0.2];
      p.lean = 0.08;
      p.hipY += Math.abs(ph) * 2 - 1;
      if (f.blocking) {
        p.armF = [0.85, -1.0];
        p.armB = [0.95, -1.1];
      }
      break;
    }
    case 'crouch': {
      p.hipY = -64;
      p.legF = [0.72, -1.32];
      p.legB = [-0.4, 1.05];
      p.armF = [0.5, -0.72];
      p.armB = [-0.1, 0.65];
      p.lean = 0.2;
      break;
    }
    case 'jump': {
      p.hipY = -90;
      p.legF = [0.6, -1.35];
      p.legB = [-0.15, -0.85];
      p.armF = [0.85, -0.5];
      p.armB = [-0.65, -0.3];
      p.lean = 0.12;
      break;
    }
    case 'dash': {
      p.lean = 0.34;
      p.hipY = -86;
      p.legF = [0.85, -0.25];
      p.legB = [-0.7, -0.15];
      p.armF = [-0.75, -0.45];
      p.armB = [-0.95, -0.35];
      break;
    }
    case 'hit': {
      p.lean = -0.3;
      p.head = -6;
      p.armF = [-0.55, -0.75];
      p.armB = [0.45, -0.5];
      p.legF = [-0.3, 0.2];
      p.legB = [0.25, -0.15];
      break;
    }
    case 'block': {
      p.hipY = -84;
      p.armF = [0.95, -1.15];
      p.armB = [1.02, -1.25];
      p.legF = [0.3, -0.2];
      p.legB = [-0.25, 0.18];
      p.lean = 0.16;
      break;
    }
    case 'attack': {
      const m = f.move;
      if (!m) break;
      const st = Math.max(1, m.startup);
      const ac = Math.max(1, m.active);
      const rc = Math.max(1, m.recovery);
      let e: number;
      if (f.mt < st) e = easeOut(f.mt / st);
      else if (f.mt < st + ac) e = 1;
      else e = Math.max(0, 1 - (f.mt - st - ac) / rc);

      if (m.kind === 'punch' && m.id === 'L') {
        p.armF = [lerp(0.22, 1.5, e), lerp(0.16, 0.04, e)];
        p.armB = [lerp(-0.24, -0.95, e), 0.3];
        p.legF = [0.3, -0.18];
        p.legB = [-0.38, 0.12];
        p.lean = 0.08 + 0.24 * e;
        p.hipY = -90;
      } else if (m.kind === 'kick') {
        p.legF = [lerp(0.1, 1.55, e), lerp(-0.07, 0.08, e)];
        p.legB = [-0.16, 0.13];
        p.armF = [lerp(0.22, -0.7, e), -0.4];
        p.armB = [lerp(-0.24, -1.05, e), -0.5];
        p.lean = -0.32 * e;
        p.hipY = -88 - 4 * e;
      } else if (m.kind === 'special') {
        p.armF = [lerp(0.22, 1.4, e), lerp(0.16, -0.06, e)];
        p.armB = [lerp(-0.24, 1.18, e), lerp(0.2, -0.02, e)];
        p.lean = 0.1 + 0.2 * e;
        p.hipY = -88;
        p.legF = [0.36, -0.2];
        p.legB = [-0.42, 0.16];
      } else if (m.kind === 'air') {
        p.armF = [lerp(0.22, 1.25, e), 0.35];
        p.armB = [lerp(-0.24, 0.95, e), 0.28];
        p.legF = [0.7, -1.1];
        p.legB = [-0.1, -0.8];
        p.lean = 0.35;
      } else {
        // heavy / uppercut
        p.armF = [lerp(0.22, 0.78, e), lerp(0.16, -0.62, e)];
        p.armB = [lerp(-0.24, 0.55, e), -0.45];
        p.lean = -0.12 - 0.36 * e;
        p.hipY = -88;
        p.legF = [0.5, -0.24];
        p.legB = [-0.55, 0.18];
      }
      break;
    }
    default:
      break;
  }
  return p;
}

const P = (base: Pt, ang: number, len: number): Pt => ({
  x: base.x + Math.sin(ang) * len,
  y: base.y + Math.cos(ang) * len,
});

type DrawOpts = {
  alpha?: number;
  tint?: string;
  glow?: boolean;
};

function limb(
  ctx: CanvasRenderingContext2D,
  a: Pt,
  b: Pt,
  c: Pt,
  width: number,
  color: string,
  cap = true,
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.lineTo(c.x, c.y);
  ctx.stroke();
  if (cap) {
    ctx.fillStyle = color;
    for (const p of [a, b, c]) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, width * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBody(
  ctx: CanvasRenderingContext2D,
  f: Fighter,
  pose: Pose,
  x: number,
  y: number,
  facing: 1 | -1,
  opts: DrawOpts = {},
): void {
  const pal: Palette = f.palette;
  const alpha = opts.alpha ?? 1;
  const tint = opts.tint;
  const col = (c: string) => tint ?? c;

  const feetY = GROUND - y;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, feetY);
  ctx.scale(facing, 1);
  ctx.rotate(pose.rot);
  ctx.scale(1, pose.squash);

  const hip: Pt = { x: 0, y: pose.hipY };
  const chest: Pt = {
    x: hip.x + Math.sin(pose.lean) * 60,
    y: hip.y - Math.cos(pose.lean) * 60,
  };
  const head: Pt = {
    x: chest.x + Math.sin(pose.lean) * 36 + pose.head + 2,
    y: chest.y - Math.cos(pose.lean) * 34 - 2,
  };

  const kneeB = P(hip, pose.legB[0], 49);
  const footB = P(kneeB, pose.legB[1], 47);
  const kneeF = P(hip, pose.legF[0], 49);
  const footF = P(kneeF, pose.legF[1], 47);
  const elbowB = P(chest, pose.armB[0], 43);
  const handB = P(elbowB, pose.armB[1], 40);
  const elbowF = P(chest, pose.armF[0], 43);
  const handF = P(elbowF, pose.armF[1], 40);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // jambe + bras arrière
  limb(ctx, hip, kneeB, footB, 23, col(pal.mainDark));
  limb(ctx, chest, elbowB, handB, 17, col(pal.mainDark));
  ctx.fillStyle = col(pal.accent);
  ctx.beginPath();
  ctx.arc(handB.x, handB.y, 9, 0, Math.PI * 2);
  ctx.fill();

  // torse
  ctx.strokeStyle = col(pal.main);
  ctx.lineWidth = 38;
  ctx.beginPath();
  ctx.moveTo(hip.x, hip.y + 6);
  ctx.lineTo(chest.x, chest.y);
  ctx.stroke();

  // ceinture
  ctx.strokeStyle = col(pal.accent);
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(hip.x - 16, hip.y + 2);
  ctx.lineTo(hip.x + 16, hip.y + 2);
  ctx.stroke();

  // jambe avant
  limb(ctx, hip, kneeF, footF, 24, col(pal.main));
  ctx.fillStyle = col(pal.accent);
  ctx.beginPath();
  ctx.arc(footF.x, footF.y, 12, 0, Math.PI * 2);
  ctx.fill();

  // bras avant
  limb(ctx, chest, elbowF, handF, 18, col(pal.main));
  ctx.fillStyle = col(pal.accent);
  ctx.beginPath();
  ctx.arc(handF.x, handF.y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = col(pal.glow);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(handF.x, handF.y, 10, 0, Math.PI * 2);
  ctx.stroke();

  // tête
  ctx.fillStyle = col(pal.skin);
  ctx.beginPath();
  ctx.arc(head.x, head.y, 21, 0, Math.PI * 2);
  ctx.fill();

  // cheveux (nuque + mèche arrière)
  ctx.fillStyle = col(pal.hair);
  ctx.beginPath();
  ctx.arc(head.x - 3, head.y - 2, 22, Math.PI * 0.55, Math.PI * 1.75);
  ctx.fill();
  const hairWave = Math.sin(f.anim * 0.12) * 4;
  ctx.beginPath();
  ctx.moveTo(head.x - 14, head.y - 14);
  ctx.quadraticCurveTo(head.x - 40, head.y - 6 + hairWave, head.x - 30, head.y + 20 + hairWave);
  ctx.quadraticCurveTo(head.x - 26, head.y + 2, head.x - 16, head.y - 2);
  ctx.closePath();
  ctx.fill();

  // visière / œil
  ctx.fillStyle = col(pal.accent);
  ctx.beginPath();
  ctx.ellipse(head.x + 9, head.y - 2, 10, 6, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = col(pal.glow);
  ctx.beginPath();
  ctx.ellipse(head.x + 11, head.y - 3, 4.5, 2.4, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // écharpe
  const t = f.anim * 0.13;
  ctx.strokeStyle = col(pal.accent);
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(chest.x - 6, chest.y - 4);
  ctx.bezierCurveTo(
    chest.x - 34,
    chest.y + 4 + Math.sin(t) * 7,
    chest.x - 62,
    chest.y + 12 + Math.sin(t + 1.1) * 12,
    chest.x - 92,
    chest.y + 2 + Math.sin(t + 2.2) * 16,
  );
  ctx.stroke();
  ctx.strokeStyle = col(pal.main);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(chest.x - 6, chest.y - 4);
  ctx.bezierCurveTo(
    chest.x - 34,
    chest.y + 4 + Math.sin(t) * 7,
    chest.x - 62,
    chest.y + 12 + Math.sin(t + 1.1) * 12,
    chest.x - 92,
    chest.y + 2 + Math.sin(t + 2.2) * 16,
  );
  ctx.stroke();

  ctx.restore();
}

type Ghost = { x: number; y: number; facing: 1 | -1; pose: Pose; life: number };

/** Échelle visuelle par personnage (les gabarits ont tous la même hauteur debout exportée). */
const CHAR_SCALE: Record<string, number> = {
  mai: 0.98, zephyr: 1.0, dramane: 1.04, zama: 1.08, astre: 0.97, 'sans-nom': 1.03,
  oni: 1.06, tao: 0.98, nuit: 0.98, yao: 0.94, directeur: 1.02, leo: 1.0, vil: 0.97,
  'demo-girl': 0.98, 'demo-boxer': 1.04,
};

/** Vue d'un combattant : gère les rémanences (afterimages) et l'aura. */
export class FighterView {
  private ghosts: Ghost[] = [];
  private img: HTMLImageElement | null;
  frames: Partial<Record<string, HTMLImageElement[]>> | null = null;
  /** hauteur debout en px dans les frames exportées (null = image unique ajustée à 212) */
  charPx: number | null = null;
  /** holder du manifest (charPx résolu après chargement réseau) */
  charPxSource: { charPx: number | null } | null = null;

  constructor(img: HTMLImageElement | null = null) {
    this.img = img;
  }

  private spriteReady(): boolean {
    if (this.frames) {
      for (const list of Object.values(this.frames)) {
        if (list && list.length > 0 && list[0].complete && list[0].naturalWidth > 0) return true;
      }
    }
    return !!this.img && this.img.complete && this.img.naturalWidth > 0;
  }

  update(f: Fighter): void {
    const busy =
      f.state === 'dash' ||
      f.state === 'hit' ||
      f.airborne ||
      (f.state === 'attack' && f.mt >= (f.move ? f.move.startup : 0) - 2);

    if (busy && Math.random() < 0.5) {
      this.ghosts.push({ x: f.x, y: f.y, facing: f.facing, pose: poseFor(f), life: 1 });
    }
    for (const g of this.ghosts) g.life -= 0.085;
    if (this.ghosts.length > 22) this.ghosts.splice(0, this.ghosts.length - 22);
    this.ghosts = this.ghosts.filter((g) => g.life > 0);
  }

  clear(): void {
    this.ghosts = [];
  }

  draw(ctx: CanvasRenderingContext2D, f: Fighter, debug = false): void {
    const pose = poseFor(f);
    const feetY = GROUND - f.y;

    // ombre au sol
    const h = Math.max(0, f.y);
    const sa = 0.32 * Math.max(0.25, 1 - h / 420);
    ctx.save();
    ctx.globalAlpha = sa;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.ellipse(f.x, GROUND + 2, 62 - h * 0.05, 14 - h * 0.012, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // aura pendant les coups
    const auraOn =
      (f.state === 'attack' && f.move && f.mt >= f.move.startup - 3) || f.state === 'hit' || f.flash > 0;
    if (auraOn) {
      const cy = feetY - 120;
      const g = ctx.createRadialGradient(f.x, cy, 8, f.x, cy, 130);
      g.addColorStop(0, f.palette.glow + '99');
      g.addColorStop(0.45, f.palette.glow + '33');
      g.addColorStop(1, f.palette.glow + '00');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, cy, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const useSprite = this.spriteReady();

    for (const gh of this.ghosts) {
      if (useSprite) {
        const gimg = this.frameImage(f) ?? this.img;
        if (gimg) this.drawSpriteFrame(ctx, gimg, gh.x, GROUND - gh.y, gh.facing, gh.pose.lean, gh.life * 0.35, 1, 1, 0, 1, CHAR_SCALE[f.charId] ?? 1);
      } else {
        drawBody(ctx, f, gh.pose, gh.x, gh.y, gh.facing, {
          alpha: gh.life * 0.3,
          tint: f.palette.glow,
        });
      }
    }

    if (useSprite) this.drawSpriteMain(ctx, f);
    else drawBody(ctx, f, pose, f.x, f.y, f.facing);

    // flash blanc à l'impact
    if (f.flash > 0) {
      const cy = feetY - 110;
      const g = ctx.createRadialGradient(f.x, cy, 4, f.x, cy, 90);
      g.addColorStop(0, `rgba(255,255,255,${0.55 * (f.flash / 5)})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(f.x, cy, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (debug) {
      ctx.save();
      ctx.strokeStyle = 'rgba(80,255,160,0.85)';
      ctx.lineWidth = 2;
      const hb = this.hurtRect(f);
      ctx.strokeRect(hb.x, hb.y, hb.w, hb.h);
      ctx.restore();
    }
  }

  private frameImage(f: Fighter): HTMLImageElement | null {
    if (!this.frames) return null;
    const F = this.frames;
    const pick = (...names: string[]): HTMLImageElement[] | null => {
      for (const n of names) {
        const l = F[n];
        if (l && l.length > 0) return l;
      }
      return null;
    };
    let list: HTMLImageElement[] | null = null;
    switch (f.state) {
      case 'walk':
        list = pick(f.blocking ? 'walk_back' : 'walk', 'walk', 'idle');
        break;
      case 'dash':
        list = pick('walk', 'idle');
        break;
      case 'jump':
        list = pick('jump', 'idle', 'walk');
        break;
      case 'hit':
        list = pick('hurt', 'block', 'idle');
        break;
      case 'block':
        list = pick('block', 'hurt', 'idle');
        break;
      case 'ko':
        list = pick('ko', 'hurt', 'idle');
        break;
      case 'attack': {
        const id = f.move?.id;
        const kind = f.move?.kind;
        if (id === 'jH') list = pick('air', 'kick', 'punch3', 'punch');
        else if (id === 'L') list = pick('punch', 'punch2', 'idle');
        else if (id === 'M') list = pick('punch2', 'kick', 'punch');
        else if (id === 'H') list = pick('punch3', 'kick', 'punch2', 'punch');
        else if (id === 'S') list = pick('special', 'punch3', 'kick', 'punch');
        else if (typeof id === 'string' && id.startsWith('c')) list = pick('crouch', 'block', 'punch', 'idle');
        else if (kind === 'kick') list = pick('kick', 'punch3', 'punch');
        else list = pick('punch', 'punch3', 'idle');
        break;
      }
      default:
        list = pick('idle', 'walk');
    }
    if (!list || list.length === 0) return null;
    const N = list.length;
    let idx: number;
    if (f.state === 'attack' && f.move) {
      const st = Math.max(1, f.move.startup);
      const ac = Math.max(1, f.move.active);
      const rc = Math.max(1, f.move.recovery);
      if (f.mt < st) idx = Math.floor((f.mt / st) * Math.ceil(N * 0.45));
      else if (f.mt < st + ac) {
        const p = (f.mt - st) / ac;
        idx = Math.floor(N * 0.45 + p * (N - 1 - N * 0.45));
      } else {
        const p = Math.min(1, (f.mt - st - ac) / rc);
        idx = Math.floor((N - 1) * (1 - p) + Math.floor(N * 0.3) * p);
      }
    } else if (f.state === 'walk') idx = Math.floor(f.anim / 6) % N;
    else if (f.state === 'dash') idx = Math.floor(f.anim / 3) % N;
    else if (f.state === 'ko') idx = Math.min(N - 1, Math.floor(f.koT / 9));
    else if (f.state === 'jump') idx = Math.floor(f.anim / 12) % N;
    else if (f.state === 'block') idx = Math.floor(f.anim / 9) % N;
    else idx = Math.floor(f.anim / 10) % N;
    idx = Math.max(0, Math.min(N - 1, idx));
    const im = list[idx];
    if (im.complete && im.naturalWidth > 0) return im;
    const first = list[0];
    return first.complete && first.naturalWidth > 0 ? first : null;
  }

  /** Dessine l'illustration découpée, ancrée aux pieds, avec transformations. */
  private drawSpriteFrame(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    x: number,
    feetY: number,
    facing: 1 | -1,
    lean: number,
    alpha: number,
    sx = 1,
    sy = 1,
    ox = 0,
    bright = 1,
    charScale = 1,
  ): void {
    const cp = this.charPxSource?.charPx ?? this.charPx;
    const targetH = (cp ? (img.naturalHeight * 212) / cp : 212) * charScale;
    const w = (img.naturalWidth / img.naturalHeight) * targetH;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x, feetY);
    ctx.scale(facing, 1);
    ctx.rotate(lean);
    ctx.scale(sx, sy);
    if (bright !== 1) ctx.filter = `brightness(${bright})`;
    ctx.drawImage(img, -w / 2 + ox, -targetH, w, targetH);
    ctx.restore();
  }

  /** Dessine un assist appelé par un combattant (frame selon son type d'attaque). */
  drawAssist(ctx: CanvasRenderingContext2D, a: Assist): void {
    const sc = CHAR_SCALE[a.charId] ?? 0.95;
    if (!this.frames) {
      if (this.img && this.img.complete && this.img.naturalWidth > 0) {
        this.drawSpriteFrame(ctx, this.img, a.x, GROUND - a.y, a.facing, 0, 1, 1, 1, 0, 1, sc);
      }
      return;
    }
    const list =
      a.kind === 'drop'
        ? (this.frames.jump ?? this.frames.air ?? this.frames.idle)
        : a.kind === 'dash'
          ? (this.frames.walk ?? this.frames.idle)
          : (this.frames.special ?? this.frames.punch3 ?? this.frames.punch ?? this.frames.idle);
    if (!list || list.length === 0) return;
    const im = list[Math.min(list.length - 1, Math.floor(a.t / 4))];
    if (!im || !im.complete || im.naturalWidth <= 0) return;
    const lean = a.kind === 'dash' ? 0.25 : a.kind === 'drop' ? -0.15 : 0.05;
    const alpha = a.kind === 'shot' && a.t > 28 ? Math.max(0, (34 - a.t) / 6) : 1;
    this.drawSpriteFrame(ctx, im, a.x, GROUND - a.y, a.facing, lean, alpha, 1, 1, 0, 1, sc);
  }

  private drawSpriteMain(ctx: CanvasRenderingContext2D, f: Fighter): void {
    let lean = 0.05;
    let bob = Math.sin(f.anim * 0.055) * 2;
    let sx = 1;
    let sy = 1;
    let ox = 0;
    let rot = 0;

    switch (f.state) {
      case 'walk':
        bob = -Math.abs(Math.sin(f.anim * 0.3)) * 3;
        lean = 0.09;
        break;
      case 'crouch':
        sy = 0.8;
        sx = 1.07;
        lean = 0.14;
        bob = 0;
        break;
      case 'jump':
        rot = Math.max(-0.18, Math.min(0.22, f.vy * 0.012));
        lean = 0.1;
        bob = 0;
        break;
      case 'dash':
        lean = 0.32;
        sx = 1.13;
        sy = 0.94;
        bob = 0;
        break;
      case 'hit':
        lean = -0.28;
        ox = -7;
        bob = 0;
        break;
      case 'block':
        lean = -0.1;
        ox = -4;
        bob = 0;
        break;
      case 'ko':
        rot = -1.45 * Math.min(1, f.koT / 26);
        lean = 0;
        bob = 0;
        break;
      case 'attack': {
        bob = 0;
        const m = f.move;
        if (m) {
          const st = Math.max(1, m.startup);
          const ac = Math.max(1, m.active);
          const rc = Math.max(1, m.recovery);
          if (f.mt < st) {
            const w = f.mt / st; // anticipation : tassé et reculé
            ox = -16 * w;
            lean = -0.14 * w;
            sx = 1 + 0.1 * w;
            sy = 1 - 0.08 * w;
          } else if (f.mt < st + ac) {
            ox = 20;
            lean = 0.24;
            sx = 1.08;
            sy = 0.97;
          } else {
            const k = Math.max(0, 1 - (f.mt - st - ac) / rc);
            ox = 20 * k;
            lean = 0.24 * k;
            sx = 1 + 0.08 * k;
            sy = 1 - 0.03 * k;
          }
        }
        break;
      }
      default:
        break;
    }

    if (f.landT > 0) {
      const lk = f.landT / 7;
      sy *= 1 - 0.13 * lk;
      sx *= 1 + 0.09 * lk;
    }
    const bright = f.flash > 0 ? 1 + f.flash * 0.35 : 1;
    const airScale = 1 + Math.min(0.08, f.y * 0.0003);
    const fimg = this.frameImage(f);
    if (fimg) {
      const lean2 = f.state === 'attack' ? lean : f.state === 'ko' && this.frames?.ko ? 0 : rot;
      this.drawSpriteFrame(ctx, fimg, f.x, GROUND - f.y, f.facing, lean2, 1, sx, sy, ox, bright, (CHAR_SCALE[f.charId] ?? 1) * airScale);
    } else {
      const feetY = GROUND - f.y + bob;
      this.drawSpriteFrame(ctx, this.img!, f.x, feetY, f.facing, lean + rot, 1, sx, sy, ox, bright, airScale);
    }
  }

  private hurtRect(f: Fighter): { x: number; y: number; w: number; h: number } {
    const h = f.state === 'crouch' ? 134 : f.airborne ? 176 : 196;
    const w = HURT_W[f.charId] ?? 88;
    return { x: f.x - w / 2, y: GROUND - f.y - h, w, h };
  }
}
