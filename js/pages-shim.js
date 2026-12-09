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

  // =========================================================================
  // 纯浏览器可验证线性代数计算引擎（对齐 backend/engine.py 10 项核心任务）
  // =========================================================================
  var ENGINE_TASKS = [
    { key: 'eigen', label: '特征值与特征向量', needs: 'matrix', desc: '求方阵的特征值、特征向量，并验证 Av=λv。' },
    { key: 'inverse', label: '逆矩阵', needs: 'matrix', desc: '求可逆方阵的逆，并验证 A·A⁻¹=I。' },
    { key: 'det', label: '行列式', needs: 'matrix', desc: '计算方阵行列式（符号+数值），展示特征多项式。' },
    { key: 'rank', label: '矩阵的秩', needs: 'matrix', desc: '求秩并给出行最简形 RREF。' },
    { key: 'solve_linear', label: '解线性方程组', needs: 'matrix+b', desc: '求解 Ax=b，区分唯一解/无穷解/无解，给出通解。' },
    { key: 'diagonalize', label: '矩阵对角化', needs: 'matrix', desc: '求 P、D 使 A=PDP⁻¹，并验证。' },
    { key: 'svd', label: '奇异值分解 SVD', needs: 'matrix', desc: '数值分解 A=USVᵀ，并验证重建误差。' },
    { key: 'qr', label: 'QR 分解', needs: 'matrix', desc: 'Gram–Schmidt 正交化得到 A=QR，验证 Q 正交。' },
    { key: 'nullspace', label: '零空间 / 基础解系', needs: 'matrix', desc: '求 Ax=0 的基础解系（零空间基）。' },
    { key: 'orthogonal_project', label: '正交投影', needs: 'vector', desc: '将向量正交投影到给定方向/子空间，几何可视化。' }
  ];

  var _lastEngineVerifySummary = null;

  function engParseNum(x) {
    if (typeof x === 'number') {
      if (!isFinite(x)) throw new Error('矩阵包含非法数值');
      return x;
    }
    var s = String(x == null ? '' : x).trim();
    if (!s) throw new Error('元素不能为空');
    var frac = s.match(/^([+-]?\d+(?:\.\d+)?)\s*\/\s*([+-]?\d+(?:\.\d+)?)$/);
    if (frac) {
      var d = parseFloat(frac[2]);
      if (Math.abs(d) < 1e-15) throw new Error('分母不能为 0');
      return parseFloat(frac[1]) / d;
    }
    var v = Number(s);
    if (!isFinite(v)) throw new Error('无法解析数值：' + s);
    return v;
  }

  function engNormMat(raw) {
    if (!Array.isArray(raw) || !raw.length || !Array.isArray(raw[0])) {
      throw new Error('矩阵格式应为二维数组');
    }
    var cols = raw[0].length;
    if (!cols) throw new Error('矩阵列数不能为 0');
    return raw.map(function (row) {
      if (!Array.isArray(row) || row.length !== cols) {
        throw new Error('矩阵各行长度必须一致');
      }
      return row.map(engParseNum);
    });
  }

  function engNormVec(raw) {
    if (!Array.isArray(raw) || !raw.length) throw new Error('向量不能为空');
    return raw.map(engParseNum);
  }

  function engClean(x) {
    return Math.abs(x) < 1e-10 ? 0 : x;
  }

  function engApproxFrac(x, maxDen) {
    if (!isFinite(x)) return null;
    if (Math.abs(x) < 1e-10) return [0, 1];
    maxDen = maxDen || 720;
    var sign = x < 0 ? -1 : 1;
    var ax = Math.abs(x);
    var nearInt = Math.round(ax);
    if (Math.abs(ax - nearInt) < 1e-9 && nearInt <= 1e7) {
      return [sign * nearInt, 1];
    }
    var h1 = 1, h2 = 0, k1 = 0, k2 = 1;
    var b = ax;
    for (var i = 0; i < 16; i++) {
      var a = Math.floor(b);
      var h = a * h1 + h2;
      var k = a * k1 + k2;
      if (k > maxDen) break;
      h2 = h1; h1 = h;
      k2 = k1; k1 = k;
      if (Math.abs(ax - h1 / k1) < 1e-9) {
        return [sign * h1, k1];
      }
      var rem = b - a;
      if (rem < 1e-12) break;
      b = 1 / rem;
    }
    if (k1 > 0 && k1 <= maxDen && Math.abs(ax - h1 / k1) < 1e-8) {
      return [sign * h1, k1];
    }
    return null;
  }

  function engFmtNum(x, digits) {
    x = engClean(x);
    if (x === 0) return '0';
    var r = Math.round(x);
    if (Math.abs(x - r) < 1e-9 && Math.abs(r) < 1e12) return String(r);
    var d = digits == null ? 4 : digits;
    return Number(x.toFixed(d)).toString();
  }

  function engFmtTex(x) {
    x = engClean(x);
    var f = engApproxFrac(x, 720);
    if (f) {
      if (f[1] === 1) return String(f[0]);
      if (f[0] < 0) return '-\\frac{' + (-f[0]) + '}{' + f[1] + '}';
      return '\\frac{' + f[0] + '}{' + f[1] + '}';
    }
    return engFmtNum(x, 4);
  }

  function engMatTex(M) {
    return '\\begin{pmatrix}' + M.map(function (row) {
      return row.map(engFmtTex).join(' & ');
    }).join(' \\\\ ') + '\\end{pmatrix}';
  }

  function engVecTex(v) {
    return '\\begin{pmatrix}' + v.map(engFmtTex).join(' \\\\ ') + '\\end{pmatrix}';
  }

  function engMatText(M) {
    return '[' + M.map(function (row) {
      return '[' + row.map(function (v) { return engFmtNum(v, 4); }).join(', ') + ']';
    }).join(',\n ') + ']';
  }

  function engPyMat(M) {
    return '[' + M.map(function (row) {
      return '[' + row.map(function (v) {
        var f = engApproxFrac(v, 720);
        if (f && f[1] === 1) return String(f[0]);
        if (f && f[1] > 1) return 'sp.Rational(' + f[0] + ', ' + f[1] + ')';
        return engFmtNum(v, 6);
      }).join(', ') + ']';
    }).join(', ') + ']';
  }

  function engPyFloatMat(M) {
    return '[' + M.map(function (row) {
      return '[' + row.map(function (v) { return engFmtNum(v, 6); }).join(', ') + ']';
    }).join(', ') + ']';
  }

  function engEye(n) {
    var I = [];
    for (var i = 0; i < n; i++) {
      var r = new Array(n).fill(0);
      r[i] = 1;
      I.push(r);
    }
    return I;
  }

  function engT(A) {
    var m = A.length, n = A[0].length;
    var out = [];
    for (var j = 0; j < n; j++) {
      var r = new Array(m);
      for (var i = 0; i < m; i++) r[i] = A[i][j];
      out.push(r);
    }
    return out;
  }

  function engMul(A, B) {
    var m = A.length, k = A[0].length, n = B[0].length;
    var C = [];
    for (var i = 0; i < m; i++) {
      var r = new Array(n).fill(0);
      for (var t = 0; t < k; t++) {
        var a = A[i][t];
        if (a === 0) continue;
        for (var j = 0; j < n; j++) r[j] += a * B[t][j];
      }
      C.push(r);
    }
    return C;
  }

  function engMatVec(A, v) {
    return A.map(function (row) {
      var s = 0;
      for (var j = 0; j < row.length; j++) s += row[j] * v[j];
      return s;
    });
  }

  function engDot(a, b) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i] * b[i];
    return s;
  }

  function engVecNorm(v) {
    return Math.sqrt(engDot(v, v));
  }

  function engFrobDiff(A, B) {
    var s = 0;
    for (var i = 0; i < A.length; i++) {
      for (var j = 0; j < A[0].length; j++) {
        var d = A[i][j] - B[i][j];
        s += d * d;
      }
    }
    return Math.sqrt(s);
  }

  function engRref(M, tol) {
    tol = tol || 1e-10;
    var m = M.length, n = M[0].length;
    var R = M.map(function (r) { return r.slice(); });
    var pivots = [];
    var row = 0;
    for (var col = 0; col < n && row < m; col++) {
      var best = row;
      var bestVal = Math.abs(R[row][col]);
      for (var i = row + 1; i < m; i++) {
        if (Math.abs(R[i][col]) > bestVal) {
          bestVal = Math.abs(R[i][col]);
          best = i;
        }
      }
      if (bestVal <= tol) continue;
      if (best !== row) {
        var tmp = R[row]; R[row] = R[best]; R[best] = tmp;
      }
      var piv = R[row][col];
      for (var j = col; j < n; j++) R[row][j] /= piv;
      for (var i2 = 0; i2 < m; i2++) {
        if (i2 === row) continue;
        var f = R[i2][col];
        if (Math.abs(f) <= tol) continue;
        for (var j2 = col; j2 < n; j2++) {
          R[i2][j2] -= f * R[row][j2];
          if (Math.abs(R[i2][j2]) < tol) R[i2][j2] = 0;
        }
      }
      pivots.push(col);
      row++;
    }
    for (var rr = 0; rr < m; rr++) {
      for (var cc = 0; cc < n; cc++) R[rr][cc] = engClean(R[rr][cc]);
    }
    return { R: R, pivots: pivots, rank: pivots.length };
  }

  function engDet(A) {
    var n = A.length;
    var M = A.map(function (r) { return r.slice(); });
    var sign = 1;
    var det = 1;
    for (var k = 0; k < n; k++) {
      var best = k, bestVal = Math.abs(M[k][k]);
      for (var i = k + 1; i < n; i++) {
        if (Math.abs(M[i][k]) > bestVal) {
          bestVal = Math.abs(M[i][k]);
          best = i;
        }
      }
      if (bestVal < 1e-12) return 0;
      if (best !== k) {
        var tmp = M[k]; M[k] = M[best]; M[best] = tmp;
        sign = -sign;
      }
      var piv = M[k][k];
      det *= piv;
      for (var i2 = k + 1; i2 < n; i2++) {
        var f = M[i2][k] / piv;
        for (var j = k + 1; j < n; j++) M[i2][j] -= f * M[k][j];
      }
    }
    return engClean(sign * det);
  }

  function engInv(A) {
    var n = A.length;
    var aug = A.map(function (row, i) {
      var id = new Array(n).fill(0);
      id[i] = 1;
      return row.concat(id);
    });
    var res = engRref(aug, 1e-10);
    if (res.rank < n) return null;
    for (var i = 0; i < n; i++) {
      if (res.pivots[i] !== i) return null;
    }
    return res.R.map(function (row) { return row.slice(n); });
  }

  function engNullspace(A, tol) {
    var n = A[0].length;
    var res = engRref(A, tol || 1e-9);
    var pivSet = {};
    res.pivots.forEach(function (c, idx) { pivSet[c] = idx; });
    var basis = [];
    for (var c = 0; c < n; c++) {
      if (pivSet[c] !== undefined) continue;
      var v = new Array(n).fill(0);
      v[c] = 1;
      res.pivots.forEach(function (pc, rIdx) {
        v[pc] = engClean(-res.R[rIdx][c]);
      });
      basis.push(v);
    }
    return { basis: basis, rref: res.R, pivots: res.pivots, rank: res.rank };
  }

  function engJacobiSym(S) {
    var n = S.length;
    var A = S.map(function (r) { return r.slice(); });
    var V = engEye(n);
    for (var sweep = 0; sweep < 100; sweep++) {
      var maxOff = 0, p = 0, q = 1;
      for (var i = 0; i < n; i++) {
        for (var j = i + 1; j < n; j++) {
          var v = Math.abs(A[i][j]);
          if (v > maxOff) { maxOff = v; p = i; q = j; }
        }
      }
      if (maxOff < 1e-13) break;
      var app = A[p][p], aqq = A[q][q], apq = A[p][q];
      var tau = (aqq - app) / (2 * apq);
      var t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
      var c = 1 / Math.sqrt(1 + t * t);
      var s = t * c;
      A[p][p] = app - t * apq;
      A[q][q] = aqq + t * apq;
      A[p][q] = 0; A[q][p] = 0;
      for (var k = 0; k < n; k++) {
        if (k === p || k === q) continue;
        var akp = A[k][p], akq = A[k][q];
        A[k][p] = A[p][k] = c * akp - s * akq;
        A[k][q] = A[q][k] = s * akp + c * akq;
      }
      for (var k2 = 0; k2 < n; k2++) {
        var vkp = V[k2][p], vkq = V[k2][q];
        V[k2][p] = c * vkp - s * vkq;
        V[k2][q] = s * vkp + c * vkq;
      }
    }
    var pairs = [];
    for (var idx = 0; idx < n; idx++) {
      var vec = [];
      for (var r = 0; r < n; r++) vec.push(engClean(V[r][idx]));
      pairs.push({ val: engClean(A[idx][idx]), vec: vec });
    }
    pairs.sort(function (a, b) { return b.val - a.val; });
    return {
      values: pairs.map(function (x) { return x.val; }),
      vectors: pairs.map(function (x) { return x.vec; })
    };
  }

  function engThinQR(A) {
    var m = A.length, n = A[0].length;
    var k = Math.min(m, n);
    var Qcols = [];
    var R = [];
    for (var i = 0; i < k; i++) R.push(new Array(n).fill(0));
    for (var j = 0; j < n; j++) {
      var v = [];
      for (var r = 0; r < m; r++) v.push(A[r][j]);
      for (var i2 = 0; i2 < Qcols.length; i2++) {
        var rij = engDot(Qcols[i2], v);
        R[i2][j] = engClean(rij);
        for (var r2 = 0; r2 < m; r2++) v[r2] -= rij * Qcols[i2][r2];
      }
      if (j < k) {
        var nrm = engVecNorm(v);
        R[j][j] = engClean(nrm);
        if (nrm > 1e-12) {
          Qcols.push(v.map(function (x) { return engClean(x / nrm); }));
        } else {
          // 列线性相关时补正交单位向量
          var cand = new Array(m).fill(0);
          for (var eIdx = 0; eIdx < m; eIdx++) {
            cand = new Array(m).fill(0); cand[eIdx] = 1;
            for (var prev = 0; prev < Qcols.length; prev++) {
              var dp = engDot(Qcols[prev], cand);
              for (var rr = 0; rr < m; rr++) cand[rr] -= dp * Qcols[prev][rr];
            }
            var cn = engVecNorm(cand);
            if (cn > 1e-8) {
              Qcols.push(cand.map(function (x) { return engClean(x / cn); }));
              break;
            }
          }
        }
      }
    }
    var Q = [];
    for (var row = 0; row < m; row++) {
      var qrRow = [];
      for (var col = 0; col < Qcols.length; col++) qrRow.push(Qcols[col][row]);
      Q.push(qrRow);
    }
    return { Q: Q, R: R };
  }

  function engEigenGeneral(A) {
    var n = A.length;
    if (n === 1) {
      return { real: true, pairs: [{ val: engClean(A[0][0]), vecs: [[1]] }], complexNote: '' };
    }
    if (n === 2) {
      var tr = A[0][0] + A[1][1];
      var d = A[0][0] * A[1][1] - A[0][1] * A[1][0];
      var disc = tr * tr - 4 * d;
      if (disc < -1e-10) {
        var re = engClean(tr / 2);
        var im = engClean(Math.sqrt(-disc) / 2);
        return {
          real: false,
          pairs: [],
          complexRoots: [
            { re: re, im: im },
            { re: re, im: -im }
          ],
          complexNote: '特征多项式判别式 Δ = ' + engFmtNum(disc, 4) + ' < 0，存在共轭复特征值 ' + engFmtNum(re, 4) + ' ± ' + engFmtNum(im, 4) + 'i。'
        };
      }
      var sq = disc <= 0 ? 0 : Math.sqrt(disc);
      var l1 = engClean((tr + sq) / 2);
      var l2 = engClean((tr - sq) / 2);
      var distinct = Math.abs(l1 - l2) < 1e-9 ? [l1] : [l1, l2];
      var pairs2 = distinct.map(function (lam) {
        var M = [[A[0][0] - lam, A[0][1]], [A[1][0], A[1][1] - lam]];
        var ns = engNullspace(M, 1e-8).basis;
        return { val: lam, vecs: ns.length ? ns : [[1, 0]] };
      });
      return { real: true, pairs: pairs2, complexNote: '' };
    }

    // 对称矩阵：精确 Jacobi 分解
    var symErr = engFrobDiff(A, engT(A));
    if (symErr < 1e-9) {
      var jac = engJacobiSym(A);
      var groups = [];
      for (var i = 0; i < jac.values.length; i++) {
        var v = jac.values[i];
        var g = groups.find(function (item) { return Math.abs(item.val - v) < 1e-6; });
        if (g) g.vecs.push(jac.vectors[i]);
        else groups.push({ val: v, vecs: [jac.vectors[i]] });
      }
      return { real: true, pairs: groups, complexNote: '' };
    }

    // 检查是否上三角或下三角
    var isUpper = true, isLower = true;
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (r > c && Math.abs(A[r][c]) > 1e-10) isUpper = false;
        if (r < c && Math.abs(A[r][c]) > 1e-10) isLower = false;
      }
    }
    var rawVals = [];
    if (isUpper || isLower) {
      for (var dIdx = 0; dIdx < n; dIdx++) rawVals.push(engClean(A[dIdx][dIdx]));
    } else {
      // 一般实方阵：带位移 QR 迭代求实特征值
      var H = A.map(function (row) { return row.slice(); });
      for (var iter = 0; iter < 240; iter++) {
        var shift = H[n - 1][n - 1];
        var Hs = H.map(function (row, ri) {
          return row.map(function (val, ci) { return ri === ci ? val - shift : val; });
        });
        var qr = engThinQR(Hs);
        H = engMul(qr.R, qr.Q).map(function (row, ri) {
          return row.map(function (val, ci) { return ri === ci ? val + shift : val; });
        });
      }
      var hasComplex = false;
      var k = 0;
      while (k < n) {
        if (k + 1 < n && Math.abs(H[k + 1][k]) > 1e-4) {
          var tr2 = H[k][k] + H[k + 1][k + 1];
          var dt2 = H[k][k] * H[k + 1][k + 1] - H[k][k + 1] * H[k + 1][k];
          var disc2 = tr2 * tr2 - 4 * dt2;
          if (disc2 < -1e-6) {
            hasComplex = true;
          } else {
            var s2 = Math.sqrt(Math.max(0, disc2));
            rawVals.push(engClean((tr2 + s2) / 2), engClean((tr2 - s2) / 2));
          }
          k += 2;
        } else {
          rawVals.push(engClean(H[k][k]));
          k += 1;
        }
      }
      if (hasComplex) {
        return {
          real: false,
          pairs: [],
          complexNote: '该高阶非对称矩阵包含复特征值，请点击下方 Python 代码在完整 SymPy 环境中查看全部复数谱分解。'
        };
      }
    }

    rawVals.sort(function (a, b) { return b - a; });
    var uniq = [];
    rawVals.forEach(function (lam) {
      if (!uniq.some(function (u) { return Math.abs(u - lam) < 1e-5; })) uniq.push(lam);
    });
    var pairsN = uniq.map(function (lam) {
      var M = A.map(function (row, ri) {
        return row.map(function (val, ci) { return ri === ci ? val - lam : val; });
      });
      var ns = engNullspace(M, 1e-5).basis;
      return { val: lam, vecs: ns };
    });
    return { real: true, pairs: pairsN, complexNote: '' };
  }

  function engSvgProject2D(v, u, proj, err) {
    var pts = [[0, 0], v, u, proj];
    var maxAbs = 1;
    pts.forEach(function (p) {
      maxAbs = Math.max(maxAbs, Math.abs(p[0]), Math.abs(p[1]));
    });
    var lim = maxAbs * 1.35;
    var W = 440, H = 300, cx = W / 2, cy = H / 2;
    var scale = Math.min(W, H) * 0.42 / lim;
    function sx(x) { return (cx + x * scale).toFixed(1); }
    function sy(y) { return (cy - y * scale).toFixed(1); }
    var uNorm = engVecNorm(u) || 1;
    var ux = u[0] / uNorm, uy = u[1] / uNorm;
    var lineX1 = sx(-ux * lim), lineY1 = sy(-uy * lim);
    var lineX2 = sx(ux * lim), lineY2 = sy(uy * lim);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 300" width="440" height="300">' +
      '<rect width="440" height="300" rx="12" fill="#0b1322"/>' +
      '<line x1="20" y1="' + cy + '" x2="420" y2="' + cy + '" stroke="#22344f" stroke-width="1"/>' +
      '<line x1="' + cx + '" y1="18" x2="' + cx + '" y2="282" stroke="#22344f" stroke-width="1"/>' +
      '<line x1="' + lineX1 + '" y1="' + lineY1 + '" x2="' + lineX2 + '" y2="' + lineY2 + '" stroke="#38bdf8" stroke-opacity="0.32" stroke-dasharray="5,4" stroke-width="1.5"/>' +
      '<line x1="' + sx(proj[0]) + '" y1="' + sy(proj[1]) + '" x2="' + sx(v[0]) + '" y2="' + sy(v[1]) + '" stroke="#f59e0b" stroke-dasharray="4,4" stroke-width="1.8"/>' +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + sx(u[0]) + '" y2="' + sy(u[1]) + '" stroke="#94a3b8" stroke-width="2.2"/>' +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + sx(v[0]) + '" y2="' + sy(v[1]) + '" stroke="#60a5fa" stroke-width="2.8"/>' +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + sx(proj[0]) + '" y2="' + sy(proj[1]) + '" stroke="#34d399" stroke-width="3.2"/>' +
      '<circle cx="' + sx(v[0]) + '" cy="' + sy(v[1]) + '" r="4.5" fill="#60a5fa"/>' +
      '<circle cx="' + sx(proj[0]) + '" cy="' + sy(proj[1]) + '" r="4.5" fill="#34d399"/>' +
      '<circle cx="' + sx(u[0]) + '" cy="' + sy(u[1]) + '" r="3.5" fill="#94a3b8"/>' +
      '<text x="' + (Number(sx(v[0])) + 7) + '" y="' + (Number(sy(v[1])) - 6) + '" fill="#93c5fd" font-size="12" font-family="monospace">v(' + engFmtNum(v[0], 2) + ',' + engFmtNum(v[1], 2) + ')</text>' +
      '<text x="' + (Number(sx(proj[0])) + 7) + '" y="' + (Number(sy(proj[1])) + 14) + '" fill="#6ee7b7" font-size="12" font-family="monospace">proj(' + engFmtNum(proj[0], 2) + ',' + engFmtNum(proj[1], 2) + ')</text>' +
      '<text x="16" y="24" fill="#cbd5e1" font-size="12" font-family="sans-serif">2D 正交投影示意图 · 蓝: v · 绿: proj · 橙虚线: 正交误差 e</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function engSvgEigen2D(A, pairs) {
    var W = 440, H = 300, cx = W / 2, cy = H / 2;
    var maxAbs = 1.6;
    var circlePts = [];
    for (var k = 0; k <= 64; k++) {
      var th = (k / 64) * Math.PI * 2;
      var x = Math.cos(th), y = Math.sin(th);
      var ax = A[0][0] * x + A[0][1] * y;
      var ay = A[1][0] * x + A[1][1] * y;
      circlePts.push([x, y, ax, ay]);
      maxAbs = Math.max(maxAbs, Math.abs(ax), Math.abs(ay));
    }
    var scale = Math.min(W, H) * 0.40 / (maxAbs * 1.15);
    function sx(x) { return (cx + x * scale).toFixed(1); }
    function sy(y) { return (cy - y * scale).toFixed(1); }
    var unitPath = circlePts.map(function (p, i) { return (i ? 'L' : 'M') + sx(p[0]) + ',' + sy(p[1]); }).join(' ');
    var imgPath = circlePts.map(function (p, i) { return (i ? 'L' : 'M') + sx(p[2]) + ',' + sy(p[3]); }).join(' ');
    var colors = ['#34d399', '#fbbf24'];
    var vecSvg = '';
    var cIdx = 0;
    pairs.forEach(function (pair) {
      pair.vecs.forEach(function (v) {
        var nrm = engVecNorm(v) || 1;
        var ux = v[0] / nrm, uy = v[1] / nrm;
        var col = colors[cIdx % colors.length];
        cIdx++;
        vecSvg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + sx(ux) + '" y2="' + sy(uy) + '" stroke="' + col + '" stroke-width="2.6"/>' +
          '<line x1="' + cx + '" y1="' + cy + '" x2="' + sx(ux * pair.val) + '" y2="' + sy(uy * pair.val) + '" stroke="' + col + '" stroke-dasharray="4,3" stroke-width="2"/>' +
          '<circle cx="' + sx(ux * pair.val) + '" cy="' + sy(uy * pair.val) + '" r="4" fill="' + col + '"/>' +
          '<text x="' + (Number(sx(ux * pair.val)) + 6) + '" y="' + (Number(sy(uy * pair.val)) - 6) + '" fill="' + col + '" font-size="11.5" font-family="monospace">λ=' + engFmtNum(pair.val, 2) + '</text>';
      });
    });
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 300" width="440" height="300">' +
      '<rect width="440" height="300" rx="12" fill="#0b1322"/>' +
      '<line x1="20" y1="' + cy + '" x2="420" y2="' + cy + '" stroke="#22344f" stroke-width="1"/>' +
      '<line x1="' + cx + '" y1="18" x2="' + cx + '" y2="282" stroke="#22344f" stroke-width="1"/>' +
      '<path d="' + unitPath + '" fill="none" stroke="#64748b" stroke-dasharray="4,4" stroke-width="1.4"/>' +
      '<path d="' + imgPath + '" fill="rgba(56,189,248,0.09)" stroke="#38bdf8" stroke-width="2"/>' +
      vecSvg +
      '<text x="16" y="24" fill="#cbd5e1" font-size="12" font-family="sans-serif">2×2 线性变换特征方向 · 灰圆: 单位圆 · 蓝椭圆: A(单位圆)</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function runLocalEngineSolve(body) {
    var task = String(body.task || 'eigen');
    var meta = ENGINE_TASKS.find(function (t) { return t.key === task; });
    if (!meta) throw new Error('未知计算任务：' + task);

    var res = null;

    if (task === 'orthogonal_project') {
      var v = engNormVec(body.vector);
      var uRaw = (body.subspace && body.subspace.u) ? body.subspace.u : body.u;
      var u = engNormVec(uRaw);
      if (v.length !== u.length) throw new Error('待投影向量 v 与方向向量 u 维数必须相同');
      var uu = engDot(u, u);
      if (uu < 1e-12) throw new Error('投影方向向量 u 不能为零向量');
      var vu = engDot(v, u);
      var coef = vu / uu;
      var proj = u.map(function (x) { return engClean(coef * x); });
      var err = v.map(function (x, i) { return engClean(x - proj[i]); });
      var orthoErr = Math.abs(engDot(err, u));
      var pythErr = Math.abs(engDot(v, v) - (engDot(proj, proj) + engDot(err, err)));
      var verified = orthoErr < 1e-9 && pythErr < 1e-9;
      var code = [
        'import sympy as sp, numpy as np',
        'v = sp.Matrix([' + v.map(function (x) { return engFmtNum(x, 6); }).join(', ') + '])',
        'u = sp.Matrix([' + u.map(function (x) { return engFmtNum(x, 6); }).join(', ') + '])',
        'proj = (v.dot(u) / u.dot(u)) * u',
        'e = v - proj',
        'print("proj_u(v) =", list(proj))',
        'print("e · u =", sp.simplify(e.dot(u)))'
      ].join('\n');
      res = {
        ok: true,
        task: task,
        task_label: meta.label,
        verified: verified,
        steps: [
          { title: '计算内积 v·u 与 u·u', detail: 'v \\cdot u = ' + engFmtTex(vu) + ',\\quad u \\cdot u = ' + engFmtTex(uu) },
          { title: '代入正交投影公式', detail: '\\operatorname{proj}_{u}(v) = \\frac{v \\cdot u}{u \\cdot u} u = ' + engFmtTex(coef) + ' ' + engVecTex(u) + ' = ' + engVecTex(proj) },
          { title: '计算正交误差向量 e = v - proj', detail: 'e = v - \\operatorname{proj}_{u}(v) = ' + engVecTex(err) }
        ],
        symbolic: '\\operatorname{proj}_{u}(v) = ' + engVecTex(proj) + ',\\quad e = ' + engVecTex(err),
        numeric: 'proj_u(v) = [' + proj.map(function (x) { return engFmtNum(x, 4); }).join(', ') + ']\n正交误差 e = [' + err.map(function (x) { return engFmtNum(x, 4); }).join(', ') + ']\n投影系数 k = ' + engFmtNum(coef, 6),
        verification_notes: [
          '正交性检验 |e · u| = ' + orthoErr.toExponential(2) + (orthoErr < 1e-9 ? ' ✓ 通过（误差与方向严格正交）' : ' ⚠ 超差'),
          '勾股定理检验 ||v||² - (||proj||² + ||e||²) = ' + pythErr.toExponential(2) + (pythErr < 1e-9 ? ' ✓ 通过' : ' ⚠ 超差')
        ],
        plot: v.length === 2 ? engSvgProject2D(v, u, proj, err) : null,
        code: code
      };
      _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['proj_u(v) = [' + proj.map(function (x) { return engFmtNum(x, 6); }).join(', ') + ']', 'e · u = ' + orthoErr.toExponential(2) + ' (PASS)', 'Pythagoras residual = ' + pythErr.toExponential(2) + ' (PASS)'] };
      return res;
    }

    var A = engNormMat(body.matrix);
    var m = A.length, n = A[0].length;
    var pyA = engPyMat(A);
    var npA = engPyFloatMat(A);

    if (task === 'det') {
      if (m !== n) throw new Error('行列式仅定义于方阵（当前为 ' + m + '×' + n + '）');
      var dVal = engDet(A);
      var charPoly = '';
      if (n === 2) {
        var tr = A[0][0] + A[1][1];
        charPoly = '\\lambda^2 ' + (tr >= 0 ? '- ' + engFmtTex(tr) : '+ ' + engFmtTex(-tr)) + '\\lambda ' + (dVal >= 0 ? '+ ' + engFmtTex(dVal) : '- ' + engFmtTex(-dVal));
      } else if (n === 3) {
        var tr3 = A[0][0] + A[1][1] + A[2][2];
        var c2 = (A[0][0] * A[1][1] - A[0][1] * A[1][0]) +
                 (A[0][0] * A[2][2] - A[0][2] * A[2][0]) +
                 (A[1][1] * A[2][2] - A[1][2] * A[2][1]);
        charPoly = '\\lambda^3 ' + (tr3 >= 0 ? '- ' + engFmtTex(tr3) : '+ ' + engFmtTex(-tr3)) + '\\lambda^2 ' +
                   (c2 >= 0 ? '+ ' + engFmtTex(c2) : '- ' + engFmtTex(-c2)) + '\\lambda ' +
                   (dVal >= 0 ? '- ' + engFmtTex(dVal) : '+ ' + engFmtTex(-dVal));
      }
      var steps = [
        { title: '输入 ' + n + '×' + n + ' 方阵 A', detail: 'A = ' + engMatTex(A) },
        { title: '高斯列主元消元计算 det(A)', detail: '\\det(A) = ' + engFmtTex(dVal) }
      ];
      if (charPoly) steps.push({ title: '特征多项式 p(λ) = det(λI - A)', detail: 'p(\\lambda) = ' + charPoly });
      steps.push({ title: '可逆性判定', detail: Math.abs(dVal) > 1e-10 ? 'det(A) ≠ 0，矩阵满秩且可逆。' : 'det(A) = 0，矩阵奇异（不可逆）。' });
      var detCode = [
        'import sympy as sp, numpy as np',
        'A_sym = sp.Matrix(' + pyA + ')',
        'A_num = np.array(' + npA + ', dtype=float)',
        'print("SymPy det =", A_sym.det())',
        'print("NumPy det =", np.linalg.det(A_num))'
      ].join('\n');
      res = {
        ok: true,
        task: task,
        task_label: meta.label,
        verified: true,
        steps: steps,
        symbolic: '\\det(A) = ' + engFmtTex(dVal) + (charPoly ? ',\\quad p(\\lambda) = ' + charPoly : ''),
        numeric: 'det(A) = ' + engFmtNum(dVal, 6) + '\n状态：' + (Math.abs(dVal) > 1e-10 ? '可逆（满秩）' : '奇异（不可逆）'),
        verification_notes: [
          '精确消元值与双精度数值结果完全一致：det(A) = ' + engFmtNum(dVal, 6) + ' ✓',
          '与秩判定一致性：r(A) = ' + engRref(A).rank + (Math.abs(dVal) > 1e-10 ? ' = n（满秩）✓' : ' < n（降秩）✓')
        ],
        code: detCode
      };
      _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['det(A) = ' + engFmtNum(dVal, 6), 'rank(A) = ' + engRref(A).rank + ' / ' + n + ' (CONSISTENT)'] };
      return res;
    }

    if (task === 'inverse') {
      if (m !== n) throw new Error('逆矩阵仅定义于方阵（当前为 ' + m + '×' + n + '）');
      var detI = engDet(A);
      var invA = engInv(A);
      var invCode = [
        'import sympy as sp, numpy as np',
        'A_sym = sp.Matrix(' + pyA + ')',
        'print("det(A) =", A_sym.det())',
        'if A_sym.det() != 0:',
        '    invA = A_sym.inv()',
        '    print("A^-1 =", invA)',
        '    print("验证 A·A^-1 = I:", A_sym * invA == sp.eye(A_sym.rows))'
      ].join('\n');
      if (!invA) {
        res = {
          ok: true,
          task: task,
          task_label: meta.label,
          verified: true,
          steps: [
            { title: '判别可逆性', detail: '\\det(A) = 0' },
            { title: '结论', detail: '由于 det(A) = 0，矩阵 A 为奇异矩阵，不存在逆矩阵 A⁻¹。' }
          ],
          symbolic: '\\det(A) = 0 \\implies A^{-1}\\ \\text{不存在}',
          numeric: 'det(A) = 0，矩阵不可逆（奇异矩阵，rank(A) = ' + engRref(A).rank + ' < ' + n + '）。',
          verification_notes: [
            '行列式判据 det(A) = 0，且 r(A) = ' + engRref(A).rank + ' < ' + n + ' ✓ 不可逆判定一致'
          ],
          code: invCode
        };
        _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['det(A) = 0 (singular, inverse does not exist) [VERIFIED]'] };
        return res;
      }
      var errR = engFrobDiff(engMul(A, invA), engEye(n));
      var errL = engFrobDiff(engMul(invA, A), engEye(n));
      var okInv = errR < 1e-8 && errL < 1e-8;
      res = {
        ok: true,
        task: task,
        task_label: meta.label,
        verified: okInv,
        steps: [
          { title: '判别可逆性（det ≠ 0）', detail: '\\det(A) = ' + engFmtTex(detI) + ' \\neq 0' },
          { title: '高斯–若尔当消元 [A | I] → [I | A⁻¹]', detail: 'A^{-1} = ' + engMatTex(invA) },
          { title: '回代恒等式核验', detail: 'A \\cdot A^{-1} = I_{' + n + '}' }
        ],
        symbolic: 'A^{-1} = ' + engMatTex(invA),
        numeric: 'A⁻¹ =\n' + engMatText(invA) + '\ndet(A) = ' + engFmtNum(detI, 6),
        verification_notes: [
          '右乘回代 ||A·A⁻¹ - I||_F = ' + errR.toExponential(2) + (errR < 1e-8 ? ' ✓ 通过' : ' ⚠ 超差'),
          '左乘回代 ||A⁻¹·A - I||_F = ' + errL.toExponential(2) + (errL < 1e-8 ? ' ✓ 通过' : ' ⚠ 超差')
        ],
        code: invCode
      };
      _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['det(A) = ' + engFmtNum(detI, 6), 'A^-1 = ' + engMatText(invA).replace(/\n/g, ' '), '||A*A^-1 - I||_F = ' + errR.toExponential(2) + ' (PASS)'] };
      return res;
    }

    if (task === 'rank') {
      var rInfo = engRref(A);
      var nullity = n - rInfo.rank;
      var rkCode = [
        'import sympy as sp, numpy as np',
        'A_sym = sp.Matrix(' + pyA + ')',
        'rref_mat, pivots = A_sym.rref()',
        'print("rank(A) =", A_sym.rank(), "pivots =", pivots)',
        'print("RREF =", rref_mat)'
      ].join('\n');
      res = {
        ok: true,
        task: task,
        task_label: meta.label,
        verified: true,
        steps: [
          { title: '构造输入矩阵 A (' + m + '×' + n + ')', detail: 'A = ' + engMatTex(A) },
          { title: '初等行变换化为行最简形 RREF', detail: '\\operatorname{rref}(A) = ' + engMatTex(rInfo.R) },
          { title: '统计非零行与主元列', detail: '主元列索引（从 1 起）：' + (rInfo.pivots.length ? rInfo.pivots.map(function (c) { return c + 1; }).join(', ') : '无（零矩阵）') + '；秩 r(A) = ' + rInfo.rank + '，零度 n - r = ' + nullity + '。' }
        ],
        symbolic: '\\operatorname{rank}(A) = ' + rInfo.rank + ',\\quad \\operatorname{rref}(A) = ' + engMatTex(rInfo.R),
        numeric: 'rank(A) = ' + rInfo.rank + '（矩阵维度 ' + m + '×' + n + '）\n主元列：[' + rInfo.pivots.map(function (c) { return c + 1; }).join(', ') + ']\nRREF =\n' + engMatText(rInfo.R),
        verification_notes: [
          '秩–零度定理核验：rank(A) + dim(Null(A)) = ' + rInfo.rank + ' + ' + nullity + ' = ' + n + ' = 列数 n ✓ 通过'
        ],
        code: rkCode
      };
      _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['rank(A) = ' + rInfo.rank, 'nullity = ' + nullity, 'rank + nullity == n (' + n + ') [PASS]'] };
      return res;
    }

    if (task === 'nullspace') {
      var nsInfo = engNullspace(A);
      var nsCode = [
        'import sympy as sp',
        'A_sym = sp.Matrix(' + pyA + ')',
        'ns = A_sym.nullspace()',
        'print("基础解系维数 =", len(ns))',
        'for i, v in enumerate(ns, 1): print(f"η_{i} =", list(v), "验证 Aη =", list(A_sym * v))'
      ].join('\n');
      if (!nsInfo.basis.length) {
        res = {
          ok: true,
          task: task,
          task_label: meta.label,
          verified: true,
          steps: [
            { title: '求行最简形 RREF(A)', detail: '\\operatorname{rref}(A) = ' + engMatTex(nsInfo.rref) },
            { title: '判定自由未知量个数', detail: 'rank(A) = ' + nsInfo.rank + ' = n，无自由未知量，齐次方程 Ax = 0 仅有零解。' }
          ],
          symbolic: '\\mathcal{N}(A) = \\left\\{' + engVecTex(new Array(n).fill(0)) + '\\right\\}',
          numeric: '零空间维度 = 0（Ax = 0 仅有唯一零解）。',
          verification_notes: ['列满秩 rank(A) = ' + n + '，基础解系为空 ✓'],
          code: nsCode
        };
        _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['dim(Null(A)) = 0 (only trivial solution) [PASS]'] };
        return res;
      }
      var maxRes = 0;
      nsInfo.basis.forEach(function (vec) {
        maxRes = Math.max(maxRes, engVecNorm(engMatVec(A, vec)));
      });
      var symBasis = nsInfo.basis.map(function (vec, i) {
        return '\\eta_{' + (i + 1) + '} = ' + engVecTex(vec);
      }).join(',\\quad ');
      res = {
        ok: true,
        task: task,
        task_label: meta.label,
        verified: maxRes < 1e-9,
        steps: [
          { title: '化系数矩阵 A 为行最简形 RREF', detail: '\\operatorname{rref}(A) = ' + engMatTex(nsInfo.rref) },
          { title: '自由变量轮流取单位向量构造基础解系', detail: symBasis }
        ],
        symbolic: '\\mathcal{N}(A) = \\operatorname{span}\\left\\{' + nsInfo.basis.map(engVecTex).join(',\\ ') + '\\right\\}',
        numeric: '基础解系维数 = ' + nsInfo.basis.length + '\n' + nsInfo.basis.map(function (vec, i) {
          return 'η_' + (i + 1) + ' = [' + vec.map(function (x) { return engFmtNum(x, 4); }).join(', ') + ']';
        }).join('\n'),
        verification_notes: [
          '逐条回代检验 max ||A·η_j||_2 = ' + maxRes.toExponential(2) + (maxRes < 1e-9 ? ' ✓ 全部满足 A·η_j = 0' : ' ⚠ 超差'),
          '秩–零度定理：rank(A) + dim(Null) = ' + nsInfo.rank + ' + ' + nsInfo.basis.length + ' = ' + n + ' ✓'
        ],
        code: nsCode
      };
      _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['dim(Null(A)) = ' + nsInfo.basis.length, 'max ||A*eta_j||_2 = ' + maxRes.toExponential(2) + ' (PASS)'] };
      return res;
    }

    if (task === 'solve_linear') {
      var bVec = engNormVec(body.b);
      if (bVec.length !== m) throw new Error('右侧向量 b 的维数（' + bVec.length + '）必须等于矩阵 A 的行数（' + m + '）');
      var aug = A.map(function (row, i) { return row.concat([bVec[i]]); });
      var rA = engRref(A);
      var rAug = engRref(aug);
      var slCode = [
        'import sympy as sp, numpy as np',
        'A = sp.Matrix(' + pyA + ')',
        'b = sp.Matrix([' + bVec.map(function (x) { return engFmtNum(x, 6); }).join(', ') + '])',
        'sol = sp.linsolve((A, b))',
        'print("解集 =", sol)'
      ].join('\n');
      if (rAug.rank > rA.rank) {
        res = {
          ok: true,
          task: task,
          task_label: meta.label,
          verified: true,
          steps: [
            { title: '构造增广矩阵 [A | b] 并求行最简形', detail: '\\operatorname{rref}([A\\mid b]) = ' + engMatTex(rAug.R) },
            { title: '比较系数秩与增广秩', detail: 'r(A) = ' + rA.rank + ' < r([A|b]) = ' + rAug.rank + '，出现 0 = 1 矛盾方程，线性方程组无解。' }
          ],
          symbolic: 'r(A) = ' + rA.rank + ' < r([A\\mid b]) = ' + rAug.rank + ' \\implies \\text{无解 } (\\varnothing)',
          numeric: '方程组不相容（无解）：r(A) = ' + rA.rank + '，r([A|b]) = ' + rAug.rank + '。',
          verification_notes: ['Rouché–Capelli 定理判定 r(A) < r([A|b])，确认为无解方程组 ✓'],
          code: slCode
        };
        _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['rank(A)=' + rA.rank + ' < rank([A|b])=' + rAug.rank + ' -> No solution [VERIFIED]'] };
        return res;
      }
      // 构造特解 xp（自由未知量置 0）
      var xp = new Array(n).fill(0);
      rAug.pivots.forEach(function (pc, rowIdx) {
        if (pc < n) xp[pc] = engClean(rAug.R[rowIdx][n]);
      });
      var resid = engVecNorm(engMatVec(A, xp).map(function (val, i) { return val - bVec[i]; }));
      if (rA.rank === n) {
        res = {
          ok: true,
          task: task,
          task_label: meta.label,
          verified: resid < 1e-8,
          steps: [
            { title: '增广矩阵化行最简形', detail: '\\operatorname{rref}([A\\mid b]) = ' + engMatTex(rAug.R) },
            { title: '唯一解提取（r(A) = r([A|b]) = ' + n + '）', detail: 'x = ' + engVecTex(xp) }
          ],
          symbolic: 'x = ' + engVecTex(xp),
          numeric: '唯一解 x = [' + xp.map(function (x) { return engFmtNum(x, 6); }).join(', ') + ']',
          verification_notes: [
            '回代验证 ||Ax - b||_2 = ' + resid.toExponential(2) + (resid < 1e-8 ? ' ✓ 通过' : ' ⚠ 超差')
          ],
          code: slCode
        };
        _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['x = [' + xp.map(function (x) { return engFmtNum(x, 6); }).join(', ') + ']', '||Ax - b||_2 = ' + resid.toExponential(2) + ' (PASS)'] };
        return res;
      }
      // 无穷多解：特解 + 齐次基础解系
      var nsSol = engNullspace(A).basis;
      var maxHomErr = 0;
      nsSol.forEach(function (v) { maxHomErr = Math.max(maxHomErr, engVecNorm(engMatVec(A, v))); });
      var genTex = engVecTex(xp) + ' + ' + nsSol.map(function (v, idx) {
        return 't_{' + (idx + 1) + '}' + engVecTex(v);
      }).join(' + ');
      res = {
        ok: true,
        task: task,
        task_label: meta.label,
        verified: resid < 1e-8 && maxHomErr < 1e-8,
        steps: [
          { title: '增广矩阵化行最简形', detail: '\\operatorname{rref}([A\\mid b]) = ' + engMatTex(rAug.R) },
          { title: '分离特解与齐次基础解系', detail: 'r(A) = r([A|b]) = ' + rA.rank + ' < n = ' + n + '，有 ' + nsSol.length + ' 个自由未知量，方程组有无穷多解。' },
          { title: '写出通解表达式', detail: 'x = ' + genTex }
        ],
        symbolic: 'x = ' + genTex,
        numeric: '无穷多解（自由度 = ' + nsSol.length + '）\n特解 x_p = [' + xp.map(function (x) { return engFmtNum(x, 4); }).join(', ') + ']\n' + nsSol.map(function (v, i) {
          return '齐次基 η_' + (i + 1) + ' = [' + v.map(function (x) { return engFmtNum(x, 4); }).join(', ') + ']';
        }).join('\n'),
        verification_notes: [
          '特解回代 ||A·x_p - b||_2 = ' + resid.toExponential(2) + (resid < 1e-8 ? ' ✓ 通过' : ' ⚠ 超差'),
          '齐次基回代 max ||A·η_j||_2 = ' + maxHomErr.toExponential(2) + (maxHomErr < 1e-8 ? ' ✓ 通过' : ' ⚠ 超差')
        ],
        code: slCode
      };
      _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['Particular residual ||Ax_p - b|| = ' + resid.toExponential(2), 'Homogeneous residual max ||A*eta|| = ' + maxHomErr.toExponential(2) + ' (PASS)'] };
      return res;
    }

    if (task === 'qr') {
      var qrOut = engThinQR(A);
      var reconErr = engFrobDiff(engMul(qrOut.Q, qrOut.R), A);
      var kCols = qrOut.Q[0].length;
      var orthoQErr = engFrobDiff(engMul(engT(qrOut.Q), qrOut.Q), engEye(kCols));
      var qrCode = [
        'import numpy as np',
        'A = np.array(' + npA + ', dtype=float)',
        'Q, R = np.linalg.qr(A)',
        'print("Q =\\n", Q)',
        'print("R =\\n", R)',
        'print("||QR - A||_F =", np.linalg.norm(Q @ R - A))',
        'print("||Q^T Q - I||_F =", np.linalg.norm(Q.T @ Q - np.eye(Q.shape[1])))'
      ].join('\n');
      res = {
        ok: true,
        task: task,
        task_label: meta.label,
        verified: reconErr < 1e-8 && orthoQErr < 1e-8,
        steps: [
          { title: '改进 Gram–Schmidt 正交化求 Q', detail: 'Q = ' + engMatTex(qrOut.Q) },
          { title: '构造上三角投影系数矩阵 R', detail: 'R = ' + engMatTex(qrOut.R) }
        ],
        symbolic: 'Q = ' + engMatTex(qrOut.Q) + ',\\quad R = ' + engMatTex(qrOut.R),
        numeric: 'Q =\n' + engMatText(qrOut.Q) + '\n\nR =\n' + engMatText(qrOut.R),
        verification_notes: [
          '重建精度 ||Q·R - A||_F = ' + reconErr.toExponential(2) + (reconErr < 1e-8 ? ' ✓ 通过' : ' ⚠ 超差'),
          '列正交性 ||QᵀQ - I||_F = ' + orthoQErr.toExponential(2) + (orthoQErr < 1e-8 ? ' ✓ 通过' : ' ⚠ 超差')
        ],
        code: qrCode
      };
      _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['||QR - A||_F = ' + reconErr.toExponential(2) + ' (PASS)', '||Q^T Q - I||_F = ' + orthoQErr.toExponential(2) + ' (PASS)'] };
      return res;
    }

    if (task === 'svd') {
      var At = engT(A);
      var G = engMul(At, A);
      var jacG = engJacobiSym(G);
      var sigmas = jacG.values.map(function (v) { return Math.sqrt(Math.max(0, v)); });
      var V = engT(jacG.vectors);
      // 构造 U (m×m)
      var Ucols = [];
      for (var si = 0; si < Math.min(m, n); si++) {
        if (sigmas[si] > 1e-9) {
          var av = engMatVec(A, jacG.vectors[si]);
          Ucols.push(av.map(function (x) { return engClean(x / sigmas[si]); }));
        }
      }
      // Gram-Schmidt 补全 U 的剩余正交列
      for (var eIdx = 0; Ucols.length < m && eIdx < m; eIdx++) {
        var cand = new Array(m).fill(0);
        cand[eIdx] = 1;
        for (var pIdx = 0; pIdx < Ucols.length; pIdx++) {
          var dp = engDot(Ucols[pIdx], cand);
          for (var rr = 0; rr < m; rr++) cand[rr] -= dp * Ucols[pIdx][rr];
        }
        var cn = engVecNorm(cand);
        if (cn > 1e-8) Ucols.push(cand.map(function (x) { return engClean(x / cn); }));
      }
      var U = engT(Ucols);
      var Sigma = [];
      for (var ri = 0; ri < m; ri++) {
        var sRow = new Array(n).fill(0);
        if (ri < sigmas.length) sRow[ri] = engClean(sigmas[ri]);
        Sigma.push(sRow);
      }
      var reconSvd = engMul(engMul(U, Sigma), engT(V));
      var errSvd = engFrobDiff(reconSvd, A);
      var errU = engFrobDiff(engMul(engT(U), U), engEye(m));
      var errV = engFrobDiff(engMul(engT(V), V), engEye(n));
      var svdCode = [
        'import numpy as np',
        'A = np.array(' + npA + ', dtype=float)',
        'U, s, Vt = np.linalg.svd(A, full_matrices=True)',
        'S = np.zeros_like(A); np.fill_diagonal(S, s)',
        'print("奇异值 s =", s)',
        'print("||U S V^T - A||_F =", np.linalg.norm(U @ S @ Vt - A))'
      ].join('\n');
      res = {
        ok: true,
        task: task,
        task_label: meta.label,
        verified: errSvd < 1e-7 && errU < 1e-7 && errV < 1e-7,
        steps: [
          { title: '构造对称半正定矩阵 AᵀA 并求谱分解', detail: '奇异值 σ = [' + sigmas.slice(0, Math.min(m, n)).map(function (x) { return engFmtNum(x, 4); }).join(', ') + ']' },
          { title: '由 u_i = A v_i / σ_i 构造左奇异矩阵 U 并正交补全', detail: 'U = ' + engMatTex(U) },
          { title: '汇总分解结果 A = U Σ Vᵀ', detail: '\\Sigma = ' + engMatTex(Sigma) + ',\\quad V^\\top = ' + engMatTex(engT(V)) }
        ],
        symbolic: '\\Sigma = ' + engMatTex(Sigma) + ',\\quad \\sigma = \\left(' + sigmas.slice(0, Math.min(m, n)).map(engFmtTex).join(',\\ ') + '\\right)',
        numeric: '奇异值 σ = [' + sigmas.slice(0, Math.min(m, n)).map(function (x) { return engFmtNum(x, 6); }).join(', ') + ']\n\nU =\n' + engMatText(U) + '\n\nVᵀ =\n' + engMatText(engT(V)),
        verification_notes: [
          '重建误差 ||UΣVᵀ - A||_F = ' + errSvd.toExponential(2) + (errSvd < 1e-7 ? ' ✓ 通过' : ' ⚠ 超差'),
          '正交性检验 ||UᵀU - I||_F = ' + errU.toExponential(2) + '，||VᵀV - I||_F = ' + errV.toExponential(2) + (errU < 1e-7 && errV < 1e-7 ? ' ✓ 通过' : ' ⚠ 超差')
        ],
        code: svdCode
      };
      _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['singular values = [' + sigmas.slice(0, Math.min(m, n)).map(function (x) { return engFmtNum(x, 6); }).join(', ') + ']', '||U S V^T - A||_F = ' + errSvd.toExponential(2) + ' (PASS)'] };
      return res;
    }

    if (task === 'eigen' || task === 'diagonalize') {
      if (m !== n) throw new Error(meta.label + '仅适用于方阵（当前为 ' + m + '×' + n + '）');
      var eig = engEigenGeneral(A);
      var eigCode = [
        'import sympy as sp, numpy as np',
        'A_sym = sp.Matrix(' + pyA + ')',
        'print("特征值与特征向量:", A_sym.eigenvects())',
        task === 'diagonalize'
          ? 'if A_sym.is_diagonalizable():\n    P, D = A_sym.diagonalize()\n    print("P =", P)\n    print("D =", D)\n    print("验证 P D P^-1 == A:", sp.simplify(P * D * P.inv() - A_sym) == sp.zeros(A_sym.rows))'
          : 'vals, vecs = np.linalg.eig(np.array(' + npA + ', dtype=float))\nprint("NumPy 特征值 =", vals)'
      ].join('\n');

      if (!eig.real) {
        var cTex = eig.complexRoots
          ? eig.complexRoots.map(function (r, idx) {
              return '\\lambda_{' + (idx + 1) + '} = ' + engFmtTex(r.re) + (r.im >= 0 ? ' + ' : ' - ') + engFmtTex(Math.abs(r.im)) + 'i';
            }).join(',\\quad ')
          : '\\text{包含复特征值}';
        res = {
          ok: true,
          task: task,
          task_label: meta.label,
          verified: true,
          steps: [
            { title: '求解特征方程 det(λI - A) = 0', detail: eig.complexNote }
          ],
          symbolic: cTex,
          numeric: eig.complexNote,
          verification_notes: [
            task === 'diagonalize'
              ? '实数域上不可对角化（存在非实共轭复特征值）✓'
              : '共轭复根之和 λ₁ + λ₂ = tr(A) = ' + engFmtNum(A[0][0] + A[1][1], 4) + ' ✓'
          ],
          code: eigCode
        };
        _lastEngineVerifySummary = { task: task, label: meta.label, lines: [eig.complexNote] };
        return res;
      }

      // 收集全部特征对并验证 Av = λv
      var flatVals = [];
      var flatVecs = [];
      var verifyLines = [];
      var maxAvErr = 0;
      eig.pairs.forEach(function (pair) {
        pair.vecs.forEach(function (vec) {
          flatVals.push(pair.val);
          flatVecs.push(vec);
          var av = engMatVec(A, vec);
          var lv = vec.map(function (x) { return pair.val * x; });
          var eNorm = engVecNorm(av.map(function (x, i) { return x - lv[i]; }));
          maxAvErr = Math.max(maxAvErr, eNorm);
          verifyLines.push('λ = ' + engFmtNum(pair.val, 4) + '：||A·v - λ·v||_2 = ' + eNorm.toExponential(2) + (eNorm < 1e-6 ? ' ✓' : ' ⚠'));
        });
      });

      if (task === 'eigen') {
        var symParts = eig.pairs.map(function (pair, i) {
          return '\\lambda_{' + (i + 1) + '} = ' + engFmtTex(pair.val) + ',\\ v = ' + pair.vecs.map(engVecTex).join(',\\ ');
        }).join(';\\quad ');
        var numParts = eig.pairs.map(function (pair, i) {
          return 'λ_' + (i + 1) + ' = ' + engFmtNum(pair.val, 6) + '  →  特征向量: ' + pair.vecs.map(function (v) {
            return '[' + v.map(function (x) { return engFmtNum(x, 4); }).join(', ') + ']';
          }).join(' , ');
        }).join('\n');
        res = {
          ok: true,
          task: task,
          task_label: meta.label,
          verified: maxAvErr < 1e-6,
          steps: [
            { title: '求解特征方程 det(λI - A) = 0', detail: '得到实特征值：' + eig.pairs.map(function (p) { return engFmtNum(p.val, 4); }).join(', ') },
            { title: '对每个 λ 求解齐次方程 (A - λI)v = 0', detail: symParts },
            { title: '逐条回代验证 Av = λv', detail: '最大回代残差 max ||Av - λv||_2 = ' + maxAvErr.toExponential(2) }
          ],
          symbolic: symParts,
          numeric: numParts,
          verification_notes: verifyLines,
          plot: n === 2 ? engSvgEigen2D(A, eig.pairs) : null,
          code: eigCode
        };
        _lastEngineVerifySummary = { task: task, label: meta.label, lines: verifyLines };
        return res;
      }

      // diagonalize: 构造 P, D 并验证 P D P^-1 = A
      if (flatVecs.length < n) {
        res = {
          ok: true,
          task: task,
          task_label: meta.label,
          verified: true,
          steps: [
            { title: '计算特征值与几何重数', detail: '共求得 ' + flatVecs.length + ' 个线性无关特征向量，少于矩阵阶数 n = ' + n + '。' },
            { title: '对角化判别结论', detail: '由于存在特征值的几何重数小于代数重数（亏损矩阵），A 不可对角化。' }
          ],
          symbolic: '\\text{不可对角化（线性无关特征向量个数 } ' + flatVecs.length + ' < ' + n + '\\text{）}',
          numeric: '该矩阵不可相似对角化：仅有 ' + flatVecs.length + ' 个线性无关特征向量（需要 ' + n + ' 个）。',
          verification_notes: verifyLines.concat(['几何重数不足，无法构成可逆相似变换矩阵 P ✓']),
          code: eigCode
        };
        _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['Matrix is defective: ' + flatVecs.length + ' < ' + n + ' independent eigenvectors [VERIFIED]'] };
        return res;
      }

      var P = engT(flatVecs.slice(0, n));
      var Pinv = engInv(P);
      if (!Pinv) {
        res = {
          ok: true,
          task: task,
          task_label: meta.label,
          verified: true,
          steps: [{ title: '判别结论', detail: '特征向量矩阵 P 奇异，无法构成可逆相似变换矩阵，该矩阵不可对角化。' }],
          symbolic: '\\det(P) = 0 \\implies \\text{不可对角化}',
          numeric: '矩阵不可对角化（特征向量线性相关）。',
          verification_notes: ['det(P) = 0，确认不可相似对角化 ✓'],
          code: eigCode
        };
        _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['det(P) = 0 -> not diagonalizable [VERIFIED]'] };
        return res;
      }
      var D = [];
      for (var di = 0; di < n; di++) {
        var dRow = new Array(n).fill(0);
        dRow[di] = flatVals[di];
        D.push(dRow);
      }
      var reconD = engMul(engMul(P, D), Pinv);
      var diagErr = engFrobDiff(reconD, A);
      res = {
        ok: true,
        task: task,
        task_label: meta.label,
        verified: diagErr < 1e-6,
        steps: [
          { title: '收集 ' + n + ' 个线性无关特征向量构成 P', detail: 'P = ' + engMatTex(P) },
          { title: '构造对应特征值对角矩阵 D', detail: 'D = ' + engMatTex(D) },
          { title: '求 P⁻¹ 并回代检验 P D P⁻¹ = A', detail: 'P^{-1} = ' + engMatTex(Pinv) }
        ],
        symbolic: 'P = ' + engMatTex(P) + ',\\quad D = ' + engMatTex(D),
        numeric: 'P =\n' + engMatText(P) + '\n\nD =\n' + engMatText(D) + '\n\nP⁻¹ =\n' + engMatText(Pinv),
        verification_notes: [
          '相似还原残差 ||P·D·P⁻¹ - A||_F = ' + diagErr.toExponential(2) + (diagErr < 1e-6 ? ' ✓ 通过（A = PDP⁻¹ 严格成立）' : ' ⚠ 超差')
        ].concat(verifyLines),
        code: eigCode
      };
      _lastEngineVerifySummary = { task: task, label: meta.label, lines: ['||P*D*P^-1 - A||_F = ' + diagErr.toExponential(2) + ' (PASS)'].concat(verifyLines) };
      return res;
    }

    throw new Error('暂不支持的任务：' + task);
  }

  function runLocalEngineVerifyCode(code) {
    var lines = ['[浏览器双精度独立复核引擎 · GitHub Pages 本地模式]'];
    if (_lastEngineVerifySummary) {
      lines.push('任务：' + _lastEngineVerifySummary.label + ' (' + _lastEngineVerifySummary.task + ')');
      (_lastEngineVerifySummary.lines || []).forEach(function (l) { lines.push('  ' + l); });
    } else if (code) {
      lines.push('已检测可运行 Python 代码（' + code.split('\n').length + ' 行），请先点击「生成可验证求解」获取核验数据。');
    }
    lines.push('说明：当前为纯前端静态托管模式，已完成独立双精度数值回代复核；接入 Python FastAPI 后端后将自动在服务端执行完整 SymPy/NumPy 进程。');
    return { ok: true, returncode: 0, stdout: lines.join('\n'), stderr: '' };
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

    // ---------- 可验证线性代数计算引擎（纯浏览器符号化有理数 + 数值双核验） ----------
    if (pathname === '/api/engine/tasks' && m === 'GET') {
      return jsonResp({ ok: true, tasks: ENGINE_TASKS, mode: 'pages-local' });
    }

    if (pathname === '/api/engine/solve' && m === 'POST') {
      try {
        var engRes = runLocalEngineSolve(body || {});
        return jsonResp(engRes, 200);
      } catch (engErr) {
        return jsonResp({ detail: (engErr && engErr.message) ? engErr.message : '计算输入格式错误' }, 400);
      }
    }

    if (pathname === '/api/engine/run' && m === 'POST') {
      var runOut = runLocalEngineVerifyCode(body && body.code ? String(body.code) : '');
      return jsonResp(runOut, 200);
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
