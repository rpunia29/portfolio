import { projectById } from '@/content';
import { prefersReducedMotion } from './motion';
import { SIGN_SIZE as N, SIGNS, type SignId } from './signs';

const COUNT = N * N;

export type Engine = {
  show: (sign: SignId) => void;
  poke: (i: number) => void;
  ripple: (col: number, row: number) => void;
  stop: () => void;
};

/** Frames drawn so far, for the "systems" notes. */
export const dotStats = { count: COUNT, frames: 0 };

export function createDotEngine(canvas: HTMLCanvasElement): Engine {
  const context = canvas.getContext('2d')!;
  const size = canvas.clientWidth;
  const ratio = Math.min(devicePixelRatio || 1, 3);
  canvas.width = canvas.height = size * ratio;
  context.scale(ratio, ratio);

  const cell = size / N;
  const calm = prefersReducedMotion();
  const lit = new Float32Array(COUNT); // 0 is off, 1 is fully lit
  const wave = new Float32Array(COUNT); // extra size from a poke or a ripple
  const timers = new Set<number>();
  let sign: SignId = 'hi';
  let frame = 0;

  const draw = () => {
    frame = 0;
    dotStats.frames++;
    const styles = getComputedStyle(canvas);
    const on = styles.color;
    const off = styles.getPropertyValue('--rule');
    let moving = false;

    context.clearRect(0, 0, size, size);
    for (let i = 0; i < COUNT; i++) {
      const gap = (SIGNS[sign][i] ? 1 : 0) - lit[i];
      lit[i] += calm ? gap : gap * (sign === 'none' ? 0.5 : 0.16);
      wave[i] *= 0.9;
      if (Math.abs(gap) > 0.01 || wave[i] > 0.02) moving = true;
      context.fillStyle = lit[i] > 0.4 ? on : off;
      context.beginPath();
      context.arc(
        ((i % N) + 0.5) * cell,
        (Math.floor(i / N) + 0.5) * cell,
        cell * (0.17 + 0.27 * lit[i] + 0.2 * wave[i]),
        0,
        Math.PI * 2,
      );
      context.fill();
    }
    if (moving) frame = requestAnimationFrame(draw);
  };
  const wake = () => {
    frame ||= requestAnimationFrame(draw);
  };

  const themes = new MutationObserver(wake);
  themes.observe(document.documentElement, { attributeFilter: ['class'] });

  const poke = (i: number) => {
    if (calm) return;
    wave[i] = 1;
    wake();
  };

  return {
    show(next) {
      sign = next;
      canvas.style.color = next === 'hi' || next === 'none' ? '' : projectById(next).color;
      wake();
    },
    poke,
    ripple(col, row) {
      if (calm) return;
      for (let i = 0; i < COUNT; i++) {
        const delay = Math.hypot((i % N) - col, Math.floor(i / N) - row) * 34;
        const timer = window.setTimeout(() => {
          timers.delete(timer);
          poke(i);
        }, delay);
        timers.add(timer);
      }
    },
    stop() {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      themes.disconnect();
    },
  };
}
