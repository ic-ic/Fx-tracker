const CACHE_NAME = 'fx-compound-pro-v2';

// 絶対に必要な内部ファイルだけを確実にインストール時に保存
const LOCAL_ASSETS = [
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(LOCAL_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      // キャッシュがあればそれを即座に返す（オフライン・爆速起動）
      if (response) {
        return response;
      }
      
      // キャッシュがない場合（初回アクセス時や外部ライブラリ）はネットワークへ取得しに行く
      return fetch(event.request).then(networkResponse => {
        // 取得成功した場合は、次回オフライン時のために動的にキャッシュに保存しておく
        if (networkResponse && networkResponse.status === 200 && (networkResponse.type === 'basic' || networkResponse.type === 'cors')) {
           const responseToCache = networkResponse.clone();
           caches.open(CACHE_NAME).then(cache => {
             cache.put(event.request, responseToCache);
           });
        }
        return networkResponse;
      }).catch(() => {
        // オフライン状態で取得できなかった場合のエラー回避
        console.log('Offline: Could not fetch', event.request.url);
      });
    })
  );
});
