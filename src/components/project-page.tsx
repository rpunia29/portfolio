import { PROJECTS, projectById, type ProjectId } from '@/content';
import ProjectLink, { ProjectName } from './project-link';
import Call from './stages/call';
import Deeds from './stages/deeds';
import Gates from './stages/gates';
import Reader from './stages/reader';
import Screens from './stages/screens';

/** One picture per project, each showing what that project does. */
function Stage({ id }: { id: ProjectId }) {
  const { color, shots } = projectById(id);
  if (shots) {
    return (
      <div className="wide my-10">
        <Screens shots={shots} />
      </div>
    );
  }
  return (
    <div
      className="wide my-10 grid min-h-105 px-5 py-9 sm:px-10"
      style={{ background: `color-mix(in srgb, ${color} 9%, var(--paper))` }}
    >
      {id === 'brikby' && <Deeds />}
      {id === 'neosophical' && <Call />}
      {id === 'extractous-go' && <Reader />}
      {id === 'machamp' && <Gates />}
    </div>
  );
}

type Props = {
  id: ProjectId;
  onOpen: (id: ProjectId) => void;
  onBack: () => void;
  onPoint: (id: ProjectId | null) => void;
};

export default function ProjectPage({ id, onOpen, onBack, onPoint }: Props) {
  const project = projectById(id);
  const at = PROJECTS.indexOf(project);
  const previous = PROJECTS.at(at - 1)!;
  const next = PROJECTS[(at + 1) % PROJECTS.length];

  return (
    <article data-page={id}>
      <button type="button" onClick={onBack} className="group absolute top-11 right-0 sm:top-18">
        ← <span className="link">Home</span>
      </button>
      <header>
        <div className="flex flex-wrap justify-between gap-x-5">
          <ProjectName id={id} />
          <span className="text-mid">{project.role}</span>
        </div>
        <h1
          tabIndex={-1}
          className="mt-4 text-[26px] leading-8 font-semibold tracking-[-0.02em] text-balance outline-none sm:text-[32px] sm:leading-10"
        >
          {project.line}
        </h1>
      </header>

      <Stage id={id} />

      <div className="space-y-5">
        {project.story.map((text) => (
          <p key={text}>{text}</p>
        ))}
        {project.link && (
          <p>
            <a href={project.link.href} target="_blank" rel="noopener" className="group">
              <span className="link">{project.link.label}</span> ↗
            </a>
          </p>
        )}
      </div>

      <nav className="mt-14 flex justify-between gap-5" aria-label="Projects">
        <span>
          ← <ProjectLink id={previous.id} onOpen={onOpen} onPoint={onPoint} />
        </span>
        <span>
          <ProjectLink id={next.id} onOpen={onOpen} onPoint={onPoint} /> →
        </span>
      </nav>
    </article>
  );
}
