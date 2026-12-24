// オフライン用：ゲームのファイルを端末に保存し、ネットがなくても開けるようにする
const CACHE='monster-fb25f258ae';
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-512-maskable.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('monster-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// つながっていれば最新版、つながらない・4秒待っても来ないときは 保存した版を使う
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const saved=()=>caches.open(CACHE).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?c.match('index.html'):undefined)));
  const net=fetch(e.request).then(r=>{if(r.ok&&!r.redirected){const c=r.clone();e.waitUntil(caches.open(CACHE).then(x=>x.put(e.request,c)))}return r});
  const slow=new Promise(k=>setTimeout(k,4000)).then(saved).then(r=>r||net);
  e.respondWith(Promise.race([net,slow]).catch(()=>saved().then(r=>r||Response.error())));
});
