/* Flix2Watch v252 — unified sitewide service worker */
const CACHE='f2w-v254-reported-movie-block-20261209';
const CORE=[
  '/home/','/profile/index.html','/chat/','/watch/','/movies/search/','/leaderboard/',
  '/v159-core.js','/v160-bootstrap.js','/v174-viewport-popups.js','/v176-sitewide.js','/v176-sitewide.css','/final-v35.js',
  '/page-transitions-v135.css','/page-transitions-v135.js',
  '/v177-watch-realtime.js','/v177-profile-playback.js','/sitewide-rate-limit-v1.js'
];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await Promise.all(CORE.map(async path=>{try{const r=await fetch(path,{cache:'reload'});if(r.ok)await cache.put(path,r.clone())}catch{}}));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('f2w-v')&&k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
async function networkFirst(request){
  const cache=await caches.open(CACHE);
  try{
    const fresh=await fetch(request,{cache:'no-cache'});
    if(fresh&&fresh.ok)cache.put(request,fresh.clone()).catch(()=>{});
    return fresh;
  }catch{
    return (await cache.match(request,{ignoreSearch:false})) || (await cache.match(new URL(request.url).pathname));
  }
}
async function imageSWR(request){
  const cache=await caches.open(CACHE),cached=await cache.match(request,{ignoreSearch:false});
  const fresh=fetch(request).then(r=>{if(r&&r.ok)cache.put(request,r.clone()).catch(()=>{});return injectSitewideRateLimiter(r)}).catch(()=>null);
  return cached||fresh;
}

async function injectSitewideRateLimiter(response){
  if(!response||!response.ok||!(response.headers.get('content-type')||'').toLowerCase().includes('text/html'))return response;
  const html=await response.clone().text();
  if(html.includes('/sitewide-rate-limit-v1.js'))return response;
  const tag='<script defer src="/sitewide-rate-limit-v1.js?v=1"></script>';
  const lower=html.toLowerCase();
  let at=lower.indexOf('</head>');
  if(at<0)at=lower.indexOf('</body>');
  if(at<0)return response;
  const updated=html.slice(0,at)+tag+'\n'+html.slice(at);
  const headers=new Headers(response.headers);
  headers.delete('content-length');
  headers.delete('content-encoding');
  headers.delete('etag');
  return new Response(updated,{status:response.status,statusText:response.statusText,headers});
}

async function navigation(request){
  const cache=await caches.open(CACHE),u=new URL(request.url),path=u.pathname;
  if(/^\/profile\/@[A-Za-z0-9]+\/?$/.test(path)){
    try{const r=await fetch('/profile/index.html',{cache:'no-store'});if(r.ok){cache.put('/profile/index.html',r.clone()).catch(()=>{});return injectSitewideRateLimiter(r)}}catch{}
    return injectSitewideRateLimiter((await cache.match('/profile/index.html')) || (await fetch('/profile/index.html',{cache:'reload'})));
  }
  try{
    const r=await fetch(request,{cache:'no-cache'});if(r&&r.ok){cache.put(request,r.clone()).catch(()=>{});return injectSitewideRateLimiter(r)}
  }catch{}
  return injectSitewideRateLimiter((await cache.match(request,{ignoreSearch:false})) || (await cache.match('/home/')) || (await fetch('/home/index.html',{cache:'reload'})));
}
self.addEventListener('fetch',event=>{
  const request=event.request;if(request.method!=='GET')return;
  const u=new URL(request.url);if(u.origin!==self.location.origin)return;
  if(request.mode==='navigate'){event.respondWith(navigation(request));return}
  if(/\.(?:js|css)$/i.test(u.pathname)){event.respondWith(networkFirst(request));return}
  if(/\.(?:png|jpe?g|webp|svg|ico|woff2?)$/i.test(u.pathname)){event.respondWith(imageSWR(request));return}
});
// f2w-force-save:v189-tv-header-service-worker:20260902

// f2w-force-save:v190-auth-cache-bust:20260902

// f2w-force-save:v194-rating-auth:20260902

// f2w-force-save:v196-auth-freeze-cache-bust:20260902

// f2w-force-save:v200-cache-bust:20260902

// f2w-force-save:v203-presence-playback-cache:20260902

// f2w-force-save:v204-profile-editor-socials-cache:20260902

// f2w-force-save:v207-sitewide-presence:20260902

// f2w-force-save:v209-post-login-close-cache:20260902

// f2w-force-save:v209-support-enforcement-cache:20260902

// f2w-force-save:v210-sitewide-presence-cache:20260902

// f2w-force-save:v213-owner-chat-auto-auth:20260902

// f2w-force-save:v224-low-egress-cache:20260903

// f2w-force-save:v230-premid-service-worker-cache-bust:20260903

// f2w-force-save:v250-discord-every-page-cache:20260904
// f2w-force-save:v251-staff-page-cache-reset:20261011
