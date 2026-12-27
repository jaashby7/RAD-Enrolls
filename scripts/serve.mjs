import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat, realpath} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8','.md':'text/markdown; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2','.ttf':'font/ttf','.pdf':'application/pdf'};
const safeInside=(base,child)=>child===base||child.startsWith(base+path.sep);
export function createSiteServer({directory='dist',basePath=''}={}){
 const root=path.resolve(directory);
 return createServer(async(req,res)=>{
  let pathname;
  try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}
  catch{res.writeHead(400);return res.end('Bad request');}
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{Allow:'GET, HEAD'});return res.end('Method not allowed');}
  if(basePath&&pathname!==basePath&&!pathname.startsWith(basePath+'/')){res.writeHead(404);return res.end('Not found');}
  pathname=pathname.slice(basePath.length)||'/';
  if(pathname.includes('\0')||pathname.includes('\\')){res.writeHead(400);return res.end('Bad path');}
  let target=path.resolve(root,'.'+(pathname.startsWith('/')?pathname:'/'+pathname));
  if(!safeInside(root,target)){res.writeHead(403);return res.end('Forbidden');}
  const candidates=[target+path.sep+'index.html', target, target+'.html'];
  let found=null,info=null;
  for(const candidate of candidates){
   try{
    const real=await realpath(candidate);if(!safeInside(await realpath(root),real))continue;
    const st=await stat(real); if(st.isFile()){found=real;info=st;break;}
   }catch{}
  }
  if(!found){res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});return res.end('Not found');}
  const ext=path.extname(found).toLowerCase();
  const mime=TYPES[ext]||(/\/feed\/(atom|rss2)$/.test(found)?'application/xml; charset=utf-8':'application/octet-stream');
  res.writeHead(200,{'Content-Type':mime,'Content-Length':info.size,'X-Content-Type-Options':'nosniff'});
  if(req.method==='HEAD')return res.end();
  createReadStream(found).pipe(res);
 });
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const opt=(name,fallback)=>{const i=process.argv.indexOf(name); return i===-1?fallback:process.argv[i+1];};
 const dir=opt('--dir','dist'), port=Number(opt('--port',process.env.PORT||4173)),basePath=opt('--base',process.env.RAD_BASE_PATH||'').replace(/\/$/,'');
 const server=createSiteServer({directory:dir,basePath});
 server.listen(port,'127.0.0.1',()=>console.log('RAD Enrolls: http://127.0.0.1:'+port+basePath+'/ (serving '+dir+')'));
}
