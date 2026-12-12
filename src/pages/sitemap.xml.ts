import { projects, site } from '../site';
export function GET() {
  if (!site.origin) return new Response(null, {status: 404});
  const urls = ['/', ...projects.map(p => '/' + p.slug + '/')];
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls.map(path => '<url><loc>' + new URL(path,site.origin).href + '</loc></url>').join('') + '</urlset>');
}
