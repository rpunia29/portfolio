import { useEffect, useRef, useState, type ReactNode } from 'react';
import { prefersReducedMotion } from '@/lib/motion';

const ROWS = [
  ['File', 'Where the words are'],
  ['PDF', 'on the page'],
  ['Sheet', 'in the cells'],
  ['Photo', 'in the pixels'],
];

const FILES: { name: string; looks: ReactNode; text: string }[] = [
  {
    name: 'A PDF',
    looks: (
      <div className="deed flex h-full flex-col bg-white px-6 py-5 font-serif text-[#222]">
        <p className="text-center text-lg">Dear computer,</p>
        <p className="mt-3 columns-2 gap-4 text-[13px] leading-5">
          this page has columns, a serif and a picture. All I want is the words. Could you read them
          out for me?
        </p>
        <svg viewBox="0 0 200 60" className="mt-auto w-full" aria-hidden="true">
          <rect width="200" height="60" fill="#dcefed" />
          <circle cx="156" cy="20" r="9" fill="#e8b019" />
          <path d="M0 60 45 22l28 24 22-16 48 30z" fill="#0b7a75" />
        </svg>
      </div>
    ),
    text: 'Dear computer,\n\nthis page has columns, a serif and a picture. All I want is the words. Could you read them out for me?',
  },
  {
    name: 'A spreadsheet',
    looks: (
      <div className="deed h-full bg-white text-[13px] text-[#222]">
        {[...ROWS, ['', ''], ['', '']].map(([a, b], i) => (
          <div key={i} className="grid h-1/6 grid-cols-[30px_1fr_2.2fr]">
            <span className="grid place-items-center border-r border-b border-[#ddd] bg-[#f1f3f2] text-xs text-[#888]">
              {i + 1}
            </span>
            {[a, b].map((cell, n) => (
              <span
                key={n}
                className={`flex items-center border-r border-b border-[#ddd] px-3 ${i ? '' : 'bg-[#dcefed] font-semibold'}`}
              >
                {cell}
              </span>
            ))}
          </div>
        ))}
      </div>
    ),
    text: ROWS.map(([a, b]) => `${a.padEnd(8)}${b}`).join('\n'),
  },
  {
    name: 'A photo',
    looks: (
      <div className="deed grid h-full place-items-center overflow-hidden bg-[#7b5f46]">
        <div className="w-3/4 rotate-[-7deg] bg-[#fbf3cf] px-6 py-7 font-serif text-lg leading-8 text-[#3b3527] italic shadow-xl shadow-black/40 sm:text-xl">
          Buy milk.
          <br />
          Call home.
          <br />
          Ship the thing.
        </div>
      </div>
    ),
    text: 'Buy milk.\nCall home.\nShip the thing.',
  },
];

/** A line reads across the file, and the words turn up beside it. Drag the line to read by hand. */
export default function Reader() {
  const [open, setOpen] = useState(0);
  const [done, setDone] = useState(0);
  const byHand = useRef(false);
  const file = FILES[open];

  useEffect(() => {
    byHand.current = false;
    const wait = prefersReducedMotion() ? 0 : 450;
    const length = prefersReducedMotion() ? 1 : 1700;
    let start = 0;
    let frame = requestAnimationFrame(function step(now) {
      start ||= now;
      if (byHand.current) return;
      const t = Math.max(0, Math.min(1, (now - start - wait) / length));
      setDone(t * 100);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const words = file.text.slice(0, Math.round((file.text.length * done) / 100));

  return (
    <div className="flex size-full flex-col items-center justify-center gap-7">
      <div className="flex w-full flex-col items-center gap-7 sm:flex-row sm:justify-center sm:gap-12">
        <div className="relative h-60 w-full max-w-80 shrink-0 has-focus-visible:outline-2 has-focus-visible:outline-offset-14">
          <div key={open} className="fade-in absolute inset-0">
            {file.looks}
          </div>
          <i className="absolute inset-y-0 left-0 bg-[#0b7a75]/15" style={{ width: `${done}%` }} />
          <i className="bg-teal absolute -inset-y-3 -ml-px w-0.5" style={{ left: `${done}%` }}>
            <span className="bg-teal absolute -top-1 -left-1 size-2.5 rounded-full" />
          </i>
          <input
            type="range"
            aria-label="How much of the file has been read"
            value={done}
            step="any"
            onChange={(e) => {
              byHand.current = true;
              setDone(Number(e.target.value));
            }}
            className="absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y opacity-0"
          />
        </div>
        <pre className="h-42 w-full max-w-80 font-mono text-[13px] leading-6 whitespace-pre-wrap sm:h-60">
          {words}
          <i className="bg-teal ml-0.5 inline-block h-4 w-[7px] align-[-3px]" />
        </pre>
      </div>
      <div className="flex flex-wrap gap-x-5">
        {FILES.map(({ name }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={i === open}
            className="tab"
            onClick={() => setOpen(i)}
          >
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}
