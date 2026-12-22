import { SIGN_SIZE, SIGNS } from './signs';

type Box = { left: number; top: number; width: number; height: number };
type Word = Box & { range: Range | null; fact: number };
type Step = { from: number; to: number; enter?: () => void; at?: (t: number) => void };

type Options = {
  /** The page column. Everything is measured against it. */
  host: HTMLElement;
  canvas: HTMLCanvasElement;
  onFact: (fact: number) => void;
  /** Called when reading is over. The answer's words must be in the page soon after. */
  onAnswer: () => void;
  onHome: () => void;
};

/** Room around the column, so nothing is cut off at the edges. */
export const BLEED = 32;

const READING_MS = 3400;
const HOLD_MS = 620;
const TAKE_OFF_MS = 420;
const LANDING_MS = 850;

const supportsHighlights = () => typeof CSS !== 'undefined' && 'highlights' in CSS;

/**
 * The dots leave the sign, read the page as one small swarm, trace each fact,
 * write the answer, and go back to being the sign.
 */
export function releaseSwarm({ host, canvas, onFact, onAnswer, onHome }: Options) {
  const origin = host.getBoundingClientRect();
  const local = (r: DOMRect): Box => ({
    left: r.left - origin.left,
    top: r.top - origin.top,
    width: r.width,
    height: r.height,
  });

  /* ---------- What there is to read ---------- */

  const words: Word[] = [];
  const intro = host.querySelector('[data-intro]')!;
  const walker = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const parent = node.parentElement!;
    const fact = Number(parent.closest<HTMLElement>('[data-fact]')?.dataset.fact ?? 0);
    for (const match of node.data.matchAll(/\S+/g)) {
      const range = document.createRange();
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const box = range.getBoundingClientRect();
      // Project names keep their own colour.
      if (box.width)
        words.push({ ...local(box), fact, range: parent.closest('[data-name]') ? null : range });
    }
  }
  const factBoxes = (fact: number) =>
    [...host.querySelector(`[data-fact="${fact}"]`)!.getClientRects()].map(local);

  /* ---------- The dots ---------- */

  const sign = local(host.querySelector('[data-note="dots"]')!.getBoundingClientRect());
  const cell = sign.width / SIGN_SIZE;
  const dots = SIGNS.hi
    .flatMap((on, i) => (on ? [i] : []))
    .map((i, n) => {
      const x = sign.left + ((i % SIGN_SIZE) + 0.5) * cell;
      const y = sign.top + (Math.floor(i / SIGN_SIZE) + 0.5) * cell;
      const pull = 380 + ((n * 37) % 11) * 52;
      return { home: { x, y }, x, y, vx: 0, vy: 0, pull, drag: Math.sqrt(pull) * 1.55 };
    });

  let shape: 'swarm' | 'home' | Box[] = 'swarm';
  const head = { x: sign.left + sign.width / 2, y: sign.top + sign.height / 2 };

  const aim = (n: number, now: number) => {
    if (shape === 'home') return dots[n].home;
    if (shape === 'swarm') {
      const angle = n * 2.4 + now / (260 + (n % 4) * 90);
      const reach = 2 + Math.sqrt(n / dots.length) * 9;
      return { x: head.x + Math.cos(angle) * reach, y: head.y + Math.sin(angle) * reach };
    }
    // Spread along the outline of the words, which can be broken over two lines.
    const around = shape.map((b) => 2 * (b.width + b.height));
    let along = ((n + now / 160) / dots.length) * around.reduce((a, b) => a + b);
    along %= around.reduce((a, b) => a + b);
    const at = around.findIndex((length) => (along -= length) < 0);
    const box = shape[Math.max(0, at)];
    along += around[Math.max(0, at)];
    const { left, top, width, height } = box;
    if (along < width) return { x: left + along, y: top };
    if ((along -= width) < height) return { x: left + width, y: top + along };
    if ((along -= height) < width) return { x: left + width - along, y: top + height };
    return { x: left, y: top + height - (along - width) };
  };

  /* ---------- Drawing ---------- */

  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  // The answer will make the page taller. Fix the canvas now, with room for it.
  const height = canvas.clientHeight + 160;
  canvas.style.height = `${height}px`;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const context = canvas.getContext('2d')!;
  context.scale(ratio, ratio);
  const styles = getComputedStyle(canvas);
  let tint = 0; // 0 is ink, 1 is the pen colour

  const draw = () => {
    context.clearRect(0, 0, width, height);
    tint += ((shape === 'home' ? 0 : 1) - tint) * 0.09;
    const size = cell * (0.44 - 0.1 * tint);
    context.fillStyle = `color-mix(in srgb, ${styles.getPropertyValue('--pen')} ${tint * 100}%, ${styles.getPropertyValue('--ink')})`;
    context.beginPath();
    for (const { x, y } of dots) {
      context.moveTo(x + BLEED + size, y + BLEED);
      context.arc(x + BLEED, y + BLEED, size, 0, Math.PI * 2);
    }
    context.fill();
  };

  /* ---------- What is lit while reading ---------- */

  const read = supportsHighlights() ? new Highlight() : null;
  const fresh = supportsHighlights() ? new Highlight() : null;
  if (read && fresh) {
    CSS.highlights.set('agent-read', read);
    CSS.highlights.set('agent-fresh', fresh);
    host.dataset.reading = '';
  }
  const recent: Range[] = [];
  const light = (range: Range | null) => {
    if (!range || !read || !fresh) return;
    read.add(range);
    fresh.add(range);
    recent.push(range);
    if (recent.length > 3) fresh.delete(recent.shift()!);
  };

  /* ---------- The script ---------- */

  let steps: Step[] = [];
  let clock = 0;
  const add = (ms: number, step: Omit<Step, 'from' | 'to'> = {}) => {
    const from = steps.at(-1)?.to ?? 0;
    steps.push({ from, to: from + ms, ...step });
  };
  const play = (fill: () => void) => {
    steps = [];
    clock = 0;
    fill();
  };

  const over = (box: Box) => (t: number) => {
    head.x = box.left + box.width * t;
    head.y = box.top + box.height / 2;
  };

  const readPage = () => {
    const speed = words.reduce((sum, w) => sum + w.width, 0) / READING_MS;
    add(TAKE_OFF_MS, {
      enter: () => {
        head.x = sign.left + sign.width + 26;
        head.y = sign.top + sign.height / 2;
      },
    });
    words.forEach((word, i) => {
      add(word.width / speed, { enter: () => light(word.range), at: over(word) });
      if (word.fact && words[i + 1]?.fact !== word.fact) {
        add(HOLD_MS, {
          enter: () => {
            shape = factBoxes(word.fact).map((b) => ({
              left: b.left - 4,
              top: b.top - 3,
              width: b.width + 8,
              height: b.height + 6,
            }));
          },
        });
        add(180, {
          enter: () => {
            shape = 'swarm';
            onFact(word.fact);
          },
        });
      }
    });
    add(120, { enter: onAnswer });
    add(Infinity, { enter: () => play(writeAnswer) });
  };

  const writeAnswer = () => {
    delete host.dataset.reading;
    fresh?.clear();
    host.querySelectorAll<HTMLElement>('[data-say]').forEach((el) => {
      const box = local(el.getBoundingClientRect());
      add(62, { enter: () => el.classList.add('said'), at: over(box) });
    });
    add(260);
    add(LANDING_MS, { enter: () => (shape = 'home') });
    add(Infinity, { enter: onHome });
  };

  /* ---------- Running it ---------- */

  let frame = 0;
  let last = performance.now();
  let next = 0;
  const tick = (now: number) => {
    const dt = Math.min(now - last, 34);
    last = now;
    clock += dt;

    const script = steps;
    while (steps === script && next < script.length && script[next].from <= clock) {
      const step = script[next++];
      step.enter?.();
      if (steps !== script) next = 0;
      else if (step.to <= clock) step.at?.(1);
    }
    const step = steps[next - 1];
    if (step && step.to > clock) step.at?.((clock - step.from) / (step.to - step.from));

    // Two small steps a frame keep the springs steady.
    const slice = dt / 2000;
    for (let pass = 0; pass < 2; pass++) {
      dots.forEach((dot, n) => {
        const goal = aim(n, now);
        dot.vx += ((goal.x - dot.x) * dot.pull - dot.vx * dot.drag) * slice;
        dot.vy += ((goal.y - dot.y) * dot.pull - dot.vy * dot.drag) * slice;
        dot.x += dot.vx * slice;
        dot.y += dot.vy * slice;
      });
    }
    draw();
    frame = requestAnimationFrame(tick);
  };
  play(readPage);
  frame = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(frame);
    delete host.dataset.reading;
    if (supportsHighlights()) {
      CSS.highlights.delete('agent-read');
      CSS.highlights.delete('agent-fresh');
    }
  };
}
