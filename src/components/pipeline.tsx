import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

const STEPS = ['Portal', 'Assumptions', 'Parser', 'Agent'];

/** `at` is the last step reached. `stop` is the check that catches bad data, if any. */
type Run = { at: number; stop: number | null };

export default function Pipeline() {
  const [run, setRun] = useState<Run | null>(null);
  const bad = useRef(0);

  useEffect(() => {
    if (!run || run.at === (run.stop ?? STEPS.length - 1)) return;
    const timer = setTimeout(
      () => setRun({ ...run, at: run.at + 1 }),
      prefersReducedMotion() ? 0 : 380,
    );
    return () => clearTimeout(timer);
  }, [run]);

  // Each bad one is caught by a different check.
  const sendBad = () => {
    const stop = bad.current;
    bad.current = (stop + 1) % (STEPS.length - 1);
    setRun({ at: 0, stop });
  };

  const result = () => {
    if (!run) return 'Nothing sent yet.';
    if (run.at === run.stop) return `Stopped at the ${STEPS[run.stop].toLowerCase()} check.`;
    if (run.at === STEPS.length - 1) return 'It reached the agent.';
    return 'Checking…';
  };
  const look = (i: number) => {
    if (!run || i > run.at) return 'border-rule';
    return i === run.stop ? 'border-orange text-orange' : 'border-green text-green';
  };

  return (
    <>
      <p>
        <button type="button" className="group" onClick={() => setRun({ at: 0, stop: null })}>
          <span className="link">Send good data</span>
        </button>{' '}
        or{' '}
        <button type="button" className="group" onClick={sendBad}>
          <span className="link">send bad data</span>
        </button>
        .
      </p>
      <ol className="mt-5 flex text-[13px] sm:text-[15px]">
        {STEPS.map((step, i) => (
          <li key={step} className="flex grow items-center last:grow-0">
            <span
              className={`grow border px-1.5 py-1 text-center transition-colors duration-200 sm:px-4 ${look(i)}`}
            >
              {step}
            </span>
            {i < STEPS.length - 1 && (
              <i
                aria-hidden="true"
                className={`h-px w-2 transition-colors duration-200 sm:w-4 ${run && i < run.at ? 'bg-green' : 'bg-rule'}`}
              />
            )}
          </li>
        ))}
      </ol>
      <p aria-live="polite" className="text-mid mt-3">
        {result()}
      </p>
    </>
  );
}
