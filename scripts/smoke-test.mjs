import {createSiteServer} from './serve.mjs';
import {spawnSync} from 'node:child_process';
import {readdir,readFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const run=(args,env=process.env)=>{const p=spawnSync(process.execPath,args,{stdio:'inherit',env});assert.equal(p.status,0,args.join(' '));};
const cleanEnv={...process.env,RAD_BASE_PATH:'',RAD_CONTACT_ENDPOINT:'',RAD_RFP_ENDPOINT:'',RAD_PLAYBOOK_ENDPOINT:''};
run(['scripts/build.mjs'],cleanEnv);
async function testHTTP(directory,base=''){
 const server=createSiteServer({directory,basePath:base});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const host='http://127.0.0.1:'+server.address().port;
 try{
  const routes=[];
  async function walk(dir){
   for(const item of await readdir(dir,{withFileTypes:true})){
    const p=path.join(dir,item.name);
    if(item.isDirectory())await walk(p);
    else if(item.name==='index.html')routes.push('/'+path.relative(directory,path.dirname(p)).replaceAll(path.sep,'/')+(path.dirname(p)===directory?'':'/'));
   }
  }
  await walk(directory);routes.push('/robots.txt','/sitemap.xml','/llms.txt','/feed/rss2','/feed/atom','/assets/logo-large.png','/rad-index.js','/Contact-Us.html','/geographic-market-expansion.md');
  for(const route of routes){
   const response=await fetch(host+base+route);
   assert.equal(response.status,200,base+route);
   assert.ok((await response.arrayBuffer()).byteLength>0,route);
  }
  assert.equal((await fetch(host+base+'/this-does-not-exist')).status,404);
  const page=await (await fetch(host+base+'/intelligence-center/ai-search-visibility-index/lab/')).text();
  assert.ok(page.includes('AI Visibility Measurement Lab'));
  assert.ok(page.includes('src="'+base+'/rad-index.js"'));
  const c=await (await fetch(host+base+'/Contact-Us/')).text();
  assert.ok(c.includes('data-rad-form="contact"'));
  console.log('HTTP OK:',routes.length,'routes at',base||'/');
 }finally{await new Promise(r=>server.close(r));}
}
await testHTTP('build');
run(['scripts/build.mjs'],{...cleanEnv,RAD_BASE_PATH:'/rad-enrolls'});
run(['scripts/check.mjs','build'],{...cleanEnv,CHECK_BASE_PATH:'/rad-enrolls'});
await testHTTP('build','/rad-enrolls');
run(['scripts/build.mjs'],cleanEnv);
console.log('PASS: source and two independent hosting paths.');
