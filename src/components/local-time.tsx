import { useEffect, useState } from 'react';

const at = (timeZone?: string) =>
  new Date()
    .toLocaleTimeString('en-US', { timeZone, hour: 'numeric', minute: '2-digit' })
    .toLowerCase();

const sentence = () => {
  const mine = at('Asia/Kolkata');
  const yours = at();
  return mine === yours ? `It’s ${mine} for me.` : `It’s ${mine} for me, ${yours} for you.`;
};

/** Filled in on the client, because the built page can't know the time. */
export default function LocalTime() {
  const [text, setText] = useState('\u00a0');
  useEffect(() => {
    const tick = () => setText(sentence());
    tick();
    const timer = setInterval(tick, 15_000);
    return () => clearInterval(timer);
  }, []);
  return (
    <p className="text-mid" data-note="time">
      {text}
    </p>
  );
}
