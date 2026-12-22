import { Fragment, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { BLEED, releaseSwarm } from '@/lib/agent-swarm';
import { prefersReducedMotion } from '@/lib/motion';
import type { SignId } from '@/lib/signs';

type Props = {
  host: RefObject<HTMLElement | null>;
  onSign: (sign: SignId | null) => void;
  onFact: (fact: number) => void;
  onAnswer: () => void;
};

/** The swarm itself. It exists only from take-off to landing. */
export function AgentSwarm({ host, onSign, onFact, onAnswer }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flying, setFlying] = useState(true);

  useEffect(() => {
    if (!flying) return;
    if (prefersReducedMotion()) {
      onFact(3);
      onAnswer();
      return;
    }
    onSign('none');
    const stop = releaseSwarm({
      host: host.current!,
      canvas: canvas.current!,
      onFact,
      onAnswer,
      onHome: () => {
        onSign(null);
        // Overlap for a moment while the real sign fills in underneath.
        setTimeout(() => setFlying(false), 260);
      },
    });
    return () => {
      stop();
      onSign(null);
    };
  }, [flying, host, onSign, onFact, onAnswer]);

  if (!flying) return null;
  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute z-10"
      style={{
        inset: -BLEED,
        width: `calc(100% + ${BLEED * 2}px)`,
        height: `calc(100% + ${BLEED * 2}px)`,
      }}
    />
  );
}

/** Three claims, each followed by the number of the fact behind it. */
const CLAIMS = ['Yes. Leads an agent at work', 'runs a live product', 'and publishes open source'];

/** The answer, one word at a time. The swarm says each word by passing over it. */
export function AgentAnswer({ open, onPoint }: { open: boolean; onPoint: (fact: number) => void }) {
  return (
    <div
      aria-live="polite"
      className={`grid ${open ? 'grid-rows-[1fr] transition-[grid-template-rows] duration-350 ease-out' : 'grid-rows-[0fr]'}`}
    >
      <div className="overflow-hidden">
        {open && (
          <div className="pt-6 pb-1">
            <p className="text-mid">Should you talk to Rahul?</p>
            <p>
              {CLAIMS.map((claim, i) => (
                <Fragment key={claim}>
                  {claim.split(' ').map((word) => (
                    <Fragment key={word}>
                      <span data-say className="say">
                        {word}
                      </span>{' '}
                    </Fragment>
                  ))}
                  <span data-say className="say">
                    <button
                      type="button"
                      data-source={i + 1}
                      aria-label={`Show source ${i + 1}`}
                      className="text-pen hover:bg-pen hover:text-paper focus-visible:bg-pen focus-visible:text-paper -mx-0.5 rounded-xs px-1 font-mono text-xs transition-colors"
                      onPointerEnter={() => onPoint(i + 1)}
                      onPointerLeave={() => onPoint(0)}
                      onFocus={() => onPoint(i + 1)}
                      onBlur={() => onPoint(0)}
                    >
                      {i + 1}
                    </button>
                    {i === 0 ? ', ' : i === 1 ? ' ' : '.'}
                  </span>
                </Fragment>
              ))}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/** A thread from a source number up to the words it came from. */
export function Thread({ fact, host }: { fact: number; host: RefObject<HTMLElement | null> }) {
  const [path, setPath] = useState('');

  useLayoutEffect(() => {
    const page = host.current!;
    const origin = page.getBoundingClientRect();
    const from = page.querySelector(`[data-source="${fact}"]`)!.getBoundingClientRect();
    const lines = page.querySelector(`[data-fact="${fact}"]`)!.getClientRects();
    const to = lines[lines.length - 1];
    const x1 = from.left + from.width / 2 - origin.left;
    const y1 = from.top - origin.top;
    const x2 = to.left + to.width / 2 - origin.left;
    const y2 = to.bottom + 2 - origin.top;
    const bend = (y1 - y2) * 0.5;
    setPath(`M${x1} ${y1}C${x1} ${y1 - bend} ${x2} ${y2 + bend} ${x2} ${y2}`);
  }, [fact, host]);

  return (
    <svg
      aria-hidden="true"
      className="text-pen pointer-events-none absolute inset-0 z-10 size-full overflow-visible"
    >
      {path && (
        <path
          key={path}
          d={path}
          pathLength={1}
          className="draw"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
        />
      )}
    </svg>
  );
}
