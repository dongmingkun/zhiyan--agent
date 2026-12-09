/**
 * 绉╃爺 Agent 路 PWA Service Worker v=20260908b
 * 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€
 * 绛栫暐锛坴=20260903q锛夛細
 *  - index.html / 瀵艰埅璇锋眰锛歯etwork-first 鈥斺€?鍏堝彇缃戠粶鏈€鏂伴〉闈㈠３锛屾垚鍔熷垯鏇存柊缂撳瓨锛屽け璐ユ墠鍥為€€缂撳瓨锛?
 *    纭繚鐢ㄦ埛姘歌繙鎷垮埌鏈€鏂伴〉闈紙鏍规不鏃?shell 鎸夐挳鏈粦浜嬩欢鐨勭紦瀛橀棶棰橈級銆?
 *  - 闈欐€佽祫婧愶紙js/css 甯??v= 鎴筹級锛歝ache-first 鈥斺€?鍛戒腑缂撳瓨鐩存帴鐢紝鏈懡涓啀璧扮綉缁滃苟鍥炲～缂撳瓨锛?
 *    鐗堟湰鎴冲彉鏇村悗 URL 鍙樺寲 鈫?鑷姩鍙栨柊鏂囦欢锛屼笉姹℃煋鏃х紦瀛樸€?
 *  - API / 涓婁紶 / 璺ㄥ煙璇锋眰锛氭案涓嶇紦瀛橈紝鐩存帴璧扮綉缁溿€?
 */
const CACHE_NAME = 'zhiyan-agent-v20261209-star5';
const PRECACHE_URLS = ['./', 'manifest.json', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png'];

// 瑙ｆ瀽 ?v= 鐗堟湰鎴充负鍙瘮杈冪殑搴忓彿锛堝 20260911-clean3 鈫?[20260911, 3]锛夛紱鏃犵増鏈埑杩斿洖 null
function versionRank(search) {
  const v = String(search || '').replace(/^\?/, '').replace(/^v=/, '');
  const m = v.match(/^(\d+)(?:-clean(\d+))?/);
  if (!m) return null;
  return [parseInt(m[1], 10) || 0, m[2] ? parseInt(m[2], 10) : 0];
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('zhiyan-agent-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      // v=20260909k 澧為噺淇:鏃х増鏈紦瀛樹簡 app.v3.19.js (鏃?renderLatexInElement 璋冪敤),
      // 瀵艰嚧鐢ㄦ埛鍗充娇 reload 鍚庝粛鍛戒腑鏃?cache 鏉＄洰鏃犳硶鍗囩骇銆傛縺娲绘椂涓诲姩娓呯悊鏃т富搴旂敤鑴氭湰
      // (app.v3.19.js 鍙婃媶鍒嗗悗鐨?js/app-*.js) 鐨勬墍鏈??v=* 鏃х紦瀛?纭繚涓嬫 fetch 璧扮綉缁滄嬁鏂扮増銆?
      .then(async () => {
        const cache = await caches.open(CACHE_NAME);
        const keys = await cache.keys();
        // (1) 鍘嗗彶閬楃暀锛氭棫涓诲簲鐢ㄨ剼鏈紙鏃犵増鏈埑/鏃ф埑锛変竴寰嬫竻鎺夛紝淇濊瘉涓嬫 fetch 璧扮綉缁滄嬁鏂扮増
        const stale = new Set(keys.filter((r) => r.url.includes('/js/app.v3.19.js') || /\/js\/app-\d+.*\.js/.test(r.url) || r.url.includes('/js/config.js') || r.url.includes('/js/pages-shim.js')));
        // (2) 閫氱敤瑙勫垯锛氬嚒鍚岃矾寰勪絾 search锛堢増鏈埑锛変笉鍚岀殑缂撳瓨鏉＄洰锛屽彧淇濈暀鐗堟湰鎴虫渶鏂扮殑涓€鏉★紝鍏朵綑鏃ф潯鐩垹闄?
        const byPath = new Map();
        keys.forEach((r) => {
          const u = new URL(r.url);
          const list = byPath.get(u.pathname) || [];
          list.push({ req: r, rank: versionRank(u.search) });
          byPath.set(u.pathname, list);
        });
        byPath.forEach((list) => {
          if (list.length < 2) return;
          const ranked = list.filter((x) => x.rank);
          if (ranked.length === 0) return;   // 閮芥病鏈夌増鏈埑锛氭棤娉曞垽鏂柊鏃э紝淇濇寔鍘熸牱
          ranked.sort((a, b) => (b.rank[0] - a.rank[0]) || (b.rank[1] - a.rank[1]));
          const keep = ranked[0].req;
          list.forEach((x) => { if (x.req !== keep) stale.add(x.req); });
        });
        return Promise.all([...stale].map((r) => cache.delete(r)));
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 浠呯紦瀛樺悓婧?GET锛汚PI / 涓婁紶 / 闈欐€?PDF 璧扮綉缁?
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/api/') !== -1) return;
  if (url.pathname.indexOf('/uploads/') !== -1) return;

  const isNav = req.mode === 'navigate' || url.pathname === '/' || url.pathname === '/index.html';

  if (isNav) {
    // network-first锛氬鑸姹傦紙椤甸潰澹筹級鍏堣蛋缃戠粶锛屽け璐ュ洖閫€缂撳瓨
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./')))
    );
    return;
  }

  // cache-first锛氶潤鎬佽祫婧愶紙js/css 甯??v= 鎴筹級鍏堟煡缂撳瓨锛屾湭鍛戒腑鍐嶈蛋缃戠粶骞跺洖濉?
  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
