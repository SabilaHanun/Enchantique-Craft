/* Dibuat otomatis oleh stamp.sh. Menyimpan isi web supaya bisa dibuka tanpa internet. Data proyek tidak lewat sini. */
const V='219a7763a6',C='ench-'+V,FILES=["./", "app.js?v=eb8ff930", "apple-touch-icon.png", "bg/doily.webp", "bg/jeans.webp", "bg/knit.webp", "bg/paper.webp", "bg/pol-l.webp", "bg/pol-p.webp", "bow.png", "data.js?v=2e239446", "dummy/couple1.jpg", "dummy/couple2.jpg", "favicon.ico", "favicon.png", "icon-192.png", "icon-512.png", "icon-mask.png", "jspdf.umd.min.js", "lang.js?v=876e8b89", "logo.png", "manifest.webmanifest", "nota-logo.png", "nota/pink.webp", "nota/putih.webp", "pdffont.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(K=>Promise.all(K.filter(k=>k.startsWith('ench-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='ver')e.source.postMessage({ver:V})});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(r.mode==='navigate'){const home=()=>caches.open(C).then(c=>c.match('./'));
  /* halaman terbaru dulu; kalau 4 detik belum datang atau tanpa internet, pakai yang tersimpan */
  e.respondWith(new Promise(ok=>{const t=setTimeout(()=>home().then(h=>h&&ok(h)),4000);fetch(r).then(async n=>ok(n.ok?n:await home()||n)).catch(async()=>ok(await home()||Response.error())).finally(()=>clearTimeout(t))}));return}
 e.respondWith(caches.open(C).then(async c=>await c.match(r)||(!u.pathname.endsWith('.js')&&await c.match(r,{ignoreSearch:true}))||fetch(r)))});
