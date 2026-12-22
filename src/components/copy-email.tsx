import { useEffect, useState } from 'react';
import { EMAIL } from '@/content';

/** Click to copy. Both labels share one grid cell, so the line never reflows. */
export default function CopyEmail() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1400);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
    } catch {
      location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <button type="button" className="group inline-grid" title="Copy" onClick={copy}>
      <span className={`link [grid-area:1/1] ${copied ? 'invisible' : ''}`}>{EMAIL}</span>
      <span aria-live="polite" className="text-green [grid-area:1/1]">
        {copied && 'Copied'}
      </span>
    </button>
  );
}
