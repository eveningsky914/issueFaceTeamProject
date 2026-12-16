// Build with REACT_APP_USE_MOCK=false and BUILD_PATH=build/live-test before running.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const express = require('express');
const path = require('path');
Object.assign(process.env,{CURRENTS_API_KEY:'fixture',GOOGLE_NL_API_KEY:'fixture'});
const app = require('./server/index.js');
const root = path.resolve('build/live-test');
app.use(express.static(root));
app.get('*',(_,res)=>res.sendFile(path.join(root,'index.html')));
let mode = 'sentiment';
const requests = [];
global.fetch = async (url,options) => {
  if (options.method === 'POST') {
    const japan = options.body.includes('JP');
    if (mode==='both' || (japan && mode==='sentiment') || options.body.includes('partial')) {
      return Response.json({}, {status:403});
    }
    return Response.json({documentSentiment:{score:japan ? -0.8 : 0.7}});
  }
  const country = url.searchParams.get('country');
  requests.push(country);
  if (mode==='news' && country==='KR') return Response.json({}, {status:503});
  const news = [{title:country+' climate',description:'Climate change',url:'https://example.org/news'}];
  if (mode==='partial') news.push({title:'partial',description:'test',url:'https://example.org/two'});
  return Response.json({status:'ok',news});
};
const server = app.listen(0,'127.0.0.1', async ()=>{
  let browser;
  try {
    browser = await chromium.launch({channel:'chrome'});
    const p = await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
    const origin = 'http://127.0.0.1:'+server.address().port;
    p.setDefaultTimeout(5000);
    p.on('pageerror',err=>console.error(err.message));
    await p.route('**/api/analyze',route=>route.continue({url:origin+'/api/analyze'}));
    const visit = async ()=>{
      await p.goto(origin+'/analysis?country1=KR&country2=JP&keyword=climate');
      await p.locator('.face-grid').waitFor();
    };
    await visit();
    const cards = p.locator('.face-card');
    const failed = p.locator('.failed-portrait');
    assert.equal(await failed.count(),1);
    assert.equal(await cards.last().locator('.face-banner img:not(.news-flag)').count(),0);
    assert.equal(await cards.last().locator('.face-meter').count(),0);
    assert.match(await cards.first().innerText(),/\+3\.50/);
    assert.equal(await cards.last().locator('.coverage ol a').count(),1);
    await p.locator('.face-grid').screenshot({path:'build/live-test/failure.png'});
    mode='ok';
    requests.length=0;
    await p.locator('.retry-analysis button').click();
    await failed.waitFor({state:'detached'});
    assert.deepEqual(requests,['JP']);
    assert.match(await cards.last().innerText(),/-4\.00/);
    assert.equal(await p.locator('.difference b').first().innerText(),'7.50');
    assert.deepEqual(await p.locator('.face-meter span').evaluateAll(els=>els.map(e=>e.style.left)),['85%','10%']);
    assert.match(await cards.first().innerText(),/부정 −5/);
    assert.match(await cards.last().innerText(),/긍정 \+5/);
    mode='news';
    await visit();
    assert.equal(await cards.first().locator('.failed-portrait').count(),1);
    assert.match(await cards.last().innerText(),/-4\.00/);
    mode='both';
    await visit();
    assert.equal(await failed.count(),2);
    mode='partial';
    await visit();
    assert.equal(await failed.count(),0);
    assert.match(await cards.first().innerText(),/\+3\.50/);
    assert.equal(await cards.first().locator('.coverage details p b').last().textContent(),'분석 실패');
    console.log('PASS normalization, country isolation, retry, both failed, partial articles');
  } finally {
    await browser?.close();
    server.close();
  }
});
