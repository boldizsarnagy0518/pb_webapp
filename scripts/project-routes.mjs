// Expected order, public names and repositories, independent of the site content.
export const projects = [
  ['third-attempts', 'Third Attempts', 'powerlifting-data-platform'],
  ['outage-ledger', 'outage-ledger', 'outage-ledger'],
  ['residiff', 'residiff', 'residiff'],
  ['coaching', 'SetPrism', 'coaching'],
  ['contentops', 'ContentOps', 'LinkedIn-Content-Creator'],
  ['weir', 'Weir', 'weir-stream-engine'],
];

export const liveResults = 'https://boldizsarnagy0518.github.io/powerlifting-data-platform/';
export const routes = ['/', ...projects.map(([slug]) => '/' + slug + '/')];
