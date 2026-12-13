import './style.css';
import { BTNS, InputState, bindKeyboard, type Btn } from './core/input';
import { Sfx } from './core/audio';
import { Sim, GROUND, STAGE_W } from './game/sim';
import { Ai } from './game/ai';
import { Stage } from './render/stage';
import { Fx, drawProjectiles } from './render/fx';
import { FighterView } from './render/pose';
import { Hud } from './render/hud';
import { ROSTER } from './game/roster';
import { PORTRAITS, PIXELS } from './game/portraits';
import { MOVESETS, FALLBACK_MOVESET, movesetFor, statsFor, type Moveset } from './game/movesets';
import type { FxEvent, Palette } from './game/types';

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d', { alpha: false })!;

const sim = new Sim();
const ai = new Ai();
const input1 = new InputState();
const input2 = new InputState();
const sfx = new Sfx();
const TRACKS = ['/music/8BitBattleLoop_0.ogg', '/music/battle_music_01-loop.ogg', '/music/fighting_theme.ogg'];
let fightNo = 0;
const stage = new Stage();
const stageImg = new Image();
stageImg.src = '/stages/scene1.jpg';
stage.photoBg = stageImg;
const stageImg2 = new Image();
stageImg2.src = '/stages/scene2.jpg';
stage.photoBg2 = stageImg2;
const stageImg3 = new Image();
stageImg3.src = '/stages/scene3.jpg';
stage.photoBg3 = stageImg3;
const stageImg4 = new Image();
stageImg4.src = '/stages/dojo.png';
stage.photoBg4 = stageImg4;
const fx = new Fx();
const hud = new Hud();
const sprite1 = new Image();
sprite1.src = '/art/pretendants/pixel/mai.png';
const sprite2 = new Image();
sprite2.src = '/art/pretendants/pixel/zephyr.png';
const view1 = new FighterView(sprite1);
const view2 = new FighterView(sprite2);
const assistSprite1 = new Image();
const assistSprite2 = new Image();
const viewA1 = new FighterView(assistSprite1);
const viewA2 = new FighterView(assistSprite2);

bindKeyboard(input1);

let viewW = 1280;
let viewH = 720;
let scale = 1;
let dpr = 1;

function resize(): void {
  const w = window.innerWidth;
  const h = window.innerHeight;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.max(320, Math.round(w * dpr));
  canvas.height = Math.max(240, Math.round(h * dpr));
  scale = canvas.height / 720;
  viewH = canvas.height / scale;
  viewW = canvas.width / scale;
}

window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 120));
resize();

/* ------------------------------------------------------------------ */
/*  Caméra                                                             */
/* ------------------------------------------------------------------ */

const cam = { x: STAGE_W / 2, yOff: 0, zoom: 1, sx: 0, sy: 0 };

function updateCamera(): void {
  const p1 = sim.p1;
  const p2 = sim.p2;
  const mid = (p1.x + p2.x) / 2;
  const dist = Math.abs(p1.x - p2.x);

  const wantW = Math.max(1020, dist + 640);
  const targetZoom = clamp(viewW / wantW, 0.62, 1.24);
  cam.zoom += (targetZoom - cam.zoom) * 0.055;

  const half = viewW / (2 * cam.zoom);
  let tx: number;
  if (half * 2 < STAGE_W) tx = clamp(mid, half, STAGE_W - half);
  else tx = STAGE_W / 2;
  cam.x += (tx - cam.x) * 0.09;

  // suivi vertical léger : la caméra monte quand les deux combattants sont en l'air
  const airY = Math.max(p1.y, p2.y);
  const wantYOff = Math.min(38, airY * 0.14);
  cam.yOff += (wantYOff - cam.yOff) * 0.06;

  const amp = sim.shake * 0.55 + fx.zoomPunch * 10;
  cam.sx = (Math.random() - 0.5) * amp;
  cam.sy = (Math.random() - 0.5) * amp * 0.7;
}

function applyCamera(): void {
  ctx.translate(viewW / 2 + cam.sx, GROUND + cam.yOff + cam.sy);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -GROUND);
}

/* ------------------------------------------------------------------ */
/*  Boucle                                                             */
/* ------------------------------------------------------------------ */

let paused = true;
let last = performance.now();
let acc = 0;
let fps = 60;
let frameCount = 0;
let fpsT = 0;

let prevPhase: Sim['phase'] = 'intro';

function tick(): void {
  const f = sim.frame;
  input1.update(f);
  if (training) {
    input2.held.left = input2.held.right = input2.held.up = input2.held.down = false;
    for (const b of BTNS) input2.held[b] = false;
    input2.assistCall = false;
    if (sim.p2.hp > 0 && sim.p2.hp < 2500) sim.p2.hp = sim.p2.hpMax;
  } else {
    ai.think(sim, sim.p2, sim.p1, input2);
  }
  input2.update(f);
  sim.step(input1, input2);
  if (prevPhase !== 'fight' && sim.phase === 'fight') {
    fx.zoomPunch = Math.max(fx.zoomPunch, 0.45);
  }
  prevPhase = sim.phase;
  sfx.intensity =
    sim.phase === 'fight'
      ? sim.p1.hp / sim.p1.hpMax < 0.3 || sim.p2.hp / sim.p2.hpMax < 0.3 || sim.timer < 1200
        ? 2
        : 1
      : 0;

  for (const ev of sim.events) {
    fx.spawn(ev);
    playSfx(ev);
  }

  view1.update(sim.p1);
  view2.update(sim.p2);
  fx.update();
  updateCamera();

  if (sim.phase === 'ko' && sim.koT === 85 && sim.matchWinner === 0) {
    sim.nextRound();
    hud.reset();
    fx.clear();
    view1.clear();
    view2.clear();
    ai.reset();
    input1.reset();
    input2.reset();
  }
  if (sim.phase === 'ko' && sim.koT === 130 && !overlayShown) {
    showOverlay('K.O.', sim.winner === 1 ? `${sim.p1.name} WINS` : sim.winner === 2 ? `${sim.p2.name} WINS` : 'DOUBLE K.O.', 'REVANCHE', rematch);
  }
}

function playSfx(ev: FxEvent): void {
  switch (ev.kind) {
    case 'hit':
      sfx.hit(ev.power);
      break;
    case 'counter':
      sfx.counter();
      break;
    case 'block':
      sfx.block();
      break;
    case 'dash':
      sfx.dash();
      break;
    case 'land':
      sfx.land();
      break;
    case 'blast':
      sfx.blast();
      break;
    case 'summon':
      sfx.charge();
      break;
    case 'whoosh':
      if (ev.power >= 2) sfx.swing();
      else sfx.whoosh();
      break;
    case 'ko':
      sfx.ko();
      break;
    default:
      break;
  }
}

let training = false;
let debug = false;

function render(now: number): void {
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.fillStyle = '#05060c';
  ctx.fillRect(0, 0, viewW, viewH);

  stage.drawSky(ctx, viewW, viewH, cam.x, now);
  stage.drawParallax(ctx, viewW, cam.x);

  ctx.save();
  applyCamera();
  stage.drawWorld(ctx, cam.x, cam.zoom, viewW);
  drawProjectiles(ctx, sim.projectiles, sim.frame);

  for (const a of sim.assists) (a.owner === 1 ? viewA1 : viewA2).drawAssist(ctx, a);

  // le joueur 1 passe devant
  view2.draw(ctx, sim.p2, debug);
  view1.draw(ctx, sim.p1, debug);

  if (debug) {
    ctx.lineWidth = 2;
    for (const f of [sim.p1, sim.p2]) {
      const hu = sim.hurtBox(f);
      const mb = sim.moveBox(f);
      ctx.strokeStyle = 'rgba(90,255,150,0.9)';
      ctx.strokeRect(hu.x, hu.y, hu.w, hu.h);
      if (mb) {
        ctx.strokeStyle = 'rgba(255,70,110,0.95)';
        ctx.strokeRect(mb.x, mb.y, mb.w, mb.h);
      }
    }
  }

  fx.draw(ctx);
  ctx.restore();

  stage.drawFront(ctx, viewW, viewH, now);
  stage.drawVignette(ctx, viewW, viewH);

  hud.draw(ctx, sim, viewW, viewH, fps);

  if (fx.flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${Math.min(0.6, fx.flash * 0.55)})`;
    ctx.fillRect(0, 0, viewW, viewH);
  }
}

function loop(now: number): void {
  const dt = Math.min(120, now - last);
  last = now;
  frameCount++;
  fpsT += dt;
  if (fpsT > 400) {
    fps = (frameCount * 1000) / fpsT;
    frameCount = 0;
    fpsT = 0;
  }

  if (!paused) {
    const speed = sim.phase === 'ko' && sim.koT < 55 ? 0.3 : 1;
    acc += dt * speed;
    let steps = 0;
    while (acc >= 1000 / 60 && steps < 4) {
      tick();
      acc -= 1000 / 60;
      steps++;
    }
    if (acc > 200) acc = 0;
  } else {
    acc = 0;
  }

  render(now);
  requestAnimationFrame(loop);
}

const assistBtn = document.querySelector<HTMLButtonElement>('[data-assist]');
assistBtn?.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  sfx.ensure();
  input1.assistCall = true;
  assistBtn.classList.add('active');
});
for (const evName of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
  assistBtn?.addEventListener(evName, () => assistBtn.classList.remove('active'));
}

/* ------------------------------------------------------------------ */
/*  Joystick tactile flottant                                          */
/* ------------------------------------------------------------------ */

const zone = document.getElementById('stickzone') as HTMLDivElement;
const stick = document.getElementById('stick') as HTMLDivElement;
const knob = document.getElementById('knob') as HTMLDivElement;
const MAXR = 58;
let stickId: number | null = null;
let origin = { x: 0, y: 0 };

function applyStick(cx: number, cy: number): void {
  let dx = cx - origin.x;
  let dy = cy - origin.y;
  const len = Math.hypot(dx, dy);
  if (len > MAXR) {
    dx = (dx / len) * MAXR;
    dy = (dy / len) * MAXR;
  }
  knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  const nx = dx / MAXR;
  const ny = dy / MAXR;
  const dead = 0.34;
  input1.held.left = nx < -dead;
  input1.held.right = nx > dead;
  input1.held.up = ny < -dead * 0.85;
  input1.held.down = ny > dead * 0.85;
}

function releaseStick(): void {
  stickId = null;
  stick.classList.remove('on');
  knob.style.transform = 'translate(-50%, -50%)';
  input1.held.left = false;
  input1.held.right = false;
  input1.held.up = false;
  input1.held.down = false;
}

zone.addEventListener('pointerdown', (e) => {
  if (stickId !== null) return;
  e.preventDefault();
  sfx.ensure();
  stickId = e.pointerId;
  zone.setPointerCapture(e.pointerId);
  origin = { x: e.clientX, y: e.clientY };
  stick.style.left = `${e.clientX}px`;
  stick.style.top = `${e.clientY}px`;
  stick.classList.add('on');
  applyStick(e.clientX, e.clientY);
});

zone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== stickId) return;
  e.preventDefault();
  applyStick(e.clientX, e.clientY);
});

const onStickEnd = (e: PointerEvent) => {
  if (e.pointerId !== stickId) return;
  releaseStick();
};
zone.addEventListener('pointerup', onStickEnd);
zone.addEventListener('pointercancel', onStickEnd);

/* ------------------------------------------------------------------ */
/*  Boutons d'attaque                                                  */
/* ------------------------------------------------------------------ */

document.querySelectorAll<HTMLButtonElement>('.btn').forEach((btn) => {
  if (!btn.dataset.btn) return;
  const key = btn.dataset.btn as Btn;
  const down = (e: PointerEvent) => {
    e.preventDefault();
    sfx.ensure();
    try {
      btn.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    input1.held[key] = true;
    btn.classList.add('active');
  };
  const up = (e: PointerEvent) => {
    e.preventDefault();
    input1.held[key] = false;
    btn.classList.remove('active');
  };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointercancel', up);
  btn.addEventListener('lostpointercapture', up);
});

/* ------------------------------------------------------------------ */
/*  Overlay titre / revanche                                           */
/* ------------------------------------------------------------------ */

const startEl = document.getElementById('start') as HTMLDivElement;
const logoEl = startEl.querySelector('.logo') as HTMLDivElement;
const tagEl = startEl.querySelector('.tag') as HTMLDivElement;
const startBtn = document.getElementById('startBtn') as HTMLButtonElement;

let overlayShown = false;
let overlayAction: () => void = () => openSelect();

function showOverlay(title: string, tag: string, btn: string, action: () => void): void {
  overlayShown = true;
  paused = true;
  logoEl.textContent = title;
  tagEl.textContent = tag;
  startBtn.textContent = btn;
  overlayAction = action;
  startEl.classList.remove('hidden');
}

function startGame(): void {
  sfx.ensure();
  sfx.ui();
  fightNo++;
  stage.setTheme(fightNo % 15);
  sfx.startTrack(TRACKS[fightNo % TRACKS.length]);
  startEl.classList.add('hidden');
  overlayShown = false;
  paused = false;
  sim.reset();
  hud.reset();
  fx.clear();
  view1.clear();
  view2.clear();
  ai.reset();
  input1.reset();
  input2.reset();
  cam.x = STAGE_W / 2;
  cam.zoom = 1;
  acc = 0;
  last = performance.now();
}

function rematch(): void {
  openSelect();
}

startBtn.addEventListener('click', () => {
  overlayAction();
});

const trainBtn = document.getElementById('trainBtn') as HTMLButtonElement;
trainBtn.addEventListener('click', () => {
  training = !training;
  trainBtn.textContent = training ? 'ENTRAÎNEMENT : ON' : 'ENTRAÎNEMENT : OFF';
  sfx.ensure();
  sfx.ui();
  overlayAction();
});


/* ------------------------------------------------------------------ */
/*  Sélection de personnage                                            */
/* ------------------------------------------------------------------ */

const selectEl = document.getElementById('select') as HTMLDivElement;
const selGrid = document.getElementById('selGrid') as HTMLDivElement;
const selHint = document.getElementById('selHint') as HTMLDivElement;
const fightBtn = document.getElementById('fightBtn') as HTMLButtonElement;

let sel1 = 'mai';
let sel2 = 'zephyr';
let assist1 = 'tao';
let assist2 = 'zama';
let pickStage = 0;

const nameOf = (id: string) =>
  DEMOS[id]?.label ?? (ROSTER.find((p) => p.id === id)?.name ?? id);

function refreshSel(): void {
  selGrid.querySelectorAll<HTMLElement>('.card').forEach((el) => {
    el.classList.toggle('sel1', el.dataset.id === sel1);
    el.classList.toggle('sel2', el.dataset.id === sel2);
    el.classList.toggle('selA1', el.dataset.id === assist1);
    el.classList.toggle('selA2', el.dataset.id === assist2);
  });
  selHint.textContent =
    pickStage === 0
      ? `Joueur 1 : ${nameOf(sel1)} — touche ton personnage`
      : pickStage === 1
        ? `Assist J1 : ${nameOf(assist1)} — touche un partenaire (ou COMBATTRE)`
        : pickStage === 2
          ? `Rival : ${nameOf(sel2)} — touche ton personnage`
          : `Assist rival : ${nameOf(assist2)} — touche un partenaire (ou COMBATTRE)`;
}

function pick(id: string): void {
  sfx.ensure();
  if (pickStage === 0) {
    sel1 = id;
    pickStage = 1;
  } else if (pickStage === 1) {
    if (id !== sel1) {
      assist1 = id;
      pickStage = 2;
    }
  } else if (pickStage === 2) {
    if (id !== sel1 && id !== assist1) {
      sel2 = id;
      pickStage = 3;
    }
  } else if (id !== sel2 && id !== assist1) {
    assist2 = id;
  }
  refreshSel();
}

for (const p of ROSTER) {
  const card = document.createElement('button');
  card.className = 'card';
  card.dataset.id = p.id;
  const label = p.epithet ? `${p.name} « ${p.epithet} »` : p.name;
  const st = statsFor(p.archetype);
  const bar = (t: string, v: number) => `<div class="st"><b>${t}</b><u><i style="width:${v * 20}%"></i></u></div>`;
  card.innerHTML = `<img src="${PORTRAITS[p.id]}" alt="${label}"><div class="nm">${label}</div><div class="sc">${p.sceau} · ${p.sceauPlace}</div><div class="stats">${bar('PUI', st.pow)}${bar('VIT', st.spd)}${bar('POR', st.rng)}</div>${p.borrowedDesign ? '<div class="badge">DESIGN À REMPLACER</div>' : ''}`;
  card.addEventListener('click', () => pick(p.id));
  selGrid.appendChild(card);
}

const DEMO_PALETTE: Palette = { main: '#e8b08a', mainDark: '#8a5a3a', skin: '#f0c9a8', hair: '#3a2a1a', accent: '#7a1f24', glow: '#ffd9a0' };
type Frameset = { frames: Partial<Record<string, HTMLImageElement[]>>; charPx: number | null };

function loadFrameset(base: string): Frameset {
  const holder: Frameset = { frames: {}, charPx: null };
  fetch(`${base}/manifest.json`)
    .then((r) => r.json())
    .then((m: { charPx?: number; anims?: Record<string, number> } & Record<string, number>) => {
      const anims = m.anims ?? m;
      holder.charPx = typeof m.charPx === 'number' ? m.charPx : null;
      for (const [anim, count] of Object.entries(anims)) {
        if (typeof count !== 'number') continue;
        holder.frames[anim] = Array.from({ length: count }, (_, i) => {
          const im = new Image();
          im.src = `${base}/${anim}/${i}.png`;
          return im;
        });
      }
    })
    .catch(() => { /* frames indisponibles : repli sprite unique */ });
  return holder;
}

const framesCache = new Map<string, Frameset>();
function framesFor(id: string): Frameset {
  let f = framesCache.get(id);
  if (!f) {
    f = loadFrameset(`/art/characters/${id}`);
    framesCache.set(id, f);
  }
  return f;
}

type DemoDef = { label: string; name: string; palette: Palette; moveset: Moveset; frames: Frameset; sprite: string };
const DEMOS: Record<string, DemoDef> = {
  'demo-girl': { label: 'Brawler (démo)', name: 'BRAWLER', palette: DEMO_PALETTE, moveset: MOVESETS.zephyr, frames: loadFrameset('/art/free_pixel/girl'), sprite: '/art/free_pixel/girl/idle/0.png' },
  'demo-boxer': { label: 'Boxeur (démo)', name: 'BOXEUR', palette: { main: '#d84a3a', mainDark: '#7a2018', skin: '#f0c9a8', hair: '#2a2a2a', accent: '#20304a', glow: '#ffb09a' }, moveset: MOVESETS.mai, frames: loadFrameset('/art/free_pixel/boxer'), sprite: '/art/free_pixel/boxer/idle/0.png' },
};

for (const [id, demo] of Object.entries(DEMOS)) {
  const card = document.createElement('button');
  card.className = 'card';
  card.dataset.id = id;
  card.innerHTML = `<img src="${demo.sprite}" alt="${demo.label}"><div class="nm">${demo.label}</div><div class="sc">Pixel art animé · CC0</div><div class="badge">DÉMO</div>`;
  card.addEventListener('click', () => pick(id));
  selGrid.appendChild(card);
}

refreshSel();

function openSelect(): void {
  startEl.classList.add('hidden');
  selectEl.classList.add('open');
  paused = true;
}

function applySelection(): void {
  const cfgFor = (id: string) => {
    const demo = DEMOS[id];
    if (demo) return { id, name: demo.name, palette: demo.palette, moveset: demo.moveset };
    const c = ROSTER.find((p) => p.id === id);
    return c
      ? { id: c.id, name: c.name.toUpperCase(), palette: c.palette, moveset: movesetFor(c.id, c.archetype) }
      : null;
  };
  const c1 = cfgFor(sel1);
  const c2 = cfgFor(sel2);
  const ac1 = cfgFor(assist1);
  const ac2 = cfgFor(assist2);
  if (c1 && c2) sim.setCombatants(c1, c2, ac1 ?? undefined, ac2 ?? undefined);
  const d1 = DEMOS[sel1];
  const d2 = DEMOS[sel2];
  const fs1 = d1 ? d1.frames : framesFor(sel1);
  const fs2 = d2 ? d2.frames : framesFor(sel2);
  view1.frames = fs1.frames;
  view1.charPxSource = fs1;
  view2.frames = fs2.frames;
  view2.charPxSource = fs2;
  if (!d1) sprite1.src = PIXELS[sel1] ?? sprite1.src;
  else if (d1.frames.frames.idle?.[0]) sprite1.src = d1.frames.frames.idle[0].src;
  if (!d2) sprite2.src = PIXELS[sel2] ?? sprite2.src;
  else if (d2.frames.frames.idle?.[0]) sprite2.src = d2.frames.frames.idle[0].src;
  const ad1 = DEMOS[assist1];
  const ad2 = DEMOS[assist2];
  const afs1 = ad1 ? ad1.frames : framesFor(assist1);
  const afs2 = ad2 ? ad2.frames : framesFor(assist2);
  viewA1.frames = afs1.frames;
  viewA1.charPxSource = afs1;
  viewA2.frames = afs2.frames;
  viewA2.charPxSource = afs2;
  if (!ad1) assistSprite1.src = PIXELS[assist1] ?? assistSprite1.src;
  else if (ad1.frames.frames.idle?.[0]) assistSprite1.src = ad1.frames.frames.idle[0].src;
  if (!ad2) assistSprite2.src = PIXELS[assist2] ?? assistSprite2.src;
  else if (ad2.frames.frames.idle?.[0]) assistSprite2.src = ad2.frames.frames.idle[0].src;
}

const vsEl = document.getElementById('vs') as HTMLDivElement;
const vsImg1 = document.getElementById('vsImg1') as HTMLImageElement;
const vsImg2 = document.getElementById('vsImg2') as HTMLImageElement;
const vsName1 = document.getElementById('vsName1') as HTMLDivElement;
const vsName2 = document.getElementById('vsName2') as HTMLDivElement;
const vsTag1 = document.getElementById('vsTag1') as HTMLDivElement;
const vsTag2 = document.getElementById('vsTag2') as HTMLDivElement;

function tagOf(id: string): string {
  if (DEMOS[id]) return 'Modèle démo · CC0';
  const c = ROSTER.find((p) => p.id === id);
  return c ? `${c.archetype} · sceau ${c.sceau}` : '';
}

function showVs(cb: () => void): void {
  vsImg1.src = DEMOS[sel1] ? DEMOS[sel1].sprite : (PORTRAITS[sel1] ?? '');
  vsImg2.src = DEMOS[sel2] ? DEMOS[sel2].sprite : (PORTRAITS[sel2] ?? '');
  vsName1.textContent = nameOf(sel1).toUpperCase();
  vsName2.textContent = nameOf(sel2).toUpperCase();
  vsTag1.textContent = tagOf(sel1);
  vsTag2.textContent = tagOf(sel2);
  vsEl.classList.remove('hidden');
  sfx.charge();
  window.setTimeout(() => {
    vsEl.classList.add('hidden');
    cb();
  }, 1500);
}

fightBtn.addEventListener('click', () => {
  sfx.ensure();
  applySelection();
  selectEl.classList.remove('open');
  showVs(startGame);
});

/* ------------------------------------------------------------------ */
/*  Outils de debug                                                    */
/* ------------------------------------------------------------------ */

const tools = document.createElement('div');
tools.style.cssText =
  'position:absolute;left:50%;bottom:6px;transform:translateX(-50%);display:flex;gap:8px;z-index:7;pointer-events:auto;';

const dbgBtn = document.createElement('button');
dbgBtn.className = 'iconbtn';
dbgBtn.style.position = 'static';
dbgBtn.textContent = 'HITBOX';
dbgBtn.addEventListener('click', () => {
  debug = !debug;
  sfx.ui();
  dbgBtn.style.color = debug ? '#7dffc0' : '';
  dbgBtn.style.borderColor = debug ? 'rgba(125,255,192,0.6)' : '';
});

const muteBtn = document.createElement('button');
muteBtn.className = 'iconbtn';
muteBtn.style.position = 'static';
muteBtn.textContent = 'SON';
muteBtn.addEventListener('click', () => {
  sfx.setMuted(!sfx.muted);
  if (!sfx.muted) sfx.ui();
  muteBtn.style.color = sfx.muted ? '#ff8aa8' : '';
});

const pauseBtn = document.createElement('button');
pauseBtn.className = 'iconbtn';
pauseBtn.style.position = 'static';
pauseBtn.textContent = 'II';
pauseBtn.style.fontWeight = '900';
pauseBtn.addEventListener('click', () => {
  sfx.ensure();
  if (selectEl.classList.contains('open')) return;
  if (!startEl.classList.contains('hidden')) return;
  if (!paused && sim.phase !== 'fight') return;
  paused = !paused;
  sfx.ui();
  pauseBtn.style.color = paused ? '#ffd76e' : '';
  pauseBtn.style.borderColor = paused ? '#ffd76e' : '';
});

tools.append(dbgBtn, pauseBtn, muteBtn);
document.getElementById('app')?.appendChild(tools);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    last = performance.now();
    acc = 0;
  }
});

requestAnimationFrame(loop);
