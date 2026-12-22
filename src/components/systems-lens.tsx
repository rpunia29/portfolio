import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';
import { dotStats } from '@/lib/dot-engine';

type Note = { left: number; top: number; width: number; height: number; text: string };

/** Everything here is measured from the live page, so it stays true. */
function facts(host: HTMLElement): Record<string, string> {
  const paint = performance.getEntriesByName('first-contentful-paint')[0];
  const files = [
    ...performance.getEntriesByType('navigation'),
    ...performance.getEntriesByType('resource'),
  ] as PerformanceResourceTiming[];
  const kilobytes = files.reduce((sum, f) => sum + (f.encodedBodySize || 0), 0) / 1024;
  return {
    dots: `${dotStats.count} dots, ${dotStats.frames} frames drawn`,
    intro: paint ? `on screen in ${Math.round(paint.startTime)} ms` : 'sent as plain HTML',
    time: 'checked every 15 seconds',
    list: `${host.querySelectorAll('*').length} elements on this page`,
    foot: `${files.length} files, ${Math.round(kilobytes)} kB`,
  };
}

/** Boxes over the page, each with a note about what is running underneath. */
export default function SystemsLens({
  host,
  onClose,
}: {
  host: RefObject<HTMLElement | null>;
  onClose: () => void;
}) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [margin, setMargin] = useState(false);

  useLayoutEffect(() => {
    const page = host.current!;
    const origin = page.getBoundingClientRect();
    const says = facts(page);
    setMargin((innerWidth - page.clientWidth) / 2 > 230);
    setNotes(
      [...page.querySelectorAll<HTMLElement>('[data-note]')].map((el) => {
        const box = el.getBoundingClientRect();
        return {
          left: box.left - origin.left - 3,
          top: box.top - origin.top - 2,
          width: box.width + 6,
          height: box.height + 4,
          text: says[el.dataset.note!],
        };
      }),
    );
  }, [host]);

  useEffect(() => {
    addEventListener('resize', onClose);
    return () => removeEventListener('resize', onClose);
  }, [onClose]);

  return (
    <div className="text-pen pointer-events-none absolute inset-0 z-10 font-mono text-[11px] leading-3.5">
      {notes.map(({ text, ...box }, i) => (
        <div
          key={text}
          className="border-pen/70 bg-pen/5 fade-in absolute border"
          style={{ ...box, animationDelay: `${i * 60}ms` }}
        >
          {margin ? (
            <span
              className="absolute top-1.5 flex items-center whitespace-nowrap"
              // Every note starts at the same line in the margin, however wide its box is.
              style={{ left: box.width - 1 }}
            >
              <i
                className="bg-pen/60 mr-1.5 h-px"
                style={{ width: `calc(var(--column) + 24px - ${box.left + box.width}px)` }}
              />
              {text}
            </span>
          ) : (
            <span
              className={`absolute whitespace-nowrap ${box.width < 160 ? 'top-1.5 left-full ml-2' : 'bg-paper right-1 bottom-full mb-[-7px] px-1'}`}
            >
              {text}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
