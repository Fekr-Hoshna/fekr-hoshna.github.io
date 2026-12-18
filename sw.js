// Hoshna app helper. It keeps only the dashboard page and its icons, so the app opens fast and shows a message when offline.
// It never stores children's data: everything from Microsoft and SharePoint goes straight to the network.
const CACHE = 'hoshna-app-v1';
const SHELL = ['./', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
const OFFLINE = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Hoshna</title></head><body style="font-family:system-ui,sans-serif;padding:2em;text-align:center"><h1>Hoshna</h1><p>No internet connection. Please connect and try again.</p><p dir="rtl">لا يوجد اتصال بالإنترنت. يرجى الاتصال والمحاولة مرة أخرى.</p></body></html>';
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.origin !== self.location.origin) return;   // Microsoft sign-in and SharePoint: never touched
  if (r.mode === 'navigate') {
    // always the newest version of the dashboard when online; the saved copy only when offline
    e.respondWith(fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then((c) => c.put('./', cp)); } return res; })
      .catch(() => caches.match('./').then((m) => m || new Response(OFFLINE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))));
    return;
  }
  if (SHELL.some((p) => u.pathname.endsWith(p.replace('./', '/')) && p !== './')) e.respondWith(caches.match(r).then((m) => m || fetch(r)));
});
