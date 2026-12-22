import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/motion';
import { useSequence } from '@/lib/use-sequence';

const PEOPLE = ['#7c3aed', '#d9480f', '#0b7a75', '#1d4ed8'];
const WIDTHS = [78, 56, 88, 64, 72];
const ROOM = 5;

type Task = { key: number; who: number; width: number; done: boolean };

/** Four people on a call. When one speaks, what they agreed to lands on the board. */
export default function Call() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [talking, setTalking] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const count = useRef(0);
  const play = useSequence();

  const add = useCallback((who: number) => {
    const key = count.current;
    count.current = key + 1;
    const task = { key, who, width: WIDTHS[key % WIDTHS.length], done: false };
    setTasks((now) => [...now, task].slice(-ROOM));
  }, []);

  const speak = useCallback(
    (who: number) =>
      play(async (wait) => {
        setTalking(who);
        await wait(520);
        add(who);
        await wait(500);
        setTalking(null);
      }),
    [play, add],
  );

  useEffect(() => {
    play(async (wait) => {
      await wait(500);
      for (const who of [1, 3, 0]) {
        setTalking(who);
        await wait(620);
        add(who);
        await wait(420);
      }
      setTalking(null);
    });
  }, [play, add]);

  // A new row flies in from whoever said it.
  const land = useCallback((row: HTMLLIElement | null) => {
    if (!row || row.dataset.landed || prefersReducedMotion()) return;
    row.dataset.landed = 'yes';
    const from = stage.current!.querySelector(`[data-who="${row.dataset.from}"]`)!;
    const a = from.getBoundingClientRect();
    const b = row.getBoundingClientRect();
    const dx = a.left + a.width / 2 - b.left - 12;
    const dy = a.top + a.height / 2 - b.top - b.height / 2;
    row.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(.3)`, opacity: 0 },
        {
          transform: `translate(${dx * 0.4}px, ${dy * 0.4 - 30}px) scale(.8)`,
          opacity: 1,
          offset: 0.5,
        },
        { transform: 'none', opacity: 1 },
      ],
      { duration: 560, easing: 'cubic-bezier(.3,.7,.2,1)' },
    );
  }, []);

  return (
    <div
      ref={stage}
      className="flex size-full flex-col items-center justify-center gap-7 sm:flex-row sm:gap-14"
    >
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-2">
        {PEOPLE.map((color, i) => (
          <button
            key={color}
            type="button"
            data-who={i}
            aria-label={`Let person ${i + 1} speak`}
            onClick={() => speak(i)}
            className="relative h-18 w-17 overflow-hidden transition-[scale,box-shadow] duration-300 ease-out hover:scale-103 sm:h-30 sm:w-36"
            style={{
              background: `color-mix(in srgb, ${color} 26%, #fff)`,
              boxShadow: talking === i ? `0 0 0 3px ${color}` : 'none',
              scale: talking === i ? 1.05 : undefined,
              zIndex: talking === i ? 1 : 0,
            }}
          >
            <svg viewBox="0 0 60 50" preserveAspectRatio="xMidYMax meet" className="size-full">
              <g className={talking === i ? 'nod' : undefined} fill={color}>
                <circle cx="30" cy="21" r="9" />
                <path d="M10 50c0-12 9-17 20-17s20 5 20 17z" />
              </g>
            </svg>
          </button>
        ))}
      </div>

      <ul className="h-47 w-full max-w-66 sm:h-50">
        {tasks.map(({ key, who, width, done }) => (
          <li key={key} ref={land} data-from={who}>
            <button
              type="button"
              aria-pressed={done}
              aria-label="Finish this task"
              onClick={() =>
                setTasks((now) => now.map((t) => (t.key === key ? { ...t, done: !t.done } : t)))
              }
              className="bg-paper mb-1.5 flex h-8 w-full items-center gap-3 px-3"
            >
              <svg viewBox="0 0 14 14" className="size-3.5 shrink-0" style={{ color: PEOPLE[who] }}>
                <rect
                  x="1"
                  y="1"
                  width="12"
                  height="12"
                  fill={done ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                {done && (
                  <path d="M3.5 7.2 6 9.6l4.5-5" fill="none" stroke="#fff" strokeWidth="1.6" />
                )}
              </svg>
              <i
                className={`h-1.5 transition-colors ${done ? 'bg-rule' : 'bg-mid/60'}`}
                style={{ width: `${width}%` }}
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
