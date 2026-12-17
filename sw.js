const CACHE="gymtracker-v22";
const IMG_CACHE="gymtracker-img-v1";
const FILES=["./","./index.html","./style.css","./app.js","./manifest.json","./icon.svg"];
self.addEventListener("install",event=>event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith("gymtracker-")&&k!==CACHE&&k!==IMG_CACHE).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener("message",event=>{if(event.data&&event.data.type==="SKIP_WAITING")self.skipWaiting()});
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 const url=new URL(event.request.url);
 if(url.hostname==="raw.githubusercontent.com"&&url.pathname.includes("/free-exercise-db/")){
  event.respondWith((async()=>{
   const cache=await caches.open(IMG_CACHE),cached=await cache.match(event.request.url);
   if(cached)return cached;
   try{const response=await fetch(event.request.url,{mode:"cors"});if(response&&response.ok)cache.put(event.request.url,response.clone());return response}
   catch(error){return Response.error()}
  })());
  return;
 }
 if(url.origin!==self.location.origin)return;
 if(event.request.mode==="navigate"){
  event.respondWith((async()=>{try{const response=await fetch(event.request,{cache:"no-store"});if(response&&response.ok){const cache=await caches.open(CACHE);cache.put("./index.html",response.clone())}return response}catch(error){return (await caches.match(event.request))||(await caches.match("./index.html"))}})());
  return;
 }
 event.respondWith((async()=>{const path=url.pathname.split("/").pop();if(["app.js","style.css","index.html","sw.js"].includes(path)){try{const response=await fetch(event.request,{cache:"no-store"});if(response&&response.ok)caches.open(CACHE).then(cache=>cache.put(event.request,response.clone()));return response}catch(error){return (await caches.match(event.request))||Response.error()}}const cached=await caches.match(event.request);if(cached)return cached;try{const response=await fetch(event.request);if(response&&response.ok)caches.open(CACHE).then(cache=>cache.put(event.request,response.clone()));return response}catch(error){return Response.error()}})());
});
