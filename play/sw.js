const CACHE_NAME = 'baby-game-box-1798815218152';
const PRECACHE_ASSETS = [
  "./",
  "./assets/index-Bwal1j2L.js",
  "./assets/index-S8kRCF4C.css",
  "./assets/index-legacy-CWG3ETSs.js",
  "./assets/polyfills-CkqIrqV9.js",
  "./assets/polyfills-legacy-BDphtoPN.js",
  "./bgm/README.txt",
  "./bgm/%E6%88%98%E9%A9%AC-%E5%90%B4%E5%BE%90%E5%B7%A7%E5%A9%89.mp3",
  "./icon-192.png",
  "./icon-512.png",
  "./icon.svg",
  "./index.html",
  "./manifest.webmanifest"
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 页面导航：优先取缓存或网络，任何离线/拒绝连接都稳定回退 index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', clone));
          }
          return res;
        })
        .catch(() =>
          caches.match('./index.html', { ignoreSearch: true }).then((cached) =>
            cached || caches.match('./', { ignoreSearch: true })
          )
        )
    );
    return;
  }

  // 所有静态资源：缓存优先（100% 离线秒开，绝不因 Termux 关闭报错）
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => new Response('', { status: 504 }));
    })
  );
});
