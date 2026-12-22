import { useState, type PointerEvent } from 'react';
import { SMALL_THINGS, type SmallThing } from '@/content';

type Row = { top: number; height: number };

function Item({ thing }: { thing: SmallThing }) {
  const row = 'group relative grid grid-cols-[minmax(0,1fr)_auto] gap-5 px-2.5 py-1.5 sm:py-1';
  const text = (
    <>
      <span>
        <span className={thing.href && 'link link-soft'}>{thing.name}</span>
        <span className="text-mid">, {thing.what}</span>
      </span>
      <time className="text-mid tabular-nums">{thing.year}</time>
    </>
  );
  if (!thing.href) return <div className={row}>{text}</div>;
  return (
    <a
      href={thing.href}
      target="_blank"
      rel="noopener"
      className={row}
      data-preview={thing.preview}
    >
      {text}
    </a>
  );
}

/** The list, with one highlight that glides from row to row. */
export default function SmallThings() {
  const [row, setRow] = useState<Row | null>(null);
  const [on, setOn] = useState(false);

  const enter = (e: PointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse') return;
    setRow({ top: e.currentTarget.offsetTop, height: e.currentTarget.offsetHeight });
    setOn(true);
  };

  return (
    <ul className="relative -mx-2.5" data-note="list" onPointerLeave={() => setOn(false)}>
      {row && (
        <li
          aria-hidden="true"
          className="bg-soft absolute inset-x-0 top-0 transition-[translate,height,opacity] duration-200 ease-out"
          style={{ translate: `0 ${row.top}px`, height: row.height, opacity: on ? 1 : 0 }}
        />
      )}
      {SMALL_THINGS.map((thing) => (
        <li key={thing.name} onPointerEnter={enter}>
          <Item thing={thing} />
        </li>
      ))}
    </ul>
  );
}
