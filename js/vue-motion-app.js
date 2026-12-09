/**
 * 秩研 Agent · Vue 3 动态前端与交互动效层 (js/vue-motion-app.js)
 *
 * 架构说明：
 * - 基于本地零构建 Vue 3 (lib/vue/vue.global.prod.js) 渐进式集成，100% 保留原有 20 个业务视图。
 * - 提供四个核心 Vue 3 响应式模块：
 *   1. 动态流光网格 + 交互式线性代数向量场背景画布（跟随鼠标偏转）
 *   2. 首页 Vue 3 交互式 2×2 线性变换动态实验室（实时矩阵网格形变、特征方向、行列式面积可视化与连续插值动画）
 *   3. 全局 Vue 3 悬浮状态坞 + Ctrl+K 快捷命令面板（<Transition> 模糊搜索全站视图/题型/主题）+ 动态通知栈（<TransitionGroup>）
 *   4. 全局动效编排器（视图切换弹性过渡、顶部流光进度条、滚动交错入场、卡片 3D 悬浮倾斜与按钮涟漪）
 */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var VIEW_META = [
    { id: 'home', title: '首页总览', desc: '英雄区、交互矩阵实验室与学习建议', icon: '🏠', group: '导航' },
    { id: 'chat', title: '智能问答助教', desc: '分步推导、公式核验与对话式学习', icon: '💬', group: '学习' },
    { id: 'knowledge', title: '知识体系', desc: '对齐同济版《线性代数》全章节精讲', icon: '📘', group: '学习' },
    { id: 'topology', title: '知识点拓扑图谱', desc: 'ECharts 前置依赖与知识网络图谱', icon: '🕸️', group: '学习' },
    { id: 'resources', title: '教学资源', desc: '自编样卷、讲义与拓展资料', icon: '📂', group: '学习' },
    { id: 'tools', title: '计算工具', desc: '矩阵求逆、行列式、秩与方程组求解', icon: '🧮', group: '计算' },
    { id: 'visualizer', title: '几何可视化', desc: '2D/3D 线性变换与特征向量动画演示', icon: '📐', group: '计算' },
    { id: 'engine', title: '可验证计算引擎', desc: '符号 + 数值双引擎交叉校验', icon: '✅', group: '计算' },
    { id: 'workflow', title: '智能工作流', desc: '拍图解题、错题诊断与变式出题', icon: '⚡', group: '计算' },
    { id: 'quiz', title: '测试中心', desc: '章节测验与综合能力评测', icon: '📝', group: '巩固' },
    { id: 'practice', title: '练习题库', desc: '按知识点定向刷题与即时反馈', icon: '🎯', group: '巩固' },
    { id: 'mistakes', title: '错题本', desc: '错题归因、消灭率统计与薄弱链路', icon: '📌', group: '巩固' },
    { id: 'review', title: '每日复习', desc: '艾宾浩斯间隔重复复习计划', icon: '⏰', group: '巩固' },
    { id: 'student', title: '学习画像', desc: '八维能力雷达与知识点掌握热力图', icon: '📊', group: '成长' },
    { id: 'history', title: '问答历史', desc: '按会话回溯历次推导与收藏记录', icon: '🕘', group: '成长' },
    { id: 'friends', title: '学习社区', desc: '好友交流、学习小组与动态广场', icon: '👥', group: '成长' },
    { id: 'effects', title: '效果演示', desc: '典型案例与可验证求解全流程展示', icon: '✨', group: '导航' }
  ];

  var QUICK_PROMPTS = [
    { title: '求矩阵 [[1,2],[3,8]] 的逆矩阵并验证', desc: '发送给助教演示伴随矩阵与初等变换法', icon: '🔍', prompt: '求矩阵 [[1,2],[3,8]] 的逆矩阵，并给出验证步骤' },
    { title: '特征值与特征向量的几何意义是什么？', desc: '结合拉伸与不变子空间直觉理解 Av = λv', icon: '💡', prompt: '用几何直觉解释特征值与特征向量 Av = λv 的意义' },
    { title: '如何判断向量组是否线性相关？', desc: '秩判别法、行列式判别法与构造反例', icon: '🧩', prompt: '总结判断向量组线性相关性的 3 种常用方法并举例' },
    { title: '矩阵可对角化的充要条件是什么？', desc: '几何重数、代数重数与实对称矩阵性质', icon: '📐', prompt: '矩阵可以相似对角化的充要条件是什么？请举正反例' }
  ];

  var MATRIX_PRESETS = [
    { key: 'demo', label: '教材例题', desc: '可逆拉伸与倾斜（det = 2）', m: [1, 2, 1, 3] },
    { key: 'rotate', label: '旋转 45°', desc: '正交保距旋转（det = 1）', m: [0.71, -0.71, 0.71, 0.71] },
    { key: 'shear', label: '水平错切', desc: '等面积错切变换（det = 1）', m: [1, 1.2, 0, 1] },
    { key: 'sym', label: '对称特征拉伸', desc: '正交特征方向实特征值', m: [1.8, 0.6, 0.6, 1.2] },
    { key: 'reflect', label: '镜像反射', desc: '翻转定向（det = -1）', m: [0, 1, 1, 0] },
    { key: 'singular', label: '奇异降维', desc: '空间压缩为直线（det = 0）', m: [1.2, 1.2, 0.8, 0.8] }
  ];

  function getViewTitle(viewId) {
    for (var i = 0; i < VIEW_META.length; i++) {
      if (VIEW_META[i].id === viewId) return VIEW_META[i].title;
    }
    return '秩研 Agent';
  }

  function safeFormatNum(v) {
    var n = Number(v);
    if (!isFinite(n)) return '0';
    if (Math.abs(n) < 1e-4) return '0';
    return String(Math.round(n * 100) / 100);
  }

  // ---------- 1. 动态流光背景 + 交互式线性代数向量场 ----------
  function initHeroDynamicAtmosphere(motionState) {
    var hero = document.querySelector('.home-hero.home-hero-v2');
    if (!hero || hero.querySelector('.vm-aurora-layer')) return;

    var aurora = document.createElement('div');
    aurora.className = 'vm-aurora-layer';
    aurora.setAttribute('aria-hidden', 'true');
    aurora.innerHTML =
      '<div class="vm-aurora-orb orb-1"></div>' +
      '<div class="vm-aurora-orb orb-2"></div>' +
      '<div class="vm-aurora-orb orb-3"></div>';
    hero.insertBefore(aurora, hero.firstChild);

    var canvas = document.createElement('canvas');
    canvas.className = 'vm-vector-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, aurora.nextSibling);

    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;

    var mouse = { x: -9999, y: -9999, active: false };
    var w = 0, h = 0, dpr = 1, rafId = 0;
    var particles = [];

    function resize() {
      var rect = hero.getBoundingClientRect();
      w = Math.max(300, Math.floor(rect.width));
      h = Math.max(260, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = [];
      var count = w < 640 ? 18 : 34;
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: 1.6 + Math.random() * 2.2
        });
      }
    }

    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    }, { passive: true });

    hero.addEventListener('mouseleave', function () {
      mouse.active = false;
    }, { passive: true });

    function tick(now) {
      rafId = requestAnimationFrame(tick);
      if (motionState.mode === 'reduced' || document.hidden) return;
      var homePanel = document.getElementById('view-home');
      if (homePanel && !homePanel.classList.contains('active')) return;

      ctx.clearRect(0, 0, w, h);
      var t = now * 0.00055;
      var enhanced = motionState.mode === 'enhanced';
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark' || document.body.classList.contains('dark-theme');

      // 绘制轻柔动态向量场短箭头
      var step = w < 640 ? 64 : 58;
      ctx.lineWidth = 1;
      for (var gx = step * 0.5; gx < w; gx += step) {
        for (var gy = step * 0.5; gy < h; gy += step) {
          var angle = Math.sin(gx * 0.008 + t) * 0.8 + Math.cos(gy * 0.009 - t * 0.8) * 0.8;
          var alpha = enhanced ? 0.17 : 0.10;
          if (mouse.active) {
            var dx = mouse.x - gx;
            var dy = mouse.y - gy;
            var dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 170) {
              var influence = (1 - dist / 170);
              angle = Math.atan2(dy, dx) * influence + angle * (1 - influence);
              alpha += influence * 0.24;
            }
          }
          var len = enhanced ? 13 : 10;
          var ex = gx + Math.cos(angle) * len;
          var ey = gy + Math.sin(angle) * len;
          ctx.strokeStyle = isDark
            ? 'rgba(165, 180, 252, ' + alpha.toFixed(3) + ')'
            : 'rgba(79, 70, 229, ' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        }
      }

      // 柔和连接节点粒子
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx * (enhanced ? 1.3 : 0.85);
        p.y += p.vy * (enhanced ? 1.3 : 0.85);
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.fillStyle = isDark ? 'rgba(129, 140, 248, 0.38)' : 'rgba(79, 70, 229, 0.24)';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (var j = i + 1; j < particles.length; j++) {
          var q = particles[j];
          var ddx = p.x - q.x;
          var ddy = p.y - q.y;
          var d2 = ddx * ddx + ddy * ddy;
          if (d2 < 11500) {
            var a = (1 - d2 / 11500) * (enhanced ? 0.16 : 0.09);
            ctx.strokeStyle = isDark
              ? 'rgba(129, 140, 248, ' + a.toFixed(3) + ')'
              : 'rgba(99, 102, 241, ' + a.toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    rafId = requestAnimationFrame(tick);
    window._vmCancelHeroRaf = function () { cancelAnimationFrame(rafId); };
  }

  // ---------- 2. 滚动交错入场、3D 悬浮倾斜与按钮涟漪 ----------
  function initMicroInteractions(motionState) {
    // 按钮涟漪委托
    document.addEventListener('click', function (e) {
      if (motionState.mode === 'reduced') return;
      var btn = e.target && e.target.closest
        ? e.target.closest('.home-cta, .home-demo-btn, .vm-lab-action-btn, .vm-play-btn, .vm-preset-btn, .login-submit, .personal-btn')
        : null;
      if (!btn) return;
      btn.classList.add('vm-ripple-host');
      var rect = btn.getBoundingClientRect();
      var wave = document.createElement('span');
      wave.className = 'vm-ripple-wave';
      var size = Math.max(rect.width, rect.height) * 0.65;
      wave.style.width = size + 'px';
      wave.style.height = size + 'px';
      wave.style.left = (e.clientX - rect.left - size / 2) + 'px';
      wave.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(wave);
      setTimeout(function () { if (wave.parentNode) wave.parentNode.removeChild(wave); }, 620);
    }, { passive: true });

    // 卡片 3D 倾斜与高光
    function bindTiltCards() {
      var cards = document.querySelectorAll('.home-demo-card, .qa-arg-card, .personal-card, .vm-lab-card');
      cards.forEach(function (card) {
        if (card.dataset.vmTiltBound) return;
        card.dataset.vmTiltBound = '1';
        card.classList.add('vm-tilt-card');
        card.addEventListener('mousemove', function (e) {
          if (motionState.mode === 'reduced' || window.innerWidth < 768) return;
          var rect = card.getBoundingClientRect();
          var x = e.clientX - rect.left;
          var y = e.clientY - rect.top;
          var px = (x / Math.max(1, rect.width)) - 0.5;
          var py = (y / Math.max(1, rect.height)) - 0.5;
          var maxDeg = motionState.mode === 'enhanced' ? 4.2 : 2.2;
          card.style.setProperty('--mx', Math.round(x) + 'px');
          card.style.setProperty('--my', Math.round(y) + 'px');
          card.style.transform = 'perspective(900px) rotateX(' + (-py * maxDeg).toFixed(2) + 'deg) rotateY(' + (px * maxDeg).toFixed(2) + 'deg) translateY(-2px)';
        }, { passive: true });
        card.addEventListener('mouseleave', function () {
          card.style.transform = '';
        }, { passive: true });
      });
    }

    // 滚动交错入场（IntersectionObserver + 兜底超时）
    function bindScrollReveals() {
      var targets = document.querySelectorAll('#view-home .home-section, #view-home .qa-arg-card, #view-home .home-demo-step');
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
      }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

      targets.forEach(function (el, idx) {
        if (el.dataset.vmRevealBound) return;
        el.dataset.vmRevealBound = '1';
        el.classList.add('vm-reveal');
        el.style.setProperty('--vm-delay', Math.min((idx % 4) * 70, 240) + 'ms');
        io.observe(el);
      });

      // 安全兜底：确保任何可见区域元素不会长期隐藏
      setTimeout(function () {
        targets.forEach(function (el) {
          var rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight + 120) el.classList.add('is-visible');
        });
      }, 450);
    }

    // 首页公式胶囊点击直接发送给助教
    var strip = document.getElementById('home-formula-strip');
    if (strip && !strip.dataset.vmFormulaBound) {
      strip.dataset.vmFormulaBound = '1';
      var formulaQuestions = [
        '请讲解可逆矩阵与 A⁻¹A = I 的核心性质与求逆方法',
        '请用几何直觉讲解特征方程 Av = λv 的含义与求法',
        '请讲解相似对角化 A = PDP⁻¹ 的判定条件与计算步骤',
        '请通俗讲解奇异值分解 SVD（A = USVᵀ）的意义与应用',
        '请讲解向量正交投影公式 proj_u(v) 及其在施密特正交化中的作用'
      ];
      var chips = strip.querySelectorAll('.hf-formula');
      chips.forEach(function (chip, idx) {
        chip.title = '点击让助教讲解该核心公式';
        chip.addEventListener('click', function () {
          var q = formulaQuestions[idx] || '请讲解这个线性代数公式的几何与代数意义';
          jumpToChatWithPrompt(q);
        });
      });
    }

    bindTiltCards();
    bindScrollReveals();
    return { bindTiltCards: bindTiltCards, bindScrollReveals: bindScrollReveals };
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
        window.ZhiyanMotion.toast('已填入助教提问框，按回车即可开始推导', 'info');
      }
    }, 180);
  }

  // ---------- 3. 挂载 Vue 3 首页交互式线性变换实验室 ----------
  function mountVueMatrixLab(Vue, pushToast) {
    var home = document.getElementById('view-home');
    if (!home || document.getElementById('vue-matrix-lab-root')) return;

    var section = document.createElement('section');
    section.className = 'home-section vm-lab-section';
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

    var labApp = Vue.createApp({
      setup: function () {
        var target = ref([1, 2, 1, 3]);
        var current = ref([1, 2, 1, 3]);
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
              if (Math.abs(diff) > 0.004) {
                next[i] += diff * 0.22;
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

        watch(target, function () {
          animateToTarget();
        }, { deep: true });

        // 插值矩阵 M(t) = (1 - t)I + tA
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
          var tr = traceVal.value;
          var det = detVal.value;
          var disc = tr * tr - 4 * det;
          if (disc >= -1e-4) {
            var s = Math.sqrt(Math.max(0, disc));
            var l1 = (tr + s) / 2;
            var l2 = (tr - s) / 2;
            return {
              isReal: true,
              text: safeFormatNum(l1) + ', ' + safeFormatNum(l2),
              sub: Math.abs(l1 - l2) < 1e-2 ? '重实特征值' : '两个实特征值',
              values: [l1, l2]
            };
          }
          var re = tr / 2;
          var im = Math.sqrt(-disc) / 2;
          return {
            isReal: false,
            text: safeFormatNum(re) + ' ± ' + safeFormatNum(im) + 'i',
            sub: '共轭复特征值（含旋转）',
            values: []
          };
        });

        var detMeta = computed(function () {
          var d = detVal.value;
          if (Math.abs(d) < 1e-2) {
            return { label: '奇异降维 · 不可逆', cls: 'is-danger', fill: 'rgba(220, 38, 38, 0.22)', stroke: '#dc2626' };
          }
          if (d < 0) {
            return { label: '反向翻转 · 面积×' + safeFormatNum(Math.abs(d)), cls: 'is-warn', fill: 'rgba(245, 158, 11, 0.22)', stroke: '#d97706' };
          }
          return { label: '保向可逆 · 面积×' + safeFormatNum(d), cls: 'is-ok', fill: 'rgba(79, 70, 229, 0.20)', stroke: '#4f46e5' };
        });

        // 坐标映射：逻辑坐标 [-3.5, 3.5] -> SVG [0..400, 0..300]
        var CX = 200, CY = 150, SCALE = 38;
        function toSvg(x, y) {
          return [CX + x * SCALE, CY - y * SCALE];
        }
        function applyEff(x, y) {
          var m = eff.value;
          return [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
        }

        var gridLines = computed(function () {
          var lines = [];
          var range = [-3, -2, -1, 0, 1, 2, 3];
          range.forEach(function (k) {
            var p1 = applyEff(k, -3);
            var p2 = applyEff(k, 3);
            var s1 = toSvg(p1[0], p1[1]);
            var s2 = toSvg(p2[0], p2[1]);
            lines.push({ x1: s1[0], y1: s1[1], x2: s2[0], y2: s2[1], major: k === 0, axis: 'v' });

            var q1 = applyEff(-3, k);
            var q2 = applyEff(3, k);
            var t1 = toSvg(q1[0], q1[1]);
            var t2 = toSvg(q2[0], q2[1]);
            lines.push({ x1: t1[0], y1: t1[1], x2: t2[0], y2: t2[1], major: k === 0, axis: 'h' });
          });
          return lines;
        });

        var unitSquarePoints = computed(function () {
          var p0 = toSvg(0, 0);
          var e1 = applyEff(1, 0);
          var e2 = applyEff(0, 1);
          var p1 = toSvg(e1[0], e1[1]);
          var p2 = toSvg(e1[0] + e2[0], e1[1] + e2[1]);
          var p3 = toSvg(e2[0], e2[1]);
          return [p0, p1, p2, p3].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
        });

        var basisVectors = computed(function () {
          var e1 = applyEff(1, 0);
          var e2 = applyEff(0, 1);
          var s1 = toSvg(e1[0], e1[1]);
          var s2 = toSvg(e2[0], e2[1]);
          return {
            e1: { x: s1[0], y: s1[1], label: '(' + safeFormatNum(e1[0]) + ', ' + safeFormatNum(e1[1]) + ')' },
            e2: { x: s2[0], y: s2[1], label: '(' + safeFormatNum(e2[0]) + ', ' + safeFormatNum(e2[1]) + ')' }
          };
        });

        function applyPreset(p) {
          activePreset.value = p.key;
          target.value = p.m.slice();
          if (morphT.value < 0.25) morphT.value = 1;
          pushToast('已切换矩阵预设：' + p.label + '（' + p.desc + '）', 'info');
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
              morphT.value = Math.max(0, Math.min(1, morphT.value + 0.014 * playDir));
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
          var a = target.value.map(safeFormatNum);
          var q = '请分析二阶矩阵 A = [[' + a[0] + ', ' + a[1] + '], [' + a[2] + ', ' + a[3] + ']] 的行列式、秩、特征值、可逆性及线性变换几何意义，并验证结果。';
          jumpToChatWithPrompt(q);
        }

        function openView(id) {
          if (window.App && typeof App.switchView === 'function') {
            App.switchView(id);
          }
        }

        onMounted(function () {
          // 首次进入自动播放一次从 I 到 A 的丝滑入场形变
          morphT.value = 0;
          var start = performance.now();
          var intro = function (now) {
            var p = Math.min(1, (now - start) / 950);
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
          gridLines: gridLines,
          unitSquarePoints: unitSquarePoints,
          basisVectors: basisVectors,
          applyPreset: applyPreset,
          onManualEdit: onManualEdit,
          togglePlay: togglePlay,
          sendToTutor: sendToTutor,
          openView: openView,
          fmt: safeFormatNum
        };
      },
      template:
        '<div>' +
          '<div class="home-section-head">' +
            '<h2>实时线性变换实验室</h2>' +
            '<span class="vm-lab-head-meta">' +
              '<span class="vm-vue-pill"><span class="vm-vue-dot"></span>Vue 3 响应式实时演算</span>' +
            '</span>' +
          '</div>' +
          '<div class="vm-lab-card">' +
            '<div class="vm-lab-stage">' +
              '<div class="vm-lab-svg-wrap">' +
                '<div class="vm-lab-overlay-badge">M(t) = (1 - t)I + tA · t = {{ fmt(morphT) }}</div>' +
                '<svg class="vm-lab-svg" viewBox="0 0 400 300" role="img" aria-label="2D线性变换动态网格">' +
                  '<defs>' +
                    '<marker id="vm-arr-e1" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
                      '<path d="M 0 1 L 10 5 L 0 9 z" fill="#4f46e5" />' +
                    '</marker>' +
                    '<marker id="vm-arr-e2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
                      '<path d="M 0 1 L 10 5 L 0 9 z" fill="#0d9488" />' +
                    '</marker>' +
                  '</defs>' +
                  '<!-- 静态原坐标轴 -->' +
                  '<line x1="0" y1="150" x2="400" y2="150" stroke="rgba(148,163,184,0.35)" stroke-dasharray="4 4" stroke-width="1" />' +
                  '<line x1="200" y1="0" x2="200" y2="300" stroke="rgba(148,163,184,0.35)" stroke-dasharray="4 4" stroke-width="1" />' +
                  '<!-- 变换后网格线 -->' +
                  '<line v-for="(g, i) in gridLines" :key="i" :x1="g.x1" :y1="g.y1" :x2="g.x2" :y2="g.y2" :stroke="g.major ? \'rgba(79,70,229,0.52)\' : \'rgba(99,102,241,0.18)\'" :stroke-width="g.major ? 1.6 : 1" />' +
                  '<!-- 单位正方形变换后的平行四边形（面积 = |det A|） -->' +
                  '<polygon :points="unitSquarePoints" :fill="detMeta.fill" :stroke="detMeta.stroke" stroke-width="1.8" />' +
                  '<!-- 基向量 Ae1 / Ae2 -->' +
                  '<line x1="200" y1="150" :x2="basisVectors.e1.x" :y2="basisVectors.e1.y" stroke="#4f46e5" stroke-width="2.8" stroke-linecap="round" marker-end="url(#vm-arr-e1)" />' +
                  '<line x1="200" y1="150" :x2="basisVectors.e2.x" :y2="basisVectors.e2.y" stroke="#0d9488" stroke-width="2.8" stroke-linecap="round" marker-end="url(#vm-arr-e2)" />' +
                  '<circle cx="200" cy="150" r="3.6" fill="#1e1b4b" />' +
                '</svg>' +
                '<div class="vm-lab-legend">' +
                  '<span class="vm-legend-chip" style="color:#4f46e5;">● Ae₁ {{ basisVectors.e1.label }}</span>' +
                  '<span class="vm-legend-chip" style="color:#0d9488;">● Ae₂ {{ basisVectors.e2.label }}</span>' +
                '</div>' +
              '</div>' +
              '<div class="vm-lab-scrubber">' +
                '<button type="button" class="vm-play-btn" @click="togglePlay">{{ isPlaying ? "⏸ 暂停动画" : "▶ 连续变换" }}</button>' +
                '<input class="vm-scrubber-range" type="range" min="0" max="1" step="0.01" v-model.number="morphT" aria-label="线性变换进度" />' +
                '<span class="vm-scrubber-val">t = {{ fmt(morphT) }}</span>' +
              '</div>' +
            '</div>' +
            '<div class="vm-lab-controls">' +
              '<div class="vm-presets">' +
                '<button v-for="p in presets" :key="p.key" type="button" class="vm-preset-btn" :class="{ active: activePreset === p.key }" @click="applyPreset(p)">{{ p.label }}</button>' +
              '</div>' +
              '<div class="vm-matrix-box">' +
                '<div class="vm-matrix-cell">' +
                  '<div class="vm-cell-head"><span>a₁₁（e₁ 水平）</span><span class="vm-cell-num">{{ fmt(target[0]) }}</span></div>' +
                  '<input class="vm-cell-slider" type="range" min="-2.5" max="2.5" step="0.1" :value="target[0]" @input="onManualEdit(0, $event.target.value)" />' +
                '</div>' +
                '<div class="vm-matrix-cell">' +
                  '<div class="vm-cell-head"><span>a₁₂（e₂ 水平）</span><span class="vm-cell-num">{{ fmt(target[1]) }}</span></div>' +
                  '<input class="vm-cell-slider" type="range" min="-2.5" max="2.5" step="0.1" :value="target[1]" @input="onManualEdit(1, $event.target.value)" />' +
                '</div>' +
                '<div class="vm-matrix-cell">' +
                  '<div class="vm-cell-head"><span>a₂₁（e₁ 竖直）</span><span class="vm-cell-num">{{ fmt(target[2]) }}</span></div>' +
                  '<input class="vm-cell-slider" type="range" min="-2.5" max="2.5" step="0.1" :value="target[2]" @input="onManualEdit(2, $event.target.value)" />' +
                '</div>' +
                '<div class="vm-matrix-cell">' +
                  '<div class="vm-cell-head"><span>a₂₂（e₂ 竖直）</span><span class="vm-cell-num">{{ fmt(target[3]) }}</span></div>' +
                  '<input class="vm-cell-slider" type="range" min="-2.5" max="2.5" step="0.1" :value="target[3]" @input="onManualEdit(3, $event.target.value)" />' +
                '</div>' +
              '</div>' +
              '<div class="vm-metrics-grid">' +
                '<div class="vm-metric-tile">' +
                  '<div class="vm-metric-label">行列式 det(A)</div>' +
                  '<div class="vm-metric-val" :class="detMeta.cls">{{ fmt(detVal) }}</div>' +
                  '<div class="vm-metric-sub">{{ detMeta.label }}</div>' +
                '</div>' +
                '<div class="vm-metric-tile">' +
                  '<div class="vm-metric-label">特征值 λ₁, λ₂</div>' +
                  '<div class="vm-metric-val">{{ eigenInfo.text }}</div>' +
                  '<div class="vm-metric-sub">{{ eigenInfo.sub }}</div>' +
                '</div>' +
                '<div class="vm-metric-tile">' +
                  '<div class="vm-metric-label">矩阵的秩 rank(A)</div>' +
                  '<div class="vm-metric-val">{{ rankVal }} / 2</div>' +
                  '<div class="vm-metric-sub">{{ rankVal === 2 ? "列满秩 · 线性无关" : "列相关 · 空间降维" }}</div>' +
                '</div>' +
                '<div class="vm-metric-tile">' +
                  '<div class="vm-metric-label">矩阵的迹 tr(A)</div>' +
                  '<div class="vm-metric-val">{{ fmt(traceVal) }}</div>' +
                  '<div class="vm-metric-sub">等于 λ₁ + λ₂ 之和</div>' +
                '</div>' +
              '</div>' +
              '<div class="vm-lab-actions">' +
                '<button type="button" class="vm-lab-action-btn primary" @click="sendToTutor">✨ 发送给助教深度解析</button>' +
                '<button type="button" class="vm-lab-action-btn" @click="openView(\'visualizer\')">📐 进入 3D 可视化</button>' +
                '<button type="button" class="vm-lab-action-btn" @click="openView(\'engine\')">✅ 双引擎求解</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>'
    });

    labApp.mount(section);
  }

  // ---------- 4. 挂载 Vue 3 全局动态层（路由流光条 + 悬浮坞 + Ctrl+K 命令面板 + 动态通知栈） ----------
  function mountVueGlobalOverlay(Vue, motionState, applyMotionClass) {
    if (document.getElementById('vue-global-overlay-root')) return null;

    var host = document.createElement('div');
    host.id = 'vue-global-overlay-root';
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
      }, 2800);
    }

    function triggerRouteShimmer(viewId) {
      currentViewRef.value = viewId || 'home';
      if (motionModeRef.value === 'reduced') return;
      routeRunning.value = false;
      requestAnimationFrame(function () {
        routeRunning.value = true;
        setTimeout(function () { routeRunning.value = false; }, 650);
      });
    }

    var globalApp = Vue.createApp({
      setup: function () {
        var cmdOpen = ref(false);
        var query = ref('');
        var activeIdx = ref(0);
        var inputEl = ref(null);

        var motionLabel = computed(function () {
          if (motionModeRef.value === 'enhanced') return '动效：炫彩';
          if (motionModeRef.value === 'reduced') return '动效：精简';
          return '动效：标准';
        });

        var currentViewLabel = computed(function () {
          return getViewTitle(currentViewRef.value);
        });

        var allCommands = computed(function () {
          var list = [];
          VIEW_META.forEach(function (v) {
            list.push({
              key: 'view:' + v.id,
              icon: v.icon,
              title: v.title,
              desc: v.desc,
              tag: v.group,
              run: function () {
                if (window.App && typeof App.switchView === 'function') App.switchView(v.id);
              }
            });
          });
          QUICK_PROMPTS.forEach(function (qp, idx) {
            list.push({
              key: 'prompt:' + idx,
              icon: qp.icon,
              title: qp.title,
              desc: qp.desc,
              tag: '提问预设',
              run: function () { jumpToChatWithPrompt(qp.prompt); }
            });
          });
          list.push({
            key: 'act:motion',
            icon: '🎞️',
            title: '切换界面动效强度（当前：' + motionLabel.value.replace('动效：', '') + '）',
            desc: '在「炫彩 / 标准 / 精简」之间循环切换',
            tag: '体验',
            run: function () { cycleMotionMode(); }
          });
          list.push({
            key: 'act:top',
            icon: '⬆️',
            title: '平滑滚动回顶部',
            desc: '回到当前页面最上方',
            tag: '快捷操作',
            run: function () { window.scrollTo({ top: 0, behavior: 'smooth' }); }
          });
          return list;
        });

        var filteredCommands = computed(function () {
          var q = query.value.trim().toLowerCase();
          if (!q) return allCommands.value;
          return allCommands.value.filter(function (c) {
            return (c.title + ' ' + c.desc + ' ' + c.tag).toLowerCase().indexOf(q) >= 0;
          });
        });

        function openCmd() {
          cmdOpen.value = true;
          query.value = '';
          activeIdx.value = 0;
          nextTick(function () {
            if (inputEl.value) inputEl.value.focus();
          });
        }

        function closeCmd() {
          cmdOpen.value = false;
        }

        function runCmd(item) {
          closeCmd();
          if (item && typeof item.run === 'function') item.run();
        }

        function cycleMotionMode() {
          var order = ['enhanced', 'standard', 'reduced'];
          var idx = order.indexOf(motionModeRef.value);
          var next = order[(idx + 1) % order.length];
          motionModeRef.value = next;
          motionState.mode = next;
          try { localStorage.setItem('zhiyan_motion_mode', next); } catch (e) {}
          applyMotionClass(next);
          var nameMap = { enhanced: '炫彩增强', standard: '标准流畅', reduced: '精简护眼' };
          pushToast('已切换界面动效模式：' + nameMap[next], 'success');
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
          if (e.key === 'Escape') {
            e.preventDefault();
            closeCmd();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (list.length) activeIdx.value = (activeIdx.value + 1) % list.length;
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (list.length) activeIdx.value = (activeIdx.value - 1 + list.length) % list.length;
          } else if (e.key === 'Enter') {
            e.preventDefault();
            if (list[activeIdx.value]) runCmd(list[activeIdx.value]);
          }
        }

        onMounted(function () {
          window.addEventListener('keydown', onKeydown);
        });
        onBeforeUnmount(function () {
          window.removeEventListener('keydown', onKeydown);
        });

        return {
          routeRunning: routeRunning,
          toasts: toasts,
          cmdOpen: cmdOpen,
          query: query,
          activeIdx: activeIdx,
          inputEl: inputEl,
          motionLabel: motionLabel,
          currentViewLabel: currentViewLabel,
          filteredCommands: filteredCommands,
          openCmd: openCmd,
          closeCmd: closeCmd,
          runCmd: runCmd,
          cycleMotionMode: cycleMotionMode
        };
      },
      template:
        '<div>' +
          '<div class="vm-route-bar" :class="{ \'is-running\': routeRunning }" aria-hidden="true"></div>' +

          '<TransitionGroup name="vm-toast" tag="div" class="vm-toast-stack" aria-live="polite">' +
            '<div v-for="t in toasts" :key="t.id" class="vm-toast-item" :class="\'type-\' + t.type">' +
              '<span>{{ t.type === "success" ? "✅" : t.type === "warn" ? "⚠️" : "✨" }}</span>' +
              '<span>{{ t.text }}</span>' +
            '</div>' +
          '</TransitionGroup>' +

          '<div class="vm-floating-dock" role="region" aria-label="Vue 快捷控制坞">' +
            '<button type="button" class="vm-dock-btn primary" @click="openCmd" title="打开全局快捷搜索与视图跳转 (Ctrl+K)">' +
              '<span>⚡ 快捷跳转</span>' +
              '<span class="vm-kbd vm-dock-hide-sm">Ctrl K</span>' +
            '</button>' +
            '<span class="vm-dock-sep vm-dock-hide-sm"></span>' +
            '<button type="button" class="vm-dock-btn" @click="cycleMotionMode" title="切换动态视觉效果强度">' +
              '<span class="vm-vue-dot"></span>' +
              '<span>{{ motionLabel }}</span>' +
            '</button>' +
            '<span class="vm-dock-sep vm-dock-hide-sm"></span>' +
            '<span class="vm-dock-btn vm-dock-hide-sm" style="cursor:default;opacity:0.78;">{{ currentViewLabel }}</span>' +
          '</div>' +

          '<Transition name="vm-modal">' +
            '<div v-if="cmdOpen" class="vm-cmd-backdrop" @click.self="closeCmd">' +
              '<div class="vm-cmd-dialog" role="dialog" aria-modal="true" aria-label="快捷命令面板">' +
                '<div class="vm-cmd-input-wrap">' +
                  '<span style="font-size:17px;">🔎</span>' +
                  '<input ref="inputEl" v-model="query" class="vm-cmd-input" type="text" placeholder="搜索功能模块、线代知识点提问或界面操作…" @input="activeIdx = 0" />' +
                  '<span class="vm-cmd-esc" @click="closeCmd">ESC</span>' +
                '</div>' +
                '<div class="vm-cmd-list">' +
                  '<div v-for="(item, idx) in filteredCommands" :key="item.key" class="vm-cmd-item" :class="{ \'is-active\': idx === activeIdx }" @mouseenter="activeIdx = idx" @click="runCmd(item)">' +
                    '<div class="vm-cmd-item-left">' +
                      '<span class="vm-cmd-icon">{{ item.icon }}</span>' +
                      '<div style="min-width:0;">' +
                        '<div class="vm-cmd-title">{{ item.title }}</div>' +
                        '<div class="vm-cmd-desc">{{ item.desc }}</div>' +
                      '</div>' +
                    '</div>' +
                    '<span class="vm-cmd-tag">{{ item.tag }}</span>' +
                  '</div>' +
                  '<div v-if="!filteredCommands.length" class="vm-cmd-empty">未找到匹配项，试试输入「矩阵」「错题」「可视化」或「特征值」</div>' +
                '</div>' +
                '<div class="vm-cmd-footer">' +
                  '<span>↑↓ 选择 · Enter 跳转 · Esc 关闭</span>' +
                  '<span>Powered by Vue 3</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</Transition>' +
        '</div>'
    });

    globalApp.mount(host);
    return { pushToast: pushToast, triggerRouteShimmer: triggerRouteShimmer };
  }

  // ---------- 5. 挂载视图切换弹性过渡钩子 ----------
  function hookViewTransitions(motionState, onViewSwitched, micro) {
    if (!window.App || typeof App.switchView !== 'function' || App._vmWrapped) return;
    var origSwitch = App.switchView.bind(App);
    App._vmWrapped = true;
    App.switchView = function (view, opts) {
      var res = origSwitch(view, opts);
      try {
        var panel = document.getElementById('view-' + view);
        if (panel && motionState.mode !== 'reduced') {
          panel.classList.remove('vm-view-enter');
          void panel.offsetWidth;
          panel.classList.add('vm-view-enter');
        }
        onViewSwitched(view);
        if (view === 'home' && micro) {
          setTimeout(function () {
            micro.bindTiltCards();
            micro.bindScrollReveals();
          }, 120);
        }
      } catch (e) {}
      return res;
    };
  }

  function bootstrap() {
    if (typeof window.Vue === 'undefined' || !window.Vue.createApp) {
      console.warn('[vue-motion] Vue 3 runtime 未加载，跳过动态增强挂载');
      return;
    }

    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var savedMode = '';
    try { savedMode = localStorage.getItem('zhiyan_motion_mode') || ''; } catch (e) {}
    var initialMode = (['enhanced', 'standard', 'reduced'].indexOf(savedMode) >= 0)
      ? savedMode
      : (prefersReduced ? 'reduced' : 'enhanced');

    var motionState = { mode: initialMode };

    function applyMotionClass(mode) {
      document.body.classList.toggle('vm-motion-on', mode !== 'reduced');
      document.body.classList.toggle('vm-motion-enhanced', mode === 'enhanced');
      document.body.classList.toggle('vm-motion-reduced', mode === 'reduced');
    }
    applyMotionClass(initialMode);

    var overlay = mountVueGlobalOverlay(window.Vue, motionState, applyMotionClass);
    var pushToast = overlay ? overlay.pushToast : function () {};

    mountVueMatrixLab(window.Vue, pushToast);
    initHeroDynamicAtmosphere(motionState);
    var micro = initMicroInteractions(motionState);
    hookViewTransitions(motionState, function (v) {
      if (overlay) overlay.triggerRouteShimmer(v);
    }, micro);

    window.ZhiyanMotion = {
      version: '1.0.0-vue3',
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
