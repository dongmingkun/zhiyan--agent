/**
 * 秩研 Agent · Vue 3 牛津学术暖纸墨印 + 中心星图动态交互层 (js/vue-motion-app.js)
 *
 * 模块：
 * 1. 首页工程制图坐标辅助线层（低饱和度阻尼跟随，零光球、零噪点）
 * 2. Vue 3 中心学术功能星图枢纽（#vue-star-hub-root）：12 颗核心功能星宿按双轨星图排布，
 *    含星宿连线高亮、四象限星域筛选、实时星表导览面板与一键直达全站模块
 * 3. Vue 3 交互式学术图版（#vue-matrix-lab-root）：二维线性变换、特征不变直线与行列式面积实验
 * 4. Vue 3 极简书签索引栏、Ctrl+K 学术目录检索面板（<Transition>）与铅字墨条提示栈（<TransitionGroup>）
 * 5. 纸面切页与章节渐显编排器（挂接 App.switchView）
 */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var VIEW_META = [
    { code: '§01', id: 'home', title: '首页总览', desc: '导言刊头、中心功能星图与二维线性变换图版', group: '目录' },
    { code: '§02', id: 'chat', title: '智能问答助教', desc: '分步推导、依据溯源与对话式答疑', group: '学习' },
    { code: '§03', id: 'knowledge', title: '知识体系', desc: '对齐同济版《线性代数》六章核心定义与定理', group: '学习' },
    { code: '§04', id: 'topology', title: '知识点拓扑图谱', desc: '概念前置依赖网络与知识链路图', group: '学习' },
    { code: '§05', id: 'resources', title: '教学资源', desc: '自编样卷、讲义摘要与参考材料', group: '学习' },
    { code: '§06', id: 'tools', title: '计算工具', desc: '行列式、逆矩阵、矩阵的秩与线性方程组求解', group: '计算' },
    { code: '§07', id: 'visualizer', title: '几何可视化', desc: '2D/3D 空间线性变换与特征向量动态演示', group: '计算' },
    { code: '§08', id: 'engine', title: '可验证计算引擎', desc: 'SymPy 符号解与 NumPy 数值解交叉校验', group: '计算' },
    { code: '§09', id: 'workflow', title: '智能工作流', desc: '识图解题、步骤诊断与变式巩固', group: '计算' },
    { code: '§10', id: 'quiz', title: '测试中心', desc: '分章节测验与综合自适应测评', group: '巩固' },
    { code: '§11', id: 'practice', title: '练习题库', desc: '按知识点专项练习与解析核对', group: '巩固' },
    { code: '§12', id: 'mistakes', title: '错题本', desc: '错题归因、消灭率追踪与薄弱前置链', group: '巩固' },
    { code: '§13', id: 'review', title: '每日复习', desc: '间隔重复复习计划与遗忘曲线提醒', group: '巩固' },
    { code: '§14', id: 'student', title: '学习画像', desc: '多维能力雷达与知识点掌握热力图', group: '记录' },
    { code: '§15', id: 'history', title: '问答历史', desc: '按会话回溯历次推导与收藏条目', group: '记录' },
    { code: '§16', id: 'friends', title: '学习社区', desc: '同伴讨论、小组交流与学习动态', group: '记录' },
    { code: '§17', id: 'effects', title: '效果演示', desc: '典型题型可验证求解全流程样例', group: '目录' }
  ];

  // ---------- 中心学术星图数据模型（12 星宿：4 内环主星 + 8 外环辅星） ----------
  var STAR_DOMAINS = [
    { key: 'all', label: '全部星域' },
    { key: 'study', label: '研习体系' },
    { key: 'compute', label: '符号演算' },
    { key: 'practice', label: '练习巩固' },
    { key: 'record', label: '学情画像' }
  ];

  var STAR_NODES = [
    // 内环 · 核心主星（r = 104）
    {
      id: 'knowledge', code: '§03', name: '知识体系', orbit: 'inner', angle: -135, domain: 'study', domainLabel: '研习星域',
      summary: '完整覆盖同济版《线性代数》六章 48 个核心知识点，含定义、定理证明脉络与典型反例对照。',
      capability: '6 章结构化讲义 · 定理溯源', role: '学科概念基石',
      labelPos: 'top'
    },
    {
      id: 'chat', code: '§02', name: '智能问答', orbit: 'inner', angle: -45, domain: 'study', domainLabel: '研习星域',
      summary: '自然语言提问线性代数难题，优先给出明确结论与定理依据，支持分步启发式推导与公式渲染。',
      capability: '分步推导 · 知识库检索增强', role: '核心交互助教',
      labelPos: 'top'
    },
    {
      id: 'engine', code: '§08', name: '可验证引擎', orbit: 'inner', angle: 45, domain: 'compute', domainLabel: '演算星域',
      summary: '符号计算（SymPy）与数值计算（NumPy）双引擎交叉校验，每步恒等式自动回代验证误差。',
      capability: '符号 + 数值双核验 · 零幻觉计算', role: '计算权威核验',
      labelPos: 'bottom'
    },
    {
      id: 'visualizer', code: '§07', name: '几何可视化', orbit: 'inner', angle: 135, domain: 'compute', domainLabel: '演算星域',
      summary: '将抽象矩阵运算映射为 2D/3D 空间几何变换，直观观察基向量演化、行列式体积缩放与特征方向。',
      capability: '2D/3D 线性变换 · 特征向量动画', role: '几何直觉引擎',
      labelPos: 'bottom'
    },
    // 外环 · 进阶与巩固星宿（r = 192，与内环错开 22.5°）
    {
      id: 'topology', code: '§04', name: '拓扑图谱', orbit: 'outer', angle: -67.5, domain: 'study', domainLabel: '研习星域',
      summary: '以有向图呈现行列式、矩阵、秩、方程组与特征值之间的前置依赖，一键定位薄弱根因节点。',
      capability: '概念依赖网络 · 溯源诊断', role: '知识结构全景',
      labelPos: 'top'
    },
    {
      id: 'tools', code: '§06', name: '计算工具', orbit: 'outer', angle: -22.5, domain: 'compute', domainLabel: '演算星域',
      summary: '提供 16+ 项常用矩阵与向量在线运算工具：初等行变换、求逆、伴随矩阵、解空间基与正交化。',
      capability: '16+ 矩阵运算器 · 步骤清晰', role: '日常演草工具',
      labelPos: 'right'
    },
    {
      id: 'workflow', code: '§09', name: '智能工作流', orbit: 'outer', angle: 22.5, domain: 'compute', domainLabel: '演算星域',
      summary: '围绕拍图识题、分步诊断与同类变式出题构建自动化求解闭环，适合考前集中突破。',
      capability: '识图解题 · 步骤批改 · 变式题', role: '复合任务编排',
      labelPos: 'right'
    },
    {
      id: 'quiz', code: '§10', name: '测试中心', orbit: 'outer', angle: 67.5, domain: 'practice', domainLabel: '巩固星域',
      summary: '支持入门自适应诊断、分章节限时测验与综合组卷，迅速摸清知识盲区与掌握层次。',
      capability: '自适应入门诊断 · 智能组卷', role: '水平评测入口',
      labelPos: 'bottom'
    },
    {
      id: 'practice', code: '§11', name: '练习题库', orbit: 'outer', angle: 112.5, domain: 'practice', domainLabel: '巩固星域',
      summary: '按章节与题型精选 140+ 道线性代数典型习题，作答即反馈解析并将错题自动沉淀至错题本。',
      capability: '140+ 精选习题 · 即时解析', role: '定向刷题巩固',
      labelPos: 'bottom'
    },
    {
      id: 'mistakes', code: '§12', name: '错题本', orbit: 'outer', angle: 157.5, domain: 'practice', domainLabel: '巩固星域',
      summary: '自动归类高频失误知识点、计算错题消灭率并生成前置补救顺序，帮助彻底消灭薄弱环节。',
      capability: '错题归因 · 消灭率统计', role: '漏洞修复台账',
      labelPos: 'left'
    },
    {
      id: 'review', code: '§13', name: '每日复习', orbit: 'outer', angle: 202.5, domain: 'practice', domainLabel: '巩固星域',
      summary: '依据艾宾浩斯遗忘曲线安排每日复习队列，把容易遗忘的定理与题型推送到最佳复习节点。',
      capability: '间隔重复调度 · 连续打卡', role: '长期记忆引擎',
      labelPos: 'left'
    },
    {
      id: 'student', code: '§14', name: '学习画像', orbit: 'outer', angle: 247.5, domain: 'record', domainLabel: '画像星域',
      summary: '基于问答与练习轨迹构建多维学习画像、章节掌握热力图与个性化学习路径推荐。',
      capability: '能力雷达 · 掌握度热力图', role: '学情诊断中心',
      labelPos: 'top'
    }
  ];

  // 星宿连线（表达学科模块之间的天然逻辑关联）
  var STAR_EDGES = [
    // 内环核心四星构成稳固学术方阵
    ['knowledge', 'chat'],
    ['chat', 'engine'],
    ['engine', 'visualizer'],
    ['visualizer', 'knowledge'],
    // 研习星座
    ['knowledge', 'topology'],
    ['topology', 'chat'],
    ['knowledge', 'student'],
    // 演算星座
    ['chat', 'tools'],
    ['tools', 'engine'],
    ['engine', 'workflow'],
    ['workflow', 'quiz'],
    // 巩固与画像星座
    ['visualizer', 'practice'],
    ['quiz', 'practice'],
    ['practice', 'mistakes'],
    ['mistakes', 'review'],
    ['review', 'student'],
    ['student', 'topology']
  ];

  var SUB_LINKS = [
    { id: 'resources', label: '教学资源' },
    { id: 'history', label: '问答历史' },
    { id: 'friends', label: '学习社区' },
    { id: 'profile', label: '个人空间' },
    { id: 'effects', label: '效果演示' }
  ];

  var QUICK_PROMPTS = [
    { code: '问01', title: '求二阶矩阵 [[1,2],[3,8]] 的逆矩阵并验算', desc: '伴随矩阵法与初等行变换法对照推导', prompt: '求矩阵 [[1,2],[3,8]] 的逆矩阵，并给出验证步骤' },
    { code: '问02', title: '特征值与特征向量的几何意义', desc: '从不变直线与伸缩比例理解 Av = λv', prompt: '用几何直觉解释特征值与特征向量 Av = λv 的意义' },
    { code: '问03', title: '判断向量组线性相关性的常用判据', desc: '矩阵的秩、行列式与定义法对比', prompt: '总结判断向量组线性相关性的 3 种常用方法并举例' },
    { code: '问04', title: '矩阵可相似对角化的充要条件', desc: '代数重数、几何重数与实对称矩阵定理', prompt: '矩阵可以相似对角化的充要条件是什么？请举正反例' }
  ];

  var S2 = Math.SQRT1_2;
  var MATRIX_PRESETS = [
    { key: 'demo', label: '教材例题', note: '可逆剪切与拉伸，单位面积放大 1.25 倍，保留平面定向。', m: [1, 1.5, 0.5, 2] },
    { key: 'rotate', label: '旋转 45°', note: '正交变换矩阵，长度与夹角严格不变，det(A) = 1，无实特征方向。', m: [S2, -S2, S2, S2] },
    { key: 'shear', label: '水平错切', note: '平行于 x 轴错切，单位正方形变形为等底等高平行四边形，面积不变。', m: [1, 1.2, 0, 1] },
    { key: 'sym', label: '对称特征拉伸', note: '实对称矩阵具有两条相互正交的实特征直线（图中酒红虚线）。', m: [1.8, 0.6, 0.6, 1.2] },
    { key: 'reflect', label: '镜像反射', note: '关于直线 y = x 翻转平面，det(A) = -1，基向量相对定向反转。', m: [0, 1, 1, 0] },
    { key: 'singular', label: '奇异降维', note: '两列向量线性相关，整个二维平面被压缩到一条直线上，rank(A) = 1。', m: [1.2, 1.2, 0.8, 0.8] }
  ];

  function getViewTitle(viewId) {
    for (var i = 0; i < VIEW_META.length; i++) {
      if (VIEW_META[i].id === viewId) return VIEW_META[i].title;
    }
    return '首页总览';
  }

  function fmt(v) {
    var n = Number(v);
    if (!isFinite(n) || Math.abs(n) < 5e-4) return '0';
    var r = Math.round(n * 100) / 100;
    return Math.abs(r) < 5e-4 ? '0' : String(r);
  }

  function jumpToChatWithPrompt(promptText) {
    if (window.App && typeof App.switchView === 'function') {
      App.switchView('chat');
    }
    setTimeout(function () {
      var input = document.getElementById('chat-input');
      if (input) {
        input.value = promptText;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.focus();
      }
      if (window.ZhiyanMotion && window.ZhiyanMotion.toast) {
        window.ZhiyanMotion.toast('已将问题填入助教输入框，按回车即可推导', 'info');
      }
    }, 180);
  }

  // ---------- 1. 首页工程制图坐标辅助线 ----------
  function initEditorialDraftingCanvas(motionState) {
    var hero = document.querySelector('.home-hero.home-hero-v2');
    if (!hero || hero.querySelector('.ed-draft-canvas')) return;

    var canvas = document.createElement('canvas');
    canvas.className = 'ed-draft-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, hero.firstChild);

    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    var w = 0, h = 0, dpr = 1;
    var pointer = { tx: -1, ty: -1, x: -1, y: -1, active: false };

    function resize() {
      var rect = hero.getBoundingClientRect();
      w = Math.max(300, Math.floor(rect.width));
      h = Math.max(180, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      if (!pointer.active) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
      pointer.active = true;
    }, { passive: true });

    hero.addEventListener('mouseleave', function () { pointer.active = false; }, { passive: true });

    function draw() {
      requestAnimationFrame(draw);
      if (motionState.mode === 'reduced' || document.hidden) return;
      var homePanel = document.getElementById('view-home');
      if (homePanel && !homePanel.classList.contains('active')) return;

      ctx.clearRect(0, 0, w, h);
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark' || document.body.classList.contains('dark-theme');
      var ruleColor = isDark ? 'rgba(132, 169, 204, 0.16)' : 'rgba(22, 50, 79, 0.11)';
      var markColor = isDark ? 'rgba(213, 118, 104, 0.55)' : 'rgba(140, 45, 35, 0.45)';
      var textColor = isDark ? 'rgba(178, 173, 163, 0.55)' : 'rgba(125, 120, 110, 0.65)';

      if (!pointer.active) return;

      pointer.x += (pointer.tx - pointer.x) * 0.16;
      pointer.y += (pointer.ty - pointer.y) * 0.16;

      ctx.strokeStyle = ruleColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, pointer.y); ctx.lineTo(w, pointer.y);
      ctx.moveTo(pointer.x, 0); ctx.lineTo(pointer.x, h);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = markColor;
      ctx.beginPath();
      ctx.moveTo(pointer.x - 5, pointer.y); ctx.lineTo(pointer.x + 5, pointer.y);
      ctx.moveTo(pointer.x, pointer.y - 5); ctx.lineTo(pointer.x, pointer.y + 5);
      ctx.stroke();

      var nx = (((pointer.x / w) - 0.5) * 4).toFixed(2);
      var ny = ((0.5 - (pointer.y / h)) * 2).toFixed(2);
      ctx.fillStyle = textColor;
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText('(' + nx + ', ' + ny + ')', Math.min(w - 92, pointer.x + 10), Math.max(18, pointer.y - 8));
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(draw);
  }

  // ---------- 2. Vue 3 核心组件：中心学术功能星图枢纽 ----------
  function mountVueStarHub(Vue, pushToast) {
    var home = document.getElementById('view-home');
    if (!home || document.getElementById('vue-star-hub-root')) return;

    var section = document.createElement('section');
    section.className = 'home-section ed-star-section ed-vue-root';
    section.id = 'vue-star-hub-root';

    var hero = home.querySelector('.home-hero');
    if (hero && hero.nextSibling) {
      home.insertBefore(section, hero.nextSibling);
    } else {
      home.insertBefore(section, home.firstChild);
    }

    var CX = 340, CY = 260, R_IN = 104, R_OUT = 192, R_BEZEL = 232;

    // 预计算每个星宿坐标与标签定位
    var computedNodes = STAR_NODES.map(function (n) {
      var rad = (n.angle * Math.PI) / 180;
      var r = n.orbit === 'inner' ? R_IN : R_OUT;
      var x = CX + Math.cos(rad) * r;
      var y = CY + Math.sin(rad) * r;
      var lx = x, ly = y, anchor = 'middle', cyCode = y;
      if (n.labelPos === 'top') {
        ly = y - (n.orbit === 'inner' ? 18 : 16);
        cyCode = ly - 13;
        anchor = 'middle';
      } else if (n.labelPos === 'bottom') {
        ly = y + (n.orbit === 'inner' ? 24 : 21);
        cyCode = ly + 13;
        anchor = 'middle';
      } else if (n.labelPos === 'right') {
        lx = x + 17;
        ly = y + 4;
        cyCode = ly + 13;
        anchor = 'start';
      } else {
        lx = x - 17;
        ly = y + 4;
        cyCode = ly + 13;
        anchor = 'end';
      }
      return Object.assign({}, n, { x: x, y: y, lx: lx, ly: ly, cyCode: cyCode, anchor: anchor });
    });

    var nodeById = {};
    computedNodes.forEach(function (n) { nodeById[n.id] = n; });
    var innerNodes = computedNodes.filter(function (x) { return x.orbit === 'inner'; });

    // 外圈 72 刻度（每 5° 一条，每 30° 加长）
    var bezelTicks = [];
    for (var deg = 0; deg < 360; deg += 5) {
      var rd = (deg * Math.PI) / 180;
      var major = deg % 30 === 0;
      var r1 = R_BEZEL - (major ? 7 : 3.5);
      var r2 = R_BEZEL;
      bezelTicks.push({
        x1: CX + Math.cos(rd) * r1,
        y1: CY + Math.sin(rd) * r1,
        x2: CX + Math.cos(rd) * r2,
        y2: CY + Math.sin(rd) * r2,
        major: major
      });
    }

    var ref = Vue.ref;
    var computed = Vue.computed;

    Vue.createApp({
      setup: function () {
        var activeDomain = ref('all');
        var activeStarId = ref('chat');

        var activeStar = computed(function () {
          return nodeById[activeStarId.value] || computedNodes[1];
        });

        var neighborIds = computed(function () {
          var id = activeStarId.value;
          var set = {};
          STAR_EDGES.forEach(function (e) {
            if (e[0] === id) set[e[1]] = true;
            if (e[1] === id) set[e[0]] = true;
          });
          return set;
        });

        var activeNeighbors = computed(function () {
          return Object.keys(neighborIds.value).map(function (k) { return nodeById[k]; }).filter(Boolean);
        });

        var edges = computed(function () {
          var sel = activeStarId.value;
          var dom = activeDomain.value;
          return STAR_EDGES.map(function (pair, idx) {
            var a = nodeById[pair[0]];
            var b = nodeById[pair[1]];
            var isIncident = pair[0] === sel || pair[1] === sel;
            var domMatch = dom === 'all' || a.domain === dom || b.domain === dom;
            return {
              key: idx,
              x1: a.x, y1: a.y, x2: b.x, y2: b.y,
              highlight: isIncident,
              dim: !isIncident && !domMatch
            };
          });
        });

        function isStarDimmed(node) {
          if (activeDomain.value === 'all') return false;
          if (node.id === activeStarId.value) return false;
          return node.domain !== activeDomain.value;
        }

        function focusStar(node) {
          activeStarId.value = node.id;
        }

        function enterStar(node) {
          activeStarId.value = node.id;
          if (window.App && typeof App.switchView === 'function') {
            App.switchView(node.id);
          }
        }

        function selectDomain(key) {
          activeDomain.value = key;
          if (key !== 'all') {
            var first = computedNodes.find(function (n) { return n.domain === key; });
            if (first) activeStarId.value = first.id;
          }
        }

        function openDiag() {
          if (window.App && typeof App.switchView === 'function') {
            App.switchView('quiz');
            setTimeout(function () {
              if (window.QuizUI && typeof QuizUI.startAdaptiveQuiz === 'function') {
                QuizUI.startAdaptiveQuiz();
              }
            }, 160);
          }
        }

        function openSub(id) {
          if (window.App && typeof App.switchView === 'function') {
            App.switchView(id);
          }
        }

        function resetHub() {
          activeDomain.value = 'all';
          pushToast('已重置星域筛选，展示全部 12 项核心功能星宿', 'info');
        }

        // 生成 4 芒星路径
        function starPath(cx, cy, rOuter, rInner) {
          var pts = [];
          for (var i = 0; i < 8; i++) {
            var a = (i * Math.PI) / 4;
            var rr = i % 2 === 0 ? rOuter : rInner;
            pts.push((cx + Math.cos(a) * rr).toFixed(1) + ',' + (cy + Math.sin(a) * rr).toFixed(1));
          }
          return 'M' + pts.join(' L') + ' Z';
        }

        return {
          domains: STAR_DOMAINS,
          activeDomain: activeDomain,
          activeStarId: activeStarId,
          activeStar: activeStar,
          activeNeighbors: activeNeighbors,
          neighborIds: neighborIds,
          nodes: computedNodes,
          innerNodes: innerNodes,
          edges: edges,
          bezelTicks: bezelTicks,
          subLinks: SUB_LINKS,
          isStarDimmed: isStarDimmed,
          focusStar: focusStar,
          enterStar: enterStar,
          selectDomain: selectDomain,
          openDiag: openDiag,
          openSub: openSub,
          resetHub: resetHub,
          starPath: starPath
        };
      },
      template:
        '<div>' +
          '<div class="home-section-head">' +
            '<h2>图 0 · 秩研学科功能星图</h2>' +
            '<div class="ed-star-header-right">' +
              '<button v-for="d in domains" :key="d.key" type="button" class="ed-star-filter-btn" :class="{ active: activeDomain === d.key }" @click="selectDomain(d.key)">{{ d.label }}</button>' +
            '</div>' +
          '</div>' +
          '<div class="ed-star-shell">' +
            '<div class="ed-star-stage">' +
              '<svg class="ed-star-svg" viewBox="0 0 680 520" role="img" aria-label="秩研线性代数中心功能星图">' +
                '<!-- 外框天球经纬圆与刻度 -->' +
                '<circle cx="340" cy="260" r="232" fill="none" stroke="rgba(138,107,47,0.32)" stroke-width="1" />' +
                '<circle cx="340" cy="260" r="226" fill="none" stroke="rgba(22,50,79,0.12)" stroke-width="0.8" />' +
                '<g class="ed-star-orbit-ring">' +
                  '<line v-for="(tk, i) in bezelTicks" :key="i" :x1="tk.x1" :y1="tk.y1" :x2="tk.x2" :y2="tk.y2" :stroke="tk.major ? \'rgba(138,107,47,0.52)\' : \'rgba(138,107,47,0.22)\'" :stroke-width="tk.major ? 1.2 : 0.8" />' +
                  '<circle cx="340" cy="260" r="192" fill="none" stroke="rgba(138,107,47,0.28)" stroke-dasharray="4 5" stroke-width="1" />' +
                '</g>' +
                '<!-- 内环轨道与经纬十字线 -->' +
                '<circle cx="340" cy="260" r="104" fill="none" stroke="rgba(22,50,79,0.22)" stroke-width="1" />' +
                '<line x1="108" y1="260" x2="572" y2="260" stroke="rgba(22,50,79,0.08)" stroke-width="0.9" />' +
                '<line x1="340" y1="28" x2="340" y2="492" stroke="rgba(22,50,79,0.08)" stroke-width="0.9" />' +
                '<!-- 四象限学术注记 -->' +
                '<text x="48" y="42" class="ed-star-quad-lbl">IV · 学情画像</text>' +
                '<text x="632" y="42" text-anchor="end" class="ed-star-quad-lbl">I · 研习体系</text>' +
                '<text x="632" y="492" text-anchor="end" class="ed-star-quad-lbl">II · 符号演算</text>' +
                '<text x="48" y="492" class="ed-star-quad-lbl">III · 练习巩固</text>' +
                '<!-- 中心到内环四主星引力线 -->' +
                '<line v-for="n in innerNodes" :key="\'sp-\' + n.id" x1="340" y1="260" :x2="n.x" :y2="n.y" :stroke="activeStarId === n.id ? \'#16324F\' : \'rgba(22,50,79,0.16)\'" :stroke-width="activeStarId === n.id ? 1.5 : 0.9" stroke-dasharray="2 3" />' +
                '<!-- 星宿关联连线 -->' +
                '<line v-for="e in edges" :key="\'ed-\' + e.key" class="ed-star-edge" :x1="e.x1" :y1="e.y1" :x2="e.x2" :y2="e.y2" :stroke="e.highlight ? \'#8A6B2F\' : \'#16324F\'" :stroke-opacity="e.highlight ? 0.85 : (e.dim ? 0.06 : 0.18)" :stroke-width="e.highlight ? 1.7 : 1" />' +
                '<!-- 中心主星：秩研中枢 -->' +
                '<g class="ed-star-node" @click="resetHub" style="cursor:pointer;">' +
                  '<circle cx="340" cy="260" r="38" fill="#FDFCF9" stroke="#16324F" stroke-width="1.5" />' +
                  '<circle cx="340" cy="260" r="33" fill="none" stroke="#8A6B2F" stroke-dasharray="2 2" stroke-width="0.9" />' +
                  '<text x="340" y="257" text-anchor="middle" style="font-family:var(--ed-serif);font-size:15px;font-weight:700;fill:#16324F;">秩研</text>' +
                  '<text x="340" y="272" text-anchor="middle" style="font-family:var(--ed-mono);font-size:8.5px;letter-spacing:0.12em;fill:#8A6B2F;">HUB · 12</text>' +
                '</g>' +
                '<!-- 12 颗功能星宿节点 -->' +
                '<g v-for="n in nodes" :key="n.id" class="ed-star-node" :class="{ \'is-dimmed\': isStarDimmed(n) }" @mouseenter="focusStar(n)" @focus="focusStar(n)" @click="enterStar(n)" tabindex="0" role="button" :aria-label="\'进入\' + n.name">' +
                  '<circle class="ed-star-halo" :cx="n.x" :cy="n.y" :r="activeStarId === n.id ? (n.orbit === \'inner\' ? 19 : 15) : (neighborIds[n.id] ? 13 : 10)" :fill="activeStarId === n.id ? \'rgba(22,50,79,0.10)\' : \'transparent\'" :stroke="activeStarId === n.id ? \'#8C2D23\' : (neighborIds[n.id] ? \'#8A6B2F\' : \'rgba(22,50,79,0.22)\')" :stroke-width="activeStarId === n.id ? 1.4 : 0.9" />' +
                  '<path v-if="n.orbit === \'inner\'" :d="starPath(n.x, n.y, activeStarId === n.id ? 10 : 8.5, 3.6)" :fill="activeStarId === n.id ? \'#8C2D23\' : \'#16324F\'" />' +
                  '<circle v-else :cx="n.x" :cy="n.y" :r="activeStarId === n.id ? 6 : 4.5" :fill="activeStarId === n.id ? \'#8C2D23\' : (neighborIds[n.id] ? \'#8A6B2F\' : \'#16324F\')" stroke="#FDFCF9" stroke-width="1.2" />' +
                  '<text :x="n.lx" :y="n.ly" :text-anchor="n.anchor" class="ed-star-label" :class="{ \'is-primary\': n.orbit === \'inner\' }" :style="activeStarId === n.id ? \'fill:#8C2D23;\' : \'\'">{{ n.name }}</text>' +
                  '<text :x="n.lx" :y="n.cyCode" :text-anchor="n.anchor" class="ed-star-code-lbl">{{ n.code }}</text>' +
                '</g>' +
              '</svg>' +
              '<div class="ed-star-chart-foot">' +
                '<span>悬停预览星宿详情 · 单击直达对应功能模块</span>' +
                '<span>ATLAS COELESTIS · VUE 3</span>' +
              '</div>' +
            '</div>' +
            '<aside class="ed-star-inspector" aria-live="polite">' +
              '<div class="ed-star-kicker">' +
                '<span>STAR {{ activeStar.code }} · {{ activeStar.domainLabel }}</span>' +
                '<span class="ed-star-orbit-tag">{{ activeStar.orbit === "inner" ? "内环主星" : "外环星宿" }}</span>' +
              '</div>' +
              '<div>' +
                '<div class="ed-star-title">{{ activeStar.name }}</div>' +
                '<div class="ed-star-desc">{{ activeStar.summary }}</div>' +
              '</div>' +
              '<div class="ed-star-meta-list">' +
                '<div class="ed-star-meta-row"><span class="ed-star-meta-k">核心能力</span><span class="ed-star-meta-v">{{ activeStar.capability }}</span></div>' +
                '<div class="ed-star-meta-row"><span class="ed-star-meta-k">体系定位</span><span class="ed-star-meta-v">{{ activeStar.role }}</span></div>' +
              '</div>' +
              '<div>' +
                '<div class="ed-star-neighbors-title">星轨关联模块（点击跳转）</div>' +
                '<div class="ed-star-neighbors">' +
                  '<button v-for="nb in activeNeighbors" :key="nb.id" type="button" class="ed-star-neighbor-btn" @mouseenter="focusStar(nb)" @click="enterStar(nb)">{{ nb.code }} {{ nb.name }}</button>' +
                '</div>' +
              '</div>' +
              '<div class="ed-star-cta-row">' +
                '<button type="button" class="ed-btn primary" @click="enterStar(activeStar)">进入「{{ activeStar.name }}」 →</button>' +
                '<button type="button" class="ed-btn" @click="openDiag">入门诊断</button>' +
              '</div>' +
              '<div class="ed-star-sublinks">' +
                '<span class="ed-star-sublinks-lbl">其他入口：</span>' +
                '<button v-for="sl in subLinks" :key="sl.id" type="button" class="ed-star-sublink" @click="openSub(sl.id)">{{ sl.label }}</button>' +
              '</div>' +
            '</aside>' +
          '</div>' +
        '</div>'
    }).mount(section);
  }

  // ---------- 3. 首页公式索引条与章节渐显 ----------
  function initEditorialInteractions() {
    var strip = document.getElementById('home-formula-strip');
    if (strip && !strip.dataset.edFormulaBound) {
      strip.dataset.edFormulaBound = '1';
      var formulaQuestions = [
        '请讲解可逆矩阵与 A⁻¹A = I 的核心性质与求逆方法',
        '请用几何直觉讲解特征方程 Av = λv 的含义与求法',
        '请讲解相似对角化 A = PDP⁻¹ 的判定条件与计算步骤',
        '请通俗讲解奇异值分解 SVD（A = USVᵀ）的意义与应用',
        '请讲解向量正交投影公式 proj_u(v) 及其在施密特正交化中的作用'
      ];
      var chips = strip.querySelectorAll('.hf-formula');
      chips.forEach(function (chip, idx) {
        chip.title = '点击让助教讲解该核心恒等式';
        chip.addEventListener('click', function () {
          jumpToChatWithPrompt(formulaQuestions[idx] || '请讲解这个线性代数恒等式的代数与几何意义');
        });
      });
    }

    function bindReveals() {
      var targets = document.querySelectorAll('#view-home .home-section, #view-home .qa-arg-card');
      if (!('IntersectionObserver' in window)) {
        targets.forEach(function (el) { el.classList.add('is-visible'); });
        return;
      }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -16px 0px' });

      targets.forEach(function (el, idx) {
        if (el.dataset.edRevealBound) return;
        el.dataset.edRevealBound = '1';
        el.classList.add('ed-reveal');
        el.style.setProperty('--ed-delay', Math.min((idx % 3) * 50, 150) + 'ms');
        io.observe(el);
      });

      setTimeout(function () {
        targets.forEach(function (el) {
          var rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight + 160) el.classList.add('is-visible');
        });
      }, 340);
    }

    bindReveals();
    return { bindReveals: bindReveals };
  }

  // ---------- 4. Vue 3 交互式学术图版：二维线性变换 ----------
  function mountVueMatrixPlate(Vue, pushToast) {
    var home = document.getElementById('view-home');
    if (!home || document.getElementById('vue-matrix-lab-root')) return;

    var section = document.createElement('section');
    section.className = 'home-section ed-plate-section ed-vue-root';
    section.id = 'vue-matrix-lab-root';

    var personalSec = home.querySelector('.home-personal-section');
    if (personalSec && personalSec.nextSibling) {
      home.insertBefore(section, personalSec.nextSibling);
    } else {
      home.appendChild(section);
    }

    var ref = Vue.ref;
    var computed = Vue.computed;
    var watch = Vue.watch;
    var onMounted = Vue.onMounted;
    var onBeforeUnmount = Vue.onBeforeUnmount;

    Vue.createApp({
      setup: function () {
        var target = ref(MATRIX_PRESETS[0].m.slice());
        var current = ref(MATRIX_PRESETS[0].m.slice());
        var activePreset = ref('demo');
        var morphT = ref(1);
        var isPlaying = ref(false);
        var playDir = 1;
        var rafHandle = 0;
        var morphRaf = 0;

        function animateToTarget() {
          cancelAnimationFrame(morphRaf);
          function step() {
            var done = true;
            var next = current.value.slice();
            for (var i = 0; i < 4; i++) {
              var diff = target.value[i] - next[i];
              if (Math.abs(diff) > 0.002) {
                next[i] += diff * 0.2;
                done = false;
              } else {
                next[i] = target.value[i];
              }
            }
            current.value = next;
            if (!done) morphRaf = requestAnimationFrame(step);
          }
          morphRaf = requestAnimationFrame(step);
        }

        watch(target, animateToTarget, { deep: true });

        var eff = computed(function () {
          var t = morphT.value;
          var c = current.value;
          return [
            (1 - t) * 1 + t * c[0],
            t * c[1],
            t * c[2],
            (1 - t) * 1 + t * c[3]
          ];
        });

        var detVal = computed(function () {
          var a = target.value;
          return a[0] * a[3] - a[1] * a[2];
        });

        var traceVal = computed(function () {
          var a = target.value;
          return a[0] + a[3];
        });

        var rankVal = computed(function () {
          var a = target.value;
          if (Math.abs(detVal.value) > 1e-3) return 2;
          if (Math.abs(a[0]) > 1e-3 || Math.abs(a[1]) > 1e-3 || Math.abs(a[2]) > 1e-3 || Math.abs(a[3]) > 1e-3) return 1;
          return 0;
        });

        var eigenInfo = computed(function () {
          var a = target.value;
          var tr = traceVal.value;
          var det = detVal.value;
          var disc = tr * tr - 4 * det;
          if (disc >= -1e-4) {
            var s = Math.sqrt(Math.max(0, disc));
            var l1 = (tr + s) / 2;
            var l2 = (tr - s) / 2;
            var dirs = [];
            [l1, l2].forEach(function (lam) {
              var vx = a[1];
              var vy = lam - a[0];
              if (Math.hypot(vx, vy) < 1e-3) { vx = lam - a[3]; vy = a[2]; }
              var norm = Math.hypot(vx, vy);
              if (norm > 1e-3) {
                vx /= norm; vy /= norm;
                var dup = dirs.some(function (d) { return Math.abs(d.x * vy - d.y * vx) < 0.05; });
                if (!dup) dirs.push({ x: vx, y: vy, lam: lam });
              }
            });
            return {
              isReal: true,
              text: fmt(l1) + ', ' + fmt(l2),
              note: Math.abs(l1 - l2) < 1e-2 ? '重实特征值' : '两实特征值（图中酒红虚线为不变方向）',
              dirs: dirs
            };
          }
          var re = tr / 2;
          var im = Math.sqrt(-disc) / 2;
          return { isReal: false, text: fmt(re) + ' ± ' + fmt(im) + 'i', note: '共轭复特征值（含平面旋转）', dirs: [] };
        });

        var detMeta = computed(function () {
          var d = detVal.value;
          if (Math.abs(d) < 1e-2) {
            return { note: '奇异不可逆 · 面积压缩为 0', cls: 'is-zero', fill: 'rgba(140, 45, 35, 0.14)', stroke: '#8C2D23' };
          }
          if (d < 0) {
            return { note: '反向翻转 · 面积倍率 ' + fmt(Math.abs(d)), cls: 'is-flip', fill: 'rgba(140, 45, 35, 0.14)', stroke: '#8C2D23' };
          }
          return { note: '保向可逆 · 面积倍率 ' + fmt(d), cls: 'is-ok', fill: 'rgba(22, 50, 79, 0.13)', stroke: '#16324F' };
        });

        var currentNote = computed(function () {
          for (var i = 0; i < MATRIX_PRESETS.length; i++) {
            if (MATRIX_PRESETS[i].key === activePreset.value) return MATRIX_PRESETS[i].note;
          }
          return '自定义二阶线性变换：拖动矩阵元素或下方参数 t，观察基向量与单位面积同步演化。';
        });

        var CX = 200, CY = 150, SCALE = 38;
        function toSvg(x, y) { return [CX + x * SCALE, CY - y * SCALE]; }
        function applyEff(x, y) {
          var m = eff.value;
          return [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
        }

        var gridLines = computed(function () {
          var lines = [];
          [-3, -2, -1, 0, 1, 2, 3].forEach(function (k) {
            var p1 = applyEff(k, -3), p2 = applyEff(k, 3);
            var s1 = toSvg(p1[0], p1[1]), s2 = toSvg(p2[0], p2[1]);
            lines.push({ x1: s1[0], y1: s1[1], x2: s2[0], y2: s2[1], major: k === 0 });
            var q1 = applyEff(-3, k), q2 = applyEff(3, k);
            var t1 = toSvg(q1[0], q1[1]), t2 = toSvg(q2[0], q2[1]);
            lines.push({ x1: t1[0], y1: t1[1], x2: t2[0], y2: t2[1], major: k === 0 });
          });
          return lines;
        });

        var origUnitSquare = computed(function () {
          return [toSvg(0, 0), toSvg(1, 0), toSvg(1, 1), toSvg(0, 1)]
            .map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
        });

        var unitSquarePoints = computed(function () {
          var p0 = toSvg(0, 0);
          var e1 = applyEff(1, 0);
          var e2 = applyEff(0, 1);
          return [p0, toSvg(e1[0], e1[1]), toSvg(e1[0] + e2[0], e1[1] + e2[1]), toSvg(e2[0], e2[1])]
            .map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
        });

        var eigenAxes = computed(function () {
          if (!eigenInfo.value.isReal) return [];
          return eigenInfo.value.dirs.map(function (d) {
            var a = toSvg(-d.x * 4.5, -d.y * 4.5);
            var b = toSvg(d.x * 4.5, d.y * 4.5);
            return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] };
          });
        });

        var basisVectors = computed(function () {
          var e1 = applyEff(1, 0);
          var e2 = applyEff(0, 1);
          var s1 = toSvg(e1[0], e1[1]);
          var s2 = toSvg(e2[0], e2[1]);
          return {
            e1: { x: s1[0], y: s1[1], label: '(' + fmt(e1[0]) + ', ' + fmt(e1[1]) + ')' },
            e2: { x: s2[0], y: s2[1], label: '(' + fmt(e2[0]) + ', ' + fmt(e2[1]) + ')' }
          };
        });

        function applyPreset(p) {
          activePreset.value = p.key;
          target.value = p.m.slice();
          if (morphT.value < 0.25) morphT.value = 1;
          pushToast('已载入图版预设：' + p.label, 'info');
        }

        function onManualEdit(idx, val) {
          activePreset.value = 'custom';
          var arr = target.value.slice();
          arr[idx] = Number(val);
          target.value = arr;
        }

        function togglePlay() {
          isPlaying.value = !isPlaying.value;
          if (isPlaying.value) {
            if (morphT.value >= 0.99) morphT.value = 0;
            playDir = 1;
            var loop = function () {
              if (!isPlaying.value) return;
              morphT.value = Math.max(0, Math.min(1, morphT.value + 0.012 * playDir));
              if (morphT.value >= 1) playDir = -1;
              else if (morphT.value <= 0) playDir = 1;
              rafHandle = requestAnimationFrame(loop);
            };
            rafHandle = requestAnimationFrame(loop);
          } else {
            cancelAnimationFrame(rafHandle);
          }
        }

        function sendToTutor() {
          var a = target.value.map(fmt);
          var q = '请分析二阶矩阵 A = [[' + a[0] + ', ' + a[1] + '], [' + a[2] + ', ' + a[3] + ']] 的行列式、秩、特征值、可逆性及线性变换几何意义，并给出验证。';
          jumpToChatWithPrompt(q);
        }

        function openView(id) {
          if (window.App && typeof App.switchView === 'function') App.switchView(id);
        }

        onMounted(function () {
          morphT.value = 0;
          var start = performance.now();
          var intro = function (now) {
            var p = Math.min(1, (now - start) / 860);
            morphT.value = 1 - Math.pow(1 - p, 3);
            if (p < 1) requestAnimationFrame(intro);
          };
          requestAnimationFrame(intro);
        });

        onBeforeUnmount(function () {
          cancelAnimationFrame(rafHandle);
          cancelAnimationFrame(morphRaf);
        });

        return {
          presets: MATRIX_PRESETS,
          activePreset: activePreset,
          target: target,
          morphT: morphT,
          isPlaying: isPlaying,
          detVal: detVal,
          traceVal: traceVal,
          rankVal: rankVal,
          eigenInfo: eigenInfo,
          detMeta: detMeta,
          currentNote: currentNote,
          gridLines: gridLines,
          origUnitSquare: origUnitSquare,
          unitSquarePoints: unitSquarePoints,
          eigenAxes: eigenAxes,
          basisVectors: basisVectors,
          applyPreset: applyPreset,
          onManualEdit: onManualEdit,
          togglePlay: togglePlay,
          sendToTutor: sendToTutor,
          openView: openView,
          fmt: fmt
        };
      },
      template:
        '<div>' +
          '<div class="home-section-head">' +
            '<h2>图 1 · 二维线性变换与不变方向实验</h2>' +
            '<span class="ed-plate-folio"><span class="ed-plate-folio-tag">PLATE 01</span><span>Vue 3 实时演算</span></span>' +
          '</div>' +
          '<div class="ed-plate-card">' +
            '<div class="ed-plate-figure">' +
              '<div class="ed-svg-frame">' +
                '<div class="ed-svg-caption-top">M(t) = (1 - t)I + tA · t = {{ fmt(morphT) }}</div>' +
                '<svg class="ed-svg-canvas" viewBox="0 0 400 300" role="img" aria-label="二维线性变换学术图版">' +
                  '<defs>' +
                    '<marker id="ed-arr-e1" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
                      '<path d="M 0 1 L 10 5 L 0 9 z" fill="#16324F" />' +
                    '</marker>' +
                    '<marker id="ed-arr-e2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
                      '<path d="M 0 1 L 10 5 L 0 9 z" fill="#8C2D23" />' +
                    '</marker>' +
                  '</defs>' +
                  '<line x1="0" y1="150" x2="400" y2="150" stroke="rgba(125,120,110,0.32)" stroke-dasharray="3 3" stroke-width="1" />' +
                  '<line x1="200" y1="0" x2="200" y2="300" stroke="rgba(125,120,110,0.32)" stroke-dasharray="3 3" stroke-width="1" />' +
                  '<polygon :points="origUnitSquare" fill="none" stroke="rgba(125,120,110,0.42)" stroke-dasharray="3 3" stroke-width="1" />' +
                  '<line v-for="(ax, idx) in eigenAxes" :key="\'eg\' + idx" :x1="ax.x1" :y1="ax.y1" :x2="ax.x2" :y2="ax.y2" stroke="rgba(140,45,35,0.46)" stroke-dasharray="5 4" stroke-width="1.2" />' +
                  '<line v-for="(g, i) in gridLines" :key="i" :x1="g.x1" :y1="g.y1" :x2="g.x2" :y2="g.y2" :stroke="g.major ? \'rgba(22,50,79,0.48)\' : \'rgba(22,50,79,0.14)\'" :stroke-width="g.major ? 1.4 : 0.9" />' +
                  '<polygon :points="unitSquarePoints" :fill="detMeta.fill" :stroke="detMeta.stroke" stroke-width="1.5" />' +
                  '<line x1="200" y1="150" :x2="basisVectors.e1.x" :y2="basisVectors.e1.y" stroke="#16324F" stroke-width="2.4" stroke-linecap="round" marker-end="url(#ed-arr-e1)" />' +
                  '<line x1="200" y1="150" :x2="basisVectors.e2.x" :y2="basisVectors.e2.y" stroke="#8C2D23" stroke-width="2.4" stroke-linecap="round" marker-end="url(#ed-arr-e2)" />' +
                  '<circle cx="200" cy="150" r="3" fill="#141921" />' +
                '</svg>' +
                '<div class="ed-svg-legend">' +
                  '<span class="ed-legend-item" style="color:#16324F;">Ae₁ = {{ basisVectors.e1.label }}</span>' +
                  '<span class="ed-legend-item" style="color:#8C2D23;">Ae₂ = {{ basisVectors.e2.label }}</span>' +
                '</div>' +
              '</div>' +
              '<div class="ed-scrubber-bar">' +
                '<button type="button" class="ed-play-btn" @click="togglePlay">{{ isPlaying ? "暂停插值" : "播放变换" }}</button>' +
                '<input class="ed-range" type="range" min="0" max="1" step="0.01" v-model.number="morphT" aria-label="变换插值进度" />' +
                '<span class="ed-mono-val">t = {{ fmt(morphT) }}</span>' +
              '</div>' +
              '<div class="ed-figure-note">注：{{ currentNote }}</div>' +
            '</div>' +
            '<div class="ed-plate-ledger">' +
              '<div class="ed-preset-row">' +
                '<button v-for="p in presets" :key="p.key" type="button" class="ed-preset-tab" :class="{ active: activePreset === p.key }" @click="applyPreset(p)">{{ p.label }}</button>' +
              '</div>' +
              '<div class="ed-matrix-editor">' +
                '<div class="ed-matrix-lhs">A =</div>' +
                '<div class="ed-matrix-bracket">' +
                  '<div class="ed-mcell"><div class="ed-mcell-top"><span>a₁₁</span><span class="ed-mcell-num">{{ fmt(target[0]) }}</span></div><input class="ed-range" type="range" min="-2.5" max="2.5" step="0.05" :value="target[0]" @input="onManualEdit(0, $event.target.value)" /></div>' +
                  '<div class="ed-mcell"><div class="ed-mcell-top"><span>a₁₂</span><span class="ed-mcell-num">{{ fmt(target[1]) }}</span></div><input class="ed-range" type="range" min="-2.5" max="2.5" step="0.05" :value="target[1]" @input="onManualEdit(1, $event.target.value)" /></div>' +
                  '<div class="ed-mcell"><div class="ed-mcell-top"><span>a₂₁</span><span class="ed-mcell-num">{{ fmt(target[2]) }}</span></div><input class="ed-range" type="range" min="-2.5" max="2.5" step="0.05" :value="target[2]" @input="onManualEdit(2, $event.target.value)" /></div>' +
                  '<div class="ed-mcell"><div class="ed-mcell-top"><span>a₂₂</span><span class="ed-mcell-num">{{ fmt(target[3]) }}</span></div><input class="ed-range" type="range" min="-2.5" max="2.5" step="0.05" :value="target[3]" @input="onManualEdit(3, $event.target.value)" /></div>' +
                '</div>' +
              '</div>' +
              '<table class="ed-spec-table" aria-label="矩阵不变量台账">' +
                '<tbody>' +
                  '<tr><th>行列式 det(A)</th><td class="ed-spec-num" :class="detMeta.cls">{{ fmt(detVal) }}</td><td class="ed-spec-note">{{ detMeta.note }}</td></tr>' +
                  '<tr><th>特征值 λ₁, λ₂</th><td class="ed-spec-num">{{ eigenInfo.text }}</td><td class="ed-spec-note">{{ eigenInfo.note }}</td></tr>' +
                  '<tr><th>矩阵的秩 rank(A)</th><td class="ed-spec-num">{{ rankVal }} / 2</td><td class="ed-spec-note">{{ rankVal === 2 ? "列满秩 · 线性无关" : "列相关 · 维数退化" }}</td></tr>' +
                  '<tr><th>矩阵的迹 tr(A)</th><td class="ed-spec-num">{{ fmt(traceVal) }}</td><td class="ed-spec-note">主对角元之和 = λ₁ + λ₂</td></tr>' +
                '</tbody>' +
              '</table>' +
              '<div class="ed-plate-actions">' +
                '<button type="button" class="ed-btn primary" @click="sendToTutor">发送给助教深度解析 →</button>' +
                '<button type="button" class="ed-btn" @click="openView(\'visualizer\')">3D 空间演示</button>' +
                '<button type="button" class="ed-btn" @click="openView(\'engine\')">双引擎校验</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>'
    }).mount(section);
  }

  // ---------- 5. Vue 3 极简书签索引栏 + Ctrl+K 目录检索 + 墨条提示栈 ----------
  function mountVueEditorialOverlay(Vue, motionState, applyMotionClass) {
    if (document.getElementById('vue-global-overlay-root')) return null;

    var host = document.createElement('div');
    host.id = 'vue-global-overlay-root';
    host.className = 'ed-vue-root';
    document.body.appendChild(host);

    var ref = Vue.ref;
    var computed = Vue.computed;
    var nextTick = Vue.nextTick;
    var onMounted = Vue.onMounted;
    var onBeforeUnmount = Vue.onBeforeUnmount;

    var currentViewRef = ref((window.App && App.currentView) || 'home');
    var routeRunning = ref(false);
    var toasts = ref([]);
    var toastSeq = 1;
    var motionModeRef = ref(motionState.mode);

    function pushToast(text, type) {
      var id = toastSeq++;
      toasts.value.push({ id: id, text: text, type: type || 'info' });
      if (toasts.value.length > 3) toasts.value.shift();
      setTimeout(function () {
        toasts.value = toasts.value.filter(function (t) { return t.id !== id; });
      }, 2600);
    }

    function triggerRouteGlide(viewId) {
      currentViewRef.value = viewId || 'home';
      if (motionModeRef.value === 'reduced') return;
      routeRunning.value = false;
      requestAnimationFrame(function () {
        routeRunning.value = true;
        setTimeout(function () { routeRunning.value = false; }, 500);
      });
    }

    Vue.createApp({
      setup: function () {
        var cmdOpen = ref(false);
        var query = ref('');
        var activeIdx = ref(0);
        var inputEl = ref(null);

        var motionLabel = computed(function () {
          return motionModeRef.value === 'reduced' ? '动效：静止' : '动效：精雅';
        });

        var currentViewLabel = computed(function () {
          return '§ ' + getViewTitle(currentViewRef.value);
        });

        var allCommands = computed(function () {
          var list = [];
          VIEW_META.forEach(function (v) {
            list.push({
              key: 'view:' + v.id, code: v.code, title: v.title, desc: v.desc, group: v.group,
              run: function () { if (window.App && typeof App.switchView === 'function') App.switchView(v.id); }
            });
          });
          QUICK_PROMPTS.forEach(function (qp, idx) {
            list.push({
              key: 'prompt:' + idx, code: qp.code, title: qp.title, desc: qp.desc, group: '提问',
              run: function () { jumpToChatWithPrompt(qp.prompt); }
            });
          });
          list.push({
            key: 'act:motion', code: '效01',
            title: '切换页面动效（当前：' + (motionModeRef.value === 'reduced' ? '静止' : '精雅') + '）',
            desc: '在精雅纸面过渡与完全静止模式间切换', group: '设置',
            run: function () { toggleMotionMode(); }
          });
          list.push({
            key: 'act:top', code: '页首', title: '返回当前页面顶部', desc: '平滑滚动至卷首', group: '操作',
            run: function () { window.scrollTo({ top: 0, behavior: 'smooth' }); }
          });
          return list;
        });

        var filteredCommands = computed(function () {
          var q = query.value.trim().toLowerCase();
          if (!q) return allCommands.value;
          return allCommands.value.filter(function (c) {
            return (c.code + ' ' + c.title + ' ' + c.desc + ' ' + c.group).toLowerCase().indexOf(q) >= 0;
          });
        });

        function openCmd() {
          cmdOpen.value = true;
          query.value = '';
          activeIdx.value = 0;
          nextTick(function () { if (inputEl.value) inputEl.value.focus(); });
        }

        function closeCmd() { cmdOpen.value = false; }

        function runCmd(item) {
          closeCmd();
          if (item && typeof item.run === 'function') item.run();
        }

        function toggleMotionMode() {
          var next = motionModeRef.value === 'reduced' ? 'editorial' : 'reduced';
          motionModeRef.value = next;
          motionState.mode = next;
          try { localStorage.setItem('zhiyan_motion_mode', next); } catch (e) {}
          applyMotionClass(next);
          pushToast(next === 'reduced' ? '已切换为静止阅读模式' : '已开启精雅纸面动效', 'success');
        }

        function onKeydown(e) {
          if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
            e.preventDefault();
            if (cmdOpen.value) closeCmd();
            else openCmd();
            return;
          }
          if (!cmdOpen.value) return;
          var list = filteredCommands.value;
          if (e.key === 'Escape') { e.preventDefault(); closeCmd(); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); if (list.length) activeIdx.value = (activeIdx.value + 1) % list.length; }
          else if (e.key === 'ArrowUp') { e.preventDefault(); if (list.length) activeIdx.value = (activeIdx.value - 1 + list.length) % list.length; }
          else if (e.key === 'Enter') { e.preventDefault(); if (list[activeIdx.value]) runCmd(list[activeIdx.value]); }
        }

        onMounted(function () { window.addEventListener('keydown', onKeydown); });
        onBeforeUnmount(function () { window.removeEventListener('keydown', onKeydown); });

        return {
          routeRunning: routeRunning, toasts: toasts, cmdOpen: cmdOpen, query: query,
          activeIdx: activeIdx, inputEl: inputEl, motionLabel: motionLabel,
          currentViewLabel: currentViewLabel, filteredCommands: filteredCommands,
          openCmd: openCmd, closeCmd: closeCmd, runCmd: runCmd, toggleMotionMode: toggleMotionMode
        };
      },
      template:
        '<div>' +
          '<div class="vm-route-bar" :class="{ \'is-running\': routeRunning }" aria-hidden="true"></div>' +
          '<TransitionGroup name="ed-toast" tag="div" class="ed-toast-stack" aria-live="polite">' +
            '<div v-for="t in toasts" :key="t.id" class="ed-toast-slip" :class="\'type-\' + t.type">{{ t.text }}</div>' +
          '</TransitionGroup>' +
          '<div class="ed-bookmark-bar" role="region" aria-label="目录与阅读控制">' +
            '<button type="button" class="ed-bm-btn primary" @click="openCmd" title="打开目录检索 (Ctrl+K)">' +
              '<span>目录检索</span><span class="ed-bm-kbd ed-bm-hide-sm">Ctrl K</span>' +
            '</button>' +
            '<button type="button" class="ed-bm-btn" @click="toggleMotionMode" title="切换纸面动效与静止模式"><span>{{ motionLabel }}</span></button>' +
            '<span class="ed-bm-current ed-bm-hide-sm">{{ currentViewLabel }}</span>' +
          '</div>' +
          '<Transition name="ed-modal">' +
            '<div v-if="cmdOpen" class="ed-cmd-backdrop" @click.self="closeCmd">' +
              '<div class="ed-cmd-dialog" role="dialog" aria-modal="true" aria-label="学术目录检索">' +
                '<div class="ed-cmd-head">' +
                  '<input ref="inputEl" v-model="query" class="ed-cmd-input" type="text" placeholder="检索章节模块、线代核心问题或阅读设置…" @input="activeIdx = 0" />' +
                  '<span class="ed-cmd-esc" @click="closeCmd">ESC</span>' +
                '</div>' +
                '<div class="ed-cmd-list">' +
                  '<div v-for="(item, idx) in filteredCommands" :key="item.key" class="ed-cmd-row" :class="{ \'is-active\': idx === activeIdx }" @mouseenter="activeIdx = idx" @click="runCmd(item)">' +
                    '<div class="ed-cmd-left">' +
                      '<span class="ed-cmd-code">{{ item.code }}</span>' +
                      '<div style="min-width:0;"><div class="ed-cmd-title">{{ item.title }}</div><div class="ed-cmd-desc">{{ item.desc }}</div></div>' +
                    '</div>' +
                    '<span class="ed-cmd-group">{{ item.group }}</span>' +
                  '</div>' +
                  '<div v-if="!filteredCommands.length" class="ed-cmd-empty">未检索到匹配条目，可尝试输入「矩阵」「特征值」「错题」或「可视化」</div>' +
                '</div>' +
                '<div class="ed-cmd-foot"><span>↑↓ 移动 · Enter 打开 · Esc 返回</span><span>ZHIYAN · VUE 3</span></div>' +
              '</div>' +
            '</div>' +
          '</Transition>' +
        '</div>'
    }).mount(host);

    return { pushToast: pushToast, triggerRouteGlide: triggerRouteGlide };
  }

  // ---------- 6. 纸面切页过渡钩子 ----------
  function hookViewTransitions(motionState, onViewSwitched, inter) {
    if (!window.App || typeof App.switchView !== 'function' || App._edWrapped) return;
    var origSwitch = App.switchView.bind(App);
    App._edWrapped = true;
    App.switchView = function (view, opts) {
      var res = origSwitch(view, opts);
      try {
        var panel = document.getElementById('view-' + view);
        if (panel && motionState.mode !== 'reduced') {
          panel.classList.remove('ed-view-enter');
          void panel.offsetWidth;
          panel.classList.add('ed-view-enter');
        }
        onViewSwitched(view);
        if (view === 'home' && inter) setTimeout(inter.bindReveals, 100);
      } catch (e) {}
      return res;
    };
  }

  // ---------- 0. 防止 KaTeX auto-render 破坏 Vue 3 Fragment 锚点节点 ----------
  function protectVueFromKatex() {
    function wrapRenderMath() {
      if (typeof window.renderMathInElement === 'function' && !window.renderMathInElement._edProtected) {
        var origRmi = window.renderMathInElement;
        var wrapped = function (el, opts) {
          var nextOpts = Object.assign({}, opts || {});
          var ignored = Array.isArray(nextOpts.ignoredClasses) ? nextOpts.ignoredClasses.slice() : [];
          if (ignored.indexOf('ed-vue-root') < 0) ignored.push('ed-vue-root');
          nextOpts.ignoredClasses = ignored;
          return origRmi(el, nextOpts);
        };
        wrapped._edProtected = true;
        window.renderMathInElement = wrapped;
      }
    }
    wrapRenderMath();
    if (window.App && typeof App.renderLatexInElement === 'function' && !App.renderLatexInElement._edProtected) {
      var origLatex = App.renderLatexInElement.bind(App);
      var wrappedLatex = function (el) {
        wrapRenderMath();
        return origLatex(el);
      };
      wrappedLatex._edProtected = true;
      App.renderLatexInElement = wrappedLatex;
    }
  }

  function bootstrap() {
    if (typeof window.Vue === 'undefined' || !window.Vue.createApp) {
      console.warn('[editorial-vue] Vue 3 runtime 未加载');
      return;
    }
    protectVueFromKatex();

    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var saved = '';
    try { saved = localStorage.getItem('zhiyan_motion_mode') || ''; } catch (e) {}
    var initialMode = saved === 'reduced' ? 'reduced' : (prefersReduced ? 'reduced' : 'editorial');
    var motionState = { mode: initialMode };

    function applyMotionClass(mode) {
      document.body.classList.toggle('ed-motion-on', mode !== 'reduced');
      document.body.classList.toggle('ed-motion-reduced', mode === 'reduced');
    }
    applyMotionClass(initialMode);

    var overlay = mountVueEditorialOverlay(window.Vue, motionState, applyMotionClass);
    var pushToast = overlay ? overlay.pushToast : function () {};

    mountVueStarHub(window.Vue, pushToast);
    mountVueMatrixPlate(window.Vue, pushToast);
    initEditorialDraftingCanvas(motionState);
    var inter = initEditorialInteractions();
    hookViewTransitions(motionState, function (v) {
      if (overlay) overlay.triggerRouteGlide(v);
    }, inter);

    window.ZhiyanMotion = {
      version: '3.0.0-academic-star-map-vue3',
      vueVersion: window.Vue.version || '3',
      toast: pushToast,
      getMode: function () { return motionState.mode; }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
