import type { ReactNode } from 'react';
import { PROJECTS, projectById, type ProjectId, type Section } from '@/content';
import Pipeline from './pipeline';
import ProjectLink, { ProjectName } from './project-link';
import Shots from './shots';

/** A label that hangs in the left margin when there is room, and sits on top when there isn't. */
function Row({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <section className="dashes-top relative py-7">
      <div className="hang text-mid">{label}</div>
      {children}
    </section>
  );
}

function Body({ section }: { section: Section }) {
  if ('text' in section) return <p>{section.text}</p>;
  if ('shots' in section) return <Shots shots={section.shots} />;
  return <Pipeline />;
}

type Props = {
  id: ProjectId;
  onOpen: (id: ProjectId) => void;
  onBack: () => void;
  onPoint: (id: ProjectId | null) => void;
};

export default function ProjectPage({ id, onOpen, onBack, onPoint }: Props) {
  const project = projectById(id);
  const next = PROJECTS[(PROJECTS.indexOf(project) + 1) % PROJECTS.length];

  return (
    <article data-page={id}>
      <header className="relative pb-7">
        <div className="hang">
          <button
            type="button"
            onClick={onBack}
            className="border-rule hover:border-ink border px-2 transition-colors"
          >
            ← Back
          </button>
        </div>
        <div className="flex justify-between gap-5">
          <ProjectName id={id} />
          <span className="text-mid">
            {project.link ? (
              <a href={project.link.href} target="_blank" rel="noopener" className="group">
                <span className="link">{project.link.label}</span> ↗
              </a>
            ) : (
              project.kind
            )}
          </span>
        </div>
        <h1 tabIndex={-1} className="mt-5 text-xl leading-7 font-medium text-balance outline-none">
          {project.line}
        </h1>
      </header>
      {project.sections.map((section) => (
        <Row key={section.label} label={section.label}>
          <Body section={section} />
        </Row>
      ))}
      <Row label="Next">
        <ProjectLink id={next.id} onOpen={onOpen} onPoint={onPoint} />
      </Row>
    </article>
  );
}
