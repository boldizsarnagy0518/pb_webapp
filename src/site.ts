export const site = {
  name: 'Boldizsár Nagy',
  role: 'Data Engineer',
  summary: 'I’m Boldizsár Nagy, a data engineer at Bosch with a background in business analytics at Tesco. I build data platforms, backend services and AI tools.',
  email: 'boldi.nagy0518@gmail.com',
  linkedin: 'https://www.linkedin.com/in/nagy-boldizsar0518/',
  github: 'https://github.com/boldizsarnagy0518',
  cv: '/Boldizsar-Nagy-CV.pdf',
  portrait: ['/images/Boldi1bw', '/images/Boldi1'],
  social: '/images/social.png',
  theme: 'dark',
  // Only the explicit production configuration sets Astro's site origin.
  origin: import.meta.env.SITE?.replace(/\/$/, ''),
  exchange: 'I plan to spend spring 2027 on exchange at University College Dublin.',
};

export const expertise = [
  ['Data engineering', ['Python', 'SQL', 'Polars', 'Pandas', 'DuckDB', 'SQL Server', 'MySQL']],
  ['Backend', ['FastAPI', 'REST APIs', 'SQLAlchemy']],
  ['Infrastructure', ['Docker', 'OpenShift', 'Jenkins', 'Git', 'Linux', 'Azure']],
  ['AI engineering', ['MCP', 'LangGraph', 'LangChain', 'RAG', 'Langfuse']],
  ['Business intelligence', ['Power BI']],
] as const;

export const projects = [
  {
    slug: 'coaching', name: 'Coaching', status: 'In progress',
    repo: site.github + '/coaching',
    summary: 'I built a training log for my work as a powerlifting coach. I can move unfinished sets to another day and still see the original plan.',
    lead: 'I compete in powerlifting and coach strength athletes. When a lifter finishes three of five sets, I need to record what happened and decide where the other two belong.',
    sections: [
      ['What I keep separate', 'I built a local Django prototype that stores prescribed sets separately from the work a lifter actually logs. If I change the plan, I can still see what I asked for and what the lifter did.'],
      ['Why I review each move', 'I compare the proposed change with the current session. If the session has changed since I made the proposal, the app blocks approval. Otherwise, approval creates a new plan version. I keep the before and after values in a change log.'],
      ['What the assistant can do', 'I curate notes on each lifter’s goals and preferences. A local Model Context Protocol (MCP) connection lets an external AI assistant read those notes alongside recent sessions and suggest changes for me to review. I’m testing with synthetic records. There’s no hosted athlete portal.'],
    ],
  },
  {
    slug: 'contentops', name: 'ContentOps', status: 'Personal tool',
    repo: site.github + '/LinkedIn-Content-Creator',
    summary: 'I keep sources and revisions together in my LinkedIn writing tool. If I change a word after approval, the new draft needs another review.',
    lead: 'I can check every claim in a draft and still end up sharing the wrong version. All it takes is one last edit after I’ve signed off.',
    sections: [
      ['Where the writing happens', 'I built ContentOps to keep my ideas, research and revisions together. I connect an external AI client through the Model Context Protocol (MCP). The client can read my notes and save a draft. ContentOps has no built-in language model.'],
      ['Why approval belongs to a version', 'I store each revision separately. To approve a draft, I send its version ID and a SHA-256 hash, a fingerprint of the text. The service checks both against the current draft. Even if I only change one word, I need to review the new version.'],
      ['Where I take over', 'I use the same Python service for the web app and the assistant, so both follow the same review rules. Approval ends at the handoff. I copy the text into LinkedIn and decide when to post it myself.'],
    ],
  },
];
