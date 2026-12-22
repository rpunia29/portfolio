import { prefersReducedMotion } from './motion';

/** Swap light and dark. The new theme opens as a circle from the given element. */
export async function toggleTheme(from?: Element | null) {
  const root = document.documentElement;
  const swap = () => {
    const dark = root.classList.toggle('dark');
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch {
      // Storage can be blocked. The theme still changes for this visit.
    }
  };
  if (prefersReducedMotion() || !document.startViewTransition) return swap();

  const box = from?.getBoundingClientRect();
  const x = box ? box.left + box.width / 2 : innerWidth / 2;
  const y = box ? box.top + box.height / 2 : 0;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  root.classList.add('theming');
  const transition = document.startViewTransition(swap);
  transition.finished.finally(() => root.classList.remove('theming'));
  await transition.ready;
  root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    {
      duration: 600,
      easing: 'cubic-bezier(.65,0,.35,1)',
      pseudoElement: '::view-transition-new(root)',
    },
  );
}
