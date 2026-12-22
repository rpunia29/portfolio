import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

const WIDTH = 320;
const HEIGHT = 204;
const GAP = 18;

/** One screenshot that trails the cursor over anything with a data-preview path. */
export default function Preview() {
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = image.current!;
    const ease = prefersReducedMotion() ? 1 : 0.24;
    const now = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let frame = 0;
    let owner: Element | null = null;

    const follow = () => {
      frame = 0;
      now.x += (goal.x - now.x) * ease;
      now.y += (goal.y - now.y) * ease;
      el.style.transform = `translate(${now.x}px, ${now.y}px)`;
      if (Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.4) {
        frame = requestAnimationFrame(follow);
      }
    };
    const hide = () => {
      owner = null;
      el.classList.remove('on');
    };
    const move = (e: PointerEvent) => {
      const over =
        e.pointerType === 'mouse' && e.target instanceof Element
          ? e.target.closest<HTMLElement>('[data-preview]')
          : null;
      if (!over) return owner ? hide() : undefined;

      // Below right of the cursor, flipping to stay on screen.
      goal.x = e.clientX + GAP + WIDTH > innerWidth ? e.clientX - GAP - WIDTH : e.clientX + GAP;
      goal.y = e.clientY + GAP + HEIGHT > innerHeight ? e.clientY - GAP - HEIGHT : e.clientY + GAP;
      if (over !== owner) {
        const appearing = !owner;
        owner = over;
        if (appearing) Object.assign(now, goal);
        el.classList.remove('on');
        el.src = over.dataset.preview!;
        // Wait until it can paint, so it never flashes empty.
        el.decode().then(
          () => owner === over && el.classList.add('on'),
          () => {},
        );
      }
      frame ||= requestAnimationFrame(follow);
    };

    addEventListener('pointermove', move);
    addEventListener('scroll', hide, { passive: true });
    addEventListener('click', hide);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('pointermove', move);
      removeEventListener('scroll', hide);
      removeEventListener('click', hide);
    };
  }, []);

  return (
    <img
      ref={image}
      alt=""
      aria-hidden="true"
      width={WIDTH}
      height={HEIGHT}
      className="border-rule pointer-events-none fixed top-0 left-0 z-20 border opacity-0 shadow-2xl shadow-black/15 transition-opacity duration-150 [&.on]:opacity-100"
    />
  );
}
