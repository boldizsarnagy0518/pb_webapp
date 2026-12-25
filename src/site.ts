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
  exchange: "I'm spending spring 2027 on exchange at University College Dublin.",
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
    slug: 'third-attempts', name: 'Third Attempts', status: 'Data pipeline',
    repo: site.github + '/powerlifting-data-platform',
    live: 'https://boldizsarnagy0518.github.io/powerlifting-data-platform/',
    summary: 'A weekly look at how often third attempts succeed in powerlifting, grouped by the weight added after the second attempt.',
    lead: 'As a coach, I want to know how the second lift felt. The results tell me whether the lifter made it, but a slow grind and an easy lift look identical on paper.',
    sections: [
      ['Reading the numbers', 'Lifters choose how much weight to add after they feel the second lift. The success rates describe those choices and outcomes. They can’t tell us whether a different jump would have changed the result.'],
      ['The weekly update', 'A Python pipeline checks each weekly release of public OpenPowerlifting results. DuckDB and dbt group attempts by lift, sex, weight class and equipment. I reviewed the lifting rules behind those counts.'],
      ['When the numbers look wrong', 'Polars recalculates the results independently. A final check compares the page with the underlying tables. If any check fails, publication stops, the last good page stays online and the workflow opens an issue.'],
    ],
    example: {
      label: '19 December 2026', title: 'Third-attempt success rates',
      intro: 'Across all groups, I looked at lifters who made their second attempt and added more than 5 kg but no more than 7.5 kg for their third.',
      steps: [
        ['69.3%', 'Squat'],
        ['48.7%', 'Bench press'],
        ['66.5%', 'Deadlift'],
      ],
    },
  },
  {
    slug: 'outage-ledger', name: 'outage-ledger', status: 'Learning project',
    repo: site.github + '/outage-ledger',
    summary: 'British power plants revise their outage notices. I wanted to see what the market knew at a given moment and what changed later.',
    lead: 'If a power plant revises an outage notice tomorrow, what would I have seen today? Keeping only the latest version would erase the answer.',
    sections: [
      ['Two clocks for one outage', 'I keep every available revision of each British power plant outage notice from Elexon. The outage has a start and end time. The publication time tells me when the market could first see that version.'],
      ['Why Spark?', 'DuckDB would be enough for this volume of data. I chose Spark to learn it, with Delta for the tables and Dagster to run the pipeline.'],
      ['A gap in the record', 'I can compare the notice with the unit’s metered output. Elexon supplies the latest settlement run, so I usually can’t say when that output figure first became public.'],
    ],
    example: {
      label: 'Unit T_ROCK-1', title: '18 October 2026 at 22:00 UTC',
      steps: [
        ['As of', 'Reconstruct the notice', 'Use only revisions published by the cutoff.'],
        ['Later', 'Show what changed', 'The hindsight view shows any revisions that arrived afterwards.'],
        ['Test', 'Remove the later records', 'Run the same query again. The answer at the cutoff must stay exactly the same.'],
      ],
    },
  },
  {
    slug: 'coaching', name: 'SetPrism', status: 'Prototype',
    repo: site.github + '/coaching',
    summary: 'I designed SetPrism to flag sets that felt harder or easier than planned.',
    lead: 'A lifter can hit every rep and still have a much harder week than I planned. That’s what I look for when I review their log.',
    sections: [
      ['The English demo', 'The demo uses synthetic training logs from a sample CSV. I can trace a flagged session back to the set where the lifter’s rating of perceived exertion (RPE) differed from my target.'],
      ['The private Hungarian journal', 'I keep plans and results in a separate local journal behind a login. The demo has no access to those records.'],
      ['What I flag', 'I set the threshold at one RPE point in either direction. A set that felt much easier than planned is worth a look too.'],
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
    slug: 'contentops', name: 'ContentOps', status: 'Prototype',
    repo: site.github + '/LinkedIn-Content-Creator',
    summary: 'An edit to an approved LinkedIn draft sends it back for review, even if only a word changed.',
    lead: 'A small edit can change a claim. I wanted to see how a writing tool could catch that change between review and publication.',
    sections: [
      ['Checking a claim', 'ContentOps puts the source notes beside each version of a LinkedIn draft so the author can compare the wording with the evidence.'],
      ['What approval covers', 'I tied approval to the exact text. An edit or new feedback clears it. The prototype checks again when the author copies the approved version.'],
      ['Local review', 'Approval requires a local code. Publishing is manual. SQLite is the default database and PostgreSQL is optional.'],
    ],
    example: {
      label: 'Sample text', title: 'One sentence, three drafts',
      steps: [
        ['V.01', 'An assumption', '“Liam missed Friday’s session.” His fictional training log only shows a blank entry.'],
        ['V.02', 'What the log shows', '“Liam’s Friday entry is blank.” The author approves this version.'],
        ['V.03', 'One last edit', 'Adding “I’ll ask Liam how Friday went” sends the draft back for review.'],
      ],
    },
  },
  {
    slug: 'weir', name: 'Weir', status: 'Learning project',
    repo: site.github + '/weir-stream-engine',
    summary: 'A Rust stream processor for sensor readings that arrive out of order.',
    lead: 'I’m learning how stream processors handle readings that arrive out of order. How long should I wait before calculating the average?',
    sections: [
      ['Which clock counts?', 'Weir runs in a single Rust process. It groups readings by the time the sensor recorded them. Once a window closes, late readings go into a separate file.'],
      ['Accounting for every reading', 'I decided that every input line should be accounted for. Weir records duplicates and gives a reason for each rejected reading.'],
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
  {
    slug: 'residiff', name: 'residiff', status: 'Experiment',
    repo: site.github + '/residiff',
    summary: 'A Rust experiment: can a program tell why two versions of a table differ? On generated data mostly yes, on real data mostly no.',
    lead: 'When timestamps shift across a whole column, I want to see which entries stayed put. Those exceptions can tell me where my explanation falls short.',
    sections: [
      ['Matching the rows', 'The experiment starts with two versions of a CSV or Parquet table. The Rust program matches rows by key and checks for systematic changes such as shifted times, rounded numbers and renamed codes.'],
      ['Exceptions first', 'I chose to put the rows that no rule explains at the top of the report. For each pattern, residiff also shows examples that fit and evidence against it.'],
      ['Where it falls short', 'The rules work well on generated tests, but not on real data. In two new public tables, residiff explained 56 of 14,436 changed rows. My test data had confirmed my own assumptions. In a final test on 12 real pipeline code changes, the residiff report helped a reader find the cause in 11 cases. Simply reading 50 changed rows helped in all 12, so I stopped development.'],
    ],
    example: {
      label: 'Generated orders', title: 'A possible clock change',
      steps: [
        ['Match', 'Compare order times', 'The creation times move forward by an hour during European summer time.'],
        ['Check', 'Look for exceptions', 'Some timestamps stay the same even though the rule predicts a shift.'],
        ['Limit', 'Consider another explanation', 'For shipping times, the sample covers only summer. A year-round shift would fit just as well.'],
      ],
    },
  },
] as const;
