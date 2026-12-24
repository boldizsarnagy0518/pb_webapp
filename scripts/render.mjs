import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';
import { projects } from './project-routes.mjs';
const folder = 'review/' + (process.argv[2] || 'first');
await mkdir(folder,{recursive:true});
const browser = await chromium.launch({channel:process.env.BROWSER || 'chrome'});
const origin = process.env.URL || 'http://127.0.0.1:4321';
const page = await browser.newPage({baseURL:origin});
page.on('pageerror', e => console.error(e));
const cases = projects.map(([slug,name]) => ['/'+slug+'/',name.toLowerCase().replaceAll(' ','-')]);
for(const [route,name] of [['/','home'],...cases,['/404.html','404']]) {
  await page.goto(route);
  for(const width of [1440,390,360,768,1024]){
    await page.setViewportSize({width,height:width>700?900:844});
    await page.mouse.move(0,0);
    for(const theme of ['dark','light']){
      if(await page.locator('html').getAttribute('data-theme')!==theme) await page.locator('.theme').click();
      await page.mouse.move(0,0);
      await page.evaluate(async()=>{ await document.fonts.ready; await Promise.all([...document.images].map(i=>i.decode())) });
      const base = folder+'/'+name+'-'+width+'-'+theme;
      const shot = await page.screenshot({path:base+'.png',fullPage:true,animations:'disabled'});
      if(name==='home' && theme==='dark' && width===1440) await sharp(shot).extract({left:0,top:0,width,height:960}).png().toFile(folder+'/intro.png');
      await sharp(shot).resize({width:Math.round(width*(width>700?.43:.65))}).jpeg({quality:90}).toFile(base+'.jpg');
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) console.warn('overflow',base);
    }
  }
  console.log(name);
}
await browser.close();
