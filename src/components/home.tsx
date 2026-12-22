import { useCallback, useState, type ReactNode, type RefObject } from 'react';
import { PROFILES, type ProjectId } from '@/content';
import { toggleTheme } from '@/lib/theme';
import type { SignId } from '@/lib/signs';
import { AgentAnswer, AgentSwarm, Thread } from './agent-lens';
import CopyEmail from './copy-email';
import LocalTime from './local-time';
import ProjectLink from './project-link';
import SmallThings from './small-things';
import SystemsLens from './systems-lens';

export type Lens = 'agent' | 'systems';

type Props = {
  column: RefObject<HTMLElement | null>;
  lens: Lens | null;
  onLens: (lens: Lens | null) => void;
  onOpen: (id: ProjectId) => void;
  onSign: (id: SignId | null) => void;
};

export default function Home({ column, lens, onLens, onOpen, onSign }: Props) {
  const [found, setFound] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [pointed, setPointed] = useState(0);
  const closeLens = useCallback(() => onLens(null), [onLens]);
  const answer = useCallback(() => setAnswered(true), []);
  const agent = lens === 'agent';

  // Closing the agent, from here or from the keyboard, clears what it found.
  if (!agent && (found || answered || pointed)) {
    setFound(0);
    setAnswered(false);
    setPointed(0);
  }

  const lensWord = (id: Lens, word: string) => (
    <button
      type="button"
      data-lens={id}
      aria-pressed={lens === id}
      className="group"
      onClick={() => onLens(lens === id ? null : id)}
    >
      <span className="link link-dotted">{word}</span>
    </button>
  );
  const project = (id: ProjectId, preview?: string) => (
    <ProjectLink id={id} preview={preview} onOpen={onOpen} onPoint={onSign} />
  );
  const fact = (n: number, children: ReactNode) => (
    <mark data-fact={n} className={`${found >= n ? 'on' : ''} ${pointed === n ? 'pointed' : ''}`}>
      {children}
    </mark>
  );

  return (
    <div data-page="home">
      <div className="space-y-5" data-intro>
        <h1 data-note="intro">
          I’m Rahul Punia, a developer and final-year student at IIT Kharagpur. I build AI{' '}
          {lensWord('agent', 'agents')} and the {lensWord('systems', 'systems')} behind them.
        </h1>
        <p>
          Right now I’m at {project('brikby')}, {fact(1, 'leading an agent')} that finds out who
          really owns a piece of land.
        </p>
        <p>
          Before that I was at {project('neosophical')}, where I built a virtual office and an agent
          that turns calls into tasks.
        </p>
        <p>
          I also make {project('rail-disha', 'shots/rail-disha.jpg')},{' '}
          {fact(2, 'a journey planner for Indian trains')}, {project('extractous-go')},{' '}
          {fact(3, 'a library')} that pulls the text out of almost any file, and{' '}
          {project('machamp')}, my attempt at formally verified MCP servers.
        </p>
        <p>
          Write to me at <CopyEmail />, or find me on{' '}
          {PROFILES.map(({ label, href }, i) => (
            <span key={label}>
              {i > 0 && (i === PROFILES.length - 1 ? ' and ' : ', ')}
              <a href={href} target="_blank" rel="me noopener" className="group">
                <span className="link">{label}</span>
              </a>
            </span>
          ))}
          .
        </p>
      </div>
      <AgentAnswer open={agent && answered} onPoint={setPointed} />
      <div className="mt-5">
        <LocalTime />
      </div>

      <hr className="dashes my-11" />
      <SmallThings />

      <footer
        className="text-mid mt-11 flex flex-wrap gap-x-5 gap-y-1 text-[13px]"
        data-note="foot"
      >
        <span className="pointer-coarse:hidden">
          Press <kbd>?</kbd> for shortcuts.
        </span>
        <button
          type="button"
          className="group"
          onClick={(e) => toggleTheme(e.currentTarget)}
          aria-label="Switch between light and dark"
        >
          <span className="link">Light or dark</span>
        </button>
      </footer>

      {agent && <AgentSwarm host={column} onSign={onSign} onFact={setFound} onAnswer={answer} />}
      {agent && pointed > 0 && <Thread fact={pointed} host={column} />}
      {lens === 'systems' && <SystemsLens host={column} onClose={closeLens} />}
    </div>
  );
}
