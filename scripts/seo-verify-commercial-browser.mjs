import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';

const [origin,directory]=process.argv.slice(2);
assert(origin&&directory&&process.env.SEO_CHROME_PATH);
const url=new URL(origin);
assert(url.protocol==='http:'&&['127.0.0.1','localhost'].includes(url.hostname));
const dependencyDir=resolve(process.env.SEO_TOOLS_DIR||'.');
const {chromium}=createRequire(join(dependencyDir,'package.json'))('playwright-core');
const browser=await chromium.launch({executablePath:process.env.SEO_CHROME_PATH,headless:true,
  args:['--disable-extensions','--no-first-run','--disable-gpu','--force-color-profile=srgb']});
const rows=[];
const widths=[375,768,1024,1440,1920,2560,3440,3840];
const paths=['/fr/commercial/restaurants-a-vendre/','/en/commercial/hotel-acquisition-checklist/','/zh/commercial/daycare-acquisition-checklist/','/fr/commercial/'];
await mkdir(directory,{recursive:true});
try{
  for(let index=0;index<widths.length;index++){
    const width=widths[index], path=paths[index%paths.length];
    const context=await browser.newContext({viewport:{width,height:900},javaScriptEnabled:false,reducedMotion:'reduce'});
    try{
      const page=await context.newPage();
      const response=await page.goto(origin+path);
      assert.equal(response.status(),200,path);
      assert.match(response.headers()['x-robots-tag']||'',/noindex/,path);
      assert(await page.getByRole('heading',{level:1}).isVisible(),path);
      assert.equal(await page.getByRole('heading',{level:1}).count(),1,path);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,path+' overflows at '+width);
      const cta=await page.locator('main header a').getAttribute('href');
      assert(cta.startsWith(path.slice(0,4)),path+' CTA language');
      const screenshot=join(directory,`commercial-${width}.png`);
      await page.screenshot({path:screenshot,animations:'disabled'});
      rows.push({path,width,status:response.status(),withoutJavaScript:true,cta,horizontalOverflow:false,screenshot});
    }finally{await context.close();}
  }
  const context=await browser.newContext({viewport:{width:1280,height:900},reducedMotion:'reduce'});
  try{
    await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
    const page=await context.newPage();
    await page.goto(origin+'/en/commercial/restaurant-operating-margin-calculator/');
    await page.locator('[name=revenue]').fill('100000');
    await page.locator('[name=expenses]').fill('75000');
    await page.getByRole('button',{name:'Calculate margin'}).click();
    assert.match(await page.locator('output').innerText(),/25,000.*25%/);
    await page.locator('[name=expenses]').fill('125000');
    await page.getByRole('button',{name:'Calculate margin'}).click();
    assert.match(await page.locator('output').innerText(),/-\$25,000.*-25%/);
    await page.goto(origin+'/en/commercial/hotel-occupancy-adr-revpar-calculator/');
    await page.locator('[name=available]').fill('100');
    await page.locator('[name=sold]').fill('80');
    await page.locator('[name=revenue]').fill('12000');
    await page.getByRole('button',{name:'Calculate room metrics'}).click();
    assert.match(await page.locator('output').innerText(),/80%.*150.*120/);
    await page.goto(origin+'/fr/ressources/faq/');
    const answer=page.locator('#faq-actifs-locaux');
    await answer.locator('summary').click();
    await answer.getByRole('link',{name:'Voir les guides d’acquisition commerciale'}).click();
    assert.equal(new URL(page.url()).pathname,'/fr/commercial/');
    await page.goto(origin+'/fr/commercial/restaurants-a-vendre/');
    const listing=page.locator('.commercial-inventory li.static-listing-card > a').first();
    assert.match(await listing.getAttribute('href'),/^\/fr\/proprietes\/\d+\/$/);
    await page.locator('main header a').click();
    const selection=page.locator('select[name="propertyType"]');
    await selection.waitFor({timeout:15000});
    assert.equal(await selection.inputValue(),'business');
    await page.goto(origin+'/fr/commercial/publier-restaurant-a-vendre/');
    await page.locator('main header a').click();
    assert.equal(new URL(page.url()).hash,'#publier');
    assert(await page.getByRole('heading',{level:1}).first().isVisible());
    rows.push({interaction:'calculator, FAQ discovery link, real listing link, buyer category prefill and seller workflow',status:'passed'});
  }finally{await context.close();}
}finally{await browser.close();}
await writeFile(join(directory,'browser-result.json'),JSON.stringify({rows},null,2)+'\n');
console.log(JSON.stringify({verifiedViewports:widths.length,transactionFlows:'passed'}));
