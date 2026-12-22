import { useEffect, useState, type RefObject } from 'react';
import type { ProjectId } from '@/content';
import { prefersReducedMotion } from './motion';

/** What the agent looks for, in order. Each `fact` is a <Fact> in the intro. */
const STEPS: { fact: number; asks: string; sign: ProjectId }[] = [
  { fact: 1, asks: 'Builds agents?', sign: 'brikby' },
  { fact: 2, asks: 'Ships things?', sign: 'rail-disha' },
  { fact: 3, asks: 'Shares code?', sign: 'extractous-go' },
];

export type Cursor = { x: number; y: number; says: string };

type Run = { cursor: Cursor | null; found: number; done: boolean };
const START: Run = { cursor: null, found: 0, done: false };

/**
 * A small agent that reads the page: it moves to each fact, marks it,
 * and ends with an answer that points back at what it found.
 */
export function useAgent(
  active: boolean,
  page: RefObject<HTMLElement | null>,
  onSign: (sign: ProjectId | null) => void,
) {
  const [run, setRun] = useState<Run>(START);

  useEffect(() => {
    if (!active) return;
    let live = true;
    const wait = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, prefersReducedMotion() ? 0 : ms));

    const place = (selector: string, says: string, atEnd = false): Cursor => {
      const host = page.current!;
      const origin = host.getBoundingClientRect();
      const lines = host.querySelector(selector)!.getClientRects();
      const line = lines[atEnd ? lines.length - 1 : 0];
      const x = (atEnd ? line.right : line.left) - origin.left;
      return {
        x: Math.min(x, host.clientWidth - 110),
        y: line.top - origin.top + 10,
        says,
      };
    };

    (async () => {
      setRun({ ...START, cursor: place('[data-lens="agent"]', 'Reading') });
      await wait(500);
      for (const { fact, asks, sign } of STEPS) {
        if (!live) return;
        const target = `[data-fact="${fact}"]`;
        onSign(sign);
        setRun((r) => ({ ...r, cursor: place(target, asks) }));
        await wait(750);
        if (!live) return;
        setRun((r) => ({ ...r, found: fact, cursor: place(target, 'Found it', true) }));
        await wait(700);
      }
      if (!live) return;
      onSign(null);
      setRun((r) => ({ ...r, done: true, cursor: place('[data-answer]', 'Done') }));
      await wait(900);
      if (live) setRun((r) => ({ ...r, cursor: null }));
    })();

    return () => {
      live = false;
      onSign(null);
      setRun(START);
    };
  }, [active, page, onSign]);

  return run;
}
