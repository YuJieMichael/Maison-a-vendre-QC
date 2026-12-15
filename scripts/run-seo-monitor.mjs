import { mkdir, open, readFile, realpath, rename, unlink, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve, join, sep } from 'node:path';
import {fileURLToPath} from 'node:url';
import { monitor } from './seo-monitor.mjs';
import { checkCatalogueBuild } from './seo-rebuild.mjs';

const apply=process.argv.includes('--apply');
const catalogueOnly=process.argv.includes('--catalogue-only');
const stateDir=process.env.SEO_MONITOR_STATE_DIR;
if (apply&&(process.env.SEO_MONITOR_ENABLED!=='true'||!stateDir))throw Error('Apply requires configured private persistent storage and SEO_MONITOR_ENABLED=true');
if (apply&&!isAbsolute(stateDir))throw Error('SEO monitor state needs an absolute path outside the checkout');
const repository=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const dir=stateDir?resolve(stateDir):null;
let lock;
let lockPath;
const statePath=dir&&join(dir,'state.json');
function readOptional(path) {
  return readFile(path,'utf8').then(JSON.parse,error=>{
    if (error.code!=='ENOENT')throw error;
    return undefined;
  });
}
async function save(path,value) {
  const temporary=path+'.next';
  await writeFile(temporary,JSON.stringify(value,null,2)+'\n',{mode:0o600});
  await rename(temporary,path);
}

try {
  if (apply) {
    const insideCheckout=path=>{
      const fromRepo=relative(repository,path);
      return fromRepo===''||(!isAbsolute(fromRepo)&&fromRepo!=='..'&&!fromRepo.startsWith('..'+sep));
    };
    if (insideCheckout(dir))throw Error('SEO monitor state must be stored outside the checkout');
    await mkdir(dir,{recursive:true,mode:0o700});
    if (insideCheckout(await realpath(dir)))throw Error('SEO monitor state resolves inside the checkout');
    lockPath=join(dir,'run.lock');
    lock=await open(lockPath,'wx',0o600);
    await lock.writeFile(JSON.stringify({pid:process.pid,startedAt:new Date().toISOString()}));
  }
  const previous=statePath?await readOptional(statePath):undefined;
  const state=catalogueOnly?(previous||{pages:{},queue:{},reports:{}}):await monitor(previous,{
    env:process.env,apply,checkpoint:value=>save(statePath,value),
  });
  state.reports.catalogueBuild=await checkCatalogueBuild(state.reports.catalogueBuild,process.env,apply);
  if (apply) {
    await save(statePath,state);
    if(catalogueOnly)await save(join(dir,'catalogue-rebuild.json'),state.reports.catalogueBuild);
  }
  if(catalogueOnly){
    const build=state.reports.catalogueBuild;
    console.log(JSON.stringify({catalogueBuild:build?.status||'unconfigured',count:build?.count??null}));
  } else {
    if (apply) {
      await save(join(dir,'report.json'),state.reports);
      await save(join(dir,'manual-inspection.json'),Object.values(state.queue)
        .filter(entry=>!['removed','excluded'].includes(entry.event)&&entry.google.result?.verdict!=='PASS')
        .sort((a,b)=>a.priority-b.priority)
        .map(entry=>({url:entry.url,priority:entry.priority,event:entry.event,status:entry.google.status,
          inspectionLink:entry.google.result?.inspectionLink||'https://search.google.com/search-console/inspect?resource_id='+encodeURIComponent(process.env.GSC_SITE||'sc-domain:maisonavendreqc.ca')+
            '&id='+encodeURIComponent(entry.url)})));
    }
    const health=state.reports.health;
    console.log(JSON.stringify(health,null,2));
    if(health.problems.length||health.providerFailures.length||health.googleDeadLetters||health.indexNowDeadLetters)process.exitCode=1;
  }
} catch(error) {
  // OAuth endpoints and verification keys never go into logs or publicly served output.
  console.error(error.code==='EEXIST'?'SEO monitor already owns the state directory. Check run.lock.':error.message);
  process.exitCode=1;
} finally {
  if (lock) {
    await lock.close();
    await unlink(lockPath);
  }
}
