import { useCallback, useEffect, useRef } from 'react';
import { prefersReducedMotion } from './motion';

type Wait = (ms: number) => Promise<void>;

/** Runs a script of timed steps. Starting another, or leaving the page, quietly drops the old one. */
export function useSequence() {
  const current = useRef<symbol>(null);
  useEffect(
    () => () => {
      current.current = null;
    },
    [],
  );
  return useCallback((script: (wait: Wait) => Promise<void>) => {
    const me = Symbol();
    current.current = me;
    void script(
      (ms) =>
        new Promise((resolve) =>
          setTimeout(() => current.current === me && resolve(), prefersReducedMotion() ? 0 : ms),
        ),
    );
  }, []);
}
