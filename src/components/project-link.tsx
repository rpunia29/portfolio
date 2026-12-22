import type { MouseEvent } from 'react';
import { projectById, type ProjectId } from '@/content';

const ICONS: Record<ProjectId, string> = {
  brikby: 'M1 13V6l6-5 6 5v7H9V9H5v4z',
  neosophical: 'M1 5h2v4H1zM4.5 2h2v10h-2zM8 4h2v6H8zM11.5 6h2v2h-2z',
  'rail-disha': 'M7 0a5 5 0 0 1 5 5c0 3.5-5 9-5 9S2 8.5 2 5a5 5 0 0 1 5-5zm0 3a2 2 0 1 0 .01 0z',
  'extractous-go': 'M2 0h6l4 4v10H2zM4 6v1h6V6zM4 9v1h6V9z',
  machamp: 'M7 0l6 2v5c0 4-3 6-6 7-3-1-6-3-6-7V2zM3.5 7 6 9.5 10.5 5 9.5 4 6 7.5 4.5 6z',
};

/** The icon and coloured name. It carries the same transition name on every page, so it slides. */
export function ProjectName({ id, underline = false }: { id: ProjectId; underline?: boolean }) {
  const { name, color } = projectById(id);
  return (
    <span
      data-name
      className="inline-block whitespace-nowrap"
      style={{ color, viewTransitionName: `name-${id}` }}
    >
      <svg viewBox="0 0 14 14" aria-hidden="true" className="mr-1 inline size-3.5 align-[-2px]">
        <path d={ICONS[id]} fill="currentColor" fillRule="evenodd" />
      </svg>
      <span className={underline ? 'link' : undefined}>{name}</span>
    </span>
  );
}

type Props = {
  id: ProjectId;
  onOpen: (id: ProjectId) => void;
  onPoint: (id: ProjectId | null) => void;
  /** Path of a screenshot to show beside the cursor. */
  preview?: string;
};

export default function ProjectLink({ id, onOpen, onPoint, preview }: Props) {
  const open = (e: MouseEvent) => {
    // Leave new-tab and new-window clicks to the browser.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onOpen(id);
  };
  return (
    <a
      href={`#${id}`}
      className="group"
      data-preview={preview}
      onClick={open}
      onPointerEnter={() => onPoint(id)}
      onPointerLeave={() => onPoint(null)}
      onFocus={(e) => e.currentTarget.matches(':focus-visible') && onPoint(id)}
      onBlur={() => onPoint(null)}
    >
      <ProjectName id={id} underline />
    </a>
  );
}
