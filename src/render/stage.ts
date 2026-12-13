import { GROUND, STAGE_W, WALL } from '../game/sim';

const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const LAYER_W = 1200;
const LAYER_H = 470;

function bake(w: number, h: number, paint: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  if (c) paint(c, w, h);
  return cv;
}

function bakeFar(): HTMLCanvasElement {
  return bake(LAYER_W, LAYER_H, (c, w, h) => {
    const rnd = mulberry32(1337);
    // tours lointaines
    for (let i = 0; i < 26; i++) {
      const bw = 40 + rnd() * 90;
      const bx = rnd() * w;
      const bh = 70 + rnd() * 250;
      c.fillStyle = `rgba(20,26,64,${0.55 + rnd() * 0.35})`;
      c.fillRect(bx, h - bh, bw, bh);
      // fenêtres
      const cols = Math.max(1, Math.floor(bw / 16));
      const rows = Math.max(1, Math.floor(bh / 22));
      for (let cx = 0; cx < cols; cx++) {
        for (let cy = 0; cy < rows; cy++) {
          if (rnd() > 0.72) {
            c.fillStyle = rnd() > 0.5 ? 'rgba(90,210,255,0.35)' : 'rgba(255,120,180,0.3)';
            c.fillRect(bx + 6 + cx * 14, h - bh + 8 + cy * 20, 4, 6);
          }
        }
      }
    }
    // brume
    const g = c.createLinearGradient(0, h - 160, 0, h);
    g.addColorStop(0, 'rgba(90,40,120,0)');
    g.addColorStop(1, 'rgba(120,50,130,0.35)');
    c.fillStyle = g;
    c.fillRect(0, h - 160, w, 160);
  });
}

function bakeMid(): HTMLCanvasElement {
  return bake(LAYER_W, LAYER_H, (c, w, h) => {
    const rnd = mulberry32(90210);
    for (let i = 0; i < 14; i++) {
      const bw = 90 + rnd() * 160;
      const bx = (i / 14) * w + rnd() * 40;
      const bh = 130 + rnd() * 230;
      c.fillStyle = i % 2 ? '#0a0d1f' : '#0c1026';
      c.fillRect(bx, h - bh, bw, bh);
      // néons de toit
      c.fillStyle = i % 3 === 0 ? 'rgba(80,220,255,0.5)' : 'rgba(255,80,140,0.45)';
      c.fillRect(bx + 6, h - bh + 6, bw - 12, 3);
      // fenêtres allumées
      for (let k = 0; k < 8; k++) {
        const wx = bx + 10 + rnd() * (bw - 24);
        const wy = h - bh + 26 + rnd() * (bh - 50);
        c.fillStyle = rnd() > 0.6 ? 'rgba(140,235,255,0.22)' : 'rgba(255,170,210,0.16)';
        c.fillRect(wx, wy, 9, 13);
      }
      // antenne
      if (rnd() > 0.5) {
        c.fillStyle = '#0d1226';
        c.fillRect(bx + bw * 0.5, h - bh - 46, 4, 46);
        c.fillStyle = 'rgba(255,90,120,0.9)';
        c.beginPath();
        c.arc(bx + bw * 0.5 + 2, h - bh - 48, 3, 0, Math.PI * 2);
        c.fill();
      }
    }
  });
}

function bakeNear(): HTMLCanvasElement {
  return bake(LAYER_W, LAYER_H, (c, w, h) => {
    const rnd = mulberry32(4242);
    // toits au premier plan
    c.fillStyle = '#04050c';
    c.beginPath();
    c.moveTo(0, h);
    let x = 0;
    while (x < w) {
      const bw = 120 + rnd() * 220;
      const bh = 30 + rnd() * 70;
      c.lineTo(x, h - bh);
      c.lineTo(x + bw, h - bh - rnd() * 10);
      x += bw;
    }
    c.lineTo(w, h);
    c.closePath();
    c.fill();

    // rambardes lumineuses
    for (let i = 0; i < 5; i++) {
      const bx = rnd() * w;
      const by = h - 20 - rnd() * 40;
      c.strokeStyle = 'rgba(120,220,255,0.18)';
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(bx, by);
      c.lineTo(bx + 40 + rnd() * 60, by);
      c.stroke();
    }
  });
}

type Petal = { x: number; y: number; vx: number; vy: number; r: number; a: number; spin: number; hue: string };

/** Bande de premier plan (silhouettes rares) : défile plus vite que la caméra = profondeur 2.5D. */
function bakeFgStrip(): HTMLCanvasElement {
  return bake(1200, 170, (c, w, h) => {
    const rnd = mulberry32(555);
    c.fillStyle = 'rgba(2,3,8,0.94)';
    // piliers espacés (ils passent devant les combattants)
    for (const px of [70, 420, 760, 1060]) {
      const pw = 22 + rnd() * 14;
      c.fillRect(px, 0, pw, h);
      c.fillRect(px - 6, 0, pw + 12, 16);
    }
    // blocs bas
    let x = 0;
    while (x < w) {
      const bw = 90 + rnd() * 170;
      const bh = 18 + rnd() * 30;
      c.fillRect(x, h - bh, bw, bh);
      x += bw + 30 + rnd() * 80;
    }
    // liseré lumineux sur les bords supérieurs
    c.strokeStyle = 'rgba(120,220,255,0.5)';
    c.lineWidth = 2;
    for (const px of [70, 420, 760, 1060]) {
      c.beginPath();
      c.moveTo(px, 2);
      c.lineTo(px, h * 0.55);
      c.stroke();
    }
    // enseignes accrochées
    for (const [ex, ey] of [[180, 26], [560, 40], [900, 22]] as const) {
      c.fillRect(ex, ey, 54, 12);
      c.strokeStyle = 'rgba(255,110,160,0.55)';
      c.lineWidth = 4;
      c.strokeRect(ex, ey, 54, 12);
    }
  });
}

export class Stage {
  photoBg: HTMLImageElement | null = null;
  photoBg2: HTMLImageElement | null = null;
  photoBg3: HTMLImageElement | null = null;
  photoBg4: HTMLImageElement | null = null;
  private layerSets: Record<number, { imgs: HTMLImageElement[]; factors: number[] }> = {};
  private queenBg: HTMLImageElement | null = null;
  private queenFg: HTMLImageElement | null = null;
  private far = bakeFar();
  private mid = bakeMid();
  private near = bakeNear();
  private fgStrip = bakeFgStrip();
  theme = 0;
  private city: HTMLImageElement[] = [];
  private rain: { x: number; y: number; l: number; v: number }[] = [];
  private lastCamX = STAGE_W / 2;
  private petals: Petal[] = [];
  private stars: { x: number; y: number; r: number; p: number }[] = [];

  constructor() {
    const rnd = mulberry32(7);
    for (let i = 0; i < 70; i++) {
      this.stars.push({
        x: rnd() * 1600,
        y: rnd() * 380,
        r: 0.6 + rnd() * 1.5,
        p: 0.4 + rnd() * 1.6,
      });
    }
    for (let i = 0; i < 38; i++) {
      this.petals.push({
        x: rnd() * 1600,
        y: rnd() * 720,
        vx: -0.25 - rnd() * 0.5,
        vy: 0.25 + rnd() * 0.6,
        r: 2 + rnd() * 4,
        a: 0.2 + rnd() * 0.4,
        spin: rnd() * Math.PI * 2,
        hue: rnd() > 0.55 ? 'rgba(255,150,190,' : 'rgba(150,225,255,',
      });
    }
    const qbg = new Image();
    qbg.src = '/stages/queen_bg.png';
    this.queenBg = qbg;
    const qfg = new Image();
    qfg.src = '/stages/queen_fg.png';
    this.queenFg = qfg;
    const loadImgs = (paths: string[]) =>
      paths.map((src) => {
        const im = new Image();
        im.src = src;
        return im;
      });
    const scene = (name: string) => ({
      imgs: loadImgs([1, 2, 3, 4].map((i) => `/stages/scenes/${name}/${i}.png`)),
      factors: [0, 0.2, 0.5, 1.0],
    });
    this.layerSets = {
      8: {
        imgs: loadImgs([
          '/stages/mountain/sky.png',
          '/stages/mountain/far-mountains.png',
          '/stages/mountain/middle-mountains.png',
          '/stages/mountain/far-trees.png',
          '/stages/mountain/myst.png',
          '/stages/mountain/near-trees.png',
        ]),
        factors: [0.02, 0.08, 0.16, 0.3, 0.38, 0.5],
      },
      9: scene('night-city'),
      10: scene('beach'),
      11: scene('cave'),
      12: scene('desert'),
      13: scene('forest'),
      14: scene('snow-mountains'),
    };
    for (const n of ['BG', 'Background 1', 'Middle', 'Foreground']) {
      const im = new Image();
      im.src = `/stages/city/${n}.png`;
      this.city.push(im);
    }
    for (let i = 0; i < 70; i++) {
      this.rain.push({ x: rnd() * 1600, y: rnd() * 720, l: 10 + rnd() * 14, v: 9 + rnd() * 8 });
    }
  }

  setTheme(i: number): void {
    this.theme = i;
  }

  drawSky(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, camX: number, t: number): void {
    const H = Math.max(GROUND + 120, viewH);
    const skies = [
      ['#060713', '#120d2c', '#33144a', '#6e2359', '#b03a63'],
      ['#04121f', '#07304a', '#0d5a6e', '#c76a35', '#e8935a'],
      ['#120a24', '#33144a', '#7a2a5e', '#c75a3a', '#e8a34e'],
      ['#030814', '#071426', '#0d2b45', '#14506e', '#1d7a8c'],
    ] as const;
    const sky = skies[this.theme] ?? skies[0];
    const g = ctx.createLinearGradient(0, 0, 0, H);
    sky.forEach((c, i) => g.addColorStop(i / (sky.length - 1), c));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, H);

    // étoiles
    for (const s of this.stars) {
      const sx = ((s.x - camX * 0.04) % 1600 + 1600) % 1600;
      if (sx > viewW + 4) continue;
      const tw = 0.55 + 0.45 * Math.sin(t * 0.002 * s.p + s.x);
      ctx.fillStyle = `rgba(220,240,255,${0.35 * tw})`;
      ctx.beginPath();
      ctx.arc(sx, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // lune
    const mx = viewW * 0.8 - camX * 0.03;
    const my = 150;
    const halo = ctx.createRadialGradient(mx, my, 20, mx, my, 190);
    halo.addColorStop(0, 'rgba(255,220,240,0.5)');
    halo.addColorStop(0.35, 'rgba(220,150,220,0.16)');
    halo.addColorStop(1, 'rgba(160,80,200,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, 190, 0, Math.PI * 2);
    ctx.fill();

    const moon = ctx.createRadialGradient(mx - 18, my - 18, 10, mx, my, 74);
    moon.addColorStop(0, '#fff8fb');
    moon.addColorStop(0.7, '#f2cfe6');
    moon.addColorStop(1, '#d59fd0');
    ctx.fillStyle = moon;
    ctx.beginPath();
    ctx.arc(mx, my, 72, 0, Math.PI * 2);
    ctx.fill();

    // nuages fins
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#7a5aa8';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 520 - camX * 0.08) % (viewW + 700) + viewW + 700) % (viewW + 700) - 300;
      ctx.beginPath();
      ctx.ellipse(cx, 210 + i * 42, 220, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawParallax(ctx: CanvasRenderingContext2D, viewW: number, camX: number): void {
    this.lastCamX = camX;
    if (this.theme === 1 || this.theme === 3) {
      if (this.drawCity(ctx, viewW, camX)) {
        if (this.theme === 3) {
          const g2 = ctx.createLinearGradient(0, 0, 0, GROUND + 40);
          g2.addColorStop(0, 'rgba(6,24,48,0.42)');
          g2.addColorStop(1, 'rgba(6,24,48,0.08)');
          ctx.fillStyle = g2;
          ctx.fillRect(0, 0, viewW, GROUND + 40);
        }
        return;
      }
    }
    if (this.theme === 2) {
      this.tile(ctx, this.far, viewW, camX * 0.16, GROUND - LAYER_H);
      this.tile(ctx, this.mid, viewW, camX * 0.34, GROUND - LAYER_H + 8);
      this.tile(ctx, this.near, viewW, camX * 0.62, GROUND - LAYER_H + 26);
      return;
    }
    const set = this.layerSets[this.theme];
    if (set && this.drawLayers(ctx, viewW, camX, set)) return;
    if (this.theme === 6) {
      const bg = this.queenBg;
      if (bg && bg.complete && bg.naturalWidth > 0) {
        const H = GROUND + 40;
        const sc = Math.max(viewW / bg.naturalWidth, H / bg.naturalHeight);
        const dw = bg.naturalWidth * sc;
        const dh = bg.naturalHeight * sc;
        let x = (viewW - dw) / 2 - (camX - STAGE_W / 2) * 0.04;
        x = Math.max(viewW - dw, Math.min(0, x));
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(bg, x, (H - dh) / 2, dw, dh);
        ctx.restore();
        const g3 = ctx.createLinearGradient(0, H - 260, 0, H);
        g3.addColorStop(0, 'rgba(5,6,12,0)');
        g3.addColorStop(1, 'rgba(5,6,12,0.72)');
        ctx.fillStyle = g3;
        ctx.fillRect(0, H - 260, viewW, 260);
        return;
      }
    }
    const img =
      this.theme === 4 ? this.photoBg2 : this.theme === 5 ? this.photoBg3 : this.theme === 7 ? this.photoBg4 : this.photoBg;
    if (img && img.complete && img.naturalWidth > 0) {
      const H = GROUND + 40;
      const scale = Math.max(viewW / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      let x = (viewW - dw) / 2 - (camX - STAGE_W / 2) * 0.03;
      x = Math.max(viewW - dw, Math.min(0, x));
      const y = (H - dh) / 2;
      ctx.drawImage(img, x, y, dw, dh);
      const g = ctx.createLinearGradient(0, H - 260, 0, H);
      g.addColorStop(0, 'rgba(5,6,12,0)');
      g.addColorStop(1, 'rgba(5,6,12,0.72)');
      ctx.fillStyle = g;
      ctx.fillRect(0, H - 260, viewW, 260);
      return;
    }
    this.tile(ctx, this.far, viewW, camX * 0.16, GROUND - LAYER_H);
    this.tile(ctx, this.mid, viewW, camX * 0.34, GROUND - LAYER_H + 8);
    this.tile(ctx, this.near, viewW, camX * 0.62, GROUND - LAYER_H + 26);
  }

  private drawLayers(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    camX: number,
    set: { imgs: HTMLImageElement[]; factors: number[] },
  ): boolean {
    const H = GROUND + 40;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < set.imgs.length; i++) {
      const im = set.imgs[i];
      if (!im || !im.complete || im.naturalWidth <= 0) {
        ctx.restore();
        return false;
      }
      const dw = im.naturalWidth * (H / im.naturalHeight);
      const off = camX * (set.factors[i] ?? 0);
      const start = -(((off % dw) + dw) % dw);
      for (let x = start; x < viewW; x += dw) ctx.drawImage(im, x, 0, dw, H);
    }
    ctx.restore();
    return true;
  }

  private drawCity(ctx: CanvasRenderingContext2D, viewW: number, camX: number): boolean {
    const factors = [0.05, 0.18, 0.4];
    const H = GROUND + 40;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let li = 0; li < 3; li++) {
      const im = this.city[li];
      if (!im || !im.complete || im.naturalWidth <= 0) {
        ctx.restore();
        return false;
      }
      const dw = im.naturalWidth * (H / im.naturalHeight);
      const off = camX * (factors[li] ?? 0);
      const start = -(((off % dw) + dw) % dw);
      for (let x = start; x < viewW; x += dw) ctx.drawImage(im, x, 0, dw, H);
    }
    ctx.restore();
    return true;
  }

  private tile(
    ctx: CanvasRenderingContext2D,
    img: HTMLCanvasElement,
    viewW: number,
    offset: number,
    y: number,
  ): void {
    const start = -(((offset % LAYER_W) + LAYER_W) % LAYER_W);
    for (let x = start; x < viewW; x += LAYER_W) {
      ctx.drawImage(img, x, y);
    }
  }

  /** Dessiné dans le repère monde (transform caméra déjà appliquée). */
  drawWorld(ctx: CanvasRenderingContext2D, camX: number, zoom: number, viewW: number): void {
    const half = viewW / (2 * zoom) + 200;
    const x0 = camX - half;
    const x1 = camX + half;

    // sol
    const g = ctx.createLinearGradient(0, GROUND, 0, GROUND + 320);
    g.addColorStop(0, '#1a1c33');
    g.addColorStop(0.35, '#101226');
    g.addColorStop(1, '#05060d');
    ctx.fillStyle = g;
    ctx.fillRect(x0, GROUND, x1 - x0, 340);

    // ligne de sol néon
    ctx.fillStyle = 'rgba(130,235,255,0.85)';
    ctx.fillRect(x0, GROUND - 1, x1 - x0, 2.5);
    ctx.fillStyle = 'rgba(130,235,255,0.14)';
    ctx.fillRect(x0, GROUND + 2, x1 - x0, 10);

    // grille de sol
    ctx.strokeStyle = 'rgba(120,200,255,0.1)';
    ctx.lineWidth = 1.5;
    const step = 120;
    const sx = Math.floor(x0 / step) * step;
    for (let x = sx; x < x1; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND);
      ctx.lineTo(x + (x - camX) * 0.55, GROUND + 320);
      ctx.stroke();
    }
    for (let i = 1; i <= 5; i++) {
      const yy = GROUND + i * i * 10;
      ctx.globalAlpha = Math.max(0.03, 0.12 - i * 0.018);
      ctx.beginPath();
      ctx.moveTo(x0, yy);
      ctx.lineTo(x1, yy);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // anneau central
    const rg = ctx.createRadialGradient(1200, GROUND + 60, 20, 1200, GROUND + 60, 300);
    rg.addColorStop(0, 'rgba(120,220,255,0.1)');
    rg.addColorStop(1, 'rgba(120,220,255,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(880, GROUND, 640, 240);

    // piliers de scène
    this.pillar(ctx, WALL - 120, '#5ce6ff');
    this.pillar(ctx, STAGE_W - WALL + 120, '#ff5c8a');
  }

  private pillar(ctx: CanvasRenderingContext2D, x: number, color: string): void {
    const w = 34;
    const h = 300;
    const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, 'rgba(8,10,22,0.9)');
    g.addColorStop(0.5, 'rgba(30,36,64,0.95)');
    g.addColorStop(1, 'rgba(8,10,22,0.9)');
    ctx.fillStyle = g;
    ctx.fillRect(x - w / 2, GROUND - h, w, h);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.75;
    ctx.fillRect(x - 3, GROUND - h + 8, 6, h - 12);
    ctx.globalAlpha = 0.15;
    ctx.fillRect(x - 16, GROUND - h + 8, 32, h - 12);
    ctx.globalAlpha = 1;
  }

  drawFront(ctx: CanvasRenderingContext2D, viewW: number, viewH: number, t: number): void {
    // premier plan 2.5D : bande de silhouettes à parallaxe 1.35 (sauf thèmes avec leur propre FG)
    if (this.theme !== 1 && this.theme !== 3 && this.theme !== 6 && this.theme < 7) {
      const dw = 1200;
      const dh = 170;
      const off = this.lastCamX * 1.35;
      const start = -(((off % dw) + dw) % dw);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.globalAlpha = 0.92;
      for (let x = start; x < viewW; x += dw) {
        ctx.drawImage(this.fgStrip, x, GROUND + 40 - dh, dw, dh);
      }
      ctx.restore();
    }
    if (this.theme === 6) {
      const fg = this.queenFg;
      if (fg && fg.complete && fg.naturalWidth > 0) {
        const H = GROUND + 40;
        const dw = Math.max(viewW, fg.naturalWidth * 1.4);
        const dh = (fg.naturalHeight * dw) / fg.naturalWidth;
        const off = this.lastCamX * 0.9;
        const start = -(((off % dw) + dw) % dw);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        for (let x = start; x < viewW; x += dw) ctx.drawImage(fg, x, H - dh, dw, dh);
        ctx.restore();
      }
    }
    if (this.theme === 1 || this.theme === 3) {
      const im = this.city[3];
      if (im && im.complete && im.naturalWidth > 0) {
        const H = GROUND + 40;
        const dw = im.naturalWidth * 3;
        const dh = im.naturalHeight * 3;
        const off = this.lastCamX * 0.85;
        const start = -(((off % dw) + dw) % dw);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        for (let x = start; x < viewW; x += dw) ctx.drawImage(im, x, H - dh, dw, dh);
        ctx.restore();
      }
    }
    if (this.theme === 3) {
      ctx.save();
      ctx.strokeStyle = 'rgba(160,210,255,0.32)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (const d of this.rain) {
        d.y += d.v;
        d.x -= 1.6;
        if (d.y > viewH + 16) {
          d.y = -16;
          d.x = Math.random() * (viewW + 100);
        }
        if (d.x < -20) d.x = viewW + 10;
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 2, d.y + d.l);
      }
      ctx.stroke();
      ctx.restore();
    }
    for (const p of this.petals) {
      p.x += p.vx + Math.sin(t * 0.001 + p.y * 0.01) * 0.3;
      p.y += p.vy;
      p.spin += 0.03;
      if (p.y > viewH + 20) {
        p.y = -20;
        p.x = Math.random() * viewW;
      }
      if (p.x < -30) p.x = viewW + 20;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spin);
      ctx.fillStyle = p.hue + p.a + ')';
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawVignette(ctx: CanvasRenderingContext2D, viewW: number, viewH: number): void {
    const g = ctx.createRadialGradient(
      viewW / 2,
      viewH / 2,
      Math.min(viewW, viewH) * 0.35,
      viewW / 2,
      viewH / 2,
      Math.max(viewW, viewH) * 0.78,
    );
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.75, 'rgba(0,0,0,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0.6)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, viewW, viewH);
  }
}
