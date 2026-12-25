import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {AxeBuilder} from '@axe-core/playwright';
import {readFile, mkdir, writeFile, mkdtemp} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {projects, routes as publicRoutes, liveResults} from './project-routes.mjs';

const baseURL=process.env.URL || 'http://127.0.0.1:4322';
const channel=process.env.BROWSER || 'chrome';
const browser=await chromium.launch({channel});
const routes=[...publicRoutes,'/404.html'];
const themes=['dark','light'];
const links=new Set();
const issues=[];
const results=[];
const out='review/checks/';
const production = process.argv.includes('--production');
await mkdir(out,{recursive:true});
const context=await browser.newContext({baseURL, permissions:['clipboard-read','clipboard-write']});
context.on('page',page=>{
  page.on('pageerror',e=>issues.push(e.message));
  page.on('console',m=>{if(m.type()==='error' && !m.location().url.endsWith('404.html'))issues.push(m.text())});
  page.on('requestfailed',r=>{
    // A rapid reload can cancel the browser's background favicon fetch.
    // Fetch and decode the icon explicitly below, independently of navigation.
    if(r.url().endsWith('/favicon.svg') && r.failure()?.errorText==='net::ERR_ABORTED') return;
    issues.push(r.url()+' '+r.failure()?.errorText);
  });
});
await context.addInitScript(()=>{
  window.shifts=0;
  new PerformanceObserver(entries=>{
    for(const entry of entries.getEntries()) if(!entry.hadRecentInput) window.shifts+=entry.value;
  }).observe({type:'layout-shift',buffered:true});
});
const page=await context.newPage();
page.setDefaultTimeout(5000);
async function ready(p) {
  await p.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.images].map(img=>img.decode()));
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
}
async function setTheme(p,theme) {
  if(await p.locator('html').getAttribute('data-theme')!==theme) {
    await p.locator('.theme').focus();
    await p.keyboard.press('Enter');
  }
  assert.equal(await p.locator('html').getAttribute('data-theme'),theme);
}
async function checkWidth(p,label){
  const tooWide = await p.evaluate(()=>{
    // The portrait lettering extends into the outer margin, within the viewport.
    const nodes = document.querySelectorAll('html,body,section:not(.intro),article,.hello,.intro h1,.connections,header,nav,.project-title,.opening h1,.project-links,.more,.mail,.lifting dl,.service button,.expertise dd');
    const errors = [...nodes].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.className || el.nodeName);
    for (const link of document.querySelectorAll('nav a')) {
      const range = document.createRange();
      range.selectNodeContents(link);
      if (range.getClientRects().length > 1) errors.push('wrapped nav link ' + link.textContent);
    }
    for (const el of document.querySelectorAll('.intro *')) {
      const box = el.getBoundingClientRect();
      if(box.left < -1 || box.right>innerWidth+1) errors.push(el.tagName);
    }
    return errors;
  });
  if(tooWide.length) issues.push([label,'overflow',tooWide]);
}
for(const route of routes){
  await page.goto(route);
  await page.reload();
  await ready(page);
  assert.equal(await page.locator('h1').count(),1);
  assert.equal(await page.locator('a[download]').count(),route==='/' ? 1 : 0);
  if (route==='/') {
    assert.equal(await page.locator('#contact a[download]').getAttribute('href'),'/Boldizsar-Nagy-CV.pdf');
    assert.equal(await page.locator('.closing>p').innerText(),'Feel free to write to me about data engineering or powerlifting.');
    assert.equal(await page.locator('.services-link').innerText(),'What I build');
    assert.deepEqual(await page.locator('a[href^="mailto:"]').evaluateAll(els=>els.map(a=>a.href)),Array(2).fill('mailto:boldi.nagy0518@gmail.com'));
  }
  if(production && route!=='/404.html'){
    assert.equal(await page.locator('link[rel=canonical]').count(),1);
    assert.equal(await page.locator('meta[name=robots]').count(),0);
  }else{
    assert.equal(await page.locator('link[rel=canonical]').count(),0);
    assert.match(await page.locator('meta[name=robots]').getAttribute('content'),/noindex/);
  }
  const title=await page.title();
  const cls=await page.evaluate(()=>window.shifts);
  console.log(route,title,'initial CLS',cls);
  if(cls>.1) issues.push(['layout shift',route,cls]);
  if(route==='/') await writeFile(out+'home.txt',await page.locator('body').innerText());
  for(const a of await page.locator('a').evaluateAll(nodes=>nodes.map(el=>el.href))) links.add(a);
  for(const theme of themes){
    await setTheme(page,theme);
    await page.reload();
    await ready(page);
    assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
    for(const width of [320,349,350,360,365,366,375,379,380,390,405,425,480,481,600,630,631,700,701,720,768,820,900,901,1024,1050,1051,1101,1140,1141,1280,1440,1920]){
      await page.setViewportSize({width,height:900});
      const label=route+' '+width+' '+theme;
      await checkWidth(page,label);
      if(route==='/' && theme==='dark') {
        const shift=await page.evaluate(()=>{
          const button=document.querySelector('.theme');
          const nav=document.querySelector('nav');
          const x=nav.getBoundingClientRect().left;
          button.hidden=true;
          const delta=nav.getBoundingClientRect().left-x;
          button.hidden=false;
          return delta;
        });
        assert.equal(shift,0,label+' theme control moved the navigation');
      }
      if(route==='/') {
        assert(await page.locator('.services-link').isVisible(),label);
        assert.equal(await page.locator('.expertise dt').count(),5);
        assert.equal(await page.locator('.expertise dd').evaluateAll(nodes=>nodes.reduce((n,el)=>n+el.textContent.split(', ').length,0)),22);
        const name = await page.locator('.identity h1').evaluate(el=>el.offsetHeight/parseFloat(getComputedStyle(el).lineHeight));
        if(name>1.3) issues.push([label,'name wrapped']);
      }
      if([320,390,768,1440].includes(width)){
        const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
        for(const v of violations) issues.push([label,v.id,v.nodes.map(n=>[n.target,n.failureSummary])]);
        results.push([label,violations.length]);
      }
    }
  }
}
for(const href of links){
  const url=new URL(href);
  if(url.origin===baseURL){
    if(url.pathname.endsWith('.pdf')) continue;
    if(new URL(page.url()).pathname!==url.pathname) await page.goto(url.pathname);
    if(url.hash) assert.equal(await page.locator(url.hash).count(),1,href);
  } else assert(['mailto:boldi.nagy0518@gmail.com',liveResults,'https://github.com/boldizsarnagy0518',...projects.map(([,,repo])=>'https://github.com/boldizsarnagy0518/'+repo),'https://www.linkedin.com/in/nagy-boldizsar0518/'].includes(href),href);
}
for(const path of ['/favicon.svg','/images/social.png','/fonts/manrope-ext.woff2','/fonts/plex-ext.woff2','/fonts/newsreader.woff2','/fonts/newsreader-ext.woff2'])
  assert.equal((await context.request.get(path)).status(),200,path);
assert.equal((await context.request.get('/not-a-route/')).status(),404);
await page.evaluate(async()=> {
  const img = new Image();
  img.src = '/favicon.svg';
  await img.decode();
});
await page.setViewportSize({width:1440,height:940});
await page.goto('/');
await page.keyboard.press('Tab');
assert.equal(await page.evaluate(()=>document.activeElement.className),'skip');
await page.keyboard.press('Enter');
assert.equal(await page.evaluate(()=>document.activeElement.id),'main');
await page.keyboard.press('Tab');
assert.equal(await page.evaluate(()=>document.activeElement.className),'colour');
assert.equal(await page.locator('.colour').evaluate(el=>getComputedStyle(el).opacity),'1');
await page.keyboard.press('Tab');
await page.keyboard.press('Enter');
assert.equal(new URL(page.url()).hash,'#powerlifting');
await page.locator('nav a').first().focus();
await page.keyboard.press('Enter');
assert.equal(new URL(page.url()).hash,'#work');
assert.deepEqual(await page.locator('.project h3').allTextContents(),projects.map(([,name])=>name));
assert.deepEqual(await page.locator('.projects > article h3').allTextContents(),projects.slice(0,3).map(([,name])=>name));
assert.deepEqual(await page.locator('.project .tag').allTextContents(),['Data pipeline','Learning project','Prototype','Prototype','Learning project','Experiment']);
const residiffSummary='A Rust experiment: can a program tell why two versions of a table differ? On generated data mostly yes, on real data mostly no.';
assert.equal(await page.locator('.project[href="/residiff/"] p').innerText(),residiffSummary);
for(const [i,[slug,name,repo]] of projects.entries()){
  await page.locator('.project').nth(i).click();
  await page.waitForURL('**/'+slug+'/');
  assert.equal(await page.locator('h1').textContent(),name);
  const copy = await page.locator('.case').textContent();
  if(slug==='third-attempts'){
    assert.deepEqual(await page.locator('.example li span').allTextContents(),['69.3%','48.7%','66.5%']);
    assert.match(copy,/more than 5 kg but no more than 7\.5 kg/);
  }
  if(slug==='outage-ledger') assert.match(copy,/DuckDB.*Spark.*Delta.*Dagster/);
  if(slug==='residiff'){
    assert.equal(await page.locator('.opening .eyebrow').textContent(),'Experiment');
    assert.equal(await page.locator('meta[name="description"]').getAttribute('content'),residiffSummary);
    const limits=page.locator('.prose section').filter({has:page.getByRole('heading',{name:'Where it falls short',exact:true})});
    assert.equal(await limits.locator('p').innerText(),
      'The rules work well on generated tests, but not on real data. In two new public tables, residiff explained 56 of 14,436 changed rows. My test data had confirmed my own assumptions. In a final test on 12 real pipeline code changes, the residiff report helped a reader find the cause in 11 cases. Simply reading 50 changed rows helped in all 12, so I stopped development.');
    assert.deepEqual(copy.match(/\d+(?:,\d+)*/g),['56','14,436','12','11','50','12']);
    assert.doesNotMatch(copy,/%/);
  }
  if(slug==='contentops') assert.equal(await page.locator('.opening .eyebrow').textContent(),'Prototype');
  const repoURL='https://github.com/boldizsarnagy0518/'+repo;
  assert.deepEqual(await page.locator('.line-link').evaluateAll(nodes=>nodes.map(el=>el.href)),slug==='third-attempts'?[liveResults,repoURL]:[repoURL]);
  assert.equal(await page.locator('.more a').last().getAttribute('href'),'/'+projects[(i+1)%projects.length][0]+'/');
  assert.equal(await page.locator('.drawing svg').count(),1);
  assert(await page.locator('.drawing svg path').count()>0);
  await page.goBack();
  assert.equal(new URL(page.url()).hash,'#work');
  await page.locator('.project').nth(i).click();
  await page.locator('.return').click();
  await page.waitForURL('**/#work');
}
const download=page.waitForEvent('download');
await page.locator('#contact a[download]').click();
assert.deepEqual(await readFile(await (await download).path()),await readFile('public/Boldizsar-Nagy-CV.pdf'));
await page.locator('nav a').last().click();
await page.locator('.copy').click();
await page.waitForFunction(()=>document.querySelector('.feedback').textContent==='Email copied');
assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'boldi.nagy0518@gmail.com');
await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}));
await page.locator('.copy').click();
assert.equal(await page.evaluate(()=>String(window.getSelection())),'boldi.nagy0518@gmail.com');
console.log('Navigation, links, CV, clipboard and manual fallback checked');
for (const theme of themes) {
  await page.goto('/');
  await setTheme(page,theme);
  await page.locator('.services-link').click();
  await page.waitForURL('**/#services');
  const controls=page.locator('.service button');
  await controls.first().focus();
  const before=await controls.evaluateAll(xs=>xs.map(el=>el.offsetTop));
  for(let i=1;i<5;i++){
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press(i%2?'Enter':'Space');
    assert.equal(await page.locator('.answer:visible').getAttribute('id'),'example-'+i);
    assert.equal(await controls.nth(i).getAttribute('aria-expanded'),'true');
    const after=await controls.evaluateAll(xs=>xs.map(el=>el.offsetTop));
    if(before.some((y,j)=>Math.abs(y-after[j])>1)) issues.push(['service jump',i,before,after]);
  }
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.answer:visible').getAttribute('id'),'example-0');
  await page.locator('nav a[href="/#background"]').click();
  await page.waitForURL('**/#background');
  await page.locator('.lifting a').click();
  const start = projects.findIndex(([slug])=>slug==='coaching');
  for(const [slug,name] of [...projects.slice(start),...projects.slice(0,start)]){
    await page.waitForURL('**/'+slug+'/');
    assert.equal(await page.locator('h1').textContent(),name);
    await page.locator('.more a').last().click();
  }
  await page.waitForURL('**/coaching/');
  await page.locator('footer a').click();
  await page.waitForURL('**/#top');
  await page.locator('.brand').click();
  await page.waitForURL(baseURL+'/');
}
console.log('Services and navigation shortcuts checked');
const colour=page.locator('.print img').last();
const frame=page.locator('.portrait');
const toggle=page.locator('.colour');
const opacity=()=>colour.evaluate(img=>Number(getComputedStyle(img).opacity));
const settle=async target=>page.waitForFunction(t=>Number(getComputedStyle(document.querySelector('.print img+img')).opacity)===t,target);
for(const theme of themes){
  await page.goto('/');
  await setTheme(page,theme);
  await page.mouse.move(0,0);
  await ready(page);
  assert.equal(await opacity(),0);
  assert.equal(await colour.evaluate(img=>getComputedStyle(img).transitionDuration),'0.45s');
  const box=await colour.boundingBox();
  assert.deepEqual(box,await page.locator('.print img').first().boundingBox());
  await frame.hover();
  await page.waitForTimeout(140);
  const mid=await opacity();
  assert(mid>0 && mid<1,'fade in');
  await page.mouse.move(0,0);
  await page.waitForTimeout(55);
  await frame.hover();
  await settle(1);
  await page.screenshot({path:out+'colour-'+theme+'.png'});
  assert.deepEqual(box,await colour.boundingBox());
  await page.mouse.move(0,0);
  await settle(0);
  await toggle.focus();
  await page.keyboard.press('Enter');
  await settle(1);
  await frame.hover();
  await page.mouse.move(0,0);
  assert.equal(await opacity(),1);
  await frame.hover();
  await page.keyboard.press('Space');
  await settle(0);
  await page.mouse.move(0,0);
  await page.emulateMedia({reducedMotion:'reduce'});
  await frame.hover();
  assert.equal(await opacity(),1);
  await page.mouse.move(0,0);
  assert.equal(await opacity(),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  const touch=await browser.newPage({baseURL,hasTouch:true,isMobile:true,viewport:{width:390,height:844}});
  await touch.goto('/');
  await setTheme(touch,theme);
  await ready(touch);
  const face=touch.locator('.print');
  const button=touch.locator('.colour');
  const state=()=>touch.locator('.print img').last().evaluate(img=>getComputedStyle(img).opacity);
  assert.equal(await button.evaluate(el=>getComputedStyle(el).opacity),'1');
  await touch.screenshot({path:out+'touch-'+theme+'.png'});
  await face.tap();
  assert.equal(await state(),'0');
  await button.tap();
  await touch.waitForTimeout(550);
  assert.equal(await state(),'1');
  await button.tap();
  await touch.waitForTimeout(550);
  assert.equal(await state(),'0');
  for(const i of [1,2,3,4,0]){
    await touch.locator('.service button').nth(i).tap();
    assert.equal(await touch.locator('.answer:visible').getAttribute('id'),'example-'+i);
    await checkWidth(touch,'mobile services '+theme+i);
  }
  await touch.close();
}
console.log('Mouse, reversal, key, pin, reduced motion and touch checked');
const nojs=await browser.newPage({baseURL,javaScriptEnabled:false,viewport:{width:360,height:800}});
for(const route of routes){
  await nojs.goto(route);
  assert(await nojs.locator('h1').isVisible());
  if(route==='/') {
    assert(await nojs.locator('.print img').first().isVisible());
    assert.equal(await nojs.locator('.project').count(),projects.length);
    assert.equal(await nojs.locator('.answer:visible').count(),5);
    assert(await nojs.locator('.mail').isVisible());
    assert(await nojs.locator('#contact a[download]').isVisible());
  }
}
const failed=await browser.newPage({baseURL});
await failed.route(/Boldi1(-\d+)?\.webp/,r=>r.abort());
await failed.goto('/');
await failed.locator('.portrait').hover();
assert(await failed.locator('.colour').isHidden());
assert(await failed.locator('.print img').first().evaluate(img=>img.naturalWidth>0));
await browser.close();

// Chrome's per-profile default zoom uses a logarithmic scale with base 1.2.
const dir=await mkdtemp(join(tmpdir(),'bn-zoom-'));
await mkdir(join(dir,'Default'));
await writeFile(join(dir,'Default','Preferences'),JSON.stringify({partition:{default_zoom_level:{x:Math.log(2)/Math.log(1.2)}}}));
const zoom=await chromium.launchPersistentContext(dir,{channel,baseURL,viewport:null,args:['--window-size=1440,1000']});
try {
  const z=zoom.pages()[0];
  for(const route of routes) {
    await z.goto(route);
    const metrics=await z.evaluate(()=>[innerWidth,outerWidth,devicePixelRatio]);
    console.log('Zoom',route,metrics);
    if(metrics[0]>800) issues.push('200% zoom not applied');
    for(const theme of themes) {
      await setTheme(z,theme);
      await ready(z);
      await checkWidth(z,'zoom '+route+theme);
    }
  }
} finally {await zoom.close()}
await writeFile(out+'checks.json',JSON.stringify({results,issues,links:[...links]},null,2));
console.log('axe scans',results.length,'issues',JSON.stringify(issues).slice(0,2500));
assert.equal(issues.length,0);
