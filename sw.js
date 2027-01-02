const CACHE_NAME = 'chs35-pwa-v72';
const STATIC_ASSETS = [
  './',
  './index.html',
  './demo-guide.html',
  './manifest.webmanifest',
  './css/styles.css?v=72',
  './css/premium.css?v=72',
  './css/bento.css?v=72',
  './css/neobrutal.css?v=72',
  './js/icons.js',
  './js/emoji-icons.js',
  './js/bento.js',
  './js/daily-poll.js',
  './js/confetti.js',
  './js/home-parts.js',
  './js/motion.js',
  './js/promptpay.js',
  './js/image-utils.js',
  './js/room-avatars.js',
  './js/data.js',
  './js/sync.js',
  './js/activities.js',
  './js/vendor/qrcode.js',
  './js/store.js',
  './js/news.js',
  './js/stories.js',
  './js/newyear.js',
  './js/reactions.js',
  './js/avatars.js',
  './js/tunes.js',
  './js/music.js',
  './js/music-admin.js',
  './js/account.js',
  './js/badges.js',
  './js/share-card.js',
  './js/card-art.js',
  './js/class-cards.js',
  './js/shops.js',
  './js/songs.js',
  './js/photos.js?v=72',
  './js/lost-room.js',
  './js/room-race.js',
  './js/line-group.js',
  './js/birthday.js',
  './js/regulars.js',
  './js/live-chat.js',
  './js/chat-push.js',
  './js/chat-demo.js',
  './js/friend-notes.js',
  './js/live-video.js',
  './js/bingo-game.js',
  './js/welcome-spotlight.js',
  './js/plk-weather.js',
  './js/help-ai.js',
  './js/admin-find.js',
  './js/fun-oracle.js',
  './js/card-games.js',
  './js/game-hub.js',
  './js/lotto-fun.js',
  './js/multi-card-table.js',
  './js/member-pin.js',
  './js/snakes-game.js',
  './js/spin-wheel.js',
  './js/pics.js',
  './js/faces.js',
  './js/editors.js',
  './js/app.js?v=72',
  './public/images/chslogo.png',
  './public/images/happy-genx-animated.svg',
  './public/images/live-meet-poster.svg'
];

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => ![CACHE_NAME, 'chs35-music', 'chs35-faces'].includes(k)).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    // ถามเซิร์ฟเวอร์ทุกครั้งว่ามีไฟล์ใหม่ไหม เครื่องที่เคยเปิดจะได้ไม่ค้างเวอร์ชันเก่า
    (event.request.mode === 'navigate' ? fetch(event.request) : fetch(event.request, { cache: 'no-cache' }))
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

// แจ้งเตือนแชทตอนปิดแอพ (supabase/functions/chat-push) ห้องเดียวกันแทนที่อันเก่า ไม่กองเต็มจอ
self.addEventListener('push', (event) => {
  let d = {};
  try {
    d = event.data.json();
  } catch {}
  const room = Number(d.room) || 0;
  event.waitUntil(
    Promise.all([
      self.registration.showNotification(String(d.title || 'ฉ.ส. 35'), {
        body: String(d.body || 'มีข้อความใหม่'), tag: `chat-${room}`, renotify: true, lang: 'th',
        icon: './public/images/chslogo.png', badge: './public/images/chslogo.png', data: { room }
      }),
      self.navigator.setAppBadge?.(Number(d.n) || 1).catch(() => {})
    ])
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const room = Number(event.notification.data?.room) || 0;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((c) => 'focus' in c);
      if (!open) return self.clients.openWindow(`./#chat-${room}`);
      open.postMessage({ openChat: room });
      return open.focus();
    })
  );
});
