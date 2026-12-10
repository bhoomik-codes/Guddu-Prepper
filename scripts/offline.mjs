import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const files=(await readdir('dist',{recursive:true,withFileTypes:true})).filter(f=>f.isFile()).map(f=>f.parentPath.replace(/^dist\/?/,'')+(f.parentPath==='dist'?'':'/')+f.name).sort();
const h=createHash('sha256'); for(const p of files)h.update(await readFile('dist/'+p)); const rev=h.digest('hex').slice(0,12);
await writeFile('dist/sw.js',`const CACHE='guddu-prepper-'+self.registration.scope+'-${rev}', PATHS=${JSON.stringify(['./',...files.map(x=>'./'+x)])};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PATHS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('guddu-prepper-'+self.registration.scope+'-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),scope=self.registration.scope;if(e.request.method!=='GET'||!u.href.startsWith(scope))return;
if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));return;}
e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(v=>v||fetch(e.request)));});
`);
