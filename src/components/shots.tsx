import { useState } from 'react';
import type { Shot } from '@/content';

/** Real screens, one at a time. They stay stacked so switching is a crossfade. */
export default function Shots({ shots }: { shots: Shot[] }) {
  const [open, setOpen] = useState(0);
  return (
    <>
      <div className="border-rule bg-soft relative aspect-[11/7] border">
        {shots.map(({ src, label }, i) => (
          <img
            key={src}
            src={src}
            alt={i === open ? `${label} screen` : ''}
            width={1100}
            height={700}
            className={`absolute inset-0 size-full transition-opacity duration-300 ${i === open ? 'z-1' : 'opacity-0'}`}
          />
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
        {shots.map(({ label }, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === open}
            onClick={() => setOpen(i)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
            className="text-mid aria-pressed:text-ink underline decoration-transparent underline-offset-4 transition-colors aria-pressed:decoration-current"
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
