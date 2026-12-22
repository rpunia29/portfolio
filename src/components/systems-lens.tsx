import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from 'react';
import { dotStats } from '@/lib/dot-engine';

type Box = { id: string; left: number; top: number; width: number; height: number };

const NAMES: Record<string, string> = {
  dots: 'Dots',
  intro: 'Words',
  time: 'Clock',
  list: 'List',
  foot: 'All of it',
};

/** Things that can be read once. The rest are read live, below. */
function still(host: HTMLElement): Record<string, string> {
  const paint = performance.getEntriesByName('first-contentful-paint')[0];
  const files = [
    ...performance.getEntriesByType('navigation'),
    ...performance.getEntriesByType('resource'),
  ] as PerformanceResourceTiming[];
  const kilobytes = files.reduce((sum, f) => sum + (f.encodedBodySize || 0), 0) / 1024;
  return {
    intro: paint ? `here in ${Math.round(paint.startTime)} ms` : 'here before the code',
    list: `${host.querySelectorAll('[data-note="list"] li').length} rows, one highlight`,
    foot: `${files.length} files, ${Math.round(kilobytes)} kB`,
  };
}

/**
 * An x-ray of the page. A line sweeps down and leaves each part outlined and wired
 * to the margin, with a live reading of what that part is doing.
 */
export default function SystemsLens({
  host,
  onClose,
}: {
  host: RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [wired, setWired] = useState(false);
  const layer = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const page = host.current!;
    const origin = page.getBoundingClientRect();
    setWired((innerWidth - page.clientWidth) / 2 > 200);
    setBoxes(
      [...page.querySelectorAll<HTMLElement>('[data-note]')].map((el) => {
        const box = el.getBoundingClientRect();
        return {
          id: el.dataset.note!,
          left: box.left - origin.left - 8,
          top: box.top - origin.top - 5,
          width: box.width + 16,
          height: box.height + 10,
        };
      }),
    );
    page.dataset.xray = '';
    return () => {
      delete page.dataset.xray;
    };
  }, [host]);

  useEffect(() => {
    addEventListener('resize', onClose);
    return () => removeEventListener('resize', onClose);
  }, [onClose]);

  // Live readings go straight to the text, so the page isn't re-rendered for each one.
  useEffect(() => {
    if (!boxes.length) return;
    const root = layer.current!;
    const once = still(host.current!);
    const shown: Record<string, string> = {};
    const say = (id: string, text: string, pulse = true) => {
      if (shown[id] === text) return;
      const first = !(id in shown);
      shown[id] = text;
      const reading = root.querySelector(`[data-reading-of="${id}"]`);
      if (reading) reading.textContent = text;
      if (first || !pulse) return;
      // Something really happened there: send a pulse down its wire.
      root.querySelector(`[data-pulse="${id}"]`)?.animate(
        [
          { transform: 'scaleX(1)', transformOrigin: 'left', opacity: 1 },
          { transform: 'scaleX(1)', transformOrigin: 'left', opacity: 0 },
        ],
        { duration: 700, easing: 'ease-out' },
      );
    };
    Object.entries(once).forEach(([id, text]) => say(id, text));

    let frames = dotStats.frames;
    const read = () => {
      const drawn = dotStats.frames - frames;
      frames = dotStats.frames;
      say('dots', drawn ? 'moving' : 'resting. Poke them');
      const seconds = 60 - new Date().getSeconds();
      say('time', `next minute in ${seconds} s`);
    };
    read();
    const timer = setInterval(read, 250);
    return () => clearInterval(timer);
  }, [boxes, host]);

  const bottom = boxes.length ? Math.max(...boxes.map((b) => b.top + b.height)) : 0;
  const delay = (top: number) => `${Math.round((top / (bottom || 1)) * 900)}ms`;

  return (
    <div
      ref={layer}
      className="text-pen pointer-events-none absolute inset-0 z-10 font-mono text-[11px] leading-4"
    >
      {bottom > 0 && <i className="scan" style={{ '--to': `${bottom}px` } as CSSProperties} />}
      {boxes.map(({ id, ...box }) => (
        <div
          key={id}
          className="absolute"
          style={{ ...box, '--wait': delay(box.top) } as CSSProperties}
        >
          <i className="corners" />
          {wired ? (
            <div
              className="absolute top-3 left-full flex items-center"
              style={{ width: `calc(var(--column) + 40px - ${box.left + box.width}px)` }}
            >
              <span className="wire bg-pen/45 relative h-px grow">
                <i
                  data-pulse={id}
                  className="bg-pen absolute inset-x-0 -top-px h-[3px] opacity-0"
                />
              </span>
              <span className="note absolute left-full pl-2.5 whitespace-nowrap">
                {NAMES[id]}
                <span data-reading-of={id} className="text-mid block" />
              </span>
              <i className="note bg-pen absolute -right-0.5 size-[5px] rounded-full" />
            </div>
          ) : (
            <span
              className={`note absolute whitespace-nowrap ${box.width < 160 ? 'top-1 left-full pl-3' : 'bg-paper right-3 bottom-full mb-[-8px] px-1.5'}`}
            >
              {NAMES[id]} <span data-reading-of={id} className="text-mid" />
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
