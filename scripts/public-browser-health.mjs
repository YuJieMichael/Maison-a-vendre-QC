import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.HEALTH_PLAYWRIGHT_MODULE ? pathToFileURL(resolve(process.env.HEALTH_PLAYWRIGHT_MODULE)).href : 'playwright-core');
const networkPath = process.env.HEALTH_OUTPUT || 'public-health/report.json';
const report = JSON.parse(await readFile(networkPath,'utf8'));
const browser = await chromium.launch({headless:true, executablePath:process.env.HEALTH_CHROME_PATH || '/usr/bin/google-chrome'});
const checks = [];
const errors = [];
const variants = [{width:1440,height:900},{width:390,height:844}];

async function checkPage(page,address,expectation) {
  const response=await page.goto(address,{waitUntil:'domcontentloaded',timeout:30000});
  assert.equal(response?.status(),200,address);
  await page.locator('main, article').first().waitFor({state:'visible',timeout:15000});
  await expectation?.();
  return page.evaluate(()=>({title:document.title,overflow:document.documentElement.scrollWidth-innerWidth,
    loadMs:Math.round(performance.getEntriesByType('navigation')[0]?.domContentLoadedEventEnd || 0)}));
}

try {
  for(const [origin,site] of Object.entries(report.sites)){
    for(const viewport of variants){
      const mobile=viewport.width<900;
      const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,reducedMotion:'reduce'});
      const page=await context.newPage();
      const findings=[];
      // Block writes from this check (including visitor tracking). Never submit a lead or login.
      await context.route('**/*',route=>['GET','HEAD','OPTIONS'].includes(route.request().method())?route.continue():route.abort());
      page.on('pageerror',error=>findings.push('Uncaught JavaScript: '+error.message));
      page.on('response',response=>{const request=response.request();if(new URL(response.url()).origin===origin&&response.status()>=400&&['script','stylesheet','document'].includes(request.resourceType())) findings.push(`${response.status()} ${response.url()}`);});
      const nav=async()=>{
        const menu=page.locator('button.menu-button');
        if(mobile){await menu.waitFor({state:'visible',timeout:10000});await menu.click();}
        for(const path of ['/fr/ressources/','/fr/ressources/faq/']){
          const link=page.locator(`.main-nav > a[href="${path}"]`).first();
          await link.waitFor({state:'visible',timeout:10000});
          await link.click();
          await page.waitForURL('**'+path,{timeout:15000});
          if(mobile&&path.endsWith('/ressources/'))await page.locator('button.menu-button').click();
        }
      };
      try{
        const home=await checkPage(page,origin+'/fr/',async()=>{
          await page.locator('.main-nav').waitFor({state:mobile?'attached':'visible'});
          const box=await page.locator('.public-site-header').first().boundingBox();
          assert(box&&box.x>=-2&&box.x+box.width<=viewport.width+2,'Header overflows viewport');
        });
        await nav();
        const catalogue=await checkPage(page,origin+'/fr/proprietes/');
        const property=await checkPage(page,origin+'/fr/proprietes/'+site.listingIds[0]+'/',async()=>{
          const cta=page.locator('main a[href*="intent=viewing"]:visible').first();
          await cta.waitFor({state:'visible',timeout:12000});
          await cta.click();
          await page.locator('main form input[type=email]').waitFor({state:'visible',timeout:12000});
          assert.equal(await page.locator('main form input[type=email]').evaluate(el=>el.required),true,'Email input is not required');
          assert.equal(await page.locator('main form').first().evaluate(form=>form.checkValidity()),false,'Empty enquiry is valid');
        });
        const article=await checkPage(page,site.sampleArticle);
        const auth=await checkPage(page,origin+(origin.includes('motel')?'/fr/compte/':'/fr/#login'),async()=>{
          if(origin.includes('garderie')){
            // Garderie has isolated public intake and no configured account service.
            await page.locator('main .auth-notice a[href="#acheter"],main input[type=email]').first().waitFor({state:'visible',timeout:12000});
          }else await page.locator('main input[type=email]:visible').first().waitFor({state:'visible',timeout:12000});
        });
        if(findings.length)throw Error(findings.join(' | '));
        checks.push({origin,viewport:viewport.width,home,catalogue,property,article,auth});
      }catch(error){errors.push({origin,viewport:viewport.width,error:error.message,findings});}
      finally{await context.close();}
    }
  }
}finally{await browser.close();}
const result={checkedAt:new Date().toISOString(),checks,errors};
await writeFile(resolve(dirname(networkPath),'browser.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
if(errors.length)process.exitCode=1;