/* 메디포스트 휴대폰 재고이동 — 화면 파일을 휴대폰에 저장해 두기 (창고에서 인터넷이 끊겨도 QR로 열리게)
 * 화면 파일(같은 주소)만 다룬다. 구글로 보내는 자료(POST)는 건드리지 않는다.
 * 인터넷이 되면 늘 새 파일을 먼저 받고(4초 기다림), 안 되면 저장해 둔 것을 보여 준다. */
const CACHE = 'medi-move-v30';   // v30 켤 때 재고 새로 받기(12/30 a) · v29 12/31까지 낱개로 넣기 막음(12/29 a) · v28 이름·비밀번호 치던 글 안 지워짐(12/28 c) · v27 앱 설치 단추(12/28 b) · v26 뒤로가기 단추 · 휴대폰 뒤로가기로 안 꺼짐(12/28 a) · v25 스크롤 줄임(12/24 e) · v24 첫 화면 제품명 검색(12/24 d) · v23 저장 뒤 저절로 안 넘어감 · [확인했어요 · 다음 피킹](12/24 c) · v22 꺼내고 나면 남는 박스 수 크게(12/24 b) · v21 설치 아이콘은 첫 화면(12/24 a) · v20 피킹존에 다른 LOT 남았으면 저장 막기(12/22 a) · v19 1단 곧 빔 미리 알림(12/21 a) · v18 아침 보충 목록 · 🌙 내일 것 미리 채우기(12/18 a) · v17 남는 자리 품목 고르기 · [다른 제품 넣기] · 초성 검색(12/14 c, stock 12/14 a) · v16 1단 자리 화면 [↩ Bulk로 이동하기] 단추(12/14 b) · v15 위 [🕘 오늘 내역] 시간대별(12/14) · v14 1단만 QR·자리 화면에서 바로 박스 수·재고X면 2·3단 추천(12/11) · v13 LOT 경고에 다음 재고 있음/없음(11/24) · v12 LOT 경고는 제품만(11/24) · v11 피킹존 다른 LOT 빨간 경고(11/24) · v5 Bulk끼리 QR 두 번 찍기 · v6 노란 안내 아래 · v7 오늘 내 이동 목록·[사무실로 보내기](11/13) · v8 업무허브와 같은 디자인(11/13 저녁) · v9 업무일지도 같은 디자인 · v10 숫자 버튼·저장 확인·첫 화면 단순·보낼 이동 줄(11/23)
const FILES = ['./', './index.html', './config.js', './diary.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await Promise.race([
        fetch(req, { cache: 'no-store' }),
        new Promise((_, rej) => setTimeout(() => rej(new Error('느림')), 4000))
      ]);
      if (res && res.ok) {
        const key = new URL(req.url); key.search = '';          // ?loc=… 는 빼고 저장 (자리마다 같은 화면)
        cache.put(key.href, res.clone());
      }
      return res;
    } catch (err) {
      const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' && await cache.match('./index.html'));
      if (hit) return hit;
      throw err;
    }
  })());
});
