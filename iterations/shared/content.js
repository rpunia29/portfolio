// Everything the takes say. A sentence per project, and a few more if you ask for them.
const ME = {
  name: 'Rahul Punia', email: 'rpunia229@gmail.com',
  intro: 'I build AI agents and the systems behind them.',
  now: 'Backend developer at Brikby, final year at IIT Kharagpur.',
  links: [['GitHub', 'https://github.com/rpunia29'], ['LinkedIn', 'https://www.linkedin.com/in/rpunia'], ['Instagram', 'https://www.instagram.com/rpunia229']],
  work: [
    { id: 'brikby', name: 'Brikby', kind: 'Work', short: 'AI title checks', url: 'https://brikby.com', col: 'orange', line: 'An AI agent that finds out who really owns a piece of land. I lead it.', text: 'Lenders need to know who owns a property before they lend against it. The agent reads the old deeds, searches government records, and writes a report where every finding points back to its source.' },
    { id: 'disha', name: 'Rail Disha', kind: 'My project', short: 'Train journey planner', url: 'https://disha.rpunia.com', col: 'blue', line: 'A journey planner for Indian trains that knows which ones are running late.', text: 'You tell it where you’re going and it works out the trains, using where they are right now and not only the timetable. There’s a live map of the whole country too. I built and launched it alone.' },
    { id: 'neosophical', name: 'Neosophical Labs', kind: 'Work', short: 'Calls into tasks', col: 'purple', line: 'A virtual office with an agent that listens to calls and writes down the tasks.', text: 'Video calls, sign-on and tasks in one place, running on the company’s own servers. The agent sits in on a call, and by the time you hang up the tasks are on the board.' },
    { id: 'extractous', name: 'Extractous-Go', kind: 'Open source', short: 'Text out of any file', url: 'https://github.com/rpunia29/extractous-go', col: 'teal', line: 'A Go library that pulls the text out of almost any file.', text: 'Give it a PDF, a spreadsheet or a photo of a page and you get plain text back. The heavy work happens in Rust, but you only ever see Go.' },
    { id: 'machamp', name: 'Machamp', kind: 'Prototype', short: 'Verified MCP servers', col: 'green', line: 'My attempt at formally verified MCP servers.', text: 'An MCP server connects an agent to somebody else’s system, and those break without warning. Machamp is my attempt at making that safe. The portal’s state, the assumptions and the parsers are all formally checked, and the parsers are fuzz tested too. Bad data never reaches the agent.' },
  ],
  about: 'I’m in my final year at IIT Kharagpur. I like taking a thing all the way, from the data and the agents to the screen somebody uses.',
  before: [
    ['OpenSoft, IIT Kharagpur', 'The first AI features of a well-being assistant for employees'],
    ['Inter IIT Tech Meet', 'A backend that flies real drones'],
    ['GirlScript Summer of Code', 'Leaderboards, open source'],
  ],
  more: [
    ['API Gateway', 'A small gateway in Go', 'https://github.com/rpunia29/api-gateway'],
    ['Form Builder', 'Drag fields, copy React code', 'https://form-builder-bj3.pages.dev'],
    ['Devmetrics', 'Coding stats inside VS Code', 'https://github.com/rpunia29/devmetrics'],
    ['Jobfynder', 'A job board with live chat', ''],
  ],
};
