/**
 * GitHub Pages API 适配与本地降级层（pages-shim.js）
 *
 * 行为：
 * - 若 window.APP_CONFIG.API_BASE 已配置远程 HTTPS 后端：优先转发 /api/* 到该后端；
 *   若远程后端不可达（网络错误 / Failed to fetch / 隧道失效），自动降级到浏览器 localStorage 本地模式。
 * - 若 API_BASE 为空（纯 GitHub Pages 静态部署）：直接走浏览器本地模式，注册、登录、
 *   一键演示账号（demo/demo123）、个人资料、错题本、收藏、问答历史与学习进度均可正常使用，
 *   问答请求则返回 503 以触发前端内置的本地线性代数知识引擎（ChatEngine）。
 */
(function () {
  var origFetch = window.fetch.bind(window);
  var DB_KEY = 'zhiyan_pages_local_db_v1';

  var DEFAULT_CHAPTERS = [
    '第一章 行列式',
    '第二章 矩阵及其运算',
    '第三章 矩阵的初等变换与线性方程组',
    '第四章 向量组的线性相关性',
    '第五章 相似矩阵及二次型',
    '第六章 线性空间与线性变换'
  ];

  var DEFAULT_KPS = [
    { kp: '行列式计算与性质', chapter: '第一章 行列式' },
    { kp: '矩阵乘法与逆矩阵', chapter: '第二章 矩阵及其运算' },
    { kp: '初等变换与矩阵的秩', chapter: '第三章 矩阵的初等变换与线性方程组' },
    { kp: '线性方程组解的结构', chapter: '第三章 矩阵的初等变换与线性方程组' },
    { kp: '向量组线性相关性', chapter: '第四章 向量组的线性相关性' },
    { kp: '特征值与特征向量', chapter: '第五章 相似矩阵及二次型' },
    { kp: '相似对角化与二次型', chapter: '第五章 相似矩阵及二次型' },
    { kp: '线性空间与线性变换', chapter: '第六章 线性空间与线性变换' }
  ];

  function nowIso() {
    return new Date().toISOString().slice(0, 19);
  }

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function randomHex(len) {
    var out = '';
    var chars = '0123456789abcdef';
    for (var i = 0; i < len; i++) {
      out += chars[Math.floor(Math.random() * 16)];
    }
    return out;
  }

  function simpleHash(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'lh_' + (h >>> 0).toString(16);
  }

  function createEmptyDb() {
    var created = nowIso();
    return {
      nextUserId: 2,
      nextMistakeId: 1,
      nextFavId: 1,
      nextMsgId: 1,
      users: [
        {
          id: 1,
          username: 'demo',
          nickname: '演示同学',
          avatar: '演',
          password_hash: simpleHash('demo123'),
          role: 'user',
          status: 'active',
          created: created,
          credits: 100,
          tokens: []
        }
      ],
      mistakes: {},
      mistakeDeleted: {},
      favorites: {},
      sessions: {},
      mastery: {},
      gamification: {}
    };
  }

  function loadDb() {
    try {
      var raw = localStorage.getItem(DB_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users)) {
          parsed.mistakes = parsed.mistakes || {};
          parsed.mistakeDeleted = parsed.mistakeDeleted || {};
          parsed.favorites = parsed.favorites || {};
          parsed.sessions = parsed.sessions || {};
          parsed.mastery = parsed.mastery || {};
          parsed.gamification = parsed.gamification || {};
          return parsed;
        }
      }
    } catch (e) {}
    var db = createEmptyDb();
    saveDb(db);
    return db;
  }

  function saveDb(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (e) {}
  }

  function jsonResp(data, status) {
    return new Response(JSON.stringify(data), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Zhiyan-Mode': 'pages-local' }
    });
  }

  function getHeader(headers, name) {
    if (!headers) return '';
    var lower = name.toLowerCase();
    if (typeof headers.get === 'function') {
      return headers.get(name) || headers.get(lower) || '';
    }
    var keys = Object.keys(headers);
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].toLowerCase() === lower) return headers[keys[i]] || '';
    }
    return '';
  }

  function extractToken(headers) {
    var xTok = getHeader(headers, 'X-Auth-Token');
    if (xTok) return String(xTok).trim();
    var auth = getHeader(headers, 'Authorization');
    if (auth && /^Bearer\s+/i.test(auth)) {
      return auth.replace(/^Bearer\s+/i, '').trim();
    }
    try {
      return (localStorage.getItem('la_tutor_token') || '').trim();
    } catch (e) {
      return '';
    }
  }

  function findUserByToken(db, headers) {
    var tok = extractToken(headers);
    if (!tok) return null;
    for (var i = 0; i < db.users.length; i++) {
      var u = db.users[i];
      if (Array.isArray(u.tokens) && u.tokens.indexOf(tok) >= 0) {
        return u;
      }
    }
    // 兼容本地已登录缓存但页面刚切入降级模式的情况
    try {
      var cached = JSON.parse(localStorage.getItem('la_tutor_user') || 'null');
      if (cached && cached.username && tok.indexOf('local_') === 0) {
        for (var j = 0; j < db.users.length; j++) {
          if (db.users[j].username === cached.username) return db.users[j];
        }
      }
    } catch (e) {}
    return null;
  }

  async function parseJsonBody(input, init) {
    var body = init && init.body !== undefined ? init.body : null;
    if (body == null && input instanceof Request) {
      try {
        body = await input.clone().text();
      } catch (e) {
        body = '';
      }
    }
    if (!body) return {};
    if (typeof body === 'string') {
      try { return JSON.parse(body); } catch (e) { return {}; }
    }
    if (typeof body === 'object' && !(body instanceof FormData)) {
      return body;
    }
    return {};
  }

  function ensureGamification(db, uid) {
    var key = String(uid);
    if (!db.gamification[key]) {
      db.gamification[key] = {
        points: 20,
        streak_days: 1,
        last_active_date: todayStr(),
        completed_tasks: [],
        badges: ['first_step'],
        today_points: 0,
        active_dates: [todayStr()]
      };
    }
    return db.gamification[key];
  }

  function ensureMastery(db, uid) {
    var key = String(uid);
    if (!db.mastery[key]) {
      var map = {};
      DEFAULT_KPS.forEach(function (item) {
        map[item.kp] = { kp: item.kp, mastery: 50.0, attempts: 0, correct: 0, forgetting: 1.0, last: null };
      });
      db.mastery[key] = map;
    }
    return db.mastery[key];
  }

  function buildGamificationPayload(g) {
    var pts = g.points || 0;
    var level = pts >= 600 ? 5 : pts >= 350 ? 4 : pts >= 180 ? 3 : pts >= 80 ? 2 : 1;
    var names = { 1: '线代萌新', 2: '矩阵探索者', 3: '空间架构师', 4: '特征大师', 5: '线性代数宗师' };
    var nextMap = { 1: 80, 2: 180, 3: 350, 4: 600, 5: 1000 };
    var prevMap = { 1: 0, 2: 80, 3: 180, 4: 350, 5: 600 };
    var hi = nextMap[level];
    var lo = prevMap[level];
    var pct = Math.min(100, Math.max(0, Math.round(((pts - lo) / Math.max(1, hi - lo)) * 100)));
    var activeDates = g.active_dates || [todayStr()];
    var weekStreak = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      weekStreak.push({ date: d, active: activeDates.indexOf(d) >= 0, today: d === todayStr() });
    }
    return {
      ok: true,
      points: pts,
      level: level,
      level_name: names[level],
      next_level_points: hi,
      level_progress_pct: pct,
      streak_days: g.streak_days || 1,
      last_active_date: g.last_active_date || todayStr(),
      completed_tasks: g.completed_tasks || [],
      badges: g.badges || [],
      badge_rules: [
        { id: 'first_step', name: '初识线代', desc: '完成账号登录，开启线性代数学习之旅' },
        { id: 'diligent', name: '勤学不辍', desc: '累计获得 80 学习积分' },
        { id: 'streak_3', name: '三日打卡', desc: '连续学习 3 天' }
      ],
      daily_goal: 30,
      today_points: g.today_points || 0,
      daily_done: (g.today_points || 0) >= 30,
      week_streak: weekStreak
    };
  }

  function computeMistakeStats(list) {
    var total = 0, pending = 0, eliminated = 0, archived = 0, weekNew = 0;
    var weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 19);
    (list || []).forEach(function (m) {
      if (m.deleted) return;
      total++;
      var st = m.status || 'active';
      if (st === 'eliminated') eliminated++;
      else if (st === 'archived') archived++;
      else pending++;
      if ((m.created || m.firstTime || '') >= weekAgo) weekNew++;
    });
    var base = pending + eliminated;
    var rate = base > 0 ? Math.round((eliminated / base) * 1000) / 10 : 0.0;
    return { ok: true, total: total, pending: pending, eliminated: eliminated, archived: archived, elimination_rate: rate, week_new: weekNew };
  }

  async function handleLocalApi(pathname, search, method, headers, input, init) {
    var db = loadDb();
    var m = (method || 'GET').toUpperCase();
    var params = new URLSearchParams(search || '');
    var body = (m === 'POST' || m === 'PUT' || m === 'DELETE' || m === 'PATCH')
      ? await parseJsonBody(input, init)
      : {};

    // ---------- 认证接口 ----------
    if (pathname === '/api/auth/register' && m === 'POST') {
      var nickname = String(body.nickname || '').trim();
      var password = String(body.password || '');
      if (nickname.length < 1 || nickname.length > 20) {
        return jsonResp({ detail: '昵称 1-20 个字符' }, 400);
      }
      if (password.length < 4) {
        return jsonResp({ detail: '密码至少 4 个字符' }, 400);
      }
      var dup = db.users.some(function (u) {
        return u.nickname === nickname || u.username === nickname;
      });
      if (dup) {
        return jsonResp({ detail: '昵称已被使用，请换一个昵称（若这是你的账号，请用用户名登录）' }, 400);
      }
      var username = 'la_' + randomHex(6);
      while (db.users.some(function (u) { return u.username === username; })) {
        username = 'la_' + randomHex(6);
      }
      var id = db.nextUserId++;
      var avatar = String(body.avatar || nickname[0].toUpperCase()).trim().slice(0, 2);
      var token = 'local_' + id + '_' + randomHex(16);
      var device = ['computer', 'mobile', 'tablet'].indexOf(body.device) >= 0 ? body.device : 'computer';
      var user = {
        id: id,
        username: username,
        nickname: nickname,
        avatar: avatar,
        password_hash: simpleHash(password),
        role: 'user',
        status: 'active',
        created: nowIso(),
        credits: 100,
        tokens: [token]
      };
      db.users.push(user);
      ensureGamification(db, id);
      ensureMastery(db, id);
      saveDb(db);
      return jsonResp({
        ok: true,
        id: user.id,
        username: user.username,
        nickname: user.nickname,
        avatar: user.avatar,
        token: token,
        role: user.role,
        status: user.status,
        device: device,
        local_mode: true
      });
    }

    if (pathname === '/api/auth/login' && m === 'POST') {
      var identifier = String(body.identifier || '').trim();
      var pw = String(body.password || '');
      var pwHash = simpleHash(pw);
      var found = null;
      for (var i = 0; i < db.users.length; i++) {
        var u = db.users[i];
        if (u.username === identifier || u.nickname === identifier) {
          if (u.password_hash === pwHash) {
            found = u;
            break;
          }
        }
      }
      if (!found) {
        return jsonResp({ detail: '用户名/昵称或密码错误' }, 401);
      }
      var tok = 'local_' + found.id + '_' + randomHex(16);
      found.tokens = (found.tokens || []).slice(-4);
      found.tokens.push(tok);
      ensureGamification(db, found.id);
      ensureMastery(db, found.id);
      saveDb(db);
      var dev = ['computer', 'mobile', 'tablet'].indexOf(body.device) >= 0 ? body.device : 'computer';
      return jsonResp({
        ok: true,
        id: found.id,
        username: found.username,
        nickname: found.nickname,
        avatar: found.avatar,
        token: tok,
        role: found.role || 'user',
        status: found.status || 'active',
        device: dev,
        local_mode: true
      });
    }

    if (pathname === '/api/auth/logout' && m === 'POST') {
      var curTok = extractToken(headers);
      var curU = findUserByToken(db, headers);
      if (curU && curTok) {
        curU.tokens = (curU.tokens || []).filter(function (t) { return t !== curTok; });
        saveDb(db);
      }
      return jsonResp({ ok: true });
    }

    if (pathname === '/api/auth/profile' && m === 'GET') {
      var pu = findUserByToken(db, headers);
      if (!pu) return jsonResp({ detail: '请先登录' }, 401);
      var uid = String(pu.id);
      var sessList = db.sessions[uid] || [];
      var qCount = 0;
      sessList.forEach(function (s) {
        (s.messages || []).forEach(function (msg) {
          if (msg.role === 'user') qCount++;
        });
      });
      var mMap = ensureMastery(db, pu.id);
      var pCount = 0;
      Object.keys(mMap).forEach(function (k) { pCount += (mMap[k].attempts || 0); });
      var mList = (db.mistakes[uid] || []).filter(function (x) { return !x.deleted; });
      return jsonResp({
        logged_in: true,
        id: pu.id,
        username: pu.username,
        nickname: pu.nickname || pu.username,
        avatar: pu.avatar || '',
        created: pu.created || '',
        role: pu.role || 'user',
        status: pu.status || 'active',
        total_questions: qCount,
        total_practiced: pCount,
        total_notes: mList.length,
        credits: pu.credits != null ? pu.credits : 100,
        credits_purchased: 0,
        credits_consumed: 0,
        local_mode: true
      });
    }

    if (pathname === '/api/auth/profile' && m === 'PUT') {
      var uUpd = findUserByToken(db, headers);
      if (!uUpd) return jsonResp({ detail: '请先登录' }, 401);
      if (body.nickname && String(body.nickname).trim()) {
        uUpd.nickname = String(body.nickname).trim().slice(0, 20);
      }
      if (body.avatar !== undefined) {
        uUpd.avatar = String(body.avatar || '').trim().slice(0, 200);
      }
      saveDb(db);
      return jsonResp({ ok: true, nickname: uUpd.nickname, avatar: uUpd.avatar });
    }

    if (pathname === '/api/auth/username' && m === 'PUT') {
      var uName = findUserByToken(db, headers);
      if (!uName) return jsonResp({ detail: '请先登录' }, 401);
      var nextUn = String(body.username || '').trim();
      if (!/^[a-zA-Z0-9_]{3,24}$/.test(nextUn)) {
        return jsonResp({ detail: '用户名需为 3-24 位字母、数字或下划线' }, 400);
      }
      var conflict = db.users.some(function (x) { return x.id !== uName.id && x.username === nextUn; });
      if (conflict) return jsonResp({ detail: '该用户名已被占用' }, 400);
      uName.username = nextUn;
      saveDb(db);
      return jsonResp({ ok: true, username: nextUn });
    }

    if (pathname === '/api/auth/change-password' && m === 'POST') {
      var uPwd = findUserByToken(db, headers);
      if (!uPwd) return jsonResp({ detail: '请先登录' }, 401);
      var newPwd = String(body.new_password || '').trim();
      if (newPwd.length < 6) return jsonResp({ detail: '新密码长度至少 6 位' }, 400);
      if (uPwd.password_hash !== simpleHash(body.old_password || '')) {
        return jsonResp({ detail: '原密码不正确' }, 400);
      }
      uPwd.password_hash = simpleHash(newPwd);
      uPwd.tokens = [];
      saveDb(db);
      return jsonResp({ ok: true, message: '密码修改成功，请重新登录' });
    }

    if (pathname === '/api/auth/account' && m === 'DELETE') {
      var uDel = findUserByToken(db, headers);
      if (!uDel) return jsonResp({ detail: '请先登录' }, 401);
      var delId = String(uDel.id);
      db.users = db.users.filter(function (x) { return x.id !== uDel.id; });
      delete db.mistakes[delId];
      delete db.mistakeDeleted[delId];
      delete db.favorites[delId];
      delete db.sessions[delId];
      delete db.mastery[delId];
      delete db.gamification[delId];
      saveDb(db);
      return jsonResp({ ok: true });
    }

    // ---------- 错题本 ----------
    if (pathname === '/api/mistakes/sync') {
      var uMs = findUserByToken(db, headers);
      if (!uMs) return jsonResp({ ok: true, mistakes: [], deleted: [], skipped: 0 });
      var msKey = String(uMs.id);
      db.mistakes[msKey] = db.mistakes[msKey] || [];
      db.mistakeDeleted[msKey] = db.mistakeDeleted[msKey] || [];
      if (m === 'POST') {
        var removed = Array.isArray(body.removed_ids) ? body.removed_ids.map(String) : [];
        removed.forEach(function (qid) {
          if (db.mistakeDeleted[msKey].indexOf(qid) < 0) db.mistakeDeleted[msKey].push(qid);
          db.mistakes[msKey].forEach(function (item) {
            if (String(item.qid || item.id) === qid) item.deleted = true;
          });
        });
        var incoming = Array.isArray(body.mistakes) ? body.mistakes : [];
        incoming.forEach(function (item) {
          if (!item || !item.id) return;
          var qid = String(item.id);
          db.mistakeDeleted[msKey] = db.mistakeDeleted[msKey].filter(function (x) { return x !== qid; });
          var existing = db.mistakes[msKey].find(function (x) { return String(x.qid || x.id) === qid; });
          if (existing) {
            existing.payload = JSON.stringify(item);
            existing.question = item.question || existing.question || '';
            existing.user_answer = item.userAnswer || existing.user_answer || '';
            existing.correct_answer = item.correctAnswer || existing.correct_answer || '';
            existing.knowledge_point = item.knowledgePoint || existing.knowledge_point || '线性代数综合';
            existing.chapter = item.chapter || existing.chapter || '第一章 行列式';
            existing.times = Math.max(Number(existing.times || 1), Number(item.times || 1));
            existing.last_time = String(item.lastTime || nowIso()).slice(0, 19);
            existing.deleted = false;
          } else {
            db.mistakes[msKey].unshift({
              id: db.nextMistakeId++,
              qid: qid,
              payload: JSON.stringify(item),
              question: item.question || '',
              user_answer: item.userAnswer || '',
              correct_answer: item.correctAnswer || '',
              knowledge_point: item.knowledgePoint || '线性代数综合',
              chapter: item.chapter || '第一章 行列式',
              times: Number(item.times || 1),
              status: 'active',
              created: String(item.firstTime || nowIso()).slice(0, 19),
              last_time: String(item.lastTime || nowIso()).slice(0, 19),
              deleted: false
            });
          }
        });
        saveDb(db);
      }
      var activePayloads = [];
      db.mistakes[msKey].forEach(function (x) {
        if (x.deleted) return;
        try {
          activePayloads.push(x.payload ? JSON.parse(x.payload) : x);
        } catch (e) {}
      });
      return jsonResp({ ok: true, mistakes: activePayloads, deleted: db.mistakeDeleted[msKey], skipped: 0 });
    }

    if (pathname === '/api/mistakes/stats' && m === 'GET') {
      var uSt = findUserByToken(db, headers);
      var stList = uSt ? (db.mistakes[String(uSt.id)] || []) : [];
      return jsonResp(computeMistakeStats(stList));
    }

    if (pathname === '/api/mistakes' && m === 'GET') {
      var uMl = findUserByToken(db, headers);
      var list = uMl ? (db.mistakes[String(uMl.id)] || []).filter(function (x) { return !x.deleted; }) : [];
      var statusF = params.get('status') || '';
      var chapterF = params.get('chapter') || '';
      var qF = (params.get('q') || '').trim().toLowerCase();
      if (statusF) list = list.filter(function (x) { return (x.status || 'active') === statusF; });
      if (chapterF) list = list.filter(function (x) { return x.chapter === chapterF; });
      if (qF) list = list.filter(function (x) {
        return (x.question || '').toLowerCase().indexOf(qF) >= 0 ||
               (x.knowledge_point || '').toLowerCase().indexOf(qF) >= 0;
      });
      return jsonResp({ mistakes: list });
    }

    if (pathname === '/api/mistakes' && m === 'POST') {
      var uMa = findUserByToken(db, headers);
      if (!uMa) return jsonResp({ detail: '请先登录后再收录错题' }, 401);
      var mk = String(uMa.id);
      db.mistakes[mk] = db.mistakes[mk] || [];
      var rec = {
        id: db.nextMistakeId++,
        qid: 'local_m_' + Date.now(),
        question: body.question || '',
        user_answer: body.user_answer || '',
        correct_answer: body.correct_answer || '',
        knowledge_point: body.knowledge_point || '线性代数综合',
        chapter: body.chapter || '第一章 行列式',
        status: 'active',
        times: 1,
        created: nowIso(),
        last_time: nowIso(),
        payload: '',
        deleted: false
      };
      db.mistakes[mk].unshift(rec);
      saveDb(db);
      return jsonResp({ ok: true, id: rec.id, knowledge_point: rec.knowledge_point, chapter: rec.chapter });
    }

    var mAction = pathname.match(/^\/api\/mistakes\/(\d+)(?:\/(archive|restore))?$/);
    if (mAction) {
      var uMx = findUserByToken(db, headers);
      if (!uMx) return jsonResp({ detail: '请先登录' }, 401);
      var targetId = Number(mAction[1]);
      var subAct = mAction[2] || '';
      var arr = db.mistakes[String(uMx.id)] || [];
      if (m === 'DELETE' && !subAct) {
        db.mistakes[String(uMx.id)] = arr.filter(function (x) { return Number(x.id) !== targetId; });
        saveDb(db);
        return jsonResp({ ok: true });
      }
      var item = arr.find(function (x) { return Number(x.id) === targetId; });
      if (!item) return jsonResp({ detail: '记录不存在' }, 404);
      if (subAct === 'archive') { item.status = 'archived'; saveDb(db); return jsonResp({ ok: true, status: 'archived' }); }
      if (subAct === 'restore') { item.status = 'active'; saveDb(db); return jsonResp({ ok: true, status: 'active' }); }
    }

    if (pathname === '/api/mistakes/analyze' || pathname === '/api/mistakes/weakness_path' || pathname === '/api/mistakes/recommend') {
      return jsonResp({ ok: true, weak_points: [], chapters: [], recommendations: [], chain: [], remediationOrder: [], hint: '当前为本地演示模式，多做几道题后将自动生成薄弱点分析' });
    }

    // ---------- 收藏 ----------
    if (pathname === '/api/favorites' && m === 'GET') {
      var uFl = findUserByToken(db, headers);
      var favs = uFl ? (db.favorites[String(uFl.id)] || []) : [];
      return jsonResp({ favorites: favs });
    }

    if (pathname === '/api/favorites' && m === 'POST') {
      var uFa = findUserByToken(db, headers);
      if (!uFa) return jsonResp({ detail: '请先登录后再收藏题目' }, 401);
      var fk = String(uFa.id);
      db.favorites[fk] = db.favorites[fk] || [];
      var fItem = {
        id: db.nextFavId++,
        question: body.question || '',
        answer: body.answer || '',
        note: body.note || '',
        created: nowIso()
      };
      db.favorites[fk].unshift(fItem);
      saveDb(db);
      return jsonResp({ ok: true, id: fItem.id });
    }

    var favDel = pathname.match(/^\/api\/favorites\/(\d+)$/);
    if (favDel && m === 'DELETE') {
      var uFd = findUserByToken(db, headers);
      if (!uFd) return jsonResp({ detail: '请先登录' }, 401);
      var fid = Number(favDel[1]);
      db.favorites[String(uFd.id)] = (db.favorites[String(uFd.id)] || []).filter(function (x) { return Number(x.id) !== fid; });
      saveDb(db);
      return jsonResp({ ok: true });
    }

    // ---------- 问答历史与会话 ----------
    if (pathname === '/api/history' && m === 'GET') {
      var uHl = findUserByToken(db, headers);
      var allSess = uHl ? (db.sessions[String(uHl.id)] || []) : [];
      var qh = (params.get('q') || '').trim().toLowerCase();
      var filtered = qh ? allSess.filter(function (s) {
        return (s.title || '').toLowerCase().indexOf(qh) >= 0;
      }) : allSess;
      var page = Math.max(1, Number(params.get('page') || 1));
      var pageSize = Math.max(1, Math.min(50, Number(params.get('page_size') || 10)));
      var start = (page - 1) * pageSize;
      var sliced = filtered.slice(start, start + pageSize).map(function (s) {
        var lastAi = '';
        for (var k = (s.messages || []).length - 1; k >= 0; k--) {
          if (s.messages[k].role === 'assistant') { lastAi = s.messages[k].content || ''; break; }
        }
        return {
          id: s.id,
          title: s.title,
          relate_knowledge: s.relate_knowledge || '',
          created: s.created,
          updated: s.updated,
          msg_count: (s.messages || []).length,
          preview: lastAi.replace(/\n/g, ' ').slice(0, 100)
        };
      });
      return jsonResp({
        ok: true,
        sessions: sliced,
        total: filtered.length,
        page: page,
        page_size: pageSize,
        pages: Math.ceil(filtered.length / pageSize)
      });
    }

    if (pathname === '/api/chat/session/new' && m === 'POST') {
      var uSn = findUserByToken(db, headers);
      var sid = 'sess_' + randomHex(8);
      if (uSn) {
        var sk = String(uSn.id);
        db.sessions[sk] = db.sessions[sk] || [];
        var ts = nowIso();
        var msgs = [];
        if (body.question) {
          msgs.push({ id: db.nextMsgId++, role: 'user', content: body.question, mode: body.mode || 'direct', citations: [], rag_used: false, ocr_used: false, image_url: '', created: ts });
        }
        if (body.answer) {
          msgs.push({ id: db.nextMsgId++, role: 'assistant', content: body.answer, mode: body.mode || 'direct', citations: body.citations || [], rag_used: !!body.rag_used, ocr_used: false, image_url: '', created: ts });
        }
        db.sessions[sk].unshift({
          id: sid,
          title: String(body.title || body.question || '新对话').slice(0, 40),
          relate_knowledge: body.relate_knowledge || '',
          created: ts,
          updated: ts,
          messages: msgs
        });
        saveDb(db);
      }
      return jsonResp({ ok: true, session_id: sid, id: sid });
    }

    var sessApp = pathname.match(/^\/api\/chat\/session\/([^/]+)\/append$/);
    if (sessApp && m === 'POST') {
      var uSa = findUserByToken(db, headers);
      if (uSa) {
        var targetSid = decodeURIComponent(sessApp[1]);
        var sObj = (db.sessions[String(uSa.id)] || []).find(function (x) { return x.id === targetSid; });
        if (sObj) {
          var ts2 = nowIso();
          if (body.question) sObj.messages.push({ id: db.nextMsgId++, role: 'user', content: body.question, mode: body.mode || 'direct', citations: [], rag_used: false, ocr_used: false, image_url: '', created: ts2 });
          if (body.answer) sObj.messages.push({ id: db.nextMsgId++, role: 'assistant', content: body.answer, mode: body.mode || 'direct', citations: body.citations || [], rag_used: !!body.rag_used, ocr_used: false, image_url: '', created: ts2 });
          sObj.updated = ts2;
          saveDb(db);
        }
      }
      return jsonResp({ ok: true });
    }

    var sessDet = pathname.match(/^\/api\/history\/session\/([^/]+)$/);
    if (sessDet) {
      var uSd = findUserByToken(db, headers);
      var targetId2 = decodeURIComponent(sessDet[1]);
      var sList = uSd ? (db.sessions[String(uSd.id)] || []) : [];
      if (m === 'DELETE') {
        if (uSd) {
          db.sessions[String(uSd.id)] = sList.filter(function (x) { return x.id !== targetId2; });
          saveDb(db);
        }
        return jsonResp({ ok: true });
      }
      var foundS = sList.find(function (x) { return x.id === targetId2; });
      if (!foundS) return jsonResp({ detail: '会话不存在' }, 404);
      return jsonResp({
        ok: true,
        session: { id: foundS.id, title: foundS.title, relate_knowledge: foundS.relate_knowledge || '', created: foundS.created, updated: foundS.updated },
        messages: foundS.messages || []
      });
    }

    if (pathname === '/api/history/save' && m === 'POST') {
      return jsonResp({ ok: true });
    }

    // ---------- 学习画像 / 掌握度 / 闯关 / 复习 ----------
    if (pathname === '/api/student/profile' && m === 'GET') {
      var uSp = findUserByToken(db, headers);
      var spMap = uSp ? ensureMastery(db, uSp.id) : {};
      var vals = Object.keys(spMap).map(function (k) { return spMap[k].mastery; });
      var avg = vals.length ? Math.round((vals.reduce(function (a, b) { return a + b; }, 0) / vals.length) * 10) / 10 : 50.0;
      return jsonResp({
        user_id: uSp ? uSp.id : 0,
        learning_style: { visual: 0.3, reading: 0.25, practice: 0.3, theory: 0.15 },
        cognitive_level: { memory: 60, understand: 55, apply: 50, analyze: 45 },
        interest_vector: { 行列式: 0.6, 矩阵: 0.7, 方程组: 0.6, 向量组: 0.5, 特征值: 0.5 },
        study_rhythm: { avg_session_min: 15, preferred_period: 'evening' },
        confidence_score: 65,
        overall_mastery: avg,
        emotion_trend: [],
        updated: nowIso()
      });
    }

    if (pathname === '/api/student/mastery' && m === 'GET') {
      var uSm = findUserByToken(db, headers);
      var mMap2 = uSm ? ensureMastery(db, uSm.id) : {};
      var kpToCh = {};
      DEFAULT_KPS.forEach(function (item) { kpToCh[item.kp] = item.chapter; });
      var kpsArr = Object.keys(mMap2).length
        ? Object.keys(mMap2).map(function (k) { return mMap2[k]; })
        : DEFAULT_KPS.map(function (item) { return { kp: item.kp, mastery: 50.0, attempts: 0, correct: 0, forgetting: 1.0, last: null }; });
      return jsonResp({ mastery: kpsArr, chapters: DEFAULT_CHAPTERS, kp_to_chapter: kpToCh });
    }

    if (pathname === '/api/student/record_question' && m === 'POST') {
      var uRq = findUserByToken(db, headers);
      if (uRq) {
        var rMap = ensureMastery(db, uRq.id);
        var kpName = (Array.isArray(body.knowledge_points) && body.knowledge_points[0]) || body.knowledge_point || '矩阵乘法与逆矩阵';
        if (!rMap[kpName]) rMap[kpName] = { kp: kpName, mastery: 50.0, attempts: 0, correct: 0, forgetting: 1.0, last: null };
        rMap[kpName].attempts += 1;
        if (body.is_correct !== false) {
          rMap[kpName].correct += 1;
          rMap[kpName].mastery = Math.min(100, Math.round((rMap[kpName].mastery + 4) * 10) / 10);
        } else {
          rMap[kpName].mastery = Math.max(10, Math.round((rMap[kpName].mastery - 5) * 10) / 10);
        }
        rMap[kpName].last = nowIso();
        saveDb(db);
        return jsonResp({ ok: true, recorded: 1, updated: [{ kp: kpName, mastery: rMap[kpName].mastery }] });
      }
      return jsonResp({ ok: true, recorded: 0, updated: [] });
    }

    if (pathname === '/api/student/complete_exercise' && m === 'POST') {
      var uCe = findUserByToken(db, headers);
      if (uCe) {
        var gCe = ensureGamification(db, uCe.id);
        gCe.points += 10;
        gCe.today_points += 10;
        saveDb(db);
      }
      return jsonResp({ ok: true, mastery: [], gamification: uCe ? buildGamificationPayload(ensureGamification(db, uCe.id)) : null });
    }

    if (pathname === '/api/student/gamification' && m === 'GET') {
      var uGm = findUserByToken(db, headers);
      var g = uGm ? ensureGamification(db, uGm.id) : { points: 0, streak_days: 0, completed_tasks: [], badges: [], today_points: 0, active_dates: [] };
      return jsonResp(buildGamificationPayload(g));
    }

    if (pathname === '/api/student/task_done' && m === 'POST') {
      var uTd = findUserByToken(db, headers);
      if (!uTd) return jsonResp({ ok: true });
      var gTd = ensureGamification(db, uTd.id);
      var taskId = String(body.task_id || body.task || 'daily_task');
      if (gTd.completed_tasks.indexOf(taskId) < 0) {
        gTd.completed_tasks.push(taskId);
        gTd.points += 10;
        gTd.today_points += 10;
        saveDb(db);
      }
      return jsonResp({ ok: true, gamification: buildGamificationPayload(gTd) });
    }

    if (pathname === '/api/student/mentor_tip' && m === 'GET') {
      return jsonResp({
        ok: true,
        tip: '当前运行在 GitHub Pages 本地体验模式：你可以正常注册登录、刷题、使用矩阵计算器与 2D/3D 几何可视化；若需完整云端大模型问答，可部署后端并在 config.js 中配置 API_BASE。',
        source: 'local'
      });
    }

    if (pathname === '/api/student/path' && m === 'GET') {
      var uPa = findUserByToken(db, headers);
      var pMap = uPa ? ensureMastery(db, uPa.id) : {};
      var pathItems = DEFAULT_KPS.map(function (item, idx) {
        var st = pMap[item.kp] || { mastery: 50.0, attempts: 0 };
        return { kp: item.kp, chapter: item.chapter, mastery: st.mastery, priority: 10 - idx, status: st.mastery >= 60 ? 'mastered' : 'learning' };
      });
      return jsonResp({ path: pathItems, suggestion: '建议结合刷题练习与几何可视化巩固薄弱知识点', style: 'practice', total_mastered: pathItems.filter(function (x) { return x.mastery >= 60; }).length });
    }

    if (pathname === '/api/student/weak_exercises' && m === 'GET') {
      return jsonResp({ ok: true, weak_points: [] });
    }

    if (pathname === '/api/student/track' && m === 'POST') {
      return jsonResp({ status: 'tracked', user_id: 0 });
    }

    if (pathname === '/api/review/summary' && m === 'GET') {
      return jsonResp({ ok: true, due_today: 0, streak_days: 1 });
    }

    if (pathname === '/api/review/today' && m === 'GET') {
      return jsonResp({ ok: true, today_queue: [], today_total: 0, today_done: 0, streak_days: 1, avg_accuracy_7d: 0 });
    }

    if (pathname === '/api/review/schedule' && m === 'GET') {
      return jsonResp({ ok: true, schedule: [], count: 0 });
    }

    // ---------- 问答与计算引擎（触发前端内置 ChatEngine 降级） ----------
    if (pathname === '/api/ask/stream' || pathname === '/api/ask') {
      return jsonResp({ detail: '当前为 GitHub Pages 静态演示模式，已自动切换本地知识引擎解答' }, 503);
    }

    if (pathname === '/api/vision/status' && m === 'GET') {
      return jsonResp({ available: false, provider: 'offline', ocr: false, detail: '静态演示模式暂未接入云端视觉后端' });
    }

    // ---------- SSE / 社交 / 积分 / 杂项 ----------
    if (pathname === '/api/events' && m === 'GET') {
      return new Response('event: connected\ndata: {"type":"connected","mode":"pages-local"}\n\n', {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream; charset=utf-8' }
      });
    }

    if (pathname === '/api/messages/unread' && m === 'GET') {
      return jsonResp({ ok: true, unread: 0, count: 0, total: 0 });
    }

    if (pathname === '/api/friends' && m === 'GET') {
      return jsonResp({ ok: true, friends: [] });
    }

    if (pathname === '/api/friends/requests' && m === 'GET') {
      return jsonResp({ ok: true, requests: [], incoming: [], outgoing: [] });
    }

    if (pathname === '/api/groups' && m === 'GET') {
      return jsonResp({ ok: true, groups: [] });
    }

    if (pathname === '/api/moments' && m === 'GET') {
      return jsonResp({ ok: true, moments: [] });
    }

    if (pathname === '/api/credits/balance' && m === 'GET') {
      return jsonResp({ ok: true, balance: 100, total_purchased: 0, total_consumed: 0 });
    }

    if (pathname === '/api/feedback' && m === 'POST') {
      return jsonResp({ ok: true });
    }

    if (pathname === '/api/version' && m === 'GET') {
      return jsonResp({ version: '2.1.0-pages-local', mode: 'pages-local' });
    }

    return jsonResp({ ok: false, detail: '当前为 GitHub Pages 本地体验模式，该功能需要连接公网 Python 后端服务' }, 503);
  }

  function resolveApiRequest(input, init) {
    var base = ((window.APP_CONFIG && window.APP_CONFIG.API_BASE) || '').replace(/\/+$/, '');
    var rawUrl = typeof input === 'string' ? input : (input && input.url ? input.url : '');
    if (!rawUrl) return null;

    var pathname = '';
    var search = '';
    if (rawUrl.indexOf('/api/') === 0) {
      var qIdx = rawUrl.indexOf('?');
      pathname = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;
      search = qIdx >= 0 ? rawUrl.slice(qIdx) : '';
    } else if (base && rawUrl.indexOf(base + '/api/') === 0) {
      var tail = rawUrl.slice(base.length);
      var qIdx2 = tail.indexOf('?');
      pathname = qIdx2 >= 0 ? tail.slice(0, qIdx2) : tail;
      search = qIdx2 >= 0 ? tail.slice(qIdx2) : '';
    } else {
      try {
        var u = new URL(rawUrl, location.href);
        if (u.origin === location.origin && u.pathname.indexOf('/api/') === 0) {
          pathname = u.pathname;
          search = u.search;
        }
      } catch (e) {}
    }

    if (!pathname) return null;
    var method = (init && init.method) || (input instanceof Request ? input.method : 'GET');
    var headers = (init && init.headers) || (input instanceof Request ? input.headers : {});
    return { base: base, pathname: pathname, search: search, method: method, headers: headers };
  }

  window.fetch = function (input, init) {
    var info = resolveApiRequest(input, init);
    if (!info) {
      return origFetch(input, init);
    }

    // 未配置远程后端（或已确认远程后端离线）→ 直接走本地降级模式，避免等待网络超时
    if (!info.base || window.APP_CONFIG.OFFLINE_FALLBACK_ACTIVE) {
      window.APP_CONFIG.OFFLINE_FALLBACK_ACTIVE = true;
      return handleLocalApi(info.pathname, info.search, info.method, info.headers, input, init);
    }

    // 已配置远程后端 → 优先转发到远程后端，仅在网络不可达（Failed to fetch）时自动降级本地
    var remoteUrl = info.base + info.pathname + info.search;
    var remoteInput = input instanceof Request ? new Request(remoteUrl, input) : remoteUrl;
    return origFetch(remoteInput, init).catch(function (err) {
      if (window.APP_CONFIG && window.APP_CONFIG.LOCAL_FALLBACK) {
        console.warn('[pages-shim] 远程后端不可达，已自动切换本地降级模式:', remoteUrl, err && err.message);
        window.APP_CONFIG.OFFLINE_FALLBACK_ACTIVE = true;
        return handleLocalApi(info.pathname, info.search, info.method, info.headers, input, init);
      }
      throw err;
    });
  };
})();
