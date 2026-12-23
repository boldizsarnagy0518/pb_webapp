export const site = {
  name: 'Boldizsár Nagy',
  role: 'Data Engineer',
  summary: 'I’m Boldizsár Nagy, a data engineering intern at Bosch with a background in business analytics at Tesco. I build data platforms, backend services and AI tools.',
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
    slug: 'coaching', name: 'SetPrism', status: 'Prototype',
    repo: site.github + '/coaching',
    summary: 'SetPrism helps me review a lifter’s week. I can see where a set felt harder than planned and check the original training log.',
    lead: 'A lifter can hit every rep and still have a much harder week than I planned. That’s what I look for when I review their log.',
    sections: [
      ['The English demo', 'The demo uses synthetic training logs from a sample CSV. I can trace a flagged session back to the set where the lifter’s rating of perceived exertion (RPE) differed from my target.'],
      ['The private Hungarian journal', 'I keep plans and results in a separate local journal behind a login. The demo has no access to those records.'],
      ['How I built it', 'I drew on my coaching experience to decide what to flag. AI coding agents wrote much of the code under my direction.'],
    ],
    example: {
      label: 'Synthetic demo data', title: 'One squat set, two ratings',
      steps: [
        ['Plan', 'Five reps at 125 kg', 'Nora’s target for the squat set is RPE 7.5.'],
        ['Log', 'All five reps completed', 'She rates the effort at 9.'],
        ['Review', '1.5 points over target', 'I’d ask Nora how the set felt before planning her next squat session.'],
      ],
    },
  },
  {
    slug: 'contentops', name: 'ContentOps', status: 'Personal tool',
    repo: site.github + '/LinkedIn-Content-Creator',
    summary: 'I keep my LinkedIn drafts, sources and feedback together. If I edit an approved draft, I need to review the new version.',
    lead: 'One small edit can change what I’m claiming in a LinkedIn post. I want to know exactly which words I approved.',
    sections: [
      ['Checking a claim', 'I keep sources beside my drafts so I can check the wording against the original evidence.'],
      ['The last edit', 'A revision or new feedback clears my approval. ContentOps checks it again when I copy the text. I publish the post myself.'],
      ['How I built it', 'I defined the approval rules, and AI coding agents wrote much of the code. SQLite is the default database. PostgreSQL is optional.'],
    ],
    example: {
      label: 'Sample text', title: 'One sentence, three drafts',
      steps: [
        ['V.01', 'An assumption', '“Liam missed Friday’s session.” His fictional training log only shows a blank entry.'],
        ['V.02', 'What I can verify', '“Liam’s Friday entry is blank.” I approve this version.'],
        ['V.03', 'One last edit', 'I add “I’ll ask Liam how Friday went.” The draft needs my approval again.'],
      ],
    },
  },
  {
    slug: 'weir', name: 'Weir', status: 'Learning project',
    repo: site.github + '/weir-stream-engine',
    summary: 'Weir is a single-process stream processor written in Rust. I’m using it to learn how to handle sensor readings that arrive out of order.',
    lead: 'I’m learning how stream processors handle readings that arrive out of order. How long should I wait before calculating the average?',
    sections: [
      ['Which clock counts?', 'Weir groups readings by the time the sensor recorded them. Once a window closes, late readings go into a separate file.'],
      ['How I built it', 'I set the rules for this single-process stream processor. AI coding agents wrote the Rust code under my direction.'],
      ['How I check it', 'I can compare Weir’s results with an independent Python implementation using the same synthetic readings.'],
    ],
    example: {
      label: 'Synthetic readings', title: 'A five-minute window',
      steps: [
        ['10:04', 'First arrival', 'The sensor reports 22 °C.'],
        ['10:02', 'Out of order', 'An earlier reading of 20 °C arrives while the window is open.'],
        ['Close', 'Average of 21 °C', 'Newer readings move the stream past the cutoff.'],
        ['10:03', 'Too late', 'A third reading arrives after the window closes. The average stays at 21 °C.'],
      ],
    },
  },
] as const;
