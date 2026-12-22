export interface ExperienceItem {
  title: string;
  company: string;
  duration?: string;
  description: string;
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    title: 'Backend Developer',
    company: 'Brikby',
    duration: 'Jun 2026 – Present',
    description:
      'Leading an AI agent that checks property titles for lenders: it reads deeds, searches government land records and writes reports with evidence behind every finding. It is 3x+ more accurate than its first version, with up to 90% fewer tool calls. Also rewrote the core platform, cutting first paint from about 1.5 s to 300 ms, and built the Go MCP server that gives agents one interface to the land-record portals.',
  },
  {
    title: 'Full‑Stack Developer',
    company: 'Neosophical Labs',
    duration: 'Apr 2026 – Jun 2026',
    description:
      'Built a self-hosted virtual office with video calls, single sign-on and task management in one workspace, an AI meeting agent that turns live calls into tracked tasks, and a Flutter app that brings the calls to web and Android.',
  },
  {
    title: 'Backend Developer',
    company: 'OpenSoft (GC), IIT Kharagpur',
    duration: 'Mar 2025',
    description:
      'Built a FastAPI backend on LangChain and Gemini that reads conversations, scores vulnerability, and turns them into well‑being reports for HR.',
  },
  {
    title: 'Full‑Stack Developer',
    company: 'Jobfynder',
    duration: 'Nov 2024 – Feb 2025',
    description:
      'Shipped a job board with real‑time chat and applicant tracking. Built JWT role-based auth, an SES/SQS email pipeline, and CI/CD deploys to AWS EC2.',
  },
  {
    title: 'Python Backend Developer',
    company: 'Inter IIT Tech Meet, IIT Kharagpur',
    duration: 'Dec 2024',
    description:
      'Built a Quart backend that flies physical drones over MAVSDK, with REST APIs and Socket.IO streaming live telemetry to a React dashboard.',
  },
  {
    title: 'Backend Developer (Open Source)',
    company: 'GirlScript Summer Of Code',
    duration: 'Mar 2024',
    description:
      'Worked on the Express.js service behind the GSSoC leaderboard: contributor verification, label checks, and caching to stay under GitHub API rate limits.',
  },
];
