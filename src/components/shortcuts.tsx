const KEYS: [string[], string][] = [
  [['j', 'k'], 'Next and previous link'],
  [['a'], 'Send the agent'],
  [['s'], 'Show the systems'],
  [['t'], 'Light or dark'],
  [['h'], 'Home'],
  [['?'], 'Show or hide this'],
];

export default function Shortcuts() {
  return (
    <dl
      role="dialog"
      aria-label="Keyboard shortcuts"
      className="border-rule bg-paper fade-in fixed right-5 bottom-5 z-30 w-68 border px-4 py-3.5 text-[13px] shadow-2xl shadow-black/15"
    >
      {KEYS.map(([keys, does]) => (
        <div key={does} className="grid grid-cols-[4rem_1fr] py-0.5">
          <dt className="flex gap-1">
            {keys.map((key) => (
              <kbd key={key}>{key}</kbd>
            ))}
          </dt>
          <dd>{does}</dd>
        </div>
      ))}
    </dl>
  );
}
