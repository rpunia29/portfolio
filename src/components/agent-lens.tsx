import type { Cursor } from '@/lib/use-agent';

export function AgentCursor({ cursor }: { cursor: Cursor | null }) {
  if (!cursor) return null;
  return (
    <div
      aria-hidden="true"
      className="text-pen fade-in pointer-events-none absolute top-0 left-0 z-10 transition-transform duration-500 ease-in-out"
      style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}
    >
      <svg viewBox="0 0 18 18" className="block size-[18px]">
        <path d="M2 2l5 14 2.5-6L16 7.5z" fill="currentColor" />
      </svg>
      <span className="bg-pen text-paper absolute top-[15px] left-3.5 px-1.5 text-xs leading-5 whitespace-nowrap">
        {cursor.says}
      </span>
    </div>
  );
}

function Source({ fact, onPoint }: { fact: number; onPoint: (fact: number) => void }) {
  return (
    <button
      type="button"
      className="text-pen px-0.5 py-1 font-mono text-xs"
      aria-label={`Show source ${fact}`}
      onPointerEnter={() => onPoint(fact)}
      onPointerLeave={() => onPoint(0)}
      onFocus={() => onPoint(fact)}
      onBlur={() => onPoint(0)}
    >
      [{fact}]
    </button>
  );
}

/** Always in the page so it can open smoothly. It closes at once, so nothing measures it mid-way. */
export function AgentAnswer({ open, onPoint }: { open: boolean; onPoint: (fact: number) => void }) {
  return (
    <div
      data-answer
      aria-live="polite"
      className={`grid ${open ? 'grid-rows-[1fr] transition-[grid-template-rows] duration-350 ease-out' : 'grid-rows-[0fr]'}`}
    >
      <div className="overflow-hidden">
        {open && (
          <p className="border-pen mt-5 border-l-2 pl-3.5">
            <span className="text-mid">Should you talk to Rahul?</span>
            <br />
            Yes. Leads an agent at work <Source fact={1} onPoint={onPoint} />, runs a live product{' '}
            <Source fact={2} onPoint={onPoint} /> and publishes open source{' '}
            <Source fact={3} onPoint={onPoint} />.
          </p>
        )}
      </div>
    </div>
  );
}
