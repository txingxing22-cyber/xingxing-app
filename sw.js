const CACHE_NAME = "xingxing-pretty-v19";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=19",
  "./manifest.json?v=19",
  "./assets/stickers-data.js?v=19",
  "./src/courses-data.js?v=19",
  "./src/photo-vault.js?v=19",
  "./src/app.js?v=19",
  "./assets/icon-180.png?v=19",
  "./assets/icon-192.png?v=19",
  "./assets/icon-512.png?v=19",
  "./assets/style_lab/home_cozy_boudoir_stage.webp",
  "./assets/style_lab/gh_wing1_sketch.webp",
  "./assets/style_lab/gh_wing1_color.webp",
  "./assets/style_lab/gh_wing2_sketch.webp",
  "./assets/style_lab/gh_wing2_color.webp",
  "./assets/style_lab/gh_wing3_sketch.webp",
  "./assets/style_lab/gh_wing3_color.webp",
  "./assets/nav_heads/nav_home.webp",
  "./assets/nav_heads/nav_work.webp",
  "./assets/nav_heads/nav_sport.webp",
  "./assets/nav_heads/nav_beauty.webp",
  "./assets/nav_heads/nav_makeup.webp",
  "./assets/nav_heads/nav_puppy.webp",
  "./assets/nav_heads/badge_paw_cameo.webp"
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
  // 跳过外部字体等非同源阻塞请求，断网或户外流量下直接走系统优雅衬线回退
  if (url.origin !== self.location.origin) return;

  // 本地缓存秒开 + 后台静默热更新（Stale-While-Revalidate）：
  // 装进 iPhone 主屏幕后，即便在户外 5G 直连不挂梯子或地铁无信号，也能 0.1 秒秒开！
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(event.request) || (event.request.mode === "navigate" ? await cache.match("./index.html") : null);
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
