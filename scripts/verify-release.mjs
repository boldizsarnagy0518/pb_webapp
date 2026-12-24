import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { productionOrigin } from './domain.mjs';
import { routes } from './project-routes.mjs';

const [mode, root = 'dist'] = process.argv.slice(2);
assert(['preview','production'].includes(mode), 'Use preview or production');
const production = mode === 'production';
const origin = production ? productionOrigin() : null;
const read = file => readFileSync(join(root,file),'utf8');
const titles = new Set(), descriptions = new Set();
const pages = new Map();

for (const path of [...routes, '/404.html']) {
  const missing = path === '/404.html';
  const html = read(missing ? path : path + 'index.html');
  pages.set(path,html);
  const meta = name => html.match(new RegExp('<meta (?:name|property)="'+name+'" content="([^"]*)"'))?.[1];
  const title = html.match(/<title>(.+?)<\/title>/)?.[1];
  const description = meta('description');
  assert(title?.includes('Boldizsár Nagy') && description, path);
  titles.add(title);
  descriptions.add(description);
  assert.equal(meta('og:title'),title);
  assert.equal(meta('og:description'),description);
  assert.equal(meta('og:image:width'),'1200');
  assert.equal(meta('og:image:height'),'630');
  assert.equal(meta('twitter:card'),'summary_large_image');
  assert(html.includes('rel="icon" href="/favicon.svg"'));
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1);
  const downloads = html.match(/<a\b[^>]*\bdownload\b[^>]*>/gi) || [];
  assert.equal(downloads.length,path==='/' ? 1 : 0,path);
  assert.equal((html.match(/href="\/Boldizsar-Nagy-CV\.pdf"/g)||[]).length,downloads.length,path);
  if (path === '/') {
    assert(html.slice(html.indexOf('id="contact"')).includes(downloads[0]));
    assert.deepEqual(html.match(/mailto:[^"]+/g),Array(2).fill('mailto:boldi.nagy0518@gmail.com'));
  }
  if (production) {
    assert.equal(meta('og:image'),origin+'/images/social.png');
    assert(!html.includes('@@ORIGIN@@'));
    if (!missing) assert.equal(meta('og:url'),origin+path);
  }
  if (production && !missing) {
    assert.equal(meta('robots'),undefined);
    assert.deepEqual([...html.matchAll(/rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[origin+path]);
  } else {
    assert.equal(meta('robots'),'noindex, nofollow');
    assert(!html.includes('rel="canonical"'));
  }
  if (path === '/') {
    const json = html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1];
    assert(json,'Missing Person data');
    const person = JSON.parse(json);
    assert.equal(person['@context'],'https://schema.org');
    assert.equal(person['@type'],'Person');
    assert.equal(person.name,'Boldizsár Nagy');
    assert(person.sameAs.length===2 && person.sameAs.every(url=>html.includes('href="'+url+'"')));
    if (production) {
      assert.equal(person.url,origin+'/');
      assert.equal(person.image,origin+'/images/Boldi1bw.webp');
    }
  }
}
assert.equal(titles.size,pages.size);
assert.equal(descriptions.size,pages.size);

for (const [path,html] of pages) {
  for (const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https:|mailto:)/.test(url)) continue;
    const [target,anchor] = url.split('#');
    assert(!target || target.startsWith('/'),url);
    assert(pages.has(target||path) || existsSync(join(root,target)),url);
    if (anchor) assert(pages.get(target||path)?.includes('id="'+anchor+'"'),url);
  }
}
const image = readFileSync(join(root,'images/social.png'));
assert.equal(image.readUInt32BE(16),1200);
assert.equal(image.readUInt32BE(20),630);
assert(read('Boldizsar-Nagy-CV.pdf').startsWith('%PDF-'));
assert(readFileSync(join(root,'Boldizsar-Nagy-CV.pdf')).equals(readFileSync('public/Boldizsar-Nagy-CV.pdf')));
for (const file of readdirSync(root,{recursive:true})) {
  assert(!/(^|[\\/])\.|\.map$|\.tar$|\.zip$|\.md$/i.test(file),'Unexpected public file '+file);
}
if (production) {
  assert.deepEqual([...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]),routes.map(path=>origin+path));
  assert.equal(read('robots.txt').trim(),'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml');
} else {
  assert(!existsSync(join(root,'robots.txt')) && !existsSync(join(root,'sitemap.xml')));
}
console.log('Verified',mode,origin||'', '— metadata, routes, internal links, assets, CV, indexing and 404.');
