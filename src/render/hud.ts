import type { Sim } from '../game/sim';
import { TUNING } from '../game/data';

type Bar = { frac: number; lag: number };

export class Hud {
  private b1: Bar = { frac: 1, lag: 1 };
  private b2: Bar = { frac: 1, lag: 1 };
  private pop1 = 0;
  private pop2 = 0;

  reset(): void {
    this.b1 = { frac: 1, lag: 1 };
    this.b2 = { frac: 1, lag: 1 };
    this.pop1 = 0;
    this.pop2 = 0;
  }

  draw(ctx: CanvasRenderingContext2D, sim: Sim, viewW: number, viewH: number, fps: number): void {
    const t1 = Math.max(0, sim.p1.hp / sim.p1.hpMax);
    const t2 = Math.max(0, sim.p2.hp / sim.p2.hpMax);
    this.b1.frac += (t1 - this.b1.frac) * 0.25;
    this.b2.frac += (t2 - this.b2.frac) * 0.25;
    this.b1.lag += (t1 - this.b1.lag) * 0.035;
    this.b2.lag += (t2 - this.b2.lag) * 0.035;
    if (this.b1.lag < this.b1.frac) this.b1.lag = this.b1.frac;
    if (this.b2.lag < this.b2.frac) this.b2.lag = this.b2.frac;

    this.pop1 *= 0.9;
    this.pop2 *= 0.9;
    if (sim.p2.combo >= 2) this.pop2 = 1;
    if (sim.p1.combo >= 2) this.pop1 = 1;

    const pad = Math.max(10, viewW * 0.012);
    const barW = Math.min(viewW * 0.36, 430);
    const barH = Math.max(14, Math.min(22, viewH * 0.032));
    const y = pad + 6;

    this.bar(ctx, pad, y, barW, barH, this.b1.frac, this.b1.lag, sim.p1.palette.glow, sim.p1.palette.mainDark, false);
    this.bar(ctx, viewW - pad - barW, y, barW, barH, this.b2.frac, this.b2.lag, sim.p2.palette.glow, sim.p2.palette.mainDark, true);

    // jauges de super, incrustées au bas des barres de vie
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(pad, y + barH - 5, barW, 3);
    ctx.fillRect(viewW - pad - barW, y + barH - 5, barW, 3);
    ctx.fillStyle = sim.p1.meter >= 1000 ? '#ffd76e' : sim.p1.palette.glow;
    ctx.fillRect(pad, y + barH - 5, (barW * sim.p1.meter) / 1000, 3);
    ctx.fillStyle = sim.p2.meter >= 1000 ? '#ffd76e' : sim.p2.palette.glow;
    ctx.fillRect(viewW - pad - (barW * sim.p2.meter) / 1000, y + barH - 5, (barW * sim.p2.meter) / 1000, 3);

    ctx.save();
    ctx.font = `800 ${Math.max(10, barH * 0.62)}px "Trebuchet MS", system-ui, sans-serif`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = sim.p1.palette.glow;
    ctx.textAlign = 'left';
    ctx.fillText(sim.p1.name, pad + 4, y + barH + 6);
    ctx.fillStyle = sim.p2.palette.glow;
    ctx.textAlign = 'right';
    ctx.fillText(sim.p2.name, viewW - pad - 4, y + barH + 6);
    ctx.restore();

    // timer
    const secs = Math.ceil(sim.timer / 60);
    const cx = viewW / 2;
    ctx.save();
    ctx.translate(cx, y + barH * 0.6);
    ctx.fillStyle = 'rgba(6,10,22,0.72)';
    ctx.strokeStyle = 'rgba(150,230,255,0.45)';
    ctx.lineWidth = 2;
    const tw = barH * 2.6;
    const th = barH * 1.55;
    ctx.beginPath();
    ctx.moveTo(-tw / 2, 0);
    ctx.lineTo(-tw / 2 + th * 0.5, -th / 2);
    ctx.lineTo(tw / 2 - th * 0.5, -th / 2);
    ctx.lineTo(tw / 2, 0);
    ctx.lineTo(tw / 2 - th * 0.5, th / 2);
    ctx.lineTo(-tw / 2 + th * 0.5, th / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = secs <= 10 ? '#ff7a9c' : '#eaf9ff';
    ctx.font = `900 ${Math.max(15, barH * 1.05)}px "Trebuchet MS", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(secs).padStart(2, '0'), 0, 0);
    ctx.font = '800 11px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(220,240,255,0.85)';
    ctx.fillText(`${sim.roundWins[0] ?? 0} — ${sim.roundWins[1] ?? 0}`, 0, th / 2 + 13);
    ctx.restore();

    // disponibilité des assists
    ctx.save();
    ctx.font = '800 10px "Trebuchet MS", system-ui, sans-serif';
    ctx.textBaseline = 'top';
    const r1 = sim.assistCd[0] <= 0;
    const r2 = sim.assistCd[1] <= 0;
    ctx.textAlign = 'left';
    ctx.fillStyle = r1 ? '#ffd76e' : 'rgba(200,220,255,0.4)';
    ctx.fillText(r1 ? '◆ ASSIST PRÊT' : '◇ ASSIST', pad + 4, y + barH + 24);
    ctx.textAlign = 'right';
    ctx.fillStyle = r2 ? '#ffd76e' : 'rgba(200,220,255,0.4)';
    ctx.fillText(r2 ? '◆ ASSIST PRÊT' : '◇ ASSIST', viewW - pad - 4, y + barH + 24);
    ctx.restore();

    // compteurs de combo
    if (sim.p2.combo >= 2) this.combo(ctx, viewW - pad - 10, y + barH + 52, sim.p2.combo, '#ff9cc0', this.pop2, 'right');
    if (sim.p1.combo >= 2) this.combo(ctx, pad + 10, y + barH + 52, sim.p1.combo, '#9df0ff', this.pop1, 'left');

    // textes d'annonce
    if (sim.phase === 'intro') {
      const t = sim.introT;
      if (t < TUNING.introFrames * 0.45) {
        this.announce(ctx, viewW, viewH, `ROUND ${(sim.roundWins[0] ?? 0) + (sim.roundWins[1] ?? 0) + 1}`, 1, '#eaf9ff');
      } else {
        const k = Math.min(1, (t - TUNING.introFrames * 0.45) / 12);
        this.announce(ctx, viewW, viewH, 'FIGHT!', k, '#ffd76e');
      }
    }

    if (sim.phase === 'ko') {
      const k = Math.min(1, sim.koT / 10);
      const label = sim.p2.hp <= 0 || sim.p1.hp <= 0 ? 'K.O.' : 'TIME UP';
      this.announce(ctx, viewW, viewH, label, k, '#ff6b8f');
      if (sim.koT > 55) {
        const w = sim.winner === 1 ? sim.p1.name : sim.winner === 2 ? sim.p2.name : '';
        if (w) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (sim.koT - 55) / 20);
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(235,250,255,0.95)';
          ctx.font = `800 ${Math.max(12, viewH * 0.026)}px "Trebuchet MS", system-ui, sans-serif`;
          ctx.fillText(`${w} WINS`, viewW / 2, viewH * 0.5 + viewH * 0.11);
          ctx.restore();
        }
      }
    }

    // perf discret
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#bcd8ff';
    ctx.font = '10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${Math.round(fps)} fps`, 8, viewH - 8);
    ctx.restore();
  }

  private bar(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    frac: number,
    lag: number,
    color: string,
    dark: string,
    flip: boolean,
  ): void {
    const skew = h * 0.7;
    ctx.save();
    if (flip) {
      ctx.translate(x + w, 0);
      ctx.scale(-1, 1);
      ctx.translate(-x, 0);
    }

    const shape = (ww: number) => {
      const end = Math.max(0, Math.min(w, ww));
      ctx.beginPath();
      ctx.moveTo(x + skew, y);
      ctx.lineTo(x + end + skew, y);
      ctx.lineTo(x + end, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
    };

    shape(w);
    ctx.fillStyle = 'rgba(4,8,18,0.8)';
    ctx.fill();

    if (lag > 0.001) {
      shape(w * lag);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fill();
    }

    if (frac > 0.001) {
      shape(w * frac);
      const g = ctx.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, color);
      g.addColorStop(1, dark);
      ctx.fillStyle = g;
      ctx.fill();
      // liseré clair en haut
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + skew * 0.5, y + 1, Math.max(0, w * frac - skew), Math.max(1, h * 0.16));
      ctx.globalAlpha = 1;
    }

    shape(w);
    ctx.strokeStyle = 'rgba(200,235,255,0.32)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  private combo(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    n: number,
    color: string,
    pop: number,
    align: 'left' | 'right',
  ): void {
    ctx.save();
    ctx.translate(x, y);
    const s = 1 + pop * 0.22;
    ctx.scale(s, s);
    ctx.textAlign = align;
    ctx.textBaseline = 'top';
    ctx.font = '900 34px "Trebuchet MS", system-ui, sans-serif';
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(8,10,22,0.8)';
    ctx.strokeText(String(n), 0, 0);
    ctx.fillStyle = color;
    ctx.fillText(String(n), 0, 0);
    ctx.font = '800 13px "Trebuchet MS", system-ui, sans-serif';
    ctx.strokeText('HITS', align === 'right' ? -2 : 2, 30);
    ctx.fillStyle = 'rgba(235,250,255,0.9)';
    ctx.fillText('HITS', align === 'right' ? -2 : 2, 30);
    ctx.restore();
  }

  private announce(
    ctx: CanvasRenderingContext2D,
    viewW: number,
    viewH: number,
    text: string,
    k: number,
    color: string,
  ): void {
    const s = 0.7 + k * 0.3;
    ctx.save();
    ctx.translate(viewW / 2, viewH * 0.42);
    ctx.scale(s, s);
    ctx.globalAlpha = Math.min(1, k * 1.6);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.max(34, viewH * 0.13)}px "Trebuchet MS", system-ui, sans-serif`;
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(8,8,20,0.75)';
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }
}
