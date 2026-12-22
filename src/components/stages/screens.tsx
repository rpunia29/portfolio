import { useState } from 'react';
import type { Shot } from '@/content';
import { prefersReducedMotion } from '@/lib/motion';

/** The real thing, one screen at a time. It moves on by itself until you take over. */
export default function Screens({ shots }: { shots: Shot[] }) {
  const [open, setOpen] = useState(0);
  const [auto, setAuto] = useState(true);
  const choose = (i: number) => {
    setAuto(false);
    setOpen(i);
  };

  return (
    <div className="screens">
      <div className="bg-soft relative aspect-[11/7] overflow-hidden">
        {shots.map(({ src, label }, i) => (
          <img
            key={src}
            src={src}
            alt={i === open ? `${label} screen` : ''}
            width={1100}
            height={700}
            className={`absolute inset-0 size-full transition-[opacity,scale] duration-500 ease-out ${i === open ? 'z-1' : 'scale-102 opacity-0'}`}
          />
        ))}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {shots.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === open}
            onClick={() => choose(i)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && choose(i)}
            className="text-mid aria-pressed:text-ink border-rule relative border-t-2 pt-2 transition-colors max-sm:text-[13px]"
          >
            {i === open && (
              <i
                key={String(auto)}
                className={`bg-blue absolute inset-x-0 -top-0.5 h-0.5 origin-left ${auto ? 'progress' : ''}`}
                onAnimationEnd={() => !prefersReducedMotion() && setOpen((open + 1) % shots.length)}
              />
            )}
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
