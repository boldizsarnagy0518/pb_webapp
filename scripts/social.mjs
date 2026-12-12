import {chromium} from 'playwright';
const browser=await chromium.launch({channel:process.env.BROWSER || 'chrome'});
const page=await browser.newPage({viewport:{width:1200,height:630}});
await page.goto(process.env.URL || 'http://127.0.0.1:4322/');
await page.evaluate(()=>document.documentElement.dataset.theme='dark');
await page.addStyleTag({content:`
header,footer,.section,.hello,.colour {display:none!important}
.wrap {width:1060px}
.intro {padding:0;height:630px}
.identity h1 {font-size:76px;margin-bottom:15px}
.identity p {font-size:32px}
`});
await page.evaluate(async()=>{ await document.fonts.ready; await Promise.all([...document.images].map(img=>img.decode())) });
await page.screenshot({path:'public/images/social.png'});
await browser.close();
