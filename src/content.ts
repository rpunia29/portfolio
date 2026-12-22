export type ProjectId = 'brikby' | 'neosophical' | 'rail-disha' | 'extractous-go' | 'machamp';

export type Shot = { src: string; label: string };

export type Section =
  | { label: string; text: string }
  | { label: string; shots: Shot[] }
  | { label: string; demo: 'pipeline' };

export type Project = {
  id: ProjectId;
  name: string;
  /** One of the colour tokens in index.css. */
  color: string;
  /** Shown at the top right when there is nothing to link to. */
  kind: string;
  link?: { href: string; label: string };
  line: string;
  sections: Section[];
};

export const EMAIL = 'rpunia229@gmail.com';

export const PROFILES = [
  { label: 'GitHub', href: 'https://github.com/rpunia29' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/rpunia' },
  { label: 'Instagram', href: 'https://www.instagram.com/rpunia229' },
];

export const PROJECTS: Project[] = [
  {
    id: 'brikby',
    name: 'Brikby',
    color: 'var(--orange)',
    kind: 'Work',
    link: { href: 'https://brikby.com', label: 'brikby.com' },
    line: 'An AI agent that finds out who really owns a piece of land.',
    sections: [
      {
        label: 'The problem',
        text: 'Before a lender gives a loan against a property, somebody has to work out who really owns it. That means old deeds, government records and a lot of careful reading.',
      },
      {
        label: 'The agent',
        text: 'It reads the deeds, searches the records and writes a report. Every finding points back to the page it came from, so a person can check it.',
      },
      { label: 'My part', text: 'I lead the agent.' },
    ],
  },
  {
    id: 'neosophical',
    name: 'Neosophical Labs',
    color: 'var(--purple)',
    kind: 'Work',
    line: 'A virtual office with an agent that turns calls into tasks.',
    sections: [
      {
        label: 'The office',
        text: 'Video calls, sign-on and tasks in one place, running on the company’s own servers.',
      },
      {
        label: 'The agent',
        text: 'It sits in on a call and listens for things people agree to do. When the call ends, they’re already on the board.',
      },
    ],
  },
  {
    id: 'rail-disha',
    name: 'Rail Disha',
    color: 'var(--blue)',
    kind: 'My project',
    link: { href: 'https://disha.rpunia.com', label: 'disha.rpunia.com' },
    line: 'A journey planner for Indian trains that knows which ones are running late.',
    sections: [
      {
        label: 'What it does',
        text: 'Tell it where you’re going and it works out the trains, using where they are right now and not only the timetable.',
      },
      {
        label: 'A look',
        shots: [
          { src: 'shots/rail-disha.jpg', label: 'Home' },
          { src: 'shots/rail-disha-route.jpg', label: 'Between two cities' },
          { src: 'shots/rail-disha-map.jpg', label: 'Live map' },
        ],
      },
      { label: 'Made by', text: 'Just me, from the data to the design.' },
    ],
  },
  {
    id: 'extractous-go',
    name: 'Extractous-Go',
    color: 'var(--teal)',
    kind: 'Open source',
    link: { href: 'https://github.com/rpunia29/extractous-go', label: 'GitHub' },
    line: 'A Go library that pulls the text out of almost any file.',
    sections: [
      {
        label: 'What it does',
        text: 'Give it a PDF, a spreadsheet or a photo of a page and you get plain text back.',
      },
      { label: 'How', text: 'The heavy work happens in Rust, but you only ever see Go.' },
    ],
  },
  {
    id: 'machamp',
    name: 'Machamp',
    color: 'var(--green)',
    kind: 'Prototype',
    line: 'My attempt at formally verified MCP servers.',
    sections: [
      {
        label: 'The idea',
        text: 'An MCP server connects an agent to somebody else’s system, and those break without warning. I want the portal’s state, the assumptions and the parsers all formally checked, with the parsers fuzz tested too, before anything reaches the agent.',
      },
      { label: 'Try it', demo: 'pipeline' },
    ],
  },
];

export const projectById = (id: ProjectId) => PROJECTS.find((p) => p.id === id)!;

export type SmallThing = {
  name: string;
  what: string;
  year: number;
  href?: string;
  preview?: string;
};

/** Newest first. */
export const SMALL_THINGS: SmallThing[] = [
  {
    name: 'API Gateway',
    what: 'a small gateway in Go',
    year: 2025,
    href: 'https://github.com/rpunia29/api-gateway',
  },
  {
    name: 'Form Builder',
    what: 'click a form together, copy the React code',
    year: 2025,
    href: 'https://form-builder-bj3.pages.dev',
    preview: 'shots/form-builder.jpg',
  },
  {
    name: 'Devmetrics',
    what: 'coding stats inside VS Code',
    year: 2025,
    href: 'https://github.com/rpunia29/devmetrics',
  },
  { name: 'OpenSoft', what: 'AI features for a well-being assistant', year: 2025 },
  { name: 'Jobfynder', what: 'a job board with live chat', year: 2024 },
  { name: 'Inter IIT Tech Meet', what: 'a backend that flies real drones', year: 2024 },
  { name: 'GirlScript Summer of Code', what: 'leaderboards, open source', year: 2024 },
];
