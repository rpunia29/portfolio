// One place for the words, so all five takes say the same thing.
window.ME = {
  name: 'Rahul Punia',
  email: 'rpunia229@gmail.com',
  links: [
    ['GitHub', 'https://github.com/rpunia29'],
    ['LinkedIn', 'https://www.linkedin.com/in/rpunia'],
    ['Instagram', 'https://www.instagram.com/rpunia229'],
  ],
  work: [
    {
      id: 'brikby', name: 'Brikby', role: 'Backend Developer', when: 'Jun 2026 – now', url: 'https://brikby.com',
      line: 'An AI agent that checks property titles for lenders',
      text: 'I lead the agent that checks property titles for lenders. It reads deeds, searches government land records and writes reports with evidence behind every finding.',
      facts: [
        ['3x+', 'more accurate than its first version'],
        ['90%', 'fewer tool calls, at best'],
        ['300 ms', 'first paint after the platform rewrite, down from 1.5 s'],
      ],
      more: [
        'One Go MCP server gives agents a single interface to the land-record portals. Its core logic is model-checked in TLA+.',
        'A runtime that keeps long agent runs alive through crashes, open to other products through signed webhooks and live streaming.',
      ],
      stack: ['TypeScript', 'Go', 'PostgreSQL', 'React', 'MCP', 'TLA+', 'Docker'],
    },
    {
      id: 'neosophical', name: 'Neosophical Labs', role: 'Full-Stack Developer', when: 'Apr – Jun 2026',
      line: 'A virtual office, and an agent that sits in on the calls',
      text: 'I built a self-hosted virtual office with video calls, single sign-on and task management in one workspace, plus a meeting agent that turns live calls into planned, tracked tasks.',
      facts: [],
      more: ['A Flutter app that brings the same calls to web and Android.'],
      stack: ['TypeScript', 'LiveKit', 'Whisper', 'Flutter', 'PostgreSQL', 'Docker'],
    },
    {
      id: 'jobfynder', name: 'Jobfynder', role: 'Full-Stack Developer', when: 'Nov 2024 – Feb 2025',
      line: 'A job board with real-time chat',
      text: 'I built a job board with real-time chat, role-based access, an email pipeline on SQS and SES, and CI/CD to AWS.',
      facts: [], more: [], stack: ['TypeScript', 'AWS', 'SQS', 'SES', 'WebSockets'],
    },
  ],
  projects: [
    {
      id: 'disha', name: 'Rail Disha', when: '2026', url: 'https://disha.rpunia.com',
      line: 'Every running train in India on one map',
      text: 'Live tracking, arrival times and journey planning for Indian Railways. I built and launched it alone.',
      facts: [
        ['1.74M', 'Google impressions in two months'],
        ['2.7 min', 'median error on arrivals under 30 minutes away'],
        ['8,400+', 'train runs a day through the pipeline'],
      ],
      more: ['Its McRAPTOR journey planner learns from real delays to work out your odds of making each connection.'],
      stack: ['Go', 'SQLite', 'Parquet', 'React', 'MapLibre', 'Cloudflare Workers'],
    },
    {
      id: 'extractous', name: 'Extractous-Go', when: '2025', url: 'https://github.com/rpunia29/extractous-go',
      line: 'Text out of PDFs, Office files and scans, in Go',
      text: 'A Go library that pulls text out of 60+ file formats through a Rust core, with OCR for scans and streaming for large files.',
      facts: [], more: ['Automated builds for Linux, macOS and Windows.'],
      stack: ['Go', 'Rust', 'CGO', 'Tesseract', 'Apache Tika'],
    },
    {
      id: 'gateway', name: 'API Gateway', when: '2025', url: 'https://github.com/rpunia29/api-gateway',
      line: 'A config-driven gateway in Go',
      text: 'Radix-tree routing, hot config reload and reverse proxying, with round-robin and least-connections load balancing.',
      facts: [], more: [], stack: ['Go', 'Cobra', 'net/http'],
    },
    {
      id: 'form', name: 'Form Builder', when: '2025', url: 'https://form-builder-bj3.pages.dev',
      line: 'Drag fields in, copy React code out',
      text: 'A drag-and-drop form builder that exports React Hook Form components with Zod validation.',
      facts: [], more: [], stack: ['React', 'dnd-kit', 'Zod', 'Shiki'],
    },
    {
      id: 'devmetrics', name: 'Devmetrics', when: '2025', url: 'https://github.com/rpunia29/devmetrics',
      line: 'A VS Code extension that measures your coding locally',
      text: 'Reads your Git diffs, shows where the time goes per project and file, and keeps all of it on your machine.',
      facts: [], more: [], stack: ['TypeScript', 'VS Code API', 'LokiJS'],
    },
  ],
  earlier: [
    ['OpenSoft, IIT Kharagpur', 'Mar 2025', 'The first LLM services of an employee well-being assistant.'],
    ['Inter IIT Tech Meet', 'Dec 2024', 'A backend that flies real drones and streams their telemetry.'],
    ['GirlScript Summer of Code', '2024', 'Leaderboard features, open source.'],
  ],
  stack: {
    Languages: ['TypeScript', 'Go', 'Python', 'Rust', 'Dart', 'SQL'],
    Backend: ['Node.js', 'Hono', 'FastAPI', 'PostgreSQL', 'SQLite', 'Redis'],
    AI: ['Agents', 'MCP', 'Tool design', 'OCR', 'Speech to text'],
    Frontend: ['React', 'Next.js', 'TanStack Start', 'Flutter', 'Tailwind'],
    Infra: ['Docker', 'GitHub Actions', 'AWS', 'Cloudflare Workers'],
  },
};
