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
    slug: 'coaching', name: 'SetPrism', status: 'Prototype',
    repo: site.github + '/coaching',
    summary: 'SetPrism helps me review a lifter’s week. I can see where a set felt harder than planned and check the original training log.',
    lead: 'When I review a week of training, I want to know which sets felt harder than planned. I also need to tell a missed session from a missing entry.',
    sections: [
      ['The English demo', 'The demo uses eight weeks of synthetic data for 25 fictional lifters. It simulates a spreadsheet workflow using a sample CSV. The file stays in the browser, and reloading clears my review marks.'],
      ['From a flag to a set', 'I compare the effort I prescribed with the lifter’s own rating of perceived exertion (RPE). A difference of one point or more flags the session. I can open the original row to see the weight, reps and both ratings.'],
      ['The private Hungarian journal', 'The journal is a separate, local Django prototype that requires a login. It stores planned sets separately from logged results. I can move unfinished sets to another day and still see the original plan. The demo never reads journal records.'],
    ],
    example: {
      label: 'Synthetic demo data', title: 'One squat set, two ratings',
      steps: [
        ['Plan', 'Five reps at 125 kg', 'The target effort for Nora’s squat set is RPE 7.5.'],
        ['Log', 'Five reps completed', 'Nora records the full set and rates the effort at 9.'],
        ['Review', '1.5 points over target', 'I can trace the flag to row 2103 in the sample CSV.'],
        ['Next', 'A blank Friday entry', 'Liam’s log is empty. I still need to ask whether he trained.'],
      ],
    },
  },
  {
    slug: 'contentops', name: 'ContentOps', status: 'Personal tool',
    repo: site.github + '/LinkedIn-Content-Creator',
    summary: 'I keep my LinkedIn drafts, sources and feedback together. If I edit an approved draft, I need to review the new version.',
    lead: 'I can check every claim in a draft and still end up sharing the wrong version. All it takes is one last edit after I’ve signed off.',
    sections: [
      ['From a note to a draft', 'ContentOps is my private writing desk for LinkedIn. I save an idea and link each source to the claim it supports. I choose what to share with an external assistant, either by copying a brief into a chat or through the Model Context Protocol (MCP).'],
      ['Which version did I approve?', 'I check the changes between drafts and use a local code to approve the exact text. A new draft or new feedback clears that approval. ContentOps checks it again when I copy the text. I publish on LinkedIn myself.'],
      ['Where the drafts live', 'The Next.js editor and the MCP tools share the same Python service. SQLite is the default database. PostgreSQL is optional. The assistant can save drafts but can’t approve or publish them.'],
    ],
    example: {
      label: 'Sample text', title: 'One sentence, three drafts',
      steps: [
        ['Source', 'A fictional training log', 'In the SetPrism demo, Liam’s Friday entry is blank.'],
        ['V.01', 'First draft', '“Liam missed Friday’s session.” The log doesn’t tell me that.'],
        ['V.02', 'Correction', '“Liam’s Friday entry is blank.” I check the source and approve the sentence.'],
        ['V.03', 'One last edit', '“I’ll ask Liam how Friday went.” I review the new wording before I copy it.'],
      ],
    },
  },
  {
    slug: 'weir', name: 'Weir', status: 'Learning project',
    repo: site.github + '/weir-stream-engine',
    summary: 'Weir is a single-process stream processor written in Rust. I’m using it to learn how to handle sensor readings that arrive out of order.',
    lead: 'A sensor takes a reading at 10:02. It reaches the processor after a reading from 10:04. How long should I wait before calculating the five-minute average?',
    sections: [
      ['Why I started Weir', 'I wanted to understand how a stream processor decides when to close a time window. I set the goals and constraints. AI coding agents wrote the Rust implementation under my direction. I’m learning how it works through the code and tests.'],
      ['Two ways to tell time', 'Weir reads sensor data from a file or a TCP connection. It groups readings by the time the sensor recorded them. Once a window closes, Weir writes late arrivals to a separate file so I can inspect them without changing the average.'],
      ['Checking the results', 'A separate AI agent built a Python reference from the same rules without seeing the Rust code. I can compare the two on synthetic inputs. Weir runs in a single process on one machine and loses its in-memory state on restart.'],
    ],
    example: {
      label: 'Synthetic readings', title: 'A five-minute window',
      steps: [
        ['10:04', 'First arrival', 'The sensor reports 22 °C for the window from 10:00 to 10:05.'],
        ['10:02', 'Out of order', 'A reading of 20 °C arrives next. The window is still open, so both readings count.'],
        ['Close', 'Average of 21 °C', 'Once enough newer data has arrived, Weir closes the window.'],
        ['10:03', 'Too late', 'A third reading for that window arrives after it closes. Weir writes it to a separate file.'],
      ],
    },
  },
] as const;
