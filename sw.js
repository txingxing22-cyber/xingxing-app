const CACHE_NAME = "xingxing-pretty-v24";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=24",
  "./manifest.json?v=24",
  "./assets/stickers-data.js?v=24",
  "./src/courses-data.js?v=24",
  "./src/photo-vault.js?v=24",
  "./src/app.js?v=24",
  "./assets/icon-180.png?v=24",
  "./assets/icon-192.png?v=24",
  "./assets/icon-512.png?v=24",
  "./assets/style_lab/home_cozy_boudoir_stage.webp",
  "./assets/nav_heads/nav_home.webp",
  "./assets/nav_heads/nav_work.webp",
  "./assets/nav_heads/nav_sport.webp",
  "./assets/nav_heads/nav_beauty.webp",
  "./assets/nav_heads/nav_makeup.webp",
  "./assets/nav_heads/nav_puppy.webp",
  "./assets/nav_heads/badge_paw_cameo.webp",
  "./assets/stickers_couture/companions/COMP-01.webp",
  "./assets/stickers_couture/companions/COMP-03.webp",
  "./assets/stickers_couture/companions/COMP-04.webp",
  "./assets/stickers_couture/companions/COMP-07.webp",
  "./assets/stickers_couture/companions/COMP-08.webp",
  "./assets/stickers_couture/companions/COMP-10.webp",
  "./assets/stickers_couture/companions/COMP-12.webp",
  "./assets/stickers_couture/small/CS-05.webp",
  "./assets/stickers_couture/small/CS-08.webp",
  "./assets/stickers_couture/small/CS-09.webp",
  "./assets/stickers_couture/small/CS-11.webp",
  "./assets/stickers_couture/small/CS-17.webp",
  "./assets/stickers_couture/small/CS-37.webp",
  "./assets/stickers_couture/small/CS-41.webp"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // 对图片与静态素材忽略 ?v= 版本参数命中缓存，彻底避免 ?v=12 与 ?v=24 重复下载或漏图
  const isImage = /\.(webp|png|jpg|jpeg|svg)$/i.test(url.pathname);
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(event.request, { ignoreSearch: isImage }) ||
        (event.request.mode === "navigate" ? await cache.match("./index.html") : null);
      const networkFetch = fetch(event.request).then((resp) => {
        if (resp && resp.status === 200) {
          cache.put(event.request, resp.clone());
        }
        return resp;
      }).catch(() => cached);
      return cached || networkFetch;
    })
  );
});
