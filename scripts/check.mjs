import {readFile,readdir,stat} from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const root=path.resolve(process.argv[2]||'dist'),base=process.env.CHECK_BASE_PATH||'';
const production='https://www.radenrollsedu.com';
const files=[];
async function walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);e.isDirectory()?await walk(p):files.push(p);}}
await walk(root);
const known=new Set(files.map(f=>f.slice(root.length).replaceAll(path.sep,'/')));
const has=pathname=>{
 let p;
 try{p=decodeURIComponent(pathname);}catch{return false;}
 if(base&&p.startsWith(base+'/'))p=p.slice(base.length);
 if(base&&p===base)p='/';
 if(!p.startsWith('/'))p='/'+p;
 return known.has(p)||known.has(p.replace(/\/$/,'')+'/index.html')||known.has(p.replace(/\/$/,'')+'.html');
};
let errors=[],refs=0,jsonld=0,canonical=0,metadata=0;
function checkURL(url,owner,{metadata=false}={}){
 if(!url||url.startsWith('#')||/^(mailto:|tel:|data:|javascript:|blob:|sms:)/i.test(url))return;
 let parsed;
 try{
   const current='/'+path.relative(root,owner).replaceAll(path.sep,'/');
   parsed=new URL(url,production+(base||'')+current);
 }catch{errors.push('Invalid URL '+url+' @ '+owner);return;}
 if(parsed.origin!==production)return;
 refs++;
 if(!has(parsed.pathname))errors.push('Missing '+url+' @ '+path.relative(root,owner));
}
const attr=(tag,name)=>tag.match(new RegExp('\\b'+name+'\\s*=\\s*["\']([^"\']*)["\']','i'))?.[1];
const html=files.filter(f=>f.endsWith('.html'));
for(const f of html){
 const s=await readFile(f,'utf8');
 if(!/<title>[^<]+<\/title>/i.test(s))errors.push('Missing title '+f);
 if(s.includes('data-live-form')||s.includes('chatgpt.site')||s.includes('https://irp.cdn-website.com/'))errors.push('Legacy runtime reference '+f);
 const c=s.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i);
 if(c){canonical++;checkURL(attr(c[0],'href'),f,{metadata:true});}
 if(/<meta\b[^>]*name=["']description["']/i.test(s))metadata++;
 for(const m of s.matchAll(/<(?:a|img|script|link|source|video|audio|iframe|form)\b[^>]*>/gi)){
  const tag=m[0];
  for(const key of ['href','src','poster','action']){
    let u=attr(tag,key);
    if(u)checkURL(u.replaceAll('&amp;','&'),f);
  }
  const src=attr(tag,'src');
  if(src&&/^https?:\/\//i.test(src)&&!src.startsWith(production))errors.push('Remote runtime asset '+src+' @ '+f);
 }
 for(const m of s.matchAll(/<meta\b[^>]*>/gi)){
  const tag=m[0],key=attr(tag,'property')||attr(tag,'name')||'',value=attr(tag,'content');
  if(value&&['og:image','twitter:image','og:url'].includes(key))checkURL(value,f,{metadata:true});
 }
 for(const m of s.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
   jsonld++;
   try{JSON.parse(m[1]);}catch(e){errors.push('Invalid JSON-LD '+f+': '+e.message);}
 }
 if(!base&&path.basename(f)==='index.html'&&path.dirname(f)!==root){
  const alias=path.dirname(f)+'.html';
  const target='/'+path.relative(root,alias).replaceAll(path.sep,'/');
  if(!known.has(target))errors.push('Missing legacy alias '+target);
  else if(s!==await readFile(alias,'utf8')) errors.push('Route alias differs '+target);
 }
}
for(const f of files.filter(f=>f.endsWith('.css'))){
 const s=await readFile(f,'utf8');
 for(const m of s.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g))checkURL(m[1],f);
}
for(const f of files.filter(f=>f.endsWith('.js'))){
 const r=spawnSync(process.execPath,['--check',f],{encoding:'utf8'});
 if(r.status)errors.push('JavaScript syntax '+f+': '+r.stderr);
}
for(const f of ['sitemap.xml','llms.txt','robots.txt']){
 const p=path.join(root,f);if(!known.has('/'+f)){errors.push('Missing '+f);continue;}
 const s=await readFile(p,'utf8');
 for(const m of s.matchAll(/https:\/\/www\.radenrollsedu\.com[^\s)<>"']*/g))checkURL(m[0],p,{metadata:true});
}
const pageIndex=await readFile(path.join(root,'page-index.js'),'utf8');
try{ const rows=JSON.parse(pageIndex.replace(/^window\.RAD_PAGE_INDEX\s*=\s*/,'').replace(/;\s*$/,''));
 for(const r of rows)checkURL(r.url,path.join(root,'page-index.js'));
}catch(e){errors.push('Invalid page index '+e.message);}
const mandatory=['/','/Contact-Us/','/submit-an-rfp/','/enrollment-funnel-playbook/','/2027-enrollment-funnel-playbook/','/intelligence-center/','/intelligence-center/2027-enrollment-outlook/','/intelligence-center/ai-search-visibility-assessment/','/intelligence-center/enrollment-marketing-assessment/','/intelligence-center/enrollment-funnel-calculator/','/intelligence-center/ai-search-visibility-index/','/intelligence-center/ai-search-visibility-index/lab/','/sitemap.xml','/robots.txt','/llms.txt'];
for(const route of mandatory)if(!has(route))errors.push('Required route missing '+route);
console.log(JSON.stringify({directory:path.basename(root),htmlFiles:html.length,indexRoutes:html.filter(f=>path.basename(f)==='index.html').length,markdownFiles:files.filter(f=>f.endsWith('.md')).length,assetFiles:files.filter(f=>f.includes(path.sep+'assets'+path.sep)).length,localReferenceChecks:refs,canonicalTags:canonical,descriptionTags:metadata,jsonLdBlocks:jsonld,errors:errors.length},null,2));
if(errors.length){console.error([...new Set(errors)].slice(0,50).join('\n'));process.exitCode=1;}
