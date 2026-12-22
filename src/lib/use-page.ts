import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PROJECTS, projectById, type ProjectId } from '@/content';
import { withTransition } from './motion';

const fromHash = (): ProjectId | null =>
  PROJECTS.find((p) => p.id === location.hash.slice(1))?.id ?? null;

const HOME_TITLE = 'Rahul Punia';

/** Which project is open, kept in the URL hash so back, forward and sharing work. */
export function usePage() {
  const [page, setPage] = useState<ProjectId | null>(null);
  const current = useRef<ProjectId | null>(null);
  const homeScroll = useRef(0);

  const show = useCallback((next: ProjectId | null) => {
    const previous = current.current;
    if (next === previous) return;
    if (!previous) homeScroll.current = scrollY;
    current.current = next;
    withTransition(() => setPage(next))?.ready.catch(() => {});
    // The transition may run its update later, so wait for the new page to exist.
    requestAnimationFrame(function settle() {
      const target = document.querySelector<HTMLElement>(
        next ? `[data-page="${next}"] h1` : `[data-page="home"] a[href="#${previous}"]`,
      );
      if (!target) return void requestAnimationFrame(settle);
      target.focus({ preventScroll: true });
    });
  }, []);

  // A link straight to a project: swap before the first paint after hydration.
  useLayoutEffect(() => {
    const start = fromHash();
    if (start) {
      current.current = start;
      setPage(start);
    }
    document.documentElement.classList.remove('deep-link');
  }, []);

  useLayoutEffect(() => {
    scrollTo({ top: page ? 0 : homeScroll.current, behavior: 'instant' });
    document.title = page ? `${projectById(page).name} · ${HOME_TITLE}` : HOME_TITLE;
  }, [page]);

  useEffect(() => {
    const sync = () => show(fromHash());
    history.scrollRestoration = 'manual';
    addEventListener('popstate', sync);
    return () => removeEventListener('popstate', sync);
  }, [show]);

  const go = useCallback(
    (next: ProjectId | null) => {
      if (next === current.current) return;
      history.pushState(null, '', next ? `#${next}` : location.pathname + location.search);
      show(next);
    },
    [show],
  );

  return { page, go };
}
