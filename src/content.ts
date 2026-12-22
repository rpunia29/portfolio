export type ProjectId = 'brikby' | 'neosophical' | 'rail-disha' | 'extractous-go' | 'machamp';

export type Shot = { src: string; label: string };

export type Project = {
  id: ProjectId;
  name: string;
  /** One of the colour tokens in index.css. */
  color: string;
  role: string;
  link?: { href: string; label: string };
  line: string;
  /** A few short paragraphs under the picture. */
  story: string[];
  /** Real screens. Projects without them get a drawn picture instead. */
  shots?: Shot[];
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
    role: 'Backend developer, since June 2026',
    link: { href: 'https://brikby.com', label: 'brikby.com' },
    line: 'An AI agent that finds out who really owns a piece of land.',
    story: [
      'Before a lender gives a loan against a property, somebody has to work out who really owns it. That means old deeds, government records and a lot of careful reading.',
      'I lead the agent that does the reading. Every finding points back to the page it came from, so a person can check it.',
    ],
  },
  {
    id: 'neosophical',
    name: 'Neosophical Labs',
    color: 'var(--purple)',
    role: 'Full-stack developer, April to June 2026',
    line: 'An office on the internet, with an agent that takes the notes.',
    story: [
      'I built a virtual office with video calls and tasks in one place, running on the company’s own servers.',
      'An agent sits in on each call and listens for things people agree to do. By the time everyone hangs up, they’re on the board.',
    ],
  },
  {
    id: 'rail-disha',
    name: 'Rail Disha',
    color: 'var(--blue)',
    role: 'My own project',
    link: { href: 'https://disha.rpunia.com', label: 'disha.rpunia.com' },
    line: 'A journey planner that knows which trains are running late.',
    story: [
      'Tell it where in India you’re going and it works out the trains, using where they are right now and not only the timetable.',
      'I made all of it, from the data to the design.',
    ],
    shots: [
      { src: 'shots/rail-disha.jpg', label: 'Home' },
      { src: 'shots/rail-disha-route.jpg', label: 'Between cities' },
      { src: 'shots/rail-disha-map.jpg', label: 'Live map' },
    ],
  },
  {
    id: 'extractous-go',
    name: 'Extractous-Go',
    color: 'var(--teal)',
    role: 'Open source',
    link: { href: 'https://github.com/rpunia29/extractous-go', label: 'Read the code' },
    line: 'Give it almost any file and get the words back.',
    story: ['It’s a library for Go. The heavy work happens in Rust, but you only ever see Go.'],
  },
  {
    id: 'machamp',
    name: 'Machamp',
    color: 'var(--green)',
    role: 'Prototype',
    line: 'My attempt at formally verified MCP servers.',
    story: [
      'An MCP server connects an agent to somebody else’s system, and those break without warning.',
      'I want the portal’s state, the assumptions and the parsers all formally checked, with the parsers fuzz tested too, before anything reaches the agent.',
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
