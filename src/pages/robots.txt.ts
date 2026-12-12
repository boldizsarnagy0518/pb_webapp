import { site } from '../site';

export function GET() {
  // Let crawlers see the existing noindex meta tags on preview pages.
  if (!site.origin) return new Response(null, { status: 404 });
  return new Response(`User-agent: *\nAllow: /\nSitemap: ${site.origin}/sitemap.xml\n`);
}
