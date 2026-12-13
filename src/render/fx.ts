import type { FxEvent } from '../game/types';
import type { Proj } from '../game/sim';

type Kind = 'shard' | 'dust' | 'ring' | 'flash' | 'streak' | 'spark' | 'boom';

type Particle = {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  color: string;
  grav: number;
  rot?: number;
};

type FloatText = {
  x: number;
  y: number;
  vy: number;
  life: number;
  max: number;
  text: string;
  color: string;
  size: number;
};

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

export class Fx {
  private sparkImgs: HTMLImageElement[] = [];
  private boomImgs: HTMLImageElement[] = [];

  constructor() {
    for (let i = 0; i < 2; i++) {
      const im = new Image();
      im.src = `/fx/hitspark/${i}.png`;
      this.sparkImgs.push(im);
    }
    for (let i = 0; i < 4; i++) {
      const im = new Image();
      im.src = `/fx/explosion/${i}.png`;
      this.boomImgs.push(im);
    }
  }

  parts: Particle[] = [];
  texts: FloatText[] = [];
  flash = 0;
  zoomPunch = 0;

  clear(): void {
    this.parts = [];
    this.texts = [];
    this.flash = 0;
    this.zoomPunch = 0;
  }

  spawn(ev: FxEvent): void {
    const dir = ev.dir || 1;
    switch (ev.kind) {
      case 'hit': {
        const p = ev.power;
        this.flash = Math.min(0.55, Math.max(this.flash, p / 34));
        this.zoomPunch = Math.max(this.zoomPunch, p / 90);
        this.parts.push({
          kind: 'flash',
          x: ev.x,
          y: ev.y,
          vx: 0,
          vy: 0,
          life: 9,
          max: 9,
          size: 26 + p * 3.4,
          color: '#ffffff',
          grav: 0,
        });
        this.parts.push({
          kind: 'spark',
          x: ev.x,
          y: ev.y,
          vx: dir * 2,
          vy: 0,
          life: 10,
          max: 10,
          size: 34 + p * 4,
          color: '#ffffff',
          grav: 0,
          rot: (dir > 0 ? 0 : Math.PI) + rnd(-0.45, 0.45),
        });
        this.parts.push({
          kind: 'ring',
          x: ev.x,
          y: ev.y,
          vx: dir * 3,
          vy: 0,
          life: 14,
          max: 14,
          size: 20 + p * 6,
          color: ev.color ?? '#ffe9a8',
          grav: 0,
        });
        const n = 8 + Math.round(p * 1.8);
        for (let i = 0; i < n; i++) {
          const a = rnd(-0.9, 0.9) + (dir > 0 ? 0 : Math.PI);
          const sp = rnd(5, 15) * (0.6 + p / 18);
          this.parts.push({
            kind: 'shard',
            x: ev.x,
            y: ev.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 2,
            life: rnd(10, 20),
            max: 20,
            size: rnd(1.8, 4.2),
            color: i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? (ev.color ?? '#ffe9a8') : '#ffb45e',
            grav: 0.5,
          });
        }
        if (ev.text) {
          this.texts.push({
            x: ev.x,
            y: ev.y - 30,
            vy: -1.6,
            life: 34,
            max: 34,
            text: ev.text,
            color: p >= 12 ? '#ffd76e' : '#ffffff',
            size: p >= 12 ? 40 : 30,
          });
        }
        break;
      }
      case 'block': {
        this.parts.push({
          kind: 'ring',
          x: ev.x,
          y: ev.y,
          vx: dir * 2,
          vy: 0,
          life: 12,
          max: 12,
          size: 26,
          color: ev.color ?? '#9fe8ff',
          grav: 0,
        });
        for (let i = 0; i < 5; i++) {
          const a = rnd(-1.4, 1.4) + (dir > 0 ? Math.PI : 0);
          this.parts.push({
            kind: 'streak',
            x: ev.x,
            y: ev.y,
            vx: Math.cos(a) * rnd(4, 9),
            vy: Math.sin(a) * rnd(4, 9),
            life: 10,
            max: 10,
            size: 2,
            color: '#bff4ff',
            grav: 0,
          });
        }
        break;
      }
      case 'whoosh': {
        for (let i = 0; i < 3; i++) {
          this.parts.push({
            kind: 'streak',
            x: ev.x + rnd(-20, 20),
            y: ev.y + rnd(-30, 30),
            vx: dir * rnd(3, 7),
            vy: rnd(-0.6, 0.6),
            life: 9,
            max: 9,
            size: 1.6,
            color: 'rgba(200,235,255,0.9)',
            grav: 0,
          });
        }
        break;
      }
      case 'dash': {
        for (let i = 0; i < 7; i++) {
          this.parts.push({
            kind: 'dust',
            x: ev.x + rnd(-30, 30),
            y: ev.y - rnd(0, 14),
            vx: -dir * rnd(1, 4),
            vy: -rnd(0.4, 2.4),
            life: rnd(14, 26),
            max: 26,
            size: rnd(4, 11),
            color: 'rgba(190,215,255,0.5)',
            grav: -0.02,
          });
        }
        break;
      }
      case 'land': {
        for (let i = 0; i < 6; i++) {
          this.parts.push({
            kind: 'dust',
            x: ev.x + rnd(-26, 26),
            y: ev.y,
            vx: rnd(-2.2, 2.2),
            vy: -rnd(0.2, 1.6),
            life: rnd(12, 22),
            max: 22,
            size: rnd(5, 12),
            color: 'rgba(200,220,255,0.38)',
            grav: -0.03,
          });
        }
        break;
      }
      case 'summon': {
        this.parts.push({
          kind: 'flash',
          x: ev.x,
          y: ev.y,
          vx: 0,
          vy: 0,
          life: 12,
          max: 12,
          size: 42,
          color: '#ffd9a0',
          grav: 0,
        });
        this.parts.push({
          kind: 'ring',
          x: ev.x,
          y: ev.y,
          vx: 0,
          vy: 0,
          life: 16,
          max: 16,
          size: 48,
          color: ev.color ?? '#ffcf7a',
          grav: 0,
        });
        break;
      }
      case 'blast': {
        this.flash = Math.max(this.flash, 0.3);
        this.parts.push({
          kind: 'flash',
          x: ev.x,
          y: ev.y,
          vx: 0,
          vy: 0,
          life: 14,
          max: 14,
          size: 70,
          color: '#fff2d0',
          grav: 0,
        });
        this.parts.push({
          kind: 'ring',
          x: ev.x,
          y: ev.y,
          vx: 0,
          vy: 0,
          life: 18,
          max: 18,
          size: 90,
          color: ev.color ?? '#ffcf7a',
          grav: 0,
        });
        for (let i = 0; i < 14; i++) {
          const a = rnd(0, Math.PI * 2);
          this.parts.push({
            kind: 'shard',
            x: ev.x,
            y: ev.y,
            vx: Math.cos(a) * rnd(4, 12),
            vy: Math.sin(a) * rnd(4, 12),
            life: rnd(12, 24),
            max: 24,
            size: rnd(2, 4),
            color: i % 2 ? (ev.color ?? '#ffcf7a') : '#ffffff',
            grav: 0.3,
          });
        }
        break;
      }
      case 'counter': {
        this.parts.push({
          kind: 'ring',
          x: ev.x,
          y: ev.y,
          vx: dir * 2,
          vy: 0,
          life: 16,
          max: 16,
          size: 56,
          color: ev.color ?? '#ffd76e',
          grav: 0,
        });
        this.texts.push({
          x: ev.x,
          y: ev.y - 16,
          vy: -1.2,
          life: 36,
          max: 36,
          text: 'COUNTER!',
          color: '#ffd76e',
          size: 34,
        });
        break;
      }
      case 'step': {
        for (let i = 0; i < 3; i++) {
          this.parts.push({
            kind: 'dust',
            x: ev.x + rnd(-16, 16),
            y: ev.y,
            vx: rnd(-1, 1),
            vy: -rnd(0.2, 0.9),
            life: rnd(8, 14),
            max: 14,
            size: rnd(3, 7),
            color: 'rgba(190,215,255,0.35)',
            grav: -0.02,
          });
        }
        break;
      }
      case 'ko': {
        this.flash = 1;
        this.parts.push({
          kind: 'boom',
          x: ev.x,
          y: ev.y,
          vx: 0,
          vy: 0,
          life: 24,
          max: 24,
          size: 250,
          color: '#ffffff',
          grav: 0,
          rot: 0,
        });
        this.zoomPunch = 0.5;
        this.parts.push({
          kind: 'flash',
          x: ev.x,
          y: ev.y,
          vx: 0,
          vy: 0,
          life: 26,
          max: 26,
          size: 200,
          color: '#ffffff',
          grav: 0,
        });
        this.parts.push({
          kind: 'ring',
          x: ev.x,
          y: ev.y,
          vx: 0,
          vy: 0,
          life: 30,
          max: 30,
          size: 260,
          color: '#ff6b9a',
          grav: 0,
        });
        for (let i = 0; i < 30; i++) {
          const a = rnd(0, Math.PI * 2);
          const sp = rnd(3, 14);
          this.parts.push({
            kind: 'shard',
            x: ev.x,
            y: ev.y,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp,
            life: rnd(20, 40),
            max: 40,
            size: rnd(2, 5),
            color: i % 2 ? '#fff' : '#ffb0c8',
            grav: 0.25,
          });
        }
        break;
      }
    }
  }

  update(): void {
    this.flash *= 0.86;
    if (this.flash < 0.01) this.flash = 0;
    this.zoomPunch *= 0.9;

    for (const p of this.parts) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.grav;
      p.vx *= 0.965;
      p.life--;
    }
    if (this.parts.length > 260) this.parts.splice(0, this.parts.length - 260);
    this.parts = this.parts.filter((p) => p.life > 0);

    for (const t of this.texts) {
      t.y += t.vy;
      t.vy *= 0.94;
      t.life--;
    }
    this.texts = this.texts.filter((t) => t.life > 0);
  }

  /** Dessiné dans le repère monde. */
  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of this.parts) {
      const k = Math.max(0, p.life / p.max);
      switch (p.kind) {
        case 'shard': {
          ctx.globalAlpha = k;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 1.7, p.y - p.vy * 1.7);
          ctx.stroke();
          break;
        }
        case 'streak': {
          ctx.globalAlpha = k * 0.8;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 2.4, p.y - p.vy * 2.4);
          ctx.stroke();
          break;
        }
        case 'dust': {
          ctx.globalAlpha = k * 0.5;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.6 + (1 - k) * 0.9), 0, Math.PI * 2);
          ctx.fill();
          break;
        }
        case 'ring': {
          const r = p.size * (1 - k) + 8;
          ctx.globalAlpha = k * 0.9;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2 + 7 * k;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case 'spark': {
          const im = this.sparkImgs[p.life > 5 ? 0 : 1] ?? this.sparkImgs[0];
          if (im && im.complete && im.naturalWidth > 0) {
            const w = p.size * 2.2;
            const h = (im.naturalHeight * w) / im.naturalWidth;
            ctx.save();
            ctx.globalAlpha = Math.min(1, k * 1.6);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot ?? 0);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(im, -w / 2, -h / 2, w, h);
            ctx.restore();
          }
          break;
        }
        case 'boom': {
          const idx = Math.min(3, Math.floor((p.max - p.life) / 6));
          const im = this.boomImgs[idx] ?? this.boomImgs[0];
          if (im && im.complete && im.naturalWidth > 0) {
            const h = p.size * 0.95;
            const w = (im.naturalWidth * h) / im.naturalHeight;
            ctx.save();
            ctx.globalAlpha = Math.min(1, k * 1.8);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(im, p.x - w / 2, p.y - h / 2, w, h);
            ctx.restore();
          }
          break;
        }
        case 'flash': {
          const r = p.size * (1.2 - k * 0.5);
          const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
          g.addColorStop(0, p.color);
          g.addColorStop(0.45, 'rgba(255,255,255,0.35)');
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.globalAlpha = k * 0.9;
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
          break;
        }
      }
    }
    ctx.restore();

    // chiffres de dégâts
    for (const t of this.texts) {
      const k = Math.min(1, t.life / t.max);
      ctx.save();
      ctx.globalAlpha = k;
      ctx.font = `900 ${t.size}px "Trebuchet MS", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(10,10,20,0.75)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }
  }
}

export function drawProjectiles(ctx: CanvasRenderingContext2D, projectiles: Proj[], t: number): void {
  for (const p of projectiles) {
    const pulse = 1 + Math.sin(p.t * 0.4) * 0.12;
    const r = 26 * pulse;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, r * 2.6);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.25, p.color);
    g.addColorStop(0.55, p.color + '73');
    g.addColorStop(1, p.color + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r * 2.6, 0, Math.PI * 2);
    ctx.fill();
    // traînée (éclair zigzagant si très rapide, traînée lisse sinon)
    ctx.globalAlpha = 0.65;
    ctx.strokeStyle = p.color + 'd9';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (Math.abs(p.vx) > 20) {
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      const sgn = Math.sign(p.vx) || 1;
      for (let i = 1; i <= 6; i++) {
        const off = Math.sin(p.t * 1.7 + i * 2.3) * (10 - i);
        ctx.lineTo(p.x - sgn * i * 17, p.y + off + Math.sin(t * 0.3 + i) * 2);
      }
      ctx.stroke();
    } else {
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.sign(p.vx) * 70, p.y + Math.sin(t * 0.3) * 3);
      ctx.stroke();
    }
    ctx.restore();
  }
}
