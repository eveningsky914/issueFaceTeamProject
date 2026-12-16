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

 const codes=['BR','JP','KR','US','AU','CN','EG','GB','ID'];
 const pin=code=>p.locator('[data-country="'+code+'"]').first();

 await click('사용법');
 await p.getByRole('dialog').waitFor();
 await p.keyboard.press('Escape');
 const map=p.locator('.atlas-map');
 const width=async()=> (await map.boundingBox()).width;
 const initial=await width();
 await click('지도 확대');
 assert(await width()>initial);
 await click('지도 축소');
 await click('지도 원위치');
 const box=await map.boundingBox();
 await p.mouse.move(box.x+10,box.y+box.height/2);
 await p.mouse.wheel(0,-120);
 await p.waitForFunction(w=>document.querySelector('.atlas-map').getBoundingClientRect().width>w,initial);
 const before=await map.boundingBox();
 await p.mouse.down();
 await p.mouse.move(box.x+80,box.y+box.height/2,{steps:5});
 await p.mouse.up();
 assert((await map.boundingBox()).x>before.x);
 await click('지도 원위치');
 await pin('KR').click();await pin('US').click();
 const topic='기후 변화'.repeat(24);
 await p.locator('input').fill(topic);
 await p.locator('input').press('Enter');
 await p.waitForURL('**/analysis?*');
 assert.equal(new URL(p.url()).searchParams.get('keyword'),topic);
 await p.locator('.souvenir img').waitFor();
 assert.equal(await p.locator('.is-pass').count(),2);
 assert.equal(await p.locator('.island tbody tr').count(),4);
 await p.locator('.island summary').click();
 await p.locator('.island details p').first().waitFor();
 await p.waitForFunction(()=>{
   const shapes=document.querySelectorAll('.recharts-radar .recharts-polygon');
   return shapes.length===2 && [...shapes].every(el=>el.getBBox().width>20 && el.getBBox().height>20);
 });
 await check();
 assert.equal(await p.locator('.face-card .news-flag').count(),2);
 assert.equal(await p.locator('.coverage ol li').count(),6);
 assert(await p.locator('.phrases span').count()>=4);
 await p.locator('.open-story').first().click();
 await p.getByRole('dialog',{name:'예시 기사'}).waitFor();
 await click('닫기');
 await p.locator('.souvenir').click();
 await p.getByRole('dialog',{name:'서로 다른 곳을 바라본 날'}).waitFor();
 await p.keyboard.press('Escape');
 const missing=await p.locator('.souvenir img').getAttribute('src');
 const url=new URL(missing,base).href;
 await p.route(url,route=>route.abort());
 await visit('/analysis?country1=KR&country2=US&keyword=test');
 await p.locator('.difference').waitFor();
 await p.locator('.souvenir img').waitFor({state:'detached'});
 assert.equal(await p.locator('.face-card .news-flag').count(),2);
 await p.unroute(url);
 await p.evaluate(()=>localStorage.clear());
 await visit('/');
 console.log('map, help, long topic, report and mock article passed');
 await pin('KR').click(); await pin('US').click();
 await p.locator('input').fill('기후 변화');
 await p.locator('a[href="/country/KR"]').click();
 await click('역사');
 await p.locator('a[href="/country/JP"]').click();
 await click('돌아가기');
 assert.equal(await p.locator('input').inputValue(),'기후 변화');
 assert.equal(await pin('US').getAttribute('aria-pressed'),'true');
 await click('초기화');
 await pin('KR').click();await pin('KR').click();
 await p.locator('input:visible').first().fill('한 나라');
 await pin('JP').click();
 await p.locator('input:visible').first().press('Enter');
 await p.waitForTimeout(300);
 assert.equal(new URL(p.url()).pathname,'/');
 await pin('US').click();
 await p.locator('input:visible').first().press('Enter');
 await p.waitForURL('**/analysis?*');
 assert.equal(new URL(p.url()).searchParams.get('country1'),'JP');
 await p.locator('a[href^="/country/"]').first().waitFor();
 await p.evaluate(()=>localStorage.clear());
 console.log('deselection and incomplete submit passed');
 for(let i=0;i<codes.length;i++){
   await visit('/');
   const a=codes[i],b=codes[(i+1)%codes.length];
   await pin(a).click();
   await pin(b).click();
   const input=p.locator('input:visible').first();
   if(!i){
     await p.getByText('안락사',{exact:false}).first().click();
     assert.equal(await input.inputValue(),'안락사');
   }
   await input.fill('기후 변화 & 에너지');
   await input.press('Enter');
   await p.waitForURL('**/analysis?*');
   const query=new URL(p.url()).searchParams;
   assert.equal(query.get('country1'),a);
   assert.equal(query.get('country2'),b);
   assert.equal(query.get('keyword')||query.get('topic'),'기후 변화 & 에너지');
   await p.getByText('기후 변화 & 에너지',{exact:false}).first().waitFor();
   await check();
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem('issueface_history')||'[]').length>0);
   if(i<codes.length-1) await p.evaluate(()=>localStorage.clear());
 }
 console.log('9 map pairs passed');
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
 await p.getByText('기후 변화 & 에너지',{exact:false}).first().waitFor();
 await visit('/history');
 await click('삭제');
 await p.getByText('아직 분석 기록이 없어요').waitFor();

 await visit('/analysis?country1=US&country2=US&keyword=test');
 assert.equal(await p.locator('a[href^="/country/"]').count(),0);
 await visit('/analysis?country1=XX&country2=KR&keyword=test');
 assert.equal(await p.locator('a[href^="/country/"]').count(),0);
 await visit('/analysis?country1=JP&country2=CN&keyword='+'a'.repeat(80));
 await p.locator('a[href^="/country/"]').first().waitFor();
 await check();
 assert.deepEqual(errors,[]);
 console.log('PASS desktop, images, history, offline, profiles');
 } finally {await browser.close()}
})();

