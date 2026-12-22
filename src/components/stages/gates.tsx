import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/motion';
import { useSequence } from '@/lib/use-sequence';

const GATES = ['Portal', 'Assumptions', 'Parser'];
/** Where each gate stands along the track, in percent. */
const PLACES = [25, 49, 73];
const START = 4;
const END = 94;

type Gate = 'waiting' | 'open' | 'shut';
const CLOSED: Gate[] = GATES.map(() => 'waiting');

/** Data rolls towards the agent. Every check on the way has to open for it. */
export default function Gates() {
  const [gates, setGates] = useState(CLOSED);
  const [kind, setKind] = useState<'good' | 'bad'>('good');
  const [arrived, setArrived] = useState(false);
  const ball = useRef<HTMLDivElement>(null);
  const place = useRef(START);
  const catches = useRef(0);
  const play = useSequence();

  const send = useCallback(
    (what: 'good' | 'bad') =>
      play(async (wait) => {
        const el = ball.current!;
        const calm = prefersReducedMotion();
        const roll = async (to: number) => {
          const from = place.current;
          place.current = to;
          const duration = calm ? 0 : Math.abs(to - from) * 22;
          el.animate(
            [
              { left: `${from}%`, rotate: `${from * 14}deg` },
              { left: `${to}%`, rotate: `${to * 14}deg` },
            ],
            { duration, fill: 'forwards', easing: 'cubic-bezier(.45,0,.4,1)' },
          );
          await wait(duration);
        };
        const mark = (i: number, state: Gate) =>
          setGates((now) => now.map((g, n) => (n === i ? state : g)));

        el.getAnimations().forEach((a) => a.cancel());
        place.current = START;
        setKind(what);
        setGates(CLOSED);
        setArrived(false);
        el.animate([{ scale: 0 }, { scale: 1.15 }, { scale: 1 }], calm ? 0 : 320);

        // Each bad one is caught by the next check along.
        let stop = GATES.length;
        if (what === 'bad') {
          stop = catches.current;
          catches.current = (stop + 1) % GATES.length;
        }
        await wait(380);
        for (let i = 0; i < GATES.length; i++) {
          await roll(PLACES[i] - 5);
          await wait(200);
          if (i === stop) {
            mark(i, 'shut');
            const back = PLACES[i] - 13;
            el.animate(
              [
                { left: `${PLACES[i] - 5}%`, translate: '0 0' },
                { left: `${PLACES[i] - 10}%`, translate: '0 -26px', offset: 0.35 },
                { left: `${back}%`, translate: '0 0', offset: 0.75 },
                { left: `${back - 1}%`, translate: '0 0' },
              ],
              { duration: calm ? 0 : 620, fill: 'forwards', easing: 'ease-out' },
            );
            return;
          }
          mark(i, 'open');
          await wait(180);
        }
        await roll(END);
        setArrived(true);
      }),
    [play],
  );
  useEffect(() => send('good'), [send]);

  return (
    <div className="flex size-full flex-col justify-center gap-8">
      <div className="relative mx-auto h-44 w-full max-w-160">
        <i className="bg-green/30 absolute inset-x-0 top-30 h-0.5" />
        {GATES.map((name, i) => (
          <div
            key={name}
            className="absolute top-0 -translate-x-1/2 text-center"
            style={{ left: `${PLACES[i]}%` }}
          >
            <div className="relative mx-auto h-30 w-7 overflow-hidden sm:w-9">
              <i
                className={`absolute inset-0 grid place-items-center transition-[translate,background-color] duration-300 ease-out ${gates[i] === 'open' ? 'bg-green -translate-y-[62%]' : gates[i] === 'shut' ? 'bg-orange' : 'bg-ink'}`}
              />
            </div>
            <span
              className={`mt-3 block text-[13px] transition-colors sm:text-[15px] ${gates[i] === 'shut' ? 'text-orange' : gates[i] === 'open' ? 'text-green' : ''}`}
            >
              {name}
            </span>
          </div>
        ))}
        <div className="absolute top-0 -translate-x-1/2 text-center" style={{ left: `${END}%` }}>
          <div className="grid h-30 place-items-end justify-center">
            <i
              className={`size-11 rounded-full border-2 transition-colors duration-300 sm:size-13 ${arrived ? 'border-green bg-green/20' : 'border-ink/40 border-dashed'}`}
            />
          </div>
          <span className="mt-3 block text-[13px] sm:text-[15px]">Agent</span>
        </div>
        <div
          ref={ball}
          className={`absolute top-[97px] -ml-2.5 size-[22px] transition-colors ${kind === 'good' ? 'bg-green rounded-full' : 'bg-orange'}`}
          style={{ left: `${START}%` }}
        />
      </div>
      <div className="flex justify-center gap-5">
        <button type="button" className="group" onClick={() => send('good')}>
          <span className="link">Send good data</span>
        </button>
        <button type="button" className="group" onClick={() => send('bad')}>
          <span className="link">Send bad data</span>
        </button>
      </div>
    </div>
  );
}
