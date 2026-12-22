import { useEffect, useRef, type PointerEvent } from 'react';
import { createDotEngine, type Engine } from '@/lib/dot-engine';
import { SIGN_SIZE as N, type SignId } from '@/lib/signs';

/** A small sign made of dots. It shows whatever you are pointing at. */
export default function Dots({ sign }: { sign: SignId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine>(null);

  useEffect(() => {
    const made = createDotEngine(canvas.current!);
    engine.current = made;
    const hello = setTimeout(() => made.ripple(1, 1), 500);
    return () => {
      clearTimeout(hello);
      made.stop();
    };
  }, []);

  useEffect(() => engine.current?.show(sign), [sign]);

  const at = (e: PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const clamp = (n: number) => Math.max(0, Math.min(N - 1, Math.floor(n)));
    return {
      col: clamp(((e.clientX - box.left) / box.width) * N),
      row: clamp(((e.clientY - box.top) / box.height) * N),
    };
  };

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      data-note="dots"
      className="text-ink mb-9 block size-[65px] cursor-pointer"
      style={{ viewTransitionName: 'dots' }}
      onPointerMove={(e) => {
        const { col, row } = at(e);
        engine.current?.poke(row * N + col);
      }}
      onPointerDown={(e) => {
        const { col, row } = at(e);
        engine.current?.ripple(col, row);
      }}
    />
  );
}
