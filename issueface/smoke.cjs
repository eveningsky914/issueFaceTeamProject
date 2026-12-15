const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try {
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 p.setDefaultTimeout(4500);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const base='http://localhost:3142';
 const root=path.resolve('build');
 await p.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin!==base || u.pathname.startsWith('/api/')){
     errors.push(u.href);
     return route.abort();
   }
   const file=path.resolve(root,'.'+u.pathname);
   return route.fulfill({path:file.startsWith(root+path.sep)&&fs.existsSync(file)&&fs.statSync(file).isFile()?file:path.join(root,'index.html')});
 });
 const visit=async url=>{await p.goto(base+url);await p.locator('main').waitFor();};
 const check=async()=>{
   await p.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth));
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 };
 await visit('/');
 await check();
 const click=label=>p.getByRole('button',{name:label,exact:true}).click();
 await click('일본'); await click('브라질'); await click('두 나라 바꾸기'); await click('# 안락사'); assert.equal(await p.locator('input').inputValue(),'안락사');
 await p.locator('input').fill('기후 변화 & 에너지');
 await p.locator('input').press('Enter');
 await p.getByText('기후 변화 & 에너지',{exact:true}).first().waitFor();
 await check();
 assert(p.url().includes('country1=BR&country2=JP')); console.log('comparison',decodeURI(p.url()));
 await p.locator('a[href^="/country/"]').first().click();
 await p.waitForURL('**/country/*');
 for(const code of ['KR','US','JP','CN','BR','ID','AU','GB','EG']){
   await visit('/country/'+code);
   for(const tab of ['역사','정치','문화','개요']) await click(tab);
   await check();
 }
 await visit('/intro'); await check();
 await visit('/history'); await check();
 await click('다시 분석');
 await p.waitForURL('**/analysis?*');
 await p.getByText('기후 변화 & 에너지',{exact:true}).first().waitFor();
 await visit('/history');
 await click('삭제');
 await p.getByText('아직 분석 기록이 없어요').waitFor();
 assert.deepEqual(errors,[]);
 console.log('PASS desktop, images, history, offline, profiles');
 } finally {await browser.close()}
})();

