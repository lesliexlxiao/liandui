// 离线缓存：打开过的页面、3D 模型、动作动画和语音都存到本机，健身房没信号也能用。
// 代码和页面：先用缓存马上显示，同时联网更新（下次打开生效）；模型、音频、图标：有缓存就不再下载。
const CACHE = 'liandui-v2';
const SHELL = [
  './', './index.html', './manifest.webmanifest', './assets/css/site.css', './assets/vendor/three.min.js', './assets/models/female.json',
  './assets/js/app.js', './assets/js/train.js', './assets/js/engine.js', './assets/js/player.js', './assets/js/bodymap.js',
  './assets/js/data/meta.js', './assets/js/data/content.js', './assets/js/data/workouts.js', './assets/js/data/alts.js', './assets/js/data/articles.js',
  './assets/icons/icon-192.png',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// 音频是分段（Range）请求：缓存完整文件，再按请求的范围切一段返回（Safari 必须是 206）
async function ranged(full, range) {
  const buf = await full.arrayBuffer(), size = buf.byteLength, m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let start = m[1] ? +m[1] : Math.max(0, size - +(m[2] || size)), end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': full.headers.get('Content-Type') || 'audio/mp4', 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
}
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const range = req.headers.get('range');
  if (range) {
    e.respondWith(caches.open(CACHE).then(async (c) => {
      let full = await c.match(url.href, { ignoreSearch: true });
      if (!full) { const r = await fetch(url.href).catch(() => null); if (!r?.ok) return fetch(req); await c.put(url.href, r.clone()); full = r; }
      return ranged(full, range);
    }));
    return;
  }
  const key = req.mode === 'navigate' ? './index.html' : req;
  const fixed = /\/assets\/(models|audio|icons|vendor|img)\//.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(req).then((r) => { if (r.ok && r.status === 200) c.put(key, r.clone()); return r; });
    if (hit && fixed) return hit;
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
