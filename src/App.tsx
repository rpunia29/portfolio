import { useCallback, useEffect, useRef, useState } from 'react';
import Dots from './components/dots';
import Home, { type Lens } from './components/home';
import Preview from './components/preview';
import ProjectPage from './components/project-page';
import Shortcuts from './components/shortcuts';
import type { ProjectId } from './content';
import { prefersReducedMotion } from './lib/motion';
import type { SignId } from './lib/signs';
import { toggleTheme } from './lib/theme';
import { usePage } from './lib/use-page';
import './index.css';

function App() {
  const column = useRef<HTMLElement>(null);
  const { page, go } = usePage();
  const [lens, setLens] = useState<Lens | null>(null);
  const [pointed, setPointed] = useState<SignId | null>(null);
  const [help, setHelp] = useState(false);

  const open = useCallback(
    (id: ProjectId | null) => {
      setLens(null);
      setPointed(null);
      go(id);
    },
    [go],
  );

  useEffect(() => {
    const look = (next: Lens) => {
      scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      setLens((now) => (now === next ? null : next));
    };
    const step = (by: number) => {
      const stops = [...column.current!.querySelectorAll<HTMLElement>('a, button')];
      const at = stops.indexOf(document.activeElement as HTMLElement);
      stops[Math.max(0, Math.min(stops.length - 1, at + by))].focus();
    };
    const press = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) {
        if (e.key !== 'k') return;
        e.preventDefault();
        return setHelp((on) => !on);
      }
      if (e.altKey) return;
      if (e.key === '?') setHelp((on) => !on);
      else if (e.key === 'j') step(1);
      else if (e.key === 'k') step(-1);
      else if (e.key === 't') toggleTheme();
      else if (e.key === 'h') open(null);
      else if (e.key === 'a' && !page) look('agent');
      else if (e.key === 's' && !page) look('systems');
      else if (e.key === 'Escape') {
        if (help) setHelp(false);
        else if (lens) setLens(null);
        else open(null);
      }
    };
    addEventListener('keydown', press);
    return () => removeEventListener('keydown', press);
  }, [page, lens, help, open]);

  return (
    <>
      <main
        ref={column}
        className="relative mx-auto w-[min(var(--column),100%-40px)] pt-11 pb-24 sm:pt-18"
      >
        <Dots sign={pointed ?? page ?? 'hi'} />
        {page ? (
          <ProjectPage
            key={page}
            id={page}
            onOpen={open}
            onBack={() => open(null)}
            onPoint={setPointed}
          />
        ) : (
          <Home column={column} lens={lens} onLens={setLens} onOpen={open} onSign={setPointed} />
        )}
      </main>
      <Preview />
      {help && <Shortcuts />}
    </>
  );
}

export default App;
