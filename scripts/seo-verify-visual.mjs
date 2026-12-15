import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';

const [before,after,directoryArg]=process.argv.slice(2);
if(!before||!after||!directoryArg||!process.env.SEO_CHROME_PATH)throw Error('Provide two localhost origins, evidence directory and SEO_CHROME_PATH');
for (const value of [before,after]) {
  const url=new URL(value);
  if(url.protocol!=='http:'||!['127.0.0.1','localhost'].includes(url.hostname))throw Error('Visual verification allows local builds only');
}
const directory=resolve(directoryArg);
const require=createRequire(join(resolve(process.env.SEO_TOOLS_DIR||'.'),'package.json'));
const {chromium}=require('playwright-core');
const {PNG}=require('pngjs');
const pixelmatch=(await import(pathToFileURL(require.resolve('pixelmatch')).href)).default;
const browser=await chromium.launch({executablePath:process.env.SEO_CHROME_PATH,headless:true,
  args:['--disable-extensions','--no-first-run','--disable-gpu','--force-color-profile=srgb']});
const fixtures=new Map();
const cases=[
  ['home-fr-phone','/fr/',375,'#locations .property-card'],
  ['home-en-tablet','/en/',768,'#locations .property-card'],
  ['home-zh','/zh/',1024,'#locations .property-card'],
  ['home-desktop','/fr/',1440,'#locations .property-card'],
  ['home-ultrawide','/fr/',3840,'#locations .property-card'],
  ['buy','/fr/proprietes/?transaction=sale',1440,'.result-count'],
  ['rent','/fr/proprietes/?transaction=rent',1920,'.result-count'],
  ['form','/fr/#publier',2560,'main form'],
  ['category','/fr/proprietes/hotels-motels/',3440,'.result-count'],
  ['resources','/fr/ressources/',3840,'.resource-collection'],
  ['faq','/fr/ressources/faq/',375,'.faq-filters input'],
  ['article','/ressources/fenetres-maison/fr/',1440,'article.resource-story'],
  ['property','/fr/proprietes/100053/',1440,'.detail-heading'],
  ['account','/en/#login',768,'.auth-form'],
  ['footer','/en/',1920,'#locations .property-card'],
];
await mkdir(directory,{recursive:true});
const rows=[];

async function take(root,entry,label){
  const [name,path,width,selector]=entry;
  const context=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,locale:'fr-CA',
    timezoneId:'America/Toronto',reducedMotion:'reduce',colorScheme:'light',serviceWorkers:'block'});
  try{
    await context.route('**/*',async route=>{
      const request=route.request();
      const url=new URL(request.url());
      if(url.origin===root)return route.continue();
      if(!url.hostname.endsWith('.supabase.co')||request.method()!=='GET'||url.pathname!=='/rest/v1/published_listings')return route.abort();
      const key=request.url();
      if(!fixtures.has(key))fixtures.set(key,route.fetch({maxRedirects:0}).then(async response=>{
        if(response.status()!==200)throw Error('Public catalogue fixture request returned '+response.status());
        return {status:200,contentType:'application/json',body:await response.text()};
      }));
      await route.fulfill(await fixtures.get(key));
    });
    const page=await context.newPage();
    await page.goto(root+path,{waitUntil:'load'});
    await page.locator(selector).first().waitFor({state:'visible',timeout:12000});
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all([...document.images].filter(image=>image.getBoundingClientRect().top<innerHeight&&
        image.getBoundingClientRect().width>0).map(image=>image.decode().catch(()=>{})));
    });
    const screenshotOptions={path:join(directory,label+'-'+name+'.png'),animations:'disabled',caret:'hide'};
    const result=name==='footer'?await page.locator('footer').screenshot(screenshotOptions):await page.screenshot(screenshotOptions);
    return PNG.sync.read(result);
  }finally{await context.close();}
}

try{
  for(const entry of cases){
    const [name,path,width]=entry;
    try{
      const a=await take(before,entry,'before');
      const b=await take(after,entry,'after');
      if(a.width!==b.width||a.height!==b.height){rows.push({name,path,width,status:'dimension-difference',before:[a.width,a.height],after:[b.width,b.height]});continue;}
      const delta=new PNG({width:a.width,height:a.height});
      const pixels=pixelmatch(a.data,b.data,delta.data,a.width,a.height,{threshold:0,includeAA:true});
      if(pixels)await writeFile(join(directory,'delta-'+name+'.png'),PNG.sync.write(delta));
      rows.push({name,path,width,status:pixels?'different':'exact',pixels,ratio:pixels/(a.width*a.height)});
    }catch(error){rows.push({name,path,width,status:'capture-error',error:String(error.message).split('\n')[0]});}
  }
}finally{await browser.close();}
const report={method:'Chromium, cold contexts, frozen public catalogue responses, sRGB software rendering, explicit fonts, reduced motion, device scale 1 and zero pixelmatch threshold.',
  cases:rows};
await writeFile(join(directory,'visual-result.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
if(rows.some(row=>row.status!=='exact'))process.exitCode=1;
