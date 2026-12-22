import { useCallback, useEffect, useState } from 'react';
import { useSequence } from '@/lib/use-sequence';

/** Each finding, and which line of its deed it was read from. */
const FINDINGS = [
  { says: 'Bought from the first owner', line: 2 },
  { says: 'Passed down in the family', line: 4 },
  { says: 'Sold, and the old loan is cleared', line: 1 },
];

const LINES = [88, 96, 74, 92, 82, 60];

/** Old deeds on the left, the report on the right. Every finding knows its page. */
export default function Deeds() {
  const [read, setRead] = useState(0);
  const [at, setAt] = useState<number | null>(null);
  const play = useSequence();

  const start = useCallback(
    () =>
      play(async (wait) => {
        setRead(0);
        await wait(500);
        for (let i = 0; i < FINDINGS.length; i++) {
          setAt(i);
          await wait(850);
          setRead(i + 1);
          await wait(350);
        }
        setAt(null);
        await wait(200);
        setRead(FINDINGS.length + 1);
      }),
    [play],
  );
  useEffect(start, [start]);

  const finished = read > FINDINGS.length;
  const point = (i: number | null) => finished && setAt(i);

  return (
    <div className="flex size-full flex-col items-center justify-center gap-8 sm:flex-row sm:gap-14">
      <div className="flex">
        {FINDINGS.map(({ line }, i) => (
          <div
            key={i}
            onPointerEnter={() => point(i)}
            onPointerLeave={() => point(null)}
            className="deed relative -mx-3 w-26 bg-white p-3 pt-4 sm:w-38 sm:p-4 sm:pt-6"
            style={{
              transform: `rotate(${[-7, 1.5, 8][i]}deg) translateY(${at === i ? -18 : [6, -4, 8][i]}px) scale(${at === i ? 1.06 : 1})`,
              zIndex: at === i ? 5 : i,
            }}
          >
            <i className="mx-auto mb-3 block h-1.5 w-1/2 bg-[#111]" />
            {LINES.map((width, n) => (
              <span
                key={n}
                className="relative mb-2 block h-1 bg-[#d6d2c8]"
                style={{ width: `${width - ((i * 7) % 12)}%` }}
              >
                {n === line && (
                  <i
                    className="bg-orange absolute -inset-x-1 -inset-y-1 origin-left mix-blend-multiply transition-transform duration-500 ease-out"
                    style={{ transform: `scaleX(${at === i || read > i ? 1 : 0})`, opacity: 0.55 }}
                  />
                )}
              </span>
            ))}
            <i className="mt-3 ml-auto block size-6 rounded-full border-2 border-[#b9b3a4] sm:size-7" />
          </div>
        ))}
      </div>

      <div className="w-full max-w-72">
        <ul>
          {FINDINGS.map(({ says }, i) => (
            <li
              key={says}
              onPointerEnter={() => point(i)}
              onPointerLeave={() => point(null)}
              className="border-orange/25 flex gap-3 border-b py-2 transition-[opacity,translate] duration-400 ease-out"
              style={{ opacity: read > i ? 1 : 0, translate: read > i ? '0' : '-12px' }}
            >
              <span className="text-orange font-mono text-xs leading-6">{i + 1}</span>
              <span
                className={`transition-opacity duration-200 ${at !== null && at !== i && finished ? 'opacity-40' : ''}`}
              >
                {says}
              </span>
            </li>
          ))}
        </ul>
        <p
          className="text-orange mt-3 pl-5.5 font-medium transition-[opacity,translate] duration-400 ease-out"
          style={{ opacity: finished ? 1 : 0, translate: finished ? '0' : '-12px' }}
        >
          One clear owner
        </p>
      </div>
    </div>
  );
}
