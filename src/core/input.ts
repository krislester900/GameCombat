export type Btn = 'L' | 'M' | 'H' | 'S';
export type DirKey = 'left' | 'right' | 'up' | 'down';
export type Key = Btn | DirKey;

export const BTNS: Btn[] = ['L', 'M', 'H', 'S'];

/**
 * Une seule source de vérité pour les entrées : clavier, tactile et IA
 * écrivent tous dans `held`, puis `update()` fabrique les fronts montants
 * et le buffer d'entrée (essentiel pour un jeu de combat : on veut que
 * l'attaque parte même si elle est pressée 3-4 frames trop tôt).
 */
export class InputState {
  held: Record<Key, boolean> = {
    left: false,
    right: false,
    up: false,
    down: false,
    L: false,
    M: false,
    H: false,
    S: false,
  };

  pressed: Record<Btn, boolean> = { L: false, M: false, H: false, S: false };

  private prev: Record<Btn, boolean> = { L: false, M: false, H: false, S: false };
  private prevDir = { left: false, right: false };
  private buffer = new Map<Btn, number>();
  private lastTap = { left: -999, right: -999 };

  frame = 0;
  /** -1 = dash gauche, 1 = dash droite, 0 = rien (consommé par la simu). */
  dash = 0;
  /** appel d'assist (posé par le bouton tactile ou l'IA, consommé par la simu) */
  assistCall = false;

  update(frame: number): void {
    this.frame = frame;
    this.dash = 0;

    for (const b of BTNS) {
      const down = this.held[b];
      this.pressed[b] = down && !this.prev[b];
      if (this.pressed[b]) this.buffer.set(b, frame);
      this.prev[b] = down;
    }

    for (const d of ['left', 'right'] as const) {
      const down = this.held[d];
      if (down && !this.prevDir[d]) {
        if (frame - this.lastTap[d] <= 15) this.dash = d === 'right' ? 1 : -1;
        this.lastTap[d] = frame;
      }
      this.prevDir[d] = down;
    }

    for (const [b, f] of [...this.buffer]) {
      if (frame - f > 26) this.buffer.delete(b);
    }
  }

  buffered(b: Btn, window = 9): boolean {
    const f = this.buffer.get(b);
    return f !== undefined && this.frame - f <= window;
  }

  consume(b: Btn): void {
    this.buffer.delete(b);
  }

  dir(): number {
    return (this.held.right ? 1 : 0) - (this.held.left ? 1 : 0);
  }

  reset(): void {
    for (const k of Object.keys(this.held) as Key[]) this.held[k] = false;
    this.buffer.clear();
    this.dash = 0;
  }
}

/** Clavier pour tester sur PC / avec un clavier branché. */
export function bindKeyboard(input: InputState, target: Window = window): void {
  const map: Record<string, Key> = {
    ArrowLeft: 'left',
    ArrowRight: 'right',
    ArrowUp: 'up',
    ArrowDown: 'down',
    KeyA: 'left',
    KeyD: 'right',
    KeyW: 'up',
    KeyS: 'down',
    KeyJ: 'L',
    KeyK: 'M',
    KeyL: 'H',
    KeyI: 'S',
  };

  target.addEventListener('keydown', (e) => {
    const k = map[e.code];
    if (!k) return;
    e.preventDefault();
    input.held[k] = true;
  });

  target.addEventListener('keyup', (e) => {
    const k = map[e.code];
    if (!k) return;
    e.preventDefault();
    input.held[k] = false;
  });
}
