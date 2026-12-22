import { flushSync } from 'react-dom';

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Run a state change inside a view transition, or plainly where that isn't wanted. */
export function withTransition(change: () => void) {
  if (prefersReducedMotion() || !document.startViewTransition) {
    flushSync(change);
    return null;
  }
  return document.startViewTransition(() => flushSync(change));
}
