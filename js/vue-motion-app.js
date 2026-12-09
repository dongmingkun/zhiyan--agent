/**
 * 秩研 Agent · Vue 3 动态星状功能导航 + 牛津学术暖纸墨印层 (js/vue-motion-app.js)
 *
 * 架构亮点：
 * 1. 动态星状功能导航取代传统左侧竖向侧边栏（默认启用全宽居中学术画布，保留一键切回传统列表侧栏）：
 *    - 收录原侧边栏全部 16 项功能键（4 颗内环主星 + 12 颗外环星宿），构成双轨动态运转星盘；
 *    - 60fps 双向缓速公转（内环顺时针 / 外环逆时针），鼠标悬停星盘自动平滑制动、支持鼠标拖拽旋盘；
 *    - 悬停任一星宿时，中心主星向该星射出星芒射线并点亮星宿连线，右侧星表导览实时联动；
 *    - 顶部极简学术导航栏提供「✦ 星状功能导航（Alt+S）」，在任意子页面均可一键绽放全屏动态星状导航盘。
 * 2. Vue 3 交互式学术图版（#vue-matrix-lab-root）：二维线性变换、特征不变直线与行列式面积实验。
 * 3. Vue 3 快捷目录检索（Ctrl+K）、极简书签栏与铅字墨条提示栈。
 * 4. 内置 KaTeX auto-render 隔离保护（.ed-vue-root），确保 Vue 3 虚拟 DOM 零冲突。
 */
(function () {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var VIEW_META = [
    { code: '§01', id: 'home', title: '首页总览', desc: '导言刊头、动态功能星图与二维线性变换图版', group: '目录' },
    { code: '§02', id: 'chat', title: '智能问答', desc: '分步推导、依据溯源与对话式答疑', group: '学习' },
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
    { code: '§13', id: 'review', title: '复习计划', desc: '间隔重复复习计划与遗忘曲线提醒', group: '巩固' },
    { code: '§14', id: 'student', title: '学习画像', desc: '多维能力雷达与知识点掌握热力图', group: '记录' },
    { code: '§15', id: 'history', title: '问答历史', desc: '按会话回溯历次推导与收藏条目', group: '记录' },
    { code: '§16', id: 'friends', title: '好友与私信', desc: '同伴讨论、小组交流与学习动态', group: '我的' },
    { code: '§17', id: 'profile', title: '个人空间', desc: '个人资料、学习档案与账号设置', group: '我的' },
    { code: '§18', id: 'effects', title: '效果演示', desc: '典型题型可验证求解全流程样例', group: '目录' }
  ];

  var ED_PALETTES = [
    {
      key: 'tech-obsidian',
      name: '深空星轨',
      desc: '深邃科技蓝青 · 默认',
      isDark: true,
      swatches: ['#0B1221', '#38BDF8', '#2DD4BF'],
      primary: '#38BDF8',
      secondary: '#2DD4BF',
      signal: '#F59E0B',
      ink: '#EEF4FF',
      rgbPrimary: '56, 189, 248',
      rgbSecondary: '45, 212, 191',
      rgbSignal: '245, 158, 11'
    },
    {
      key: 'tech-quantum',
      name: '量子矩阵',
      desc: '深翠碳黑 · 科学计算',
      isDark: true,
      swatches: ['#061317', '#2DD4BF', '#FBBF24'],
      primary: '#2DD4BF',
      secondary: '#38BDF8',
      signal: '#FBBF24',
      ink: '#ECFEFF',
      rgbPrimary: '45, 212, 191',
      rgbSecondary: '56, 189, 248',
      rgbSignal: '251, 191, 36'
    },
    {
      key: 'tech-titanium',
      name: '钛银星港',
      desc: '航天午夜 · 蓝橙遥测',
      isDark: true,
      swatches: ['#0F1420', '#60A5FA', '#FB923C'],
      primary: '#60A5FA',
      secondary: '#93C5FD',
      signal: '#FB923C',
      ink: '#F1F5FF',
      rgbPrimary: '96, 165, 250',
      rgbSecondary: '147, 197, 253',
      rgbSignal: '251, 146, 60'
    },
    {
      key: 'academic-paper',
      name: '牛津典藏',
      desc: '经典暖纸 · 日间浅色',
      isDark: false,
      swatches: ['#F8F6F0', '#16324F', '#8A6B2F'],
      primary: '#16324F',
      secondary: '#8A6B2F',
      signal: '#8C2D23',
      ink: '#141921',
      rgbPrimary: '22, 50, 79',
      rgbSecondary: '138, 107, 47',
      rgbSignal: '140, 45, 35'
    }
  ];

  function getPaletteObj(key) {
    for (var i = 0; i < ED_PALETTES.length; i++) {
      if (ED_PALETTES[i].key === key) return ED_PALETTES[i];
    }
    return ED_PALETTES[0];
  }

  // ---------- 全量 16 项原侧边栏功能星宿（4 内环主星 + 12 外环星宿） ----------
  var STAR_DOMAINS = [
    { key: 'all', label: '全部星域 · 16' },
    { key: 'study', label: '学习体系' },
    { key: 'compute', label: '计算探索' },
    { key: 'practice', label: '测试巩固' },
    { key: 'mine', label: '画像与我的' }
  ];

  var STAR_NODES = [
    // 内环 · 4 颗核心主星（r = 104，间距 90°）
    {
      id: 'knowledge', code: '§03', name: '知识体系', orbit: 'inner', baseAngle: -135, domain: 'study', domainLabel: '学习体系',
      summary: '完整覆盖同济版《线性代数》六章 48 个核心知识点，含定义、定理证明脉络与典型反例对照。',
      capability: '6 章结构化讲义 · 定理溯源', role: '学科概念基石'
    },
    {
      id: 'chat', code: '§02', name: '智能问答', orbit: 'inner', baseAngle: -45, domain: 'study', domainLabel: '学习体系',
      summary: '自然语言提问线性代数难题，优先给出明确结论与定理依据，支持分步启发式推导与公式渲染。',
      capability: '分步推导 · 知识库检索增强', role: '核心交互助教'
    },
    {
      id: 'engine', code: '§08', name: '可验证引擎', orbit: 'inner', baseAngle: 45, domain: 'compute', domainLabel: '计算探索',
      summary: '符号计算（SymPy）与数值计算（NumPy）双引擎交叉校验，每步恒等式自动回代验证误差。',
      capability: '符号 + 数值双核验 · 零幻觉计算', role: '计算权威核验'
    },
    {
      id: 'visualizer', code: '§07', name: '几何可视化', orbit: 'inner', baseAngle: 135, domain: 'compute', domainLabel: '计算探索',
      summary: '将抽象矩阵运算映射为 2D/3D 空间几何变换，直观观察基向量演化、行列式体积缩放与特征方向。',
      capability: '2D/3D 线性变换 · 特征向量动画', role: '几何直觉引擎'
    },
    // 外环 · 12 颗扩展星宿（r = 196，均匀间距 30°）
    {
      id: 'topology', code: '§04', name: '拓扑图谱', orbit: 'outer', baseAngle: -75, domain: 'study', domainLabel: '学习体系',
      summary: '以有向图呈现行列式、矩阵、秩、方程组与特征值之间的前置依赖，一键定位薄弱根因节点。',
      capability: '概念依赖网络 · 溯源诊断', role: '知识结构全景'
    },
    {
      id: 'resources', code: '§05', name: '教学资源', orbit: 'outer', baseAngle: -45, domain: 'study', domainLabel: '学习体系',
      summary: '汇聚自编线性代数样卷、核心公式速查、对比实验报告与离线安装包下载中心。',
      capability: '自编样卷 · 讲义资料库', role: '延伸文献支持'
    },
    {
      id: 'tools', code: '§06', name: '计算工具', orbit: 'outer', baseAngle: -15, domain: 'compute', domainLabel: '计算探索',
      summary: '提供 16+ 项常用矩阵与向量在线运算工具：初等行变换、求逆、伴随矩阵、解空间基与正交化。',
      capability: '16+ 矩阵运算器 · 步骤清晰', role: '日常演草工具'
    },
    {
      id: 'workflow', code: '§09', name: '智能工作流', orbit: 'outer', baseAngle: 15, domain: 'compute', domainLabel: '计算探索',
      summary: '围绕拍图识题、分步诊断与同类变式出题构建自动化求解闭环，适合考前集中突破。',
      capability: '识图解题 · 步骤批改 · 变式题', role: '复合任务编排'
    },
    {
      id: 'quiz', code: '§10', name: '测试中心', orbit: 'outer', baseAngle: 45, domain: 'practice', domainLabel: '测试巩固',
      summary: '支持入门自适应诊断、分章节限时测验与综合组卷，迅速摸清知识盲区与掌握层次。',
      capability: '自适应入门诊断 · 智能组卷', role: '水平评测入口'
    },
    {
      id: 'practice', code: '§11', name: '练习题库', orbit: 'outer', baseAngle: 75, domain: 'practice', domainLabel: '测试巩固',
      summary: '按章节与题型精选 140+ 道线性代数典型习题，作答即反馈解析并将错题自动沉淀至错题本。',
      capability: '140+ 精选习题 · 即时解析', role: '定向刷题巩固'
    },
    {
      id: 'mistakes', code: '§12', name: '错题本', orbit: 'outer', baseAngle: 105, domain: 'practice', domainLabel: '测试巩固',
      summary: '自动归类高频失误知识点、计算错题消灭率并生成前置补救顺序，帮助彻底消灭薄弱环节。',
      capability: '错题归因 · 消灭率统计', role: '漏洞修复台账'
    },
    {
      id: 'review', code: '§13', name: '复习计划', orbit: 'outer', baseAngle: 135, domain: 'practice', domainLabel: '测试巩固',
      summary: '依据艾宾浩斯遗忘曲线安排每日复习队列，把容易遗忘的定理与题型推送到最佳复习节点。',
      capability: '间隔重复调度 · 连续打卡', role: '长期记忆引擎'
    },
    {
      id: 'student', code: '§14', name: '学习画像', orbit: 'outer', baseAngle: 165, domain: 'mine', domainLabel: '画像与我的',
      summary: '基于问答与练习轨迹构建八维学习画像、章节掌握热力图与个性化学习路径推荐。',
      capability: '能力雷达 · 掌握度热力图', role: '学情诊断中心'
    },
    {
      id: 'history', code: '§15', name: '问答历史', orbit: 'outer', baseAngle: 195, domain: 'mine', domainLabel: '画像与我的',
      summary: '按完整对话会话回溯历史提问、公式推导与题目收藏，支持关键字检索与继续追问。',
      capability: '会话归档 · 收藏检索', role: '学习轨迹记录'
    },
    {
      id: 'profile', code: '§17', name: '个人空间', orbit: 'outer', baseAngle: 225, domain: 'mine', domainLabel: '画像与我的',
      summary: '管理个人资料、账号安全、学习目标偏好与个性化学习节奏配置。',
      capability: '资料设置 · 账号管理', role: '个人档案中心'
    },
    {
      id: 'friends', code: '§16', name: '好友与私信', orbit: 'outer', baseAngle: 255, domain: 'mine', domainLabel: '画像与我的',
      summary: '添加线代学习同伴、组建讨论小组、分享解题笔记与学习动态。',
      capability: '学习伙伴 · 群组讨论', role: '同伴协作空间'
    }
  ];

  var STAR_EDGES = [
    // 内环核心四星
    ['knowledge', 'chat'], ['chat', 'engine'], ['engine', 'visualizer'], ['visualizer', 'knowledge'],
    // 学习星域连线
    ['knowledge', 'topology'], ['topology', 'resources'], ['resources', 'chat'], ['topology', 'chat'],
    // 计算星域连线
    ['chat', 'tools'], ['tools', 'engine'], ['engine', 'workflow'], ['tools', 'workflow'],
    // 测试巩固星域连线
    ['visualizer', 'practice'], ['workflow', 'quiz'], ['quiz', 'practice'], ['practice', 'mistakes'], ['mistakes', 'review'],
    // 画像与我的星域连线
    ['review', 'student'], ['student', 'history'], ['history', 'profile'], ['profile', 'friends'], ['friends', 'topology'], ['student', 'knowledge']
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

  function readCachedUser() {
    try {
      var u = JSON.parse(localStorage.getItem('la_tutor_user') || 'null');
      if (u && (u.nickname || u.username)) return u;
    } catch (e) {}
    return null;
  }

  function jumpToChatWithPrompt(promptText) {
    if (window.App && typeof App.switchView === 'function') App.switchView('chat');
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

  // ---------- 0. 防止 KaTeX auto-render 破坏 Vue 3 Fragment 锚点 ----------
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

  // ---------- 1. 可复用 Vue 3 全屏动态星状导航组件（16 枚带框星宿按钮 + 科技雷达扫描星轨） ----------
  function createStarConstellationComponent(Vue, motionState, paletteRef, pushToast) {
    function starPath(cx, cy, rOuter, rInner, points) {
      var n = points || 8;
      var pts = [];
      for (var i = 0; i < n * 2; i++) {
        var ang = (i * Math.PI) / n - Math.PI / 2;
        var rr = i % 2 === 0 ? rOuter : rInner;
        pts.push((cx + Math.cos(ang) * rr).toFixed(1) + ',' + (cy + Math.sin(ang) * rr).toFixed(1));
      }
      return 'M' + pts.join(' L') + ' Z';
    }

    return {
      name: 'StarConstellation',
      props: {
        mode: { type: String, default: 'home' }, // 'home' | 'overlay'
        currentView: { type: String, default: 'home' }
      },
      emits: ['navigate', 'close'],
      setup: function (props, emitCtx) {
        var ref = Vue.ref;
        var computed = Vue.computed;
        var onMounted = Vue.onMounted;
        var onBeforeUnmount = Vue.onBeforeUnmount;

        var activeDomain = ref('all');
        var activeStarId = ref('chat');
        var orbitRunning = ref(motionState.mode !== 'reduced');
        var isHovered = ref(false);
        var isDragging = ref(false);
        var innerOffset = ref(0);
        var outerOffset = ref(0);
        var stageW = ref(1160);
        var stageH = ref(640);
        var speedScale = 1;
        var lastTs = 0;
        var dragLastAngle = 0;
        var rafId = 0;
        var arenaEl = ref(null);
        var resizeObs = null;

        function measureStage() {
          if (!arenaEl.value) return;
          var rect = arenaEl.value.getBoundingClientRect();
          if (rect.width > 120 && rect.height > 120) {
            stageW.value = Math.round(rect.width);
            stageH.value = Math.round(rect.height);
          }
        }

        function tick(ts) {
          rafId = requestAnimationFrame(tick);
          if (!lastTs) { lastTs = ts; return; }
          var dt = Math.min(0.05, (ts - lastTs) / 1000);
          lastTs = ts;
          if (document.hidden || motionState.mode === 'reduced' || !orbitRunning.value || isDragging.value) {
            return;
          }
          var targetSpeed = isHovered.value ? 0 : 1;
          speedScale += (targetSpeed - speedScale) * 0.14;
          if (speedScale > 0.004) {
            innerOffset.value = (innerOffset.value + dt * 5.6 * speedScale) % 360;
            outerOffset.value = (outerOffset.value - dt * 2.8 * speedScale) % 360;
          }
        }

        onMounted(function () {
          measureStage();
          if (typeof ResizeObserver !== 'undefined' && arenaEl.value) {
            resizeObs = new ResizeObserver(measureStage);
            resizeObs.observe(arenaEl.value);
          }
          window.addEventListener('resize', measureStage, { passive: true });
          rafId = requestAnimationFrame(tick);
        });

        onBeforeUnmount(function () {
          cancelAnimationFrame(rafId);
          window.removeEventListener('resize', measureStage);
          if (resizeObs) resizeObs.disconnect();
        });

        // 全屏自适应椭圆星轨几何（铺满宽屏视野，且四周预留按钮安全边距）
        var geom = computed(function () {
          var w = Math.max(640, stageW.value);
          var h = Math.max(480, stageH.value);
          var cx = w / 2;
          var cy = h / 2;
          var rxOut = Math.max(220, Math.min(w * 0.415, w / 2 - 92));
          var ryOut = Math.max(185, Math.min(h * 0.405, h / 2 - 48));
          var rxIn = rxOut * 0.485;
          var ryIn = ryOut * 0.485;
          var rxBezel = Math.min(w / 2 - 14, rxOut + 40);
          var ryBezel = Math.min(h / 2 - 12, ryOut + 30);
          return { w: w, h: h, cx: cx, cy: cy, rxIn: rxIn, ryIn: ryIn, rxOut: rxOut, ryOut: ryOut, rxBezel: rxBezel, ryBezel: ryBezel };
        });

        var bezelTicks = computed(function () {
          var g = geom.value;
          var ticks = [];
          for (var deg = 0; deg < 360; deg += 5) {
            var rd = (deg * Math.PI) / 180;
            var major = deg % 30 === 0;
            var scaleIn = major ? 0.968 : 0.985;
            ticks.push({
              x1: g.cx + Math.cos(rd) * g.rxBezel * scaleIn,
              y1: g.cy + Math.sin(rd) * g.ryBezel * scaleIn,
              x2: g.cx + Math.cos(rd) * g.rxBezel,
              y2: g.cy + Math.sin(rd) * g.ryBezel,
              major: major
            });
          }
          return ticks;
        });

        var compassRays = computed(function () {
          var g = geom.value;
          var rays = [];
          for (var k = 0; k < 8; k++) {
            var a = (k * Math.PI) / 4;
            rays.push({
              x1: g.cx + Math.cos(a) * 58,
              y1: g.cy + Math.sin(a) * 58,
              x2: g.cx + Math.cos(a) * g.rxBezel,
              y2: g.cy + Math.sin(a) * g.ryBezel,
              cardinal: k % 2 === 0
            });
          }
          return rays;
        });

        var centerStarSvg = computed(function () {
          var g = geom.value;
          return starPath(g.cx, g.cy, 74, 42, 8);
        });

        var dynamicNodes = computed(function () {
          var g = geom.value;
          var inOff = innerOffset.value;
          var outOff = outerOffset.value;
          return STAR_NODES.map(function (n) {
            var deg = n.baseAngle + (n.orbit === 'inner' ? inOff : outOff);
            var rad = (deg * Math.PI) / 180;
            var rx = n.orbit === 'inner' ? g.rxIn : g.rxOut;
            var ry = n.orbit === 'inner' ? g.ryIn : g.ryOut;
            var x = g.cx + Math.cos(rad) * rx;
            var y = g.cy + Math.sin(rad) * ry;
            return Object.assign({}, n, { x: x, y: y });
          });
        });

        var nodeMap = computed(function () {
          var map = {};
          dynamicNodes.value.forEach(function (n) { map[n.id] = n; });
          return map;
        });

        var innerNodes = computed(function () {
          return dynamicNodes.value.filter(function (n) { return n.orbit === 'inner'; });
        });

        var activeStar = computed(function () {
          return nodeMap.value[activeStarId.value] || dynamicNodes.value[1];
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
          var map = nodeMap.value;
          return Object.keys(neighborIds.value).map(function (k) { return map[k]; }).filter(Boolean);
        });

        var edges = computed(function () {
          var sel = activeStarId.value;
          var dom = activeDomain.value;
          var map = nodeMap.value;
          return STAR_EDGES.map(function (pair, idx) {
            var a = map[pair[0]];
            var b = map[pair[1]];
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

        function focusStar(node) { activeStarId.value = node.id; }

        function enterStar(node) {
          activeStarId.value = node.id;
          if (window.App && typeof App.switchView === 'function') App.switchView(node.id);
          emitCtx.emit('navigate', node.id);
        }

        function onCenterClick() {
          if (props.mode === 'overlay') {
            if (window.App && typeof App.switchView === 'function') App.switchView('home');
            emitCtx.emit('navigate', 'home');
            return;
          }
          activeDomain.value = 'all';
          pushToast('已重置星域筛选，展示全部 16 项功能星宿', 'info');
        }

        function selectDomain(key) {
          activeDomain.value = key;
          if (key !== 'all') {
            var first = dynamicNodes.value.find(function (n) { return n.domain === key; });
            if (first) activeStarId.value = first.id;
          }
        }

        function toggleOrbit() {
          orbitRunning.value = !orbitRunning.value;
          pushToast(orbitRunning.value ? '已启动动态星轨公转' : '已暂停星轨公转', 'info');
        }

        function openDiag() {
          if (window.App && typeof App.switchView === 'function') {
            App.switchView('quiz');
            setTimeout(function () {
              if (window.QuizUI && typeof QuizUI.startAdaptiveQuiz === 'function') QuizUI.startAdaptiveQuiz();
            }, 160);
          }
          emitCtx.emit('close');
        }

        function pointerAngle(e) {
          if (!arenaEl.value) return 0;
          var rect = arenaEl.value.getBoundingClientRect();
          return (Math.atan2(e.clientY - (rect.top + rect.height / 2), e.clientX - (rect.left + rect.width / 2)) * 180) / Math.PI;
        }

        function onPointerDown(e) {
          if (e.target && e.target.closest && e.target.closest('button')) return;
          isDragging.value = true;
          dragLastAngle = pointerAngle(e);
        }

        function onPointerMove(e) {
          if (!isDragging.value) return;
          var cur = pointerAngle(e);
          var delta = cur - dragLastAngle;
          if (delta > 180) delta -= 360;
          if (delta < -180) delta += 360;
          dragLastAngle = cur;
          outerOffset.value = (outerOffset.value + delta) % 360;
          innerOffset.value = (innerOffset.value - delta * 0.6) % 360;
        }

        function onPointerUp() { isDragging.value = false; }

        var pal = computed(function () {
          return getPaletteObj(paletteRef.value);
        });

        var mobileWheelNodes = computed(function () {
          var inOff = innerOffset.value;
          return STAR_NODES.filter(function (n) { return n.orbit === 'inner'; }).map(function (n) {
            var rad = ((n.baseAngle + inOff) * Math.PI) / 180;
            var px = 50 + Math.cos(rad) * 32.5;
            var py = 50 + Math.sin(rad) * 34.5;
            return Object.assign({}, n, { px: px, py: py });
          });
        });

        var mobileGridNodes = computed(function () {
          var dom = activeDomain.value;
          if (dom === 'all') {
            return STAR_NODES.filter(function (n) { return n.orbit === 'outer'; });
          }
          return STAR_NODES.filter(function (n) { return n.domain === dom; });
        });

        return {
          pal: pal,
          domains: STAR_DOMAINS,
          activeDomain: activeDomain,
          activeStarId: activeStarId,
          activeStar: activeStar,
          activeNeighbors: activeNeighbors,
          neighborIds: neighborIds,
          geom: geom,
          dynamicNodes: dynamicNodes,
          innerNodes: innerNodes,
          mobileWheelNodes: mobileWheelNodes,
          mobileGridNodes: mobileGridNodes,
          edges: edges,
          bezelTicks: bezelTicks,
          compassRays: compassRays,
          centerStarSvg: centerStarSvg,
          orbitRunning: orbitRunning,
          isHovered: isHovered,
          isDragging: isDragging,
          arenaEl: arenaEl,
          isStarDimmed: isStarDimmed,
          focusStar: focusStar,
          enterStar: enterStar,
          onCenterClick: onCenterClick,
          selectDomain: selectDomain,
          toggleOrbit: toggleOrbit,
          openDiag: openDiag,
          onPointerDown: onPointerDown,
          onPointerMove: onPointerMove,
          onPointerUp: onPointerUp
        };
      },
      template:
        '<div class="ed-star-fullscreen-shell">' +
          '<div class="ed-star-toolbar">' +
            '<div class="ed-star-toolbar-left">' +
              '<h2 class="ed-star-toolbar-title">{{ mode === "home" ? "图 0 · 动态星状功能导航" : "星域筛选" }}</h2>' +
              '<span class="ed-star-toolbar-sub ed-topbar-hide-sm">ATLAS COELESTIS · 16 FUNCTION STARS · 悬停稳停 · 拖拽旋盘</span>' +
            '</div>' +
            '<div class="ed-star-header-right">' +
              '<div class="ed-star-filters">' +
                '<button v-for="d in domains" :key="d.key" type="button" class="ed-star-filter-btn" :class="{ active: activeDomain === d.key }" @click="selectDomain(d.key)">{{ d.label }}</button>' +
              '</div>' +
              '<button type="button" class="ed-star-orbit-ctrl" @click="toggleOrbit">{{ orbitRunning ? "暂停星轨" : "运行星轨" }}</button>' +
            '</div>' +
          '</div>' +

          '<div ref="arenaEl" class="ed-star-arena is-draggable" :class="{ \'is-dragging\': isDragging }" @mouseenter="isHovered = true" @mouseleave="isHovered = false; onPointerUp()" @mousedown="onPointerDown" @mousemove="onPointerMove" @mouseup="onPointerUp">' +
            '<div class="ed-star-radar-sweep" aria-hidden="true"></div>' +
            '<span class="ed-star-quad-mark q-tl">IV · 画像与我的</span>' +
            '<span class="ed-star-quad-mark q-tr">I · 学习体系</span>' +
            '<span class="ed-star-quad-mark q-br">II · 计算探索</span>' +
            '<span class="ed-star-quad-mark q-bl">III · 测试巩固</span>' +

            '<!-- 底层精准 SVG 椭圆星轨、刻度、能量流连线与中心星芒（实时响应配色） -->' +
            '<svg class="ed-star-bg-svg" :viewBox="\'0 0 \' + geom.w + \' \' + geom.h" aria-hidden="true">' +
              '<ellipse :cx="geom.cx" :cy="geom.cy" :rx="geom.rxBezel" :ry="geom.ryBezel" fill="none" :stroke="\'rgba(\' + pal.rgbSecondary + \',0.38)\'" stroke-width="1.1" />' +
              '<ellipse :cx="geom.cx" :cy="geom.cy" :rx="geom.rxBezel - 7" :ry="geom.ryBezel - 6" fill="none" :stroke="\'rgba(\' + pal.rgbPrimary + \',0.18)\'" stroke-width="0.9" />' +
              '<line v-for="(tk, i) in bezelTicks" :key="\'tk-\' + i" :x1="tk.x1" :y1="tk.y1" :x2="tk.x2" :y2="tk.y2" :stroke="tk.major ? (\'rgba(\' + pal.rgbPrimary + \',0.58)\') : (\'rgba(\' + pal.rgbSecondary + \',0.24)\')" :stroke-width="tk.major ? 1.3 : 0.85" />' +
              '<line v-for="(ry, rIdx) in compassRays" :key="\'ry-\' + rIdx" :x1="ry.x1" :y1="ry.y1" :x2="ry.x2" :y2="ry.y2" :stroke="ry.cardinal ? (\'rgba(\' + pal.rgbPrimary + \',0.16)\') : (\'rgba(\' + pal.rgbSecondary + \',0.12)\')" :stroke-dasharray="ry.cardinal ? \'\' : \'3 4\'" stroke-width="0.9" />' +
              '<ellipse :cx="geom.cx" :cy="geom.cy" :rx="geom.rxOut" :ry="geom.ryOut" fill="none" :stroke="\'rgba(\' + pal.rgbSecondary + \',0.36)\'" stroke-dasharray="5 5" stroke-width="1.15" />' +
              '<ellipse :cx="geom.cx" :cy="geom.cy" :rx="geom.rxIn" :ry="geom.ryIn" fill="none" :stroke="\'rgba(\' + pal.rgbPrimary + \',0.32)\'" stroke-width="1.2" />' +
              '<path :d="centerStarSvg" :fill="\'rgba(\' + pal.rgbPrimary + \',0.09)\'" :stroke="\'rgba(\' + pal.rgbSecondary + \',0.46)\'" stroke-width="1" />' +
              '<line class="ed-star-ray-active" :x1="geom.cx" :y1="geom.cy" :x2="activeStar.x" :y2="activeStar.y" :stroke="pal.signal" stroke-width="1.9" stroke-dasharray="5 3" />' +
              '<line v-for="n in innerNodes" :key="\'sp-\' + n.id" :x1="geom.cx" :y1="geom.cy" :x2="n.x" :y2="n.y" :stroke="activeStarId === n.id ? pal.signal : (\'rgba(\' + pal.rgbPrimary + \',0.26)\')" :stroke-width="activeStarId === n.id ? 1.7 : 1.05" />' +
              '<line v-for="e in edges" :key="\'ed-\' + e.key" class="ed-star-edge" :class="{ \'is-highlight\': e.highlight }" :x1="e.x1" :y1="e.y1" :x2="e.x2" :y2="e.y2" :stroke="e.highlight ? pal.secondary : pal.primary" :stroke-opacity="e.highlight ? 0.92 : (e.dim ? 0.06 : 0.22)" :stroke-width="e.highlight ? 1.9 : 1" />' +
            '</svg>' +

            '<!-- 中心双框八芒星主枢纽 -->' +
            '<button type="button" class="ed-star-center-btn ed-star-node" @click="onCenterClick" :title="mode === \'overlay\' ? \'返回首页\' : \'重置星域筛选\'">' +
              '<span class="ed-star-center-title">{{ mode === "overlay" ? "首页" : "秩研" }}</span>' +
              '<span class="ed-star-center-sub">{{ mode === "overlay" ? "RETURN" : "16 STARS" }}</span>' +
            '</button>' +

            '<!-- 16 枚带精美学术边框的动态星状功能按钮 -->' +
            '<button v-for="n in dynamicNodes" :key="n.id" type="button" class="ed-star-btn ed-star-node" :class="[\'is-\' + n.orbit, { \'is-active\': activeStarId === n.id, \'is-neighbor\': activeStarId !== n.id && neighborIds[n.id], \'is-dimmed\': isStarDimmed(n) }]" :style="{ left: n.x.toFixed(1) + \'px\', top: n.y.toFixed(1) + \'px\' }" @mouseenter="focusStar(n)" @focus="focusStar(n)" @click="enterStar(n)">' +
              '<span class="ed-star-btn-glyph" aria-hidden="true">{{ n.orbit === "inner" ? "✦" : "✧" }}</span>' +
              '<span class="ed-star-btn-body">' +
                '<span class="ed-star-btn-name">{{ n.name }}</span>' +
                '<span class="ed-star-btn-meta">{{ n.orbit === "inner" ? n.role : n.code }}</span>' +
              '</span>' +
            '</button>' +
          '</div>' +

          '<!-- 移动端：触控交互星盘（4 主星动态公转）+ 按星域筛选的带框双列网格 -->' +
          '<div class="ed-star-mobile-wrap">' +
            '<div class="ed-star-mobile-wheel" aria-label="移动端核心星状导航">' +
              '<div class="ed-star-radar-sweep" aria-hidden="true"></div>' +
              '<svg class="ed-star-mobile-svg" viewBox="0 0 320 240" aria-hidden="true">' +
                '<ellipse cx="160" cy="120" rx="134" ry="96" fill="none" :stroke="\'rgba(\' + pal.rgbSecondary + \',0.38)\'" stroke-dasharray="4 4" stroke-width="1" />' +
                '<ellipse cx="160" cy="120" rx="104" ry="82" fill="none" :stroke="\'rgba(\' + pal.rgbPrimary + \',0.32)\'" stroke-width="1.1" />' +
                '<line x1="26" y1="120" x2="294" y2="120" :stroke="\'rgba(\' + pal.rgbPrimary + \',0.14)\'" stroke-width="1" />' +
                '<line x1="160" y1="24" x2="160" y2="216" :stroke="\'rgba(\' + pal.rgbPrimary + \',0.14)\'" stroke-width="1" />' +
                '<line v-for="mn in mobileWheelNodes" :key="\'ml-\' + mn.id" x1="160" y1="120" :x2="(mn.px * 3.2).toFixed(1)" :y2="(mn.py * 2.4).toFixed(1)" :stroke="\'rgba(\' + pal.rgbSecondary + \',0.58)\'" stroke-width="1.25" />' +
              '</svg>' +
              '<button type="button" class="ed-star-mobile-center" @click="onCenterClick">' +
                '<span class="ed-star-m-ctitle">{{ mode === "overlay" ? "首页" : "秩研" }}</span>' +
                '<span class="ed-star-m-csub">CORE</span>' +
              '</button>' +
              '<button v-for="mn in mobileWheelNodes" :key="\'mw-\' + mn.id" type="button" class="ed-star-mobile-orb" :class="{ \'is-dimmed\': activeDomain !== \'all\' && mn.domain !== activeDomain }" :style="{ left: mn.px.toFixed(1) + \'%\', top: mn.py.toFixed(1) + \'%\' }" @click="enterStar(mn)">' +
                '<span class="ed-star-m-glyph">✦</span>' +
                '<span class="ed-star-m-name">{{ mn.name }}</span>' +
              '</button>' +
            '</div>' +
            '<div class="ed-star-mobile-grid">' +
              '<button v-for="n in mobileGridNodes" :key="\'m-\' + n.id" type="button" class="ed-star-mobile-btn" :class="\'is-\' + n.orbit" @click="enterStar(n)">' +
                '<span class="ed-star-btn-glyph" aria-hidden="true">{{ n.orbit === "inner" ? "✦" : "✧" }}</span>' +
                '<span class="ed-star-btn-body"><span class="ed-star-btn-name">{{ n.name }}</span><span class="ed-star-btn-meta">{{ n.code }} · {{ n.domainLabel }}</span></span>' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<!-- 底部精简星表导览条（横跨底部，不压缩星盘全屏空间） -->' +
          '<div class="ed-star-ephemeris-bar" aria-live="polite">' +
            '<div class="ed-star-eph-info">' +
              '<span class="ed-star-eph-badge">{{ activeStar.code }} · {{ activeStar.domainLabel }}</span>' +
              '<div class="ed-star-eph-text">' +
                '<span class="ed-star-eph-title">{{ activeStar.name }}</span>' +
                '<span class="ed-star-eph-desc">{{ activeStar.summary }}</span>' +
              '</div>' +
            '</div>' +
            '<div class="ed-star-eph-actions">' +
              '<button v-for="nb in activeNeighbors" :key="nb.id" type="button" class="ed-star-neighbor-btn ed-topbar-hide-sm" @mouseenter="focusStar(nb)" @click="enterStar(nb)">{{ nb.name }}</button>' +
              '<button type="button" class="ed-btn primary" @click="enterStar(activeStar)">进入「{{ activeStar.name }}」 →</button>' +
              '<button type="button" class="ed-btn" @click="openDiag">入门诊断</button>' +
            '</div>' +
          '</div>' +
        '</div>'
    };
  }

  // ---------- 2. 首页动态科技粒子星网 + 指针遥测坐标画布 ----------
  function initEditorialDraftingCanvas(motionState, paletteRef) {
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
    var nodes = [];

    function seedNodes() {
      nodes = [];
      var count = w < 600 ? 14 : 26;
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.28,
          r: 1.3 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function resize() {
      var rect = hero.getBoundingClientRect();
      w = Math.max(300, Math.floor(rect.width));
      h = Math.max(96, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedNodes();
    }

    hero.addEventListener('mousemove', function (e) {
      var rect = hero.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      if (!pointer.active) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
      pointer.active = true;
    }, { passive: true });

    hero.addEventListener('mouseleave', function () { pointer.active = false; }, { passive: true });

    function draw(ts) {
      requestAnimationFrame(draw);
      if (motionState.mode === 'reduced' || document.hidden) return;
      var homePanel = document.getElementById('view-home');
      if (homePanel && !homePanel.classList.contains('active')) return;

      ctx.clearRect(0, 0, w, h);
      var pal = getPaletteObj(paletteRef.value);
      var t = (ts || 0) * 0.0012;

      // 持续漂移粒子与拓扑连线
      for (var i = 0; i < nodes.length; i++) {
        var nd = nodes[i];
        nd.x += nd.vx;
        nd.y += nd.vy;
        if (nd.x < -8) nd.x = w + 8;
        if (nd.x > w + 8) nd.x = -8;
        if (nd.y < -8) nd.y = h + 8;
        if (nd.y > h + 8) nd.y = -8;
      }

      var maxDist = w < 600 ? 78 : 112;
      for (var a = 0; a < nodes.length; a++) {
        var na = nodes[a];
        for (var b = a + 1; b < nodes.length; b++) {
          var nb = nodes[b];
          var dx = na.x - nb.x;
          var dy = na.y - nb.y;
          var d = Math.hypot(dx, dy);
          if (d < maxDist) {
            var alpha = (1 - d / maxDist) * (pal.isDark ? 0.24 : 0.14);
            ctx.strokeStyle = 'rgba(' + pal.rgbPrimary + ',' + alpha.toFixed(3) + ')';
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(na.x, na.y);
            ctx.lineTo(nb.x, nb.y);
            ctx.stroke();
          }
        }
        var pulse = 0.45 + 0.35 * Math.sin(t * 2.2 + na.phase);
        ctx.fillStyle = 'rgba(' + (a % 3 === 0 ? pal.rgbSecondary : pal.rgbPrimary) + ',' + (pulse * (pal.isDark ? 0.72 : 0.42)).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(na.x, na.y, na.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!pointer.active) return;

      pointer.x += (pointer.tx - pointer.x) * 0.18;
      pointer.y += (pointer.ty - pointer.y) * 0.18;

      // 光标引力连线
      for (var k = 0; k < nodes.length; k++) {
        var nk = nodes[k];
        var pd = Math.hypot(nk.x - pointer.x, nk.y - pointer.y);
        if (pd < 120) {
          ctx.strokeStyle = 'rgba(' + pal.rgbSecondary + ',' + ((1 - pd / 120) * 0.48).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(nk.x, nk.y);
          ctx.stroke();
        }
      }

      ctx.strokeStyle = 'rgba(' + pal.rgbPrimary + ', 0.24)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, pointer.y); ctx.lineTo(w, pointer.y);
      ctx.moveTo(pointer.x, 0); ctx.lineTo(pointer.x, h);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = 'rgba(' + pal.rgbSignal + ', 0.85)';
      ctx.beginPath();
      ctx.moveTo(pointer.x - 6, pointer.y); ctx.lineTo(pointer.x + 6, pointer.y);
      ctx.moveTo(pointer.x, pointer.y - 6); ctx.lineTo(pointer.x, pointer.y + 6);
      ctx.stroke();

      var nx = (((pointer.x / w) - 0.5) * 4).toFixed(2);
      var ny = ((0.5 - (pointer.y / h)) * 2).toFixed(2);
      ctx.fillStyle = 'rgba(' + pal.rgbPrimary + ', 0.85)';
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText('(' + nx + ', ' + ny + ')', Math.min(w - 92, pointer.x + 10), Math.max(18, pointer.y - 8));
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(draw);
  }

  // ---------- 3. 挂载首页中心星状枢纽 ----------
  function mountHomeStarHub(Vue, StarComp) {
    var home = document.getElementById('view-home');
    if (!home || document.getElementById('vue-star-hub-root')) return;

    var section = document.createElement('section');
    section.className = 'home-section ed-star-section ed-vue-root';
    section.id = 'vue-star-hub-root';

    var hero = home.querySelector('.home-hero');
    if (hero && hero.nextSibling) home.insertBefore(section, hero.nextSibling);
    else home.insertBefore(section, home.firstChild);

    Vue.createApp({
      components: { StarConstellation: StarComp },
      template: '<StarConstellation mode="home" />'
    }).mount(section);
  }

  // ---------- 4. 挂载顶部学术导航栏（取代传统左侧竖向侧边栏头部/角标） ----------
  function mountEditorialTopbar(Vue, stateRefs, actions) {
    var main = document.querySelector('.main-content');
    if (!main || document.getElementById('vue-topbar-root')) return;

    var bar = document.createElement('header');
    bar.id = 'vue-topbar-root';
    bar.className = 'ed-vue-root';
    main.insertBefore(bar, main.firstChild);

    Vue.createApp({
      setup: function () {
        var ref = Vue.ref;
        var computed = Vue.computed;
        var onMounted = Vue.onMounted;
        var onBeforeUnmount = Vue.onBeforeUnmount;
        var currentTitle = computed(function () { return getViewTitle(stateRefs.currentView.value); });
        var user = stateRefs.user;
        var starNavMode = stateRefs.starNavMode;
        var paletteKey = stateRefs.palette;
        var motionMode = stateRefs.motionMode;
        var paletteOpen = ref(false);
        var paletteWrapEl = ref(null);

        var currentPalette = computed(function () {
          return getPaletteObj(paletteKey.value);
        });

        function togglePaletteMenu() {
          paletteOpen.value = !paletteOpen.value;
        }
        function choosePalette(key) {
          actions.setPalette(key);
          paletteOpen.value = false;
        }
        function onDocClick(e) {
          if (!paletteOpen.value) return;
          if (paletteWrapEl.value && !paletteWrapEl.value.contains(e.target)) {
            paletteOpen.value = false;
          }
        }
        function onEsc(e) {
          if (e.key === 'Escape' && paletteOpen.value) paletteOpen.value = false;
        }
        onMounted(function () {
          document.addEventListener('click', onDocClick);
          window.addEventListener('keydown', onEsc);
        });
        onBeforeUnmount(function () {
          document.removeEventListener('click', onDocClick);
          window.removeEventListener('keydown', onEsc);
        });

        function goHome() {
          if (window.App && typeof App.switchView === 'function') App.switchView('home');
        }
        function openLogin() {
          var ov = document.getElementById('welcome-overlay');
          if (ov) ov.style.display = 'flex';
        }
        function doLogout() {
          if (window.Auth && typeof Auth.logout === 'function') {
            Auth.logout();
          } else {
            try { localStorage.removeItem('la_tutor_token'); localStorage.removeItem('la_tutor_user'); } catch (e) {}
            location.reload();
          }
        }
        return {
          palettes: ED_PALETTES,
          paletteKey: paletteKey,
          currentPalette: currentPalette,
          motionMode: motionMode,
          paletteOpen: paletteOpen,
          paletteWrapEl: paletteWrapEl,
          currentTitle: currentTitle,
          user: user,
          starNavMode: starNavMode,
          togglePaletteMenu: togglePaletteMenu,
          choosePalette: choosePalette,
          toggleMotion: actions.toggleMotion,
          goHome: goHome,
          openStarOverlay: actions.openStarOverlay,
          openCmd: actions.openCmd,
          toggleSidebarMode: actions.toggleSidebarMode,
          openLogin: openLogin,
          doLogout: doLogout
        };
      },
      template:
        '<div class="ed-topbar">' +
          '<div class="ed-topbar-left">' +
            '<button type="button" class="ed-topbar-brand" @click="goHome" title="返回首页 · 秩研 Agent">' +
              '<span class="ed-topbar-emblem" aria-hidden="true">' +
                '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8">' +
                  '<path d="M12 2.5L14.5 9.5L21.5 12L14.5 14.5L12 21.5L9.5 14.5L2.5 12L9.5 9.5Z" fill="currentColor" fill-opacity="0.22" />' +
                  '<circle cx="12" cy="12" r="2.2" fill="currentColor" />' +
                '</svg>' +
              '</span>' +
              '<span class="ed-topbar-wordmark">' +
                '<span class="ed-topbar-name">秩研</span>' +
                '<span class="ed-topbar-agent">AGENT</span>' +
              '</span>' +
            '</button>' +
            '<span class="ed-topbar-sep ed-topbar-hide-sm"></span>' +
            '<span class="ed-topbar-crumb ed-topbar-hide-sm">{{ currentTitle }}</span>' +
          '</div>' +
          '<div class="ed-topbar-center">' +
            '<button type="button" class="ed-star-trigger" @click="openStarOverlay" title="展开动态星状功能导航 (Alt+S)">' +
              '<span class="ed-star-trigger-glyph" aria-hidden="true">✦</span>' +
              '<span>星状功能导航</span>' +
            '</button>' +
          '</div>' +
          '<div class="ed-topbar-right">' +
            '<div ref="paletteWrapEl" class="ed-palette-wrap">' +
              '<button type="button" class="ed-palette-trigger" :class="{ \'is-open\': paletteOpen }" @click.stop="togglePaletteMenu" aria-haspopup="true" :aria-expanded="paletteOpen" title="切换界面配色与动效">' +
                '<span class="ed-palette-dot" :style="{ background: \'linear-gradient(135deg, \' + currentPalette.primary + \', \' + currentPalette.secondary + \')\' }" aria-hidden="true"></span>' +
                '<span class="ed-palette-label-text">{{ currentPalette.name }}</span>' +
                '<span class="ed-palette-caret" aria-hidden="true">▾</span>' +
              '</button>' +
              '<Transition name="ed-pop">' +
                '<div v-if="paletteOpen" class="ed-palette-popover" role="menu" aria-label="主题配色方案">' +
                  '<div class="ed-palette-head">' +
                    '<span class="ed-palette-head-title">自主配色方案</span>' +
                    '<span class="ed-palette-head-sub">THEME · 4 PRESETS</span>' +
                  '</div>' +
                  '<div class="ed-palette-grid">' +
                    '<button v-for="p in palettes" :key="p.key" type="button" class="ed-palette-option" :class="{ \'is-active\': paletteKey === p.key }" @click="choosePalette(p.key)" role="menuitemradio" :aria-checked="paletteKey === p.key">' +
                      '<span class="ed-palette-opt-left">' +
                        '<span class="ed-palette-swatches" :style="{ background: p.swatches[0] }">' +
                          '<span class="ed-palette-sw" :style="{ background: p.swatches[1] }"></span>' +
                          '<span class="ed-palette-sw" :style="{ background: p.swatches[2] }"></span>' +
                        '</span>' +
                        '<span>' +
                          '<div class="ed-palette-opt-name">{{ p.name }}</div>' +
                          '<div class="ed-palette-opt-desc">{{ p.desc }}</div>' +
                        '</span>' +
                      '</span>' +
                      '<span v-if="paletteKey === p.key" class="ed-palette-check">当前</span>' +
                    '</button>' +
                  '</div>' +
                  '<div class="ed-palette-foot">' +
                    '<span class="ed-palette-foot-label">界面动感特效</span>' +
                    '<button type="button" class="ed-palette-motion-btn" @click="toggleMotion">{{ motionMode === "reduced" ? "当前：静止（点此开启）" : "当前：科技动感 ✓" }}</button>' +
                  '</div>' +
                '</div>' +
              '</Transition>' +
            '</div>' +
            '<button type="button" class="ed-tb-btn ed-topbar-hide-sm" @click="openCmd" title="快速检索目录 (Ctrl+K)">目录 ⌘K</button>' +
            '<button type="button" class="ed-tb-btn ed-topbar-hide-sm" :class="{ \'is-active\': !starNavMode }" @click="toggleSidebarMode" :title="starNavMode ? \'展开左侧列表导航栏\' : \'收起侧栏切回全屏星状画布\'">{{ starNavMode ? "☰ 列表侧栏" : "✦ 星状全宽" }}</button>' +
            '<div v-if="user" class="ed-tb-user">' +
              '<span class="ed-tb-avatar">{{ (user.avatar || user.nickname || user.username || "学").slice(0, 1) }}</span>' +
              '<span class="ed-topbar-hide-sm">{{ user.nickname || user.username }}</span>' +
              '<button type="button" class="ed-tb-logout" @click="doLogout">退出</button>' +
            '</div>' +
            '<button v-else type="button" class="ed-tb-btn" @click="openLogin">登录 / 注册</button>' +
          '</div>' +
        '</div>'
    }).mount(bar);
  }

  // ---------- 5. 首页公式索引条与章节渐显 ----------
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

  // ---------- 6. Vue 3 交互式学术图版：二维线性变换 ----------
  function mountVueMatrixPlate(Vue, paletteRef, pushToast) {
    var home = document.getElementById('view-home');
    if (!home || document.getElementById('vue-matrix-lab-root')) return;

    var section = document.createElement('section');
    section.className = 'home-section ed-plate-section ed-vue-root';
    section.id = 'vue-matrix-lab-root';

    var personalSec = home.querySelector('.home-personal-section');
    if (personalSec && personalSec.nextSibling) home.insertBefore(section, personalSec.nextSibling);
    else home.appendChild(section);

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
              if (Math.abs(diff) > 0.002) { next[i] += diff * 0.2; done = false; }
              else next[i] = target.value[i];
            }
            current.value = next;
            if (!done) morphRaf = requestAnimationFrame(step);
          }
          morphRaf = requestAnimationFrame(step);
        }

        watch(target, animateToTarget, { deep: true });

        var eff = computed(function () {
          var t = morphT.value, c = current.value;
          return [(1 - t) * 1 + t * c[0], t * c[1], t * c[2], (1 - t) * 1 + t * c[3]];
        });

        var detVal = computed(function () { var a = target.value; return a[0] * a[3] - a[1] * a[2]; });
        var traceVal = computed(function () { var a = target.value; return a[0] + a[3]; });
        var rankVal = computed(function () {
          var a = target.value;
          if (Math.abs(detVal.value) > 1e-3) return 2;
          if (Math.abs(a[0]) > 1e-3 || Math.abs(a[1]) > 1e-3 || Math.abs(a[2]) > 1e-3 || Math.abs(a[3]) > 1e-3) return 1;
          return 0;
        });

        var eigenInfo = computed(function () {
          var a = target.value, tr = traceVal.value, det = detVal.value, disc = tr * tr - 4 * det;
          if (disc >= -1e-4) {
            var s = Math.sqrt(Math.max(0, disc)), l1 = (tr + s) / 2, l2 = (tr - s) / 2, dirs = [];
            [l1, l2].forEach(function (lam) {
              var vx = a[1], vy = lam - a[0];
              if (Math.hypot(vx, vy) < 1e-3) { vx = lam - a[3]; vy = a[2]; }
              var norm = Math.hypot(vx, vy);
              if (norm > 1e-3) {
                vx /= norm; vy /= norm;
                if (!dirs.some(function (d) { return Math.abs(d.x * vy - d.y * vx) < 0.05; })) dirs.push({ x: vx, y: vy, lam: lam });
              }
            });
            return { isReal: true, text: fmt(l1) + ', ' + fmt(l2), note: Math.abs(l1 - l2) < 1e-2 ? '重实特征值' : '两实特征值（图中酒红虚线为不变方向）', dirs: dirs };
          }
          return { isReal: false, text: fmt(tr / 2) + ' ± ' + fmt(Math.sqrt(-disc) / 2) + 'i', note: '共轭复特征值（含平面旋转）', dirs: [] };
        });

        var pal = computed(function () {
          return getPaletteObj(paletteRef.value);
        });

        var detMeta = computed(function () {
          var d = detVal.value;
          var p = pal.value;
          if (Math.abs(d) < 1e-2) return { note: '奇异不可逆 · 面积压缩为 0', cls: 'is-zero', fill: 'rgba(' + p.rgbSignal + ', 0.16)', stroke: p.signal };
          if (d < 0) return { note: '反向翻转 · 面积倍率 ' + fmt(Math.abs(d)), cls: 'is-flip', fill: 'rgba(' + p.rgbSignal + ', 0.16)', stroke: p.signal };
          return { note: '保向可逆 · 面积倍率 ' + fmt(d), cls: 'is-ok', fill: 'rgba(' + p.rgbPrimary + ', 0.16)', stroke: p.primary };
        });

        var currentNote = computed(function () {
          for (var i = 0; i < MATRIX_PRESETS.length; i++) if (MATRIX_PRESETS[i].key === activePreset.value) return MATRIX_PRESETS[i].note;
          return '自定义二阶线性变换：拖动矩阵元素或下方参数 t，观察基向量与单位面积同步演化。';
        });

        var CX = 200, CY = 150, SCALE = 38;
        function toSvg(x, y) { return [CX + x * SCALE, CY - y * SCALE]; }
        function applyEff(x, y) { var m = eff.value; return [m[0] * x + m[1] * y, m[2] * x + m[3] * y]; }

        var gridLines = computed(function () {
          var lines = [];
          [-3, -2, -1, 0, 1, 2, 3].forEach(function (k) {
            var p1 = applyEff(k, -3), p2 = applyEff(k, 3), s1 = toSvg(p1[0], p1[1]), s2 = toSvg(p2[0], p2[1]);
            lines.push({ x1: s1[0], y1: s1[1], x2: s2[0], y2: s2[1], major: k === 0 });
            var q1 = applyEff(-3, k), q2 = applyEff(3, k), t1 = toSvg(q1[0], q1[1]), t2 = toSvg(q2[0], q2[1]);
            lines.push({ x1: t1[0], y1: t1[1], x2: t2[0], y2: t2[1], major: k === 0 });
          });
          return lines;
        });

        var origUnitSquare = computed(function () {
          return [toSvg(0, 0), toSvg(1, 0), toSvg(1, 1), toSvg(0, 1)].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
        });

        var unitSquarePoints = computed(function () {
          var p0 = toSvg(0, 0), e1 = applyEff(1, 0), e2 = applyEff(0, 1);
          return [p0, toSvg(e1[0], e1[1]), toSvg(e1[0] + e2[0], e1[1] + e2[1]), toSvg(e2[0], e2[1])].map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
        });

        var eigenAxes = computed(function () {
          if (!eigenInfo.value.isReal) return [];
          return eigenInfo.value.dirs.map(function (d) {
            var a = toSvg(-d.x * 4.5, -d.y * 4.5), b = toSvg(d.x * 4.5, d.y * 4.5);
            return { x1: a[0], y1: a[1], x2: b[0], y2: b[1] };
          });
        });

        var basisVectors = computed(function () {
          var e1 = applyEff(1, 0), e2 = applyEff(0, 1), s1 = toSvg(e1[0], e1[1]), s2 = toSvg(e2[0], e2[1]);
          return {
            e1: { x: s1[0], y: s1[1], label: '(' + fmt(e1[0]) + ', ' + fmt(e1[1]) + ')' },
            e2: { x: s2[0], y: s2[1], label: '(' + fmt(e2[0]) + ', ' + fmt(e2[1]) + ')' }
          };
        });

        function applyPreset(p) { activePreset.value = p.key; target.value = p.m.slice(); if (morphT.value < 0.25) morphT.value = 1; pushToast('已载入图版预设：' + p.label, 'info'); }
        function onManualEdit(idx, val) { activePreset.value = 'custom'; var arr = target.value.slice(); arr[idx] = Number(val); target.value = arr; }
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
          } else cancelAnimationFrame(rafHandle);
        }
        function sendToTutor() {
          var a = target.value.map(fmt);
          jumpToChatWithPrompt('请分析二阶矩阵 A = [[' + a[0] + ', ' + a[1] + '], [' + a[2] + ', ' + a[3] + ']] 的行列式、秩、特征值、可逆性及线性变换几何意义，并给出验证。');
        }
        function openView(id) { if (window.App && typeof App.switchView === 'function') App.switchView(id); }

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
        onBeforeUnmount(function () { cancelAnimationFrame(rafHandle); cancelAnimationFrame(morphRaf); });

        return {
          pal: pal, presets: MATRIX_PRESETS, activePreset: activePreset, target: target, morphT: morphT, isPlaying: isPlaying,
          detVal: detVal, traceVal: traceVal, rankVal: rankVal, eigenInfo: eigenInfo, detMeta: detMeta,
          currentNote: currentNote, gridLines: gridLines, origUnitSquare: origUnitSquare, unitSquarePoints: unitSquarePoints,
          eigenAxes: eigenAxes, basisVectors: basisVectors, applyPreset: applyPreset, onManualEdit: onManualEdit,
          togglePlay: togglePlay, sendToTutor: sendToTutor, openView: openView, fmt: fmt
        };
      },
      template:
        '<div>' +
          '<div class="home-section-head"><h2>图 1 · 二维线性变换与不变方向实验</h2><span class="ed-plate-folio"><span class="ed-plate-folio-tag">PLATE 01</span><span>Vue 3 实时演算</span></span></div>' +
          '<div class="ed-plate-card">' +
            '<div class="ed-plate-figure">' +
              '<div class="ed-svg-frame">' +
                '<div class="ed-svg-caption-top">M(t) = (1 - t)I + tA · t = {{ fmt(morphT) }}</div>' +
                '<svg class="ed-svg-canvas" viewBox="0 0 400 300" role="img" aria-label="二维线性变换学术图版">' +
                  '<defs>' +
                    '<marker id="ed-arr-e1" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" :fill="pal.primary" /></marker>' +
                    '<marker id="ed-arr-e2" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" :fill="pal.signal" /></marker>' +
                  '</defs>' +
                  '<line x1="0" y1="150" x2="400" y2="150" :stroke="\'rgba(\' + pal.rgbPrimary + \',0.24)\'" stroke-dasharray="3 3" stroke-width="1" />' +
                  '<line x1="200" y1="0" x2="200" y2="300" :stroke="\'rgba(\' + pal.rgbPrimary + \',0.24)\'" stroke-dasharray="3 3" stroke-width="1" />' +
                  '<polygon :points="origUnitSquare" fill="none" :stroke="\'rgba(\' + pal.rgbSecondary + \',0.42)\'" stroke-dasharray="3 3" stroke-width="1" />' +
                  '<line v-for="(ax, idx) in eigenAxes" :key="\'eg\' + idx" :x1="ax.x1" :y1="ax.y1" :x2="ax.x2" :y2="ax.y2" :stroke="\'rgba(\' + pal.rgbSignal + \',0.58)\'" stroke-dasharray="5 4" stroke-width="1.25" />' +
                  '<line v-for="(g, i) in gridLines" :key="i" :x1="g.x1" :y1="g.y1" :x2="g.x2" :y2="g.y2" :stroke="g.major ? (\'rgba(\' + pal.rgbPrimary + \',0.55)\') : (\'rgba(\' + pal.rgbPrimary + \',0.16)\')" :stroke-width="g.major ? 1.4 : 0.9" />' +
                  '<polygon :points="unitSquarePoints" :fill="detMeta.fill" :stroke="detMeta.stroke" stroke-width="1.6" />' +
                  '<line x1="200" y1="150" :x2="basisVectors.e1.x" :y2="basisVectors.e1.y" :stroke="pal.primary" stroke-width="2.5" stroke-linecap="round" marker-end="url(#ed-arr-e1)" />' +
                  '<line x1="200" y1="150" :x2="basisVectors.e2.x" :y2="basisVectors.e2.y" :stroke="pal.signal" stroke-width="2.5" stroke-linecap="round" marker-end="url(#ed-arr-e2)" />' +
                  '<circle cx="200" cy="150" r="3.2" :fill="pal.ink" />' +
                '</svg>' +
                '<div class="ed-svg-legend"><span class="ed-legend-item" :style="{ color: pal.primary }">Ae₁ = {{ basisVectors.e1.label }}</span><span class="ed-legend-item" :style="{ color: pal.signal }">Ae₂ = {{ basisVectors.e2.label }}</span></div>' +
              '</div>' +
              '<div class="ed-scrubber-bar"><button type="button" class="ed-play-btn" @click="togglePlay">{{ isPlaying ? "暂停插值" : "播放变换" }}</button><input class="ed-range" type="range" min="0" max="1" step="0.01" v-model.number="morphT" aria-label="变换插值进度" /><span class="ed-mono-val">t = {{ fmt(morphT) }}</span></div>' +
              '<div class="ed-figure-note">注：{{ currentNote }}</div>' +
            '</div>' +
            '<div class="ed-plate-ledger">' +
              '<div class="ed-preset-row"><button v-for="p in presets" :key="p.key" type="button" class="ed-preset-tab" :class="{ active: activePreset === p.key }" @click="applyPreset(p)">{{ p.label }}</button></div>' +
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
              '<div class="ed-plate-actions"><button type="button" class="ed-btn primary" @click="sendToTutor">发送给助教深度解析 →</button><button type="button" class="ed-btn" @click="openView(\'visualizer\')">3D 空间演示</button><button type="button" class="ed-btn" @click="openView(\'engine\')">双引擎校验</button></div>' +
            '</div>' +
          '</div>' +
        '</div>'
    }).mount(section);
  }

  // ---------- 7. 全局 Vue 3 覆盖层（全屏星状导航弹层 + Ctrl+K 目录检索 + 书签栏 + 墨条提示） ----------
  function mountVueEditorialOverlay(Vue, StarComp, stateRefs, motionState, applyMotionClass, toggleSidebarMode, setPalette) {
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

    var routeRunning = ref(false);
    var toasts = ref([]);
    var toastSeq = 1;
    var motionModeRef = stateRefs.motionMode;
    var cmdOpen = ref(false);
    var starOverlayOpen = ref(false);

    function pushToast(text, type) {
      var id = toastSeq++;
      toasts.value.push({ id: id, text: text, type: type || 'info' });
      if (toasts.value.length > 3) toasts.value.shift();
      setTimeout(function () {
        toasts.value = toasts.value.filter(function (t) { return t.id !== id; });
      }, 2600);
    }

    function triggerRouteGlide(viewId) {
      stateRefs.currentView.value = viewId || 'home';
      stateRefs.user.value = readCachedUser();
      if (motionModeRef.value === 'reduced') return;
      routeRunning.value = false;
      requestAnimationFrame(function () {
        routeRunning.value = true;
        setTimeout(function () { routeRunning.value = false; }, 500);
      });
    }

    Vue.createApp({
      components: { StarConstellation: StarComp },
      setup: function () {
        var query = ref('');
        var activeIdx = ref(0);
        var activeCat = ref('all');
        var inputEl = ref(null);
        var listEl = ref(null);

        var CMD_TABS = [
          { key: 'all', label: '全部' },
          { key: 'study', label: '学习与计算' },
          { key: 'practice', label: '测试与画像' },
          { key: 'prompt', label: '线代速问' },
          { key: 'setting', label: '配色与设置' }
        ];

        var motionLabel = computed(function () {
          return motionModeRef.value === 'reduced' ? '动效：静止' : '动效：科技动感';
        });

        var currentViewLabel = computed(function () {
          return '§ ' + getViewTitle(stateRefs.currentView.value);
        });

        var allCommands = computed(function () {
          var list = [];
          VIEW_META.forEach(function (v) {
            var cat = (v.group === '学习' || v.group === '计算' || v.group === '目录') ? 'study' : 'practice';
            list.push({
              key: 'view:' + v.id,
              viewId: v.id,
              cat: cat,
              code: v.code,
              title: v.title,
              desc: v.desc,
              group: v.group,
              run: function () { if (window.App && typeof App.switchView === 'function') App.switchView(v.id); }
            });
          });
          QUICK_PROMPTS.forEach(function (qp, idx) {
            list.push({
              key: 'prompt:' + idx,
              cat: 'prompt',
              code: qp.code,
              title: qp.title,
              desc: qp.desc,
              group: '提问',
              run: function () { jumpToChatWithPrompt(qp.prompt); }
            });
          });
          list.push({
            key: 'act:star', cat: 'setting', code: '星盘', title: '展开动态星状功能导航 (Alt+S)', desc: '以双轨星图形式快速切换全部 16 项功能', group: '导航',
            run: function () { starOverlayOpen.value = true; }
          });
          list.push({
            key: 'act:sidebar', cat: 'setting', code: '布局', title: stateRefs.starNavMode.value ? '切换为传统列表侧栏' : '切换为星状导航全宽画布',
            desc: '在全宽星状导航与传统左侧目录栏间切换', group: '设置',
            run: function () { toggleSidebarMode(); }
          });
          list.push({
            key: 'act:motion', cat: 'setting', code: '效01', title: '切换页面动效（当前：' + (motionModeRef.value === 'reduced' ? '静止' : '科技动感') + '）',
            desc: '在科技动态特效与完全静止模式间切换', group: '设置',
            run: function () { toggleMotionMode(); }
          });
          ED_PALETTES.forEach(function (pal, pIdx) {
            list.push({
              key: 'pal:' + pal.key,
              cat: 'setting',
              code: '色0' + (pIdx + 1),
              title: '切换配色：' + pal.name + (stateRefs.palette.value === pal.key ? '（当前）' : ''),
              desc: pal.desc,
              group: '配色',
              run: function () { if (setPalette) setPalette(pal.key); }
            });
          });
          return list;
        });

        var filteredCommands = computed(function () {
          var q = query.value.trim().toLowerCase();
          var cat = activeCat.value;
          return allCommands.value.filter(function (c) {
            if (cat !== 'all' && c.cat !== cat) return false;
            if (!q) return true;
            return (c.code + ' ' + c.title + ' ' + c.desc + ' ' + c.group).toLowerCase().indexOf(q) >= 0;
          });
        });

        function scrollActiveIntoView() {
          nextTick(function () {
            if (!listEl.value) return;
            var el = listEl.value.querySelector('.ed-cmd-row.is-active');
            if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
          });
        }

        function selectCmdCat(key) {
          activeCat.value = key;
          activeIdx.value = 0;
          if (listEl.value) listEl.value.scrollTop = 0;
        }

        function openCmd() {
          starOverlayOpen.value = false;
          cmdOpen.value = true;
          query.value = '';
          activeCat.value = 'all';
          activeIdx.value = 0;
          nextTick(function () { if (inputEl.value) inputEl.value.focus(); });
        }

        function closeCmd() { cmdOpen.value = false; }
        function openStarOverlay() { cmdOpen.value = false; starOverlayOpen.value = true; }
        function closeStarOverlay() { starOverlayOpen.value = false; }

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
          pushToast(next === 'reduced' ? '已切换为静止阅读模式' : '已开启科技动感特效', 'success');
        }

        function onKeydown(e) {
          if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
            e.preventDefault();
            if (cmdOpen.value) closeCmd();
            else openCmd();
            return;
          }
          if (e.altKey && (e.key === 's' || e.key === 'S')) {
            e.preventDefault();
            starOverlayOpen.value = !starOverlayOpen.value;
            return;
          }
          if (e.key === 'Escape') {
            if (starOverlayOpen.value) { e.preventDefault(); closeStarOverlay(); return; }
            if (cmdOpen.value) { e.preventDefault(); closeCmd(); return; }
          }
          if (!cmdOpen.value) return;
          var list = filteredCommands.value;
          if (e.key === 'Tab') {
            e.preventDefault();
            var ci = 0;
            for (var ti = 0; ti < CMD_TABS.length; ti++) {
              if (CMD_TABS[ti].key === activeCat.value) { ci = ti; break; }
            }
            selectCmdCat(CMD_TABS[(ci + 1) % CMD_TABS.length].key);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (list.length) { activeIdx.value = (activeIdx.value + 1) % list.length; scrollActiveIntoView(); }
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (list.length) { activeIdx.value = (activeIdx.value - 1 + list.length) % list.length; scrollActiveIntoView(); }
          } else if (e.key === 'Enter') {
            e.preventDefault();
            if (list[activeIdx.value]) runCmd(list[activeIdx.value]);
          }
        }

        onMounted(function () { window.addEventListener('keydown', onKeydown); });
        onBeforeUnmount(function () { window.removeEventListener('keydown', onKeydown); });

        return {
          routeRunning: routeRunning, toasts: toasts, cmdOpen: cmdOpen, starOverlayOpen: starOverlayOpen,
          query: query, activeIdx: activeIdx, activeCat: activeCat, cmdTabs: CMD_TABS,
          inputEl: inputEl, listEl: listEl, motionLabel: motionLabel,
          currentViewLabel: currentViewLabel, filteredCommands: filteredCommands,
          starNavMode: stateRefs.starNavMode, currentView: stateRefs.currentView,
          selectCmdCat: selectCmdCat,
          openCmd: openCmd, closeCmd: closeCmd, openStarOverlay: openStarOverlay, closeStarOverlay: closeStarOverlay,
          runCmd: runCmd, toggleMotionMode: toggleMotionMode, toggleSidebarMode: toggleSidebarMode
        };
      },
      template:
        '<div>' +
          '<div class="vm-route-bar" :class="{ \'is-running\': routeRunning }" aria-hidden="true"></div>' +
          '<TransitionGroup name="ed-toast" tag="div" class="ed-toast-stack" aria-live="polite">' +
            '<div v-for="t in toasts" :key="t.id" class="ed-toast-slip" :class="\'type-\' + t.type">{{ t.text }}</div>' +
          '</TransitionGroup>' +
          '<div class="ed-bookmark-bar" role="region" aria-label="目录与阅读控制">' +
            '<button type="button" class="ed-bm-btn primary" @click="openStarOverlay" title="展开动态星状功能导航 (Alt+S)"><span>✦ 星状导航</span></button>' +
            '<button type="button" class="ed-bm-btn" @click="openCmd" title="打开目录检索 (Ctrl+K)"><span>检索</span><span class="ed-bm-kbd ed-bm-hide-sm">⌘K</span></button>' +
            '<button type="button" class="ed-bm-btn ed-bm-hide-sm" @click="toggleMotionMode" title="切换纸面动效与静止模式"><span>{{ motionLabel }}</span></button>' +
            '<span class="ed-bm-current ed-bm-hide-sm">{{ currentViewLabel }}</span>' +
          '</div>' +
          '<Transition name="ed-star-bloom">' +
            '<div v-if="starOverlayOpen" class="ed-star-overlay-backdrop" @click.self="closeStarOverlay">' +
              '<div class="ed-star-overlay-card" role="dialog" aria-modal="true" aria-label="动态星状功能导航盘">' +
                '<div class="ed-star-overlay-head">' +
                  '<div><span class="ed-star-overlay-title">秩研 · 动态星状功能导航盘</span><span class="ed-star-overlay-sub ed-topbar-hide-sm">单击任意星宿切换模块 · 单击中心返回首页</span></div>' +
                  '<div style="display:flex;align-items:center;gap:8px;">' +
                    '<button type="button" class="ed-tb-btn" @click="toggleSidebarMode(); closeStarOverlay();">{{ starNavMode ? "切换列表侧栏" : "切回星状全宽" }}</button>' +
                    '<span class="ed-cmd-esc" @click="closeStarOverlay">ESC</span>' +
                  '</div>' +
                '</div>' +
                '<StarConstellation mode="overlay" :current-view="currentView" @navigate="closeStarOverlay" @close="closeStarOverlay" />' +
              '</div>' +
            '</div>' +
          '</Transition>' +
          '<Transition name="ed-modal">' +
            '<div v-if="cmdOpen" class="ed-cmd-backdrop" @click.self="closeCmd">' +
              '<div class="ed-cmd-dialog" role="dialog" aria-modal="true" aria-label="秩研全站命令目录">' +
                '<div class="ed-cmd-head">' +
                  '<span class="ed-cmd-search-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg></span>' +
                  '<input ref="inputEl" v-model="query" class="ed-cmd-input" type="text" placeholder="检索 18 个功能模块、线代核心速问、配色方案或布局设置…" @input="activeIdx = 0" />' +
                  '<button v-if="query" type="button" class="ed-cmd-clear" @click="query = \'\'; activeIdx = 0" aria-label="清空">✕</button>' +
                  '<span class="ed-cmd-count">{{ filteredCommands.length }} 项</span>' +
                  '<button type="button" class="ed-cmd-esc" @click="closeCmd">ESC</button>' +
                '</div>' +
                '<div class="ed-cmd-tabs" role="tablist" aria-label="目录分类筛选">' +
                  '<button v-for="t in cmdTabs" :key="t.key" type="button" class="ed-cmd-tab" :class="{ active: activeCat === t.key }" @click="selectCmdCat(t.key)">{{ t.label }}</button>' +
                '</div>' +
                '<div ref="listEl" class="ed-cmd-list">' +
                  '<div v-for="(item, idx) in filteredCommands" :key="item.key" class="ed-cmd-row" :class="{ \'is-active\': idx === activeIdx }" @mouseenter="activeIdx = idx" @click="runCmd(item)">' +
                    '<div class="ed-cmd-left">' +
                      '<span class="ed-cmd-code">{{ item.code }}</span>' +
                      '<div class="ed-cmd-text">' +
                        '<div class="ed-cmd-title-line">' +
                          '<span class="ed-cmd-title">{{ item.title }}</span>' +
                          '<span v-if="item.viewId && item.viewId === currentView" class="ed-cmd-cur-tag">当前</span>' +
                        '</div>' +
                        '<div class="ed-cmd-desc">{{ item.desc }}</div>' +
                      '</div>' +
                    '</div>' +
                    '<div class="ed-cmd-right">' +
                      '<span v-if="idx === activeIdx" class="ed-cmd-enter-hint">↵ 打开</span>' +
                      '<span class="ed-cmd-group">{{ item.group }}</span>' +
                    '</div>' +
                  '</div>' +
                  '<div v-if="!filteredCommands.length" class="ed-cmd-empty">未检索到匹配条目，可尝试输入「矩阵」「特征值」「拓扑」「错题」或切换上方分类</div>' +
                '</div>' +
                '<div class="ed-cmd-foot">' +
                  '<div class="ed-cmd-keys"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>Tab</kbd> 切分类</span><span><kbd>↵</kbd> 执行</span><span><kbd>Esc</kbd> 关闭</span></div>' +
                  '<span class="ed-cmd-brand">ZHIYAN COMMAND · VUE 3</span>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</Transition>' +
        '</div>'
    }).mount(host);

    return {
      pushToast: pushToast,
      triggerRouteGlide: triggerRouteGlide,
      toggleMotionMode: function () {
        var next = motionModeRef.value === 'reduced' ? 'editorial' : 'reduced';
        motionModeRef.value = next;
        motionState.mode = next;
        try { localStorage.setItem('zhiyan_motion_mode', next); } catch (e) {}
        applyMotionClass(next);
        pushToast(next === 'reduced' ? '已切换为静止阅读模式' : '已开启科技动感特效', 'success');
      },
      openCmd: function () { starOverlayOpen.value = false; cmdOpen.value = true; },
      openStarOverlay: function () { cmdOpen.value = false; starOverlayOpen.value = true; }
    };
  }

  // ---------- 8. 纸面切页过渡钩子 ----------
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

  // ---------- 8.5 首页结构精简编排 + Vue 3 按需查阅学术档案栏 ----------
  function mountHomeStructureOptimizer(Vue, pushToast) {
    var home = document.getElementById('view-home');
    if (!home || document.getElementById('vue-dossier-root')) return;

    // 1) 将「今日学习建议」与「我的学习概览」并排组合为紧凑 2 列学习工作带
    var personalSec = home.querySelector('.home-personal-section');
    var statsContainer = document.getElementById('home-stats-container');
    var statsSec = statsContainer ? statsContainer.closest('.home-section') : null;
    var starHub = document.getElementById('vue-star-hub-root');

    if (personalSec && statsSec && personalSec !== statsSec) {
      var studyRow = document.createElement('div');
      studyRow.className = 'ed-home-study-row';
      if (starHub && starHub.nextSibling) {
        home.insertBefore(studyRow, starHub.nextSibling);
      } else {
        home.appendChild(studyRow);
      }
      studyRow.appendChild(personalSec);
      studyRow.appendChild(statsSec);

      // 确保图 1 紧跟在双栏学习工作带之后
      var matrixLab = document.getElementById('vue-matrix-lab-root');
      if (matrixLab) {
        if (studyRow.nextSibling) home.insertBefore(matrixLab, studyRow.nextSibling);
        else home.appendChild(matrixLab);
      }
    }

    // 2) 将 6 个超长宣讲/实测/架构区块纳管并默认折叠，避免首页过长影响日常学习体验
    var demoSec = home.querySelector('.home-demo-section');
    var qaArgSec = home.querySelector('.home-qa-arg-section');
    var feedbackSec = home.querySelector('.home-feedback-section');
    var roadmapSec = home.querySelector('.home-roadmap-section');
    var archGrid = home.querySelector('.home-arch-grid');
    var archSec = archGrid ? archGrid.closest('.home-section') : null;
    var sceneGrid = home.querySelector('.home-scene-grid');
    var sceneSec = sceneGrid ? sceneGrid.closest('.home-section') : null;

    var groups = {
      demo: [demoSec, qaArgSec].filter(Boolean),
      feedback: [feedbackSec].filter(Boolean),
      arch: [archSec, sceneSec].filter(Boolean),
      roadmap: [roadmapSec].filter(Boolean)
    };

    var allManaged = [];
    Object.keys(groups).forEach(function (k) {
      groups[k].forEach(function (el) {
        el.classList.add('ed-dossier-managed');
        el.classList.remove('ed-dossier-open');
        allManaged.push(el);
      });
    });

    if (!allManaged.length) return;

    // 3) 在图 1 下方挂载 Vue 3 按需查阅学术档案栏
    var dossierHost = document.createElement('section');
    dossierHost.id = 'vue-dossier-root';
    dossierHost.className = 'ed-dossier-section ed-vue-root';
    var anchorAfter = document.getElementById('vue-matrix-lab-root') || home.querySelector('.ed-home-study-row') || starHub;
    if (anchorAfter && anchorAfter.nextSibling) {
      home.insertBefore(dossierHost, anchorAfter.nextSibling);
    } else {
      home.appendChild(dossierHost);
    }

    var TABS = [
      { key: 'demo', label: '效果演示与核验案例' },
      { key: 'feedback', label: '真实用户测评 (4)' },
      { key: 'arch', label: '技术架构与场景' },
      { key: 'roadmap', label: '课程推广路线' }
    ];

    Vue.createApp({
      setup: function () {
        var activeTab = Vue.ref('');

        function toggleTab(key) {
          var next = activeTab.value === key ? '' : key;
          activeTab.value = next;
          allManaged.forEach(function (el) { el.classList.remove('ed-dossier-open'); });
          if (next && groups[next]) {
            groups[next].forEach(function (el) {
              el.classList.add('ed-dossier-open');
              el.classList.add('is-visible');
              if (window.App && typeof App.renderLatexInElement === 'function') {
                try { App.renderLatexInElement(el); } catch (e) {}
              }
            });
            var first = groups[next][0];
            if (first && first.scrollIntoView) {
              setTimeout(function () { first.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60);
            }
          } else if (!next && pushToast) {
            pushToast('已收起系统档案详情，保持首页清爽', 'info');
          }
        }

        return { tabs: TABS, activeTab: activeTab, toggleTab: toggleTab };
      },
      template:
        '<div class="ed-dossier-bar">' +
          '<div class="ed-dossier-lead">' +
            '<div class="ed-dossier-title">系统论证、实测反馈与技术档案</div>' +
            '<div class="ed-dossier-sub">默认收起以保持首页精简高效，点击下方条目按需展开查阅</div>' +
          '</div>' +
          '<div class="ed-dossier-tabs">' +
            '<button v-for="t in tabs" :key="t.key" type="button" class="ed-dossier-tab" :class="{ active: activeTab === t.key }" @click="toggleTab(t.key)">{{ t.label }}</button>' +
            '<button v-if="activeTab" type="button" class="ed-dossier-tab" @click="toggleTab(activeTab)">收起</button>' +
          '</div>' +
        '</div>'
    }).mount(dossierHost);
  }

  // ---------- 8.8 Vue 3 智能问答工作台（矩阵构造器 + 符号快捷条 + 精选实战题库 + 实时状态栏） ----------
  function mountVueChatStudio(Vue, stateRefs, pushToast) {
    var chatView = document.getElementById('view-chat');
    if (!chatView || document.getElementById('vue-chat-header-root')) return;

    var chatMsgs = document.getElementById('chat-messages');
    var inputArea = chatView.querySelector('.chat-input-area');
    if (!chatMsgs || !inputArea) return;

    chatView.classList.add('ed-chat-vue-enhanced');

    // 1) 组装现代双栏工作台容器，完整保留原有所有节点与事件监听器
    var headerHost = document.createElement('div');
    headerHost.id = 'vue-chat-header-root';
    headerHost.className = 'ed-vue-root ed-chat-header-host';

    var workspace = document.createElement('div');
    workspace.className = 'ed-chat-workspace';

    var mainCol = document.createElement('div');
    mainCol.className = 'ed-chat-main';

    var starterHost = document.createElement('div');
    starterHost.id = 'vue-chat-starter-root';
    starterHost.className = 'ed-vue-root ed-chat-starter-host';

    var composerDock = document.createElement('div');
    composerDock.className = 'ed-chat-composer-dock';

    var toolbarHost = document.createElement('div');
    toolbarHost.id = 'vue-chat-toolbar-root';
    toolbarHost.className = 'ed-vue-root ed-chat-toolbar-host';

    var railHost = document.createElement('aside');
    railHost.id = 'vue-chat-rail-root';
    railHost.className = 'ed-vue-root ed-chat-rail-host';

    var personalStrip = document.getElementById('chat-personal-strip');
    var attachBar = document.getElementById('chat-attachment-bar');
    var visionBar = document.getElementById('chat-vision-bar');
    var quickChips = document.getElementById('chat-quick-chips');

    // 插入顶部 Vue 工作台头与双栏主容器
    var mHeader = document.getElementById('chat-m-header');
    if (mHeader && mHeader.nextSibling) {
      chatView.insertBefore(headerHost, mHeader.nextSibling);
    } else {
      chatView.insertBefore(headerHost, chatView.firstChild);
    }
    chatView.insertBefore(workspace, headerHost.nextSibling);

    if (personalStrip) mainCol.appendChild(personalStrip);
    mainCol.appendChild(chatMsgs);
    mainCol.appendChild(starterHost);

    if (attachBar) composerDock.appendChild(attachBar);
    if (visionBar) composerDock.appendChild(visionBar);
    composerDock.appendChild(toolbarHost);
    if (quickChips) composerDock.appendChild(quickChips);
    composerDock.appendChild(inputArea);
    mainCol.appendChild(composerDock);

    workspace.appendChild(mainCol);
    workspace.appendChild(railHost);

    // 2) 共享响应式状态（Vue.reactive）
    var MODES = [
      { key: 'direct', label: '直接解答', hint: '直给结论与核验步骤' },
      { key: 'detailed', label: '分步讲解', hint: '展开定理依据与推导过程' },
      { key: 'guided', label: '引导学习', hint: '苏格拉底式启发追问' }
    ];

    var SYMBOLS = [
      { label: '[[a,b],[c,d]]', insert: '[[1, 2], [3, 4]]', title: '插入二阶矩阵模板' },
      { label: 'det(A)', insert: 'det(A) ', title: '插入行列式记号' },
      { label: 'A⁻¹', insert: 'A⁻¹ ', title: '插入逆矩阵记号' },
      { label: 'Av = λv', insert: 'Av = λv ', title: '插入特征方程' },
      { label: 'rank(A)', insert: 'rank(A) ', title: '插入矩阵的秩' },
      { label: 'Aᵀ', insert: 'Aᵀ ', title: '插入转置记号' },
      { label: '施密特正交化', insert: '请用施密特正交化方法求解：', title: '插入正交化句式' }
    ];

    var STARTER_CARDS = [
      { tag: '几何直觉', code: 'Q1', title: '特征值与特征向量的几何意义', desc: '从不变直线与伸缩比例彻底看懂 Av = λv', prompt: '请用几何直觉讲解特征值与特征向量 Av = λv 的意义，并举一个二阶矩阵的例子' },
      { tag: '双引擎验算', code: 'Q2', title: '求二阶矩阵 [[1,2],[3,8]] 的逆矩阵', desc: '伴随矩阵法与初等行变换法对照推导并验证', prompt: '求矩阵 [[1,2],[3,8]] 的逆矩阵，并验证 A·A⁻¹ = I' },
      { tag: '核心辨析', code: 'Q3', title: '矩阵相似、等价与合同的区别', desc: '一张表理清三大矩阵关系的判定条件与推导链', prompt: '请对比矩阵的等价、相似与合同三种关系，说明判定条件与联系' },
      { tag: '考前高频', code: 'Q4', title: '判断向量组线性相关性的 3 种方法', desc: '定义法、行列式法与矩阵的秩法一步到位', prompt: '总结判断向量组线性相关性的 3 种常用方法，并结合具体例题演示' }
    ];

    var PROMPT_LIBRARY = [
      { cat: '矩阵', tag: '求逆', title: '初等行变换求三阶矩阵逆矩阵', prompt: '用初等行变换求三阶矩阵 [[1,2,0],[0,1,1],[1,0,2]] 的逆矩阵，并写出每一步变换' },
      { cat: '矩阵', tag: '秩', title: '求含参数矩阵的秩（分类讨论）', prompt: '讨论含参数 λ 的矩阵 [[1,1,λ],[1,λ,1],[λ,1,1]] 的秩' },
      { cat: '行列式', tag: '技巧', title: '范德蒙德与箭形行列式计算套路', prompt: '总结计算高阶行列式的 4 种常用技巧（化三角、拆项、递推、范德蒙德），并举例' },
      { cat: '行列式', tag: '克拉默', title: '克拉默法则的适用条件与局限', prompt: '讲解克拉默法则解线性方程组的适用条件、几何意义与局限性' },
      { cat: '向量', tag: '方程组', title: '齐次线性方程组求基础解系', prompt: '求解齐次线性方程组 x₁ + 2x₂ - x₃ + x₄ = 0, 2x₁ + 4x₂ - x₃ + 3x₄ = 0 的基础解系与通解' },
      { cat: '向量', tag: '正交', title: '施密特正交化标准步骤演示', prompt: '将向量组 α₁=(1,1,0), α₂=(1,0,1), α₃=(0,1,1) 用施密特方法正交规范化' },
      { cat: '特征值', tag: '对角化', title: '实对称矩阵正交相似对角化全流程', prompt: '求实对称矩阵 [[2,1],[1,2]] 的特征值、特征向量及正交矩阵 Q 使其对角化' },
      { cat: '特征值', tag: '二次型', title: '判定二次型正定性的 4 个等价条件', prompt: '列出判定实对称矩阵 / 二次型正定性的 4 个充要条件，并举一个具体判定例题' }
    ];

    var MATRIX_OPS = [
      { key: 'inv', label: '求逆并验算', build: function (m) { return '求矩阵 A = ' + m + ' 的逆矩阵（若不可逆请说明原因），并给出验证步骤'; } },
      { key: 'eig', label: '特征值分解', build: function (m) { return '求矩阵 A = ' + m + ' 的特征值与特征向量，判断是否可相似对角化'; } },
      { key: 'det', label: '行列式与秩', build: function (m) { return '计算矩阵 A = ' + m + ' 的行列式 det(A)、迹 tr(A) 与矩阵的秩 rank(A)，并说明几何意义'; } },
      { key: 'rref', label: '化行最简形', build: function (m) { return '用初等行变换将矩阵 A = ' + m + ' 化为行最简形，逐步写出变换过程'; } }
    ];

    var MATRIX_TEMPLATES = [
      { label: '教材可逆', size: 2, vals: [1, 2, 3, 8] },
      { label: '实对称阵', size: 2, vals: [2, 1, 1, 2] },
      { label: '奇异降维', size: 2, vals: [1, 2, 2, 4] },
      { label: '三阶典例', size: 3, vals: [1, 2, 0, 0, 1, 1, 1, 0, 2] }
    ];

    function detectActiveMode() {
      var activeBtn = chatView.querySelector('.chat-mode-btn.active');
      return (activeBtn && activeBtn.getAttribute('data-mode')) || (window.App && App.chatMode) || 'direct';
    }

    function countUserTurns() {
      return chatMsgs.querySelectorAll('.user-message').length;
    }

    function countAllMsgs() {
      return chatMsgs.querySelectorAll('.message').length;
    }

    var chatState = Vue.reactive({
      mode: detectActiveMode(),
      userTurns: countUserTurns(),
      msgCount: countAllMsgs(),
      railOpen: window.innerWidth >= 1160,
      railTab: 'matrix',
      promptFilter: '全部'
    });

    function syncWorkspaceClass() {
      workspace.classList.toggle('is-rail-open', !!chatState.railOpen);
    }
    syncWorkspaceClass();

    function setChatMode(modeKey) {
      chatState.mode = modeKey;
      var btn = chatView.querySelector('.chat-mode-btn[data-mode="' + modeKey + '"]');
      if (btn) btn.click();
    }

    function fillInput(text, autoSend) {
      var input = document.getElementById('chat-input');
      if (!input) return;
      input.value = text;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.focus();
      if (autoSend) {
        if (window.App && typeof App.sendMessage === 'function') {
          App.sendMessage();
        } else {
          var sendBtn = document.getElementById('chat-send');
          if (sendBtn) sendBtn.click();
        }
        if (window.innerWidth < 1160) {
          chatState.railOpen = false;
          syncWorkspaceClass();
        }
      } else if (pushToast) {
        pushToast('已填入输入框，可微调后按 Enter 发送', 'info');
      }
    }

    function insertSnippet(snippet) {
      var input = document.getElementById('chat-input');
      if (!input) return;
      var start = typeof input.selectionStart === 'number' ? input.selectionStart : input.value.length;
      var end = typeof input.selectionEnd === 'number' ? input.selectionEnd : input.value.length;
      var val = input.value;
      input.value = val.slice(0, start) + snippet + val.slice(end);
      var nextPos = start + snippet.length;
      input.focus();
      try { input.setSelectionRange(nextPos, nextPos); } catch (e) {}
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function startNewSession() {
      if (window.App && typeof App.chatStartNewSession === 'function') {
        App.chatStartNewSession();
      }
      setTimeout(function () {
        chatState.userTurns = countUserTurns();
        chatState.msgCount = countAllMsgs();
      }, 60);
    }

    function toggleRail() {
      chatState.railOpen = !chatState.railOpen;
      syncWorkspaceClass();
    }

    // 监听消息区 DOM 变更与原教学模式点击，实现双向同步
    if (typeof MutationObserver !== 'undefined') {
      var mo = new MutationObserver(function () {
        chatState.userTurns = countUserTurns();
        chatState.msgCount = countAllMsgs();
      });
      mo.observe(chatMsgs, { childList: true });
    }
    chatView.querySelectorAll('.chat-mode-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-mode');
        if (m) chatState.mode = m;
      });
    });

    // Mount A: Vue 3 智能问答工作台顶部状态栏
    Vue.createApp({
      setup: function () {
        var computed = Vue.computed;
        var modeInfo = computed(function () {
          for (var i = 0; i < MODES.length; i++) {
            if (MODES[i].key === chatState.mode) return MODES[i];
          }
          return MODES[0];
        });
        function goHome() {
          if (window.App && typeof App.switchView === 'function') App.switchView('home');
        }
        return {
          chatState: chatState,
          modeInfo: modeInfo,
          toggleRail: toggleRail,
          startNewSession: startNewSession,
          goHome: goHome
        };
      },
      template:
        '<div class="ed-chat-studio-head">' +
          '<div class="ed-chat-head-left">' +
            '<span class="ed-chat-live-dot" aria-hidden="true"></span>' +
            '<div class="ed-chat-head-titles">' +
              '<div class="ed-chat-head-row">' +
                '<h1 class="ed-chat-head-title">线性代数智能问答</h1>' +
                '<span class="ed-chat-head-pill">{{ modeInfo.label }}</span>' +
                '<span v-if="chatState.userTurns > 0" class="ed-chat-turn-pill">已对话 {{ chatState.userTurns }} 轮</span>' +
              '</div>' +
              '<p class="ed-chat-head-sub">{{ modeInfo.hint }} · SymPy 符号 + NumPy 数值双引擎核验</p>' +
            '</div>' +
          '</div>' +
          '<div class="ed-chat-head-actions">' +
            '<button type="button" class="ed-btn ed-chat-rail-toggle" :class="{ \'is-on\': chatState.railOpen }" @click="toggleRail">' +
              '<span aria-hidden="true">⊞</span>' +
              '<span>{{ chatState.railOpen ? "收起矩阵工坊" : "矩阵与题库" }}</span>' +
            '</button>' +
            '<button type="button" class="ed-btn primary ed-chat-new-btn" @click="startNewSession">+ 新对话</button>' +
            '<button type="button" class="ed-btn ed-topbar-hide-sm" @click="goHome">返回星图</button>' +
          '</div>' +
        '</div>'
    }).mount(headerHost);

    // Mount B: Vue 3 首次提问引导实战卡片（对话开始后自动优雅收起）
    Vue.createApp({
      setup: function () {
        return {
          chatState: chatState,
          cards: STARTER_CARDS,
          ask: function (prompt) { fillInput(prompt, true); }
        };
      },
      template:
        '<Transition name="ed-chat-fade">' +
          '<div v-if="chatState.userTurns === 0" class="ed-chat-starter-wrap" :class="{ \'is-empty-canvas\': chatState.msgCount === 0 }">' +
            '<div v-if="chatState.msgCount === 0" class="ed-chat-empty-hero">' +
              '<div class="ed-chat-empty-emblem" aria-hidden="true">✦</div>' +
              '<div class="ed-chat-empty-title">准备就绪 · 开启新一轮线代推导</div>' +
              '<div class="ed-chat-empty-sub">直接输入题目、点击下方高频实战卡片，或使用右侧矩阵构造器一键生成</div>' +
            '</div>' +
            '<div class="ed-chat-starter-label"><span>✦ 推荐实战切入 · 点击一键推导并验证</span><span class="ed-chat-starter-mono">VUE 3 WORKBENCH</span></div>' +
            '<div class="ed-chat-starter-grid">' +
              '<button v-for="c in cards" :key="c.code" type="button" class="ed-chat-starter-card" @click="ask(c.prompt)">' +
                '<div class="ed-chat-sc-top"><span class="ed-chat-sc-tag">{{ c.tag }}</span><span class="ed-chat-sc-code">{{ c.code }}</span></div>' +
                '<div class="ed-chat-sc-title">{{ c.title }}</div>' +
                '<div class="ed-chat-sc-desc">{{ c.desc }}</div>' +
              '</button>' +
            '</div>' +
          '</div>' +
        '</Transition>'
    }).mount(starterHost);

    // Mount C: Vue 3 输入区上方一体化控制条（教学模式分段器 + 数学符号快捷输入）
    Vue.createApp({
      setup: function () {
        return {
          chatState: chatState,
          modes: MODES,
          symbols: SYMBOLS,
          setMode: setChatMode,
          insert: insertSnippet
        };
      },
      template:
        '<div class="ed-chat-composer-bar">' +
          '<div class="ed-chat-mode-rail" role="group" aria-label="教学模式切换">' +
            '<button v-for="m in modes" :key="m.key" type="button" class="ed-chat-mode-pill" :class="{ active: chatState.mode === m.key }" :title="m.hint" @click="setMode(m.key)">{{ m.label }}</button>' +
          '</div>' +
          '<div class="ed-chat-sym-strip" aria-label="快捷数学符号插入">' +
            '<button v-for="s in symbols" :key="s.label" type="button" class="ed-chat-sym-chip" :title="s.title" @click="insert(s.insert)">{{ s.label }}</button>' +
          '</div>' +
        '</div>'
    }).mount(toolbarHost);

    // Mount D: Vue 3 右侧可折叠智能助学工坊（交互式 2x2 / 3x3 矩阵构造器 + 分类题库）
    Vue.createApp({
      setup: function () {
        var ref = Vue.ref;
        var computed = Vue.computed;
        var dim = ref(2);
        var cells = ref([1, 2, 3, 8]);
        var opKey = ref('inv');
        var categories = ['全部', '矩阵', '行列式', '向量', '特征值'];

        function setDim(n) {
          dim.value = n;
          if (n === 2) cells.value = [1, 2, 3, 8];
          else cells.value = [1, 2, 0, 0, 1, 1, 1, 0, 2];
        }

        function applyTpl(tpl) {
          dim.value = tpl.size;
          cells.value = tpl.vals.slice();
        }

        var matrixStr = computed(function () {
          var n = dim.value;
          var rows = [];
          for (var r = 0; r < n; r++) {
            var row = [];
            for (var c = 0; c < n; c++) {
              var v = cells.value[r * n + c];
              row.push(v === '' || v === null || typeof v === 'undefined' ? 0 : v);
            }
            rows.push('[' + row.join(', ') + ']');
          }
          return '[' + rows.join(', ') + ']';
        });

        var builtPrompt = computed(function () {
          for (var i = 0; i < MATRIX_OPS.length; i++) {
            if (MATRIX_OPS[i].key === opKey.value) return MATRIX_OPS[i].build(matrixStr.value);
          }
          return MATRIX_OPS[0].build(matrixStr.value);
        });

        var filteredPrompts = computed(function () {
          if (chatState.promptFilter === '全部') return PROMPT_LIBRARY;
          return PROMPT_LIBRARY.filter(function (p) { return p.cat === chatState.promptFilter; });
        });

        function sendBuilt(autoSend) {
          fillInput(builtPrompt.value, autoSend);
        }

        function openView(id) {
          if (window.App && typeof App.switchView === 'function') App.switchView(id);
        }

        return {
          chatState: chatState,
          dim: dim,
          cells: cells,
          opKey: opKey,
          ops: MATRIX_OPS,
          templates: MATRIX_TEMPLATES,
          categories: categories,
          filteredPrompts: filteredPrompts,
          matrixStr: matrixStr,
          builtPrompt: builtPrompt,
          setDim: setDim,
          applyTpl: applyTpl,
          sendBuilt: sendBuilt,
          fillInput: fillInput,
          toggleRail: toggleRail,
          openView: openView
        };
      },
      template:
        '<div class="ed-chat-rail-panel">' +
          '<div class="ed-chat-rail-tabs">' +
            '<button type="button" class="ed-chat-rtab" :class="{ active: chatState.railTab === \'matrix\' }" @click="chatState.railTab = \'matrix\'">矩阵构造器</button>' +
            '<button type="button" class="ed-chat-rtab" :class="{ active: chatState.railTab === \'prompts\' }" @click="chatState.railTab = \'prompts\'">精选线代题库</button>' +
            '<button type="button" class="ed-chat-rail-close" @click="toggleRail" title="收起侧栏" aria-label="收起侧栏">✕</button>' +
          '</div>' +

          '<div v-if="chatState.railTab === \'matrix\'" class="ed-chat-rail-body">' +
            '<div class="ed-chat-mhead">' +
              '<span class="ed-chat-mhead-label">阶数选择</span>' +
              '<div class="ed-chat-dim-group">' +
                '<button type="button" class="ed-chat-dim-btn" :class="{ active: dim === 2 }" @click="setDim(2)">2 × 2</button>' +
                '<button type="button" class="ed-chat-dim-btn" :class="{ active: dim === 3 }" @click="setDim(3)">3 × 3</button>' +
              '</div>' +
            '</div>' +
            '<div class="ed-chat-tpl-row">' +
              '<button v-for="t in templates" :key="t.label" type="button" class="ed-chat-tpl-chip" @click="applyTpl(t)">{{ t.label }}</button>' +
            '</div>' +
            '<div class="ed-chat-mgrid-wrap">' +
              '<div class="ed-chat-mgrid" :class="\'dim-\' + dim">' +
                '<input v-for="(val, idx) in cells" :key="dim + \'-\' + idx" type="number" step="0.5" class="ed-chat-mcell-input" v-model.number="cells[idx]" :aria-label="\'矩阵元素 \' + (idx + 1)" />' +
              '</div>' +
            '</div>' +
            '<div class="ed-chat-ops-grid">' +
              '<button v-for="o in ops" :key="o.key" type="button" class="ed-chat-op-btn" :class="{ active: opKey === o.key }" @click="opKey = o.key">{{ o.label }}</button>' +
            '</div>' +
            '<div class="ed-chat-preview-box">' +
              '<div class="ed-chat-preview-label">将生成的提问</div>' +
              '<div class="ed-chat-preview-text">{{ builtPrompt }}</div>' +
            '</div>' +
            '<div class="ed-chat-rail-cta">' +
              '<button type="button" class="ed-btn primary" @click="sendBuilt(true)">生成并提问 →</button>' +
              '<button type="button" class="ed-btn" @click="sendBuilt(false)">仅填入</button>' +
            '</div>' +
          '</div>' +

          '<div v-else class="ed-chat-rail-body">' +
            '<div class="ed-chat-cat-row">' +
              '<button v-for="cat in categories" :key="cat" type="button" class="ed-chat-tpl-chip" :class="{ active: chatState.promptFilter === cat }" @click="chatState.promptFilter = cat">{{ cat }}</button>' +
            '</div>' +
            '<div class="ed-chat-plist">' +
              '<div v-for="item in filteredPrompts" :key="item.title" class="ed-chat-pitem">' +
                '<div class="ed-chat-pitem-head"><span class="ed-chat-sc-tag">{{ item.cat }} · {{ item.tag }}</span></div>' +
                '<div class="ed-chat-pitem-title">{{ item.title }}</div>' +
                '<div class="ed-chat-pitem-actions">' +
                  '<button type="button" class="ed-chat-mini-btn primary" @click="fillInput(item.prompt, true)">直接提问</button>' +
                  '<button type="button" class="ed-chat-mini-btn" @click="fillInput(item.prompt, false)">填入编辑</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="ed-chat-rail-foot">' +
            '<button type="button" class="ed-chat-foot-link" @click="openView(\'engine\')">✦ 双引擎核验台</button>' +
            '<button type="button" class="ed-chat-foot-link" @click="openView(\'visualizer\')">✦ 几何可视化</button>' +
          '</div>' +
        '</div>'
    }).mount(railHost);
  }

  // ---------- 8.9 Vue 3 分层泳道知识拓扑工作台（彻底重构杂乱力导图，零重叠 6 章 DAG + 聚焦依赖链 + 右侧诊断面板） ----------
  function mountVueTopologyStudio(Vue, paletteRef, pushToast) {
    if (!window.App) return;

    var topoApp = null;
    var topoHostEl = null;

    function buildTopoDataset() {
      var kb = (typeof KnowledgeBase !== 'undefined' && KnowledgeBase.topology)
        ? KnowledgeBase.topology
        : ((window.KnowledgeBase && window.KnowledgeBase.topology) || {});
      var l1 = (kb.level1 || []).slice().sort(function (a, b) { return (a.order || 99) - (b.order || 99); });
      var l2 = kb.level2 || [];
      var rawEdges = kb.edges || [];
      var mistakes = kb.mistakes || {};
      var binding = kb.binding || {};
      var meta = window.__META__ || {};

      var l1Map = {};
      l1.forEach(function (ch, idx) {
        l1Map[ch.id] = {
          id: ch.id,
          order: ch.order || (idx + 1),
          code: 'CH.0' + (ch.order || (idx + 1)),
          title: ch.title || ch.id,
          subtitle: ch.subtitle || ''
        };
      });

      var nodes = l2.map(function (n) {
        var b = binding[n.id] || {};
        var m = meta[n.id] || {};
        var ch = l1Map[n.parent] || { id: n.parent || 'other', order: 9, code: 'CH.00', title: n.parent || '其他' };
        var errs = (n.errors && n.errors.length) ? n.errors : (mistakes[n.id] || []);
        return {
          id: n.id,
          name: n.title || n.name || n.id,
          desc: n.desc || '',
          parent: ch.id,
          chapterOrder: ch.order,
          chapterCode: ch.code,
          module: ch.title,
          mastery: typeof n.mastery === 'number' ? n.mastery : 0.6,
          freq: typeof n.freq === 'number' ? n.freq : 0.7,
          difficulty: n.difficulty || '',
          errors: errs,
          chapterId: b.chapterId || '',
          sectionId: b.sectionId || '',
          knowledgeId: n.id,
          preDependencies: m.preDependencies || [],
          postRelations: m.postRelations || [],
          difficultyScore: m.difficultyScore || (n.difficulty === '困难' ? 4 : n.difficulty === '中等' ? 3 : 2),
          errorProneScore: typeof m.errorProneScore === 'number' ? m.errorProneScore : (errs.length >= 2 ? 0.65 : 0.4),
          examFreqScore: typeof m.examFreqScore === 'number' ? m.examFreqScore : (typeof n.freq === 'number' ? n.freq : 0.7)
        };
      });

      var nodeById = {};
      nodes.forEach(function (n) { nodeById[n.id] = n; });

      var edgeSeen = {};
      var links = [];
      function addLink(src, tgt, type, label, weight, desc) {
        if (!src || !tgt || src === tgt || !nodeById[src] || !nodeById[tgt]) return;
        var key = src + '->' + tgt;
        if (edgeSeen[key]) return;
        edgeSeen[key] = true;
        links.push({
          key: key,
          source: src,
          target: tgt,
          type: type || 'solid',
          label: label || '前置',
          weight: typeof weight === 'number' ? weight : 0.75,
          desc: desc || ''
        });
      }

      rawEdges.forEach(function (e) {
        addLink(e.source, e.target, e.type || 'solid', e.label || (e.type === 'solid' ? '强前置' : '关联'), e.type === 'solid' ? 0.85 : 0.55, e.desc || '');
      });
      nodes.forEach(function (n) {
        (n.preDependencies || []).forEach(function (p) {
          addLink(p.targetId, n.id, 'solid', '前置', p.preWeight || 0.75, p.desc || '');
        });
        (n.postRelations || []).forEach(function (p) {
          addLink(n.id, p.targetId, 'dashed', '后置', p.postWeight || 0.65, p.desc || '');
        });
      });

      var chapters = l1.map(function (ch, idx) {
        var chNodes = nodes.filter(function (n) { return n.parent === ch.id; });
        return {
          id: ch.id,
          order: ch.order || (idx + 1),
          code: 'CH.0' + (ch.order || (idx + 1)),
          title: ch.title,
          subtitle: ch.subtitle || '',
          nodes: chNodes
        };
      }).filter(function (c) { return c.nodes.length > 0; });

      // 保持与 App.topoStudy / App.topoPractice 100% 兼容
      window.App._tpGraphData = { nodes: nodes, links: links };
      return { chapters: chapters, nodes: nodes, links: links, nodeById: nodeById };
    }

    function destroyVueTopo() {
      if (topoApp) {
        try { topoApp.unmount(); } catch (e) {}
        topoApp = null;
      }
      var view = document.getElementById('view-topology');
      if (view) {
        view.innerHTML = '';
        view.classList.remove('ed-topo-vue-enhanced');
      }
      topoHostEl = null;
      window.App._tpInited = false;
      window.App._tpChart = null;
    }

    function renderVueTopo() {
      var view = document.getElementById('view-topology');
      if (!view) return;
      if (topoApp && topoHostEl && view.contains(topoHostEl)) {
        // 已挂载：检查是否有待聚焦节点
        if (window.App._tpPendingFocus && window.App._edTopoSelectByQuery) {
          window.App._edTopoSelectByQuery(window.App._tpPendingFocus);
          window.App._tpPendingFocus = null;
        }
        return;
      }

      destroyVueTopo();
      view.classList.add('ed-topo-vue-enhanced');

      var host = document.createElement('div');
      host.id = 'vue-topo-studio-root';
      host.className = 'ed-vue-root ed-topo-studio-host';
      view.appendChild(host);
      topoHostEl = host;
      window.App._tpInited = true;

      var initData = buildTopoDataset();
      var ref = Vue.ref;
      var computed = Vue.computed;
      var onMounted = Vue.onMounted;
      var onBeforeUnmount = Vue.onBeforeUnmount;

      var dataRef = ref(initData);
      // 异步补全 metadata.json 后无感刷新前后置元数据
      if (typeof window.App._tpLoadMetadata === 'function') {
        window.App._tpLoadMetadata().then(function () {
          if (topoApp) dataRef.value = buildTopoDataset();
        }).catch(function () {});
      }

      topoApp = Vue.createApp({
        setup: function () {
          var search = ref('');
          var viewMode = ref('lanes'); // 'lanes' | 'focus'
          var chapterFilter = ref('all');
          var masteryFilter = ref('all'); // 'all' | 'weak' | 'highfreq'
          var showAllEdges = ref(false);
          var inspectorOpen = ref(window.innerWidth >= 1080);

          // 默认选中高频枢纽节点（如矩阵可逆性判定 / 特征值），立即呈现清晰的前后置链路
          var defaultNode = initData.nodes.find(function (n) { return n.id === 'tp-mat-7' || n.name.indexOf('可逆性') >= 0; }) || initData.nodes[0];
          var selectedId = ref(defaultNode ? defaultNode.id : '');
          var hoveredId = ref('');

          // 平移与缩放状态（泳道全览模式）
          var stageRef = ref(null);
          var zoom = ref(1);
          var panX = ref(0);
          var panY = ref(0);
          var dragging = ref(false);
          var dragStart = { x: 0, y: 0, px: 0, py: 0 };

          var pal = computed(function () { return getPaletteObj(paletteRef.value); });

          var activeId = computed(function () {
            return hoveredId.value || selectedId.value;
          });

          var selectedNode = computed(function () {
            var map = dataRef.value.nodeById;
            return map[selectedId.value] || dataRef.value.nodes[0] || null;
          });

          var stats = computed(function () {
            var ns = dataRef.value.nodes;
            var good = 0, mid = 0, weak = 0;
            ns.forEach(function (n) {
              if (n.mastery > 0.85) good++;
              else if (n.mastery >= 0.6) mid++;
              else weak++;
            });
            return { total: ns.length, chapters: dataRef.value.chapters.length, good: good, mid: mid, weak: weak };
          });

          // 前置与后置邻接表
          var relationIndex = computed(function () {
            var preMap = {};
            var postMap = {};
            dataRef.value.links.forEach(function (l) {
              if (!preMap[l.target]) preMap[l.target] = [];
              if (!postMap[l.source]) postMap[l.source] = [];
              preMap[l.target].push(l);
              postMap[l.source].push(l);
            });
            return { preMap: preMap, postMap: postMap };
          });

          var activeRelSets = computed(function () {
            var id = activeId.value;
            var pre = {};
            var post = {};
            if (!id) return { pre: pre, post: post };
            (relationIndex.value.preMap[id] || []).forEach(function (l) { pre[l.source] = l; });
            (relationIndex.value.postMap[id] || []).forEach(function (l) { post[l.target] = l; });
            return { pre: pre, post: post };
          });

          var selectedPrereqs = computed(function () {
            if (!selectedNode.value) return [];
            var map = dataRef.value.nodeById;
            var list = (relationIndex.value.preMap[selectedNode.value.id] || []).map(function (l) {
              return { node: map[l.source], weight: l.weight, desc: l.desc, label: l.label };
            }).filter(function (x) { return !!x.node; });
            list.sort(function (a, b) { return (b.weight || 0) - (a.weight || 0); });
            return list;
          });

          var selectedSuccs = computed(function () {
            if (!selectedNode.value) return [];
            var map = dataRef.value.nodeById;
            var list = (relationIndex.value.postMap[selectedNode.value.id] || []).map(function (l) {
              return { node: map[l.target], weight: l.weight, desc: l.desc, label: l.label };
            }).filter(function (x) { return !!x.node; });
            list.sort(function (a, b) { return (b.weight || 0) - (a.weight || 0); });
            return list;
          });

          function matchesFilter(n) {
            var q = search.value.trim().toLowerCase();
            if (q && (n.name + ' ' + n.module + ' ' + n.desc + ' ' + n.id).toLowerCase().indexOf(q) < 0) {
              return false;
            }
            if (chapterFilter.value !== 'all' && n.parent !== chapterFilter.value) return false;
            if (masteryFilter.value === 'weak' && n.mastery >= 0.6) return false;
            if (masteryFilter.value === 'highfreq' && n.examFreqScore < 0.78 && n.freq < 0.78) return false;
            return true;
          }

          var matchedCount = computed(function () {
            return dataRef.value.nodes.filter(matchesFilter).length;
          });

          // 确定性零重叠 6 列泳道坐标布局
          var COL_W = 210;
          var COL_GAP = 42;
          var NODE_W = 192;
          var NODE_H = 56;
          var ROW_GAP = 14;
          var PAD_X = 28;
          var HEADER_H = 68;

          var laneLayout = computed(function () {
            var chs = chapterFilter.value === 'all'
              ? dataRef.value.chapters
              : dataRef.value.chapters.filter(function (c) { return c.id === chapterFilter.value; });

            var lanes = [];
            var positionedNodes = [];
            var posMap = {};
            var maxRows = 1;

            chs.forEach(function (ch, cIdx) {
              var laneX = PAD_X + cIdx * (COL_W + COL_GAP);
              var list = ch.nodes;
              if (list.length > maxRows) maxRows = list.length;
              lanes.push({
                id: ch.id,
                code: ch.code,
                title: ch.title,
                count: list.length,
                x: laneX,
                w: COL_W
              });
              list.forEach(function (n, rIdx) {
                var x = laneX + (COL_W - NODE_W) / 2;
                var y = HEADER_H + rIdx * (NODE_H + ROW_GAP);
                var item = {
                  node: n,
                  x: x,
                  y: y,
                  w: NODE_W,
                  h: NODE_H,
                  cx: x + NODE_W / 2,
                  cy: y + NODE_H / 2
                };
                positionedNodes.push(item);
                posMap[n.id] = item;
              });
            });

            var canvasW = Math.max(280, PAD_X * 2 + chs.length * COL_W + Math.max(0, chs.length - 1) * COL_GAP);
            var canvasH = Math.max(460, HEADER_H + maxRows * (NODE_H + ROW_GAP) + 36);

            // 生成平滑三次贝塞尔连线
            var curId = activeId.value;
            var edgePaths = [];
            dataRef.value.links.forEach(function (l) {
              var a = posMap[l.source];
              var b = posMap[l.target];
              if (!a || !b) return;
              var isIn = l.target === curId;
              var isOut = l.source === curId;
              if (!showAllEdges.value && !isIn && !isOut) return;

              var sameCol = Math.abs(a.x - b.x) < 10;
              var d = '';
              if (sameCol) {
                var dir = a.y < b.y ? 1 : -1;
                var sx = a.x + a.w;
                var sy = a.cy;
                var tx = b.x + b.w;
                var ty = b.cy;
                var bulge = Math.min(54, 24 + Math.abs(ty - sy) * 0.16);
                d = 'M ' + sx + ' ' + sy + ' C ' + (sx + bulge) + ' ' + (sy + dir * 12) + ', ' + (tx + bulge) + ' ' + (ty - dir * 12) + ', ' + tx + ' ' + ty;
              } else {
                var forward = a.x < b.x;
                var x1 = forward ? (a.x + a.w) : a.x;
                var y1 = a.cy;
                var x2 = forward ? b.x : (b.x + b.w);
                var y2 = b.cy;
                var dx = Math.max(46, Math.abs(x2 - x1) * 0.44);
                var c1x = forward ? (x1 + dx) : (x1 - dx);
                var c2x = forward ? (x2 - dx) : (x2 + dx);
                d = 'M ' + x1 + ' ' + y1 + ' C ' + c1x + ' ' + y1 + ', ' + c2x + ' ' + y2 + ', ' + x2 + ' ' + y2;
              }
              edgePaths.push({
                key: l.key,
                d: d,
                kind: isIn ? 'pre' : (isOut ? 'post' : 'bg')
              });
            });

            return {
              width: canvasW,
              height: canvasH,
              lanes: lanes,
              nodes: positionedNodes,
              edges: edgePaths
            };
          });

          function masteryLevel(m) {
            if (m > 0.85) return 'good';
            if (m >= 0.6) return 'mid';
            return 'weak';
          }

          function masteryLabel(m) {
            if (m > 0.85) return '良好';
            if (m >= 0.6) return '临界';
            return '薄弱';
          }

          function nodeRelationClass(n) {
            var id = activeId.value;
            var filtered = matchesFilter(n);
            var isSel = n.id === selectedId.value;
            var isHov = n.id === hoveredId.value;
            var isPre = !!activeRelSets.value.pre[n.id];
            var isPost = !!activeRelSets.value.post[n.id];
            var hasFilter = search.value.trim() !== '' || masteryFilter.value !== 'all';
            var dim = false;
            if (hasFilter && !filtered) dim = true;
            else if (id && !isSel && !isHov && !isPre && !isPost) dim = true;
            return {
              'is-selected': isSel,
              'is-pre': !isSel && isPre,
              'is-post': !isSel && isPost,
              'is-match': hasFilter && filtered,
              'is-dimmed': dim
            };
          }

          function selectNode(n, openDrawer) {
            if (!n) return;
            selectedId.value = n.id;
            if (openDrawer !== false) inspectorOpen.value = true;
          }

          function focusSearchFirst() {
            var hit = dataRef.value.nodes.find(matchesFilter);
            if (hit) {
              selectNode(hit, true);
              if (pushToast) pushToast('已定位知识点：' + hit.name, 'info');
            } else if (pushToast) {
              pushToast('未找到匹配的知识点', 'warn');
            }
          }

          function fitCanvas() {
            if (!stageRef.value) { zoom.value = 1; panX.value = 0; panY.value = 0; return; }
            var rect = stageRef.value.getBoundingClientRect();
            var lw = laneLayout.value.width;
            var lh = laneLayout.value.height;
            var s = Math.min(1, (rect.width - 24) / lw, (rect.height - 24) / lh);
            zoom.value = Math.max(0.55, Math.min(1, Math.round(s * 100) / 100));
            panX.value = Math.max(0, Math.round((rect.width - lw * zoom.value) / 2));
            panY.value = 10;
          }

          function stepZoom(delta) {
            zoom.value = Math.max(0.5, Math.min(1.45, Math.round((zoom.value + delta) * 100) / 100));
          }

          function onStageWheel(e) {
            if (viewMode.value !== 'lanes') return;
            if (e.ctrlKey || e.metaKey) {
              e.preventDefault();
              stepZoom(e.deltaY < 0 ? 0.1 : -0.1);
            } else {
              e.preventDefault();
              panX.value -= e.deltaX || (e.shiftKey ? e.deltaY : 0);
              panY.value -= e.shiftKey ? 0 : e.deltaY;
            }
          }

          function onStageDown(e) {
            if (viewMode.value !== 'lanes') return;
            if (e.target && e.target.closest && e.target.closest('button, input')) return;
            dragging.value = true;
            dragStart = { x: e.clientX, y: e.clientY, px: panX.value, py: panY.value };
          }

          function onStageMove(e) {
            if (!dragging.value) return;
            panX.value = dragStart.px + (e.clientX - dragStart.x);
            panY.value = dragStart.py + (e.clientY - dragStart.y);
          }

          function onStageUp() { dragging.value = false; }

          function selectByQuery(q) {
            if (!q) return;
            var ql = String(q).toLowerCase();
            var hit = dataRef.value.nodes.find(function (n) {
              return n.id === q || n.name === q || n.name.toLowerCase().indexOf(ql) >= 0;
            });
            if (hit) {
              selectedId.value = hit.id;
              inspectorOpen.value = true;
            }
          }

          window.App._edTopoSelectByQuery = selectByQuery;

          function goStudy() {
            if (!selectedNode.value) return;
            if (typeof window.App.topoStudy === 'function') window.App.topoStudy(selectedNode.value.id);
          }

          function goPractice() {
            if (!selectedNode.value) return;
            if (typeof window.App.topoPractice === 'function') window.App.topoPractice(selectedNode.value.id);
          }

          function askTutor() {
            if (!selectedNode.value) return;
            var n = selectedNode.value;
            jumpToChatWithPrompt('请结合拓扑前置依赖，系统讲解「' + n.name + '」的核心定义、判定方法、典型例题与常见易错点。');
          }

          function goHome() {
            if (typeof window.App.switchView === 'function') window.App.switchView('home');
          }

          onMounted(function () {
            if (window.App._tpPendingFocus) {
              selectByQuery(window.App._tpPendingFocus);
              window.App._tpPendingFocus = null;
            }
            // 移动端默认聚焦到第一章泳道，确保清晰可读
            if (window.innerWidth <= 768 && dataRef.value.chapters.length) {
              chapterFilter.value = dataRef.value.chapters[0].id;
            }
            setTimeout(fitCanvas, 60);
            window.addEventListener('mouseup', onStageUp);
          });

          onBeforeUnmount(function () {
            window.removeEventListener('mouseup', onStageUp);
          });

          return {
            pal: pal,
            data: dataRef,
            stats: stats,
            search: search,
            viewMode: viewMode,
            chapterFilter: chapterFilter,
            masteryFilter: masteryFilter,
            showAllEdges: showAllEdges,
            inspectorOpen: inspectorOpen,
            selectedId: selectedId,
            hoveredId: hoveredId,
            selectedNode: selectedNode,
            selectedPrereqs: selectedPrereqs,
            selectedSuccs: selectedSuccs,
            matchedCount: matchedCount,
            laneLayout: laneLayout,
            stageRef: stageRef,
            zoom: zoom,
            panX: panX,
            panY: panY,
            dragging: dragging,
            masteryLevel: masteryLevel,
            masteryLabel: masteryLabel,
            nodeRelationClass: nodeRelationClass,
            selectNode: selectNode,
            focusSearchFirst: focusSearchFirst,
            fitCanvas: fitCanvas,
            stepZoom: stepZoom,
            onStageWheel: onStageWheel,
            onStageDown: onStageDown,
            onStageMove: onStageMove,
            onStageUp: onStageUp,
            goStudy: goStudy,
            goPractice: goPractice,
            askTutor: askTutor,
            goHome: goHome
          };
        },
        template:
          '<div class="ed-topo-shell">' +
            '<!-- 顶部智能控制栏 -->' +
            '<div class="ed-topo-head">' +
              '<div class="ed-topo-head-top">' +
                '<div class="ed-topo-title-group">' +
                  '<span class="ed-chat-live-dot" aria-hidden="true"></span>' +
                  '<h1 class="ed-topo-title">知识点拓扑图谱</h1>' +
                  '<span class="ed-topo-stat-pill">{{ stats.chapters }} 章 · {{ stats.total }} 节点</span>' +
                  '<span class="ed-topo-stat-chip is-weak ed-topbar-hide-sm">薄弱 {{ stats.weak }}</span>' +
                  '<span class="ed-topo-stat-chip is-mid ed-topbar-hide-sm">临界 {{ stats.mid }}</span>' +
                  '<span class="ed-topo-stat-chip is-good ed-topbar-hide-sm">良好 {{ stats.good }}</span>' +
                '</div>' +
                '<div class="ed-topo-controls">' +
                  '<div class="ed-topo-search-box">' +
                    '<input v-model="search" type="text" class="ed-topo-search-input" placeholder="搜索知识点，回车定位…" @keydown.enter="focusSearchFirst" />' +
                    '<button v-if="search" type="button" class="ed-topo-search-clear" @click="search = \'\'" aria-label="清空">✕</button>' +
                  '</div>' +
                  '<div class="ed-topo-mode-rail" role="group" aria-label="视图模式">' +
                    '<button type="button" class="ed-topo-mode-btn" :class="{ active: viewMode === \'lanes\' }" @click="viewMode = \'lanes\'; $nextTick(fitCanvas)">分层泳道</button>' +
                    '<button type="button" class="ed-topo-mode-btn" :class="{ active: viewMode === \'focus\' }" @click="viewMode = \'focus\'">聚焦依赖链</button>' +
                  '</div>' +
                  '<button type="button" class="ed-btn ed-topo-edge-toggle ed-topbar-hide-sm" :class="{ \'is-on\': showAllEdges }" @click="showAllEdges = !showAllEdges">{{ showAllEdges ? "仅看当前链路" : "显示全部连线" }}</button>' +
                  '<button type="button" class="ed-btn ed-topo-insp-toggle" @click="inspectorOpen = !inspectorOpen">{{ inspectorOpen ? "收起详情" : "节点详情" }}</button>' +
                  '<button type="button" class="ed-btn ed-topbar-hide-sm" @click="goHome">返回星图</button>' +
                '</div>' +
              '</div>' +

              '<div class="ed-topo-filter-row">' +
                '<div class="ed-topo-ch-tabs">' +
                  '<button type="button" class="ed-topo-ch-btn" :class="{ active: chapterFilter === \'all\' }" @click="chapterFilter = \'all\'; $nextTick(fitCanvas)">全部 6 章</button>' +
                  '<button v-for="ch in data.chapters" :key="ch.id" type="button" class="ed-topo-ch-btn" :class="{ active: chapterFilter === ch.id }" @click="chapterFilter = ch.id; $nextTick(fitCanvas)">{{ ch.code }} {{ ch.title }}</button>' +
                '</div>' +
                '<div class="ed-topo-prio-tabs">' +
                  '<button type="button" class="ed-topo-prio-btn" :class="{ active: masteryFilter === \'all\' }" @click="masteryFilter = \'all\'">全部</button>' +
                  '<button type="button" class="ed-topo-prio-btn" :class="{ active: masteryFilter === \'weak\' }" @click="masteryFilter = \'weak\'">薄弱优先</button>' +
                  '<button type="button" class="ed-topo-prio-btn" :class="{ active: masteryFilter === \'highfreq\' }" @click="masteryFilter = \'highfreq\'">高频考点</button>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<!-- 主工作区：左侧结构化图谱舞台 + 右侧诊断面板 -->' +
            '<div class="ed-topo-body" :class="{ \'is-inspector-open\': inspectorOpen }">' +
              '<div ref="stageRef" class="ed-topo-stage" :class="{ \'is-dragging\': dragging, \'is-focus-mode\': viewMode === \'focus\' }" @wheel="onStageWheel" @mousedown="onStageDown" @mousemove="onStageMove" @mouseup="onStageUp">' +

                '<!-- 模式 A：零重叠 6 章分层泳道 DAG 画布 -->' +
                '<div v-if="viewMode === \'lanes\'" class="ed-topo-world" :style="{ width: laneLayout.width + \'px\', height: laneLayout.height + \'px\', transform: \'translate3d(\' + panX + \'px, \' + panY + \'px, 0) scale(\' + zoom + \')\' }">' +
                  '<!-- 6 章背景泳道 -->' +
                  '<div v-for="ln in laneLayout.lanes" :key="ln.id" class="ed-topo-lane" :style="{ left: ln.x + \'px\', width: ln.w + \'px\', height: (laneLayout.height - 20) + \'px\' }">' +
                    '<div class="ed-topo-lane-head">' +
                      '<span class="ed-topo-lane-code">{{ ln.code }}</span>' +
                      '<span class="ed-topo-lane-title">{{ ln.title }}</span>' +
                      '<span class="ed-topo-lane-cnt">{{ ln.count }}</span>' +
                    '</div>' +
                  '</div>' +

                  '<!-- 平滑三次贝塞尔依赖连线 SVG -->' +
                  '<svg class="ed-topo-svg" :width="laneLayout.width" :height="laneLayout.height" :viewBox="\'0 0 \' + laneLayout.width + \' \' + laneLayout.height" aria-hidden="true">' +
                    '<defs>' +
                      '<marker id="ed-tp-arr-pre" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" :fill="pal.signal" /></marker>' +
                      '<marker id="ed-tp-arr-post" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" :fill="pal.primary" /></marker>' +
                      '<marker id="ed-tp-arr-bg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" :fill="\'rgba(\' + pal.rgbPrimary + \',0.35)\'" /></marker>' +
                    '</defs>' +
                    '<path v-for="ep in laneLayout.edges" :key="ep.key" :d="ep.d" fill="none" class="ed-topo-edge" :class="\'kind-\' + ep.kind" :stroke="ep.kind === \'pre\' ? pal.signal : (ep.kind === \'post\' ? pal.primary : (\'rgba(\' + pal.rgbPrimary + \',0.16)\'))" :stroke-width="ep.kind === \'bg\' ? 1 : 2.1" :marker-end="ep.kind === \'pre\' ? \'url(#ed-tp-arr-pre)\' : (ep.kind === \'post\' ? \'url(#ed-tp-arr-post)\' : \'url(#ed-tp-arr-bg)\')" />' +
                  '</svg>' +

                  '<!-- 零重叠精装知识点卡片 -->' +
                  '<button v-for="item in laneLayout.nodes" :key="item.node.id" type="button" class="ed-topo-node" :class="[nodeRelationClass(item.node), \'mast-\' + masteryLevel(item.node.mastery)]" :style="{ left: item.x + \'px\', top: item.y + \'px\', width: item.w + \'px\', height: item.h + \'px\' }" @mouseenter="hoveredId = item.node.id" @mouseleave="hoveredId = \'\'" @click="selectNode(item.node, true)">' +
                    '<span class="ed-topo-node-bar" aria-hidden="true"></span>' +
                    '<span class="ed-topo-node-main">' +
                      '<span class="ed-topo-node-name">{{ item.node.name }}</span>' +
                      '<span class="ed-topo-node-meta">掌握 {{ Math.round(item.node.mastery * 100) }}% · 考频 {{ Math.round(item.node.examFreqScore * 100) }}%</span>' +
                    '</span>' +
                  '</button>' +
                '</div>' +

                '<!-- 模式 B：三列聚焦依赖链视图（前置依赖 -> 当前核心 -> 后续解锁） -->' +
                '<div v-else-if="selectedNode" class="ed-topo-focus-view">' +
                  '<div class="ed-topo-fcol">' +
                    '<div class="ed-topo-fcol-head is-pre">前置依赖 · {{ selectedPrereqs.length }}</div>' +
                    '<div v-if="selectedPrereqs.length" class="ed-topo-flist">' +
                      '<button v-for="p in selectedPrereqs" :key="p.node.id" type="button" class="ed-topo-fcard is-pre" @click="selectNode(p.node, true)">' +
                        '<div class="ed-topo-fcard-top"><span class="ed-topo-fcard-ch">{{ p.node.module }}</span><span class="ed-topo-fcard-w">权重 {{ Math.round((p.weight || 0.75) * 100) }}%</span></div>' +
                        '<div class="ed-topo-fcard-name">{{ p.node.name }}</div>' +
                        '<div v-if="p.desc" class="ed-topo-fcard-desc">{{ p.desc }}</div>' +
                      '</button>' +
                    '</div>' +
                    '<div v-else class="ed-topo-fempty">基础入门节点，无需前置知识</div>' +
                  '</div>' +

                  '<div class="ed-topo-farrow" aria-hidden="true">→</div>' +

                  '<div class="ed-topo-fcol is-center">' +
                    '<div class="ed-topo-fcol-head is-cur">当前聚焦核心</div>' +
                    '<div class="ed-topo-fcenter-card" :class="\'mast-\' + masteryLevel(selectedNode.mastery)">' +
                      '<div class="ed-topo-fcenter-ch">{{ selectedNode.chapterCode }} · {{ selectedNode.module }}</div>' +
                      '<div class="ed-topo-fcenter-name">{{ selectedNode.name }}</div>' +
                      '<div class="ed-topo-fcenter-desc">{{ selectedNode.desc || "线性代数核心知识点" }}</div>' +
                      '<div class="ed-topo-fcenter-bar"><span :style="{ width: Math.round(selectedNode.mastery * 100) + \'%\' }"></span></div>' +
                      '<div class="ed-topo-fcenter-foot"><span>掌握度 {{ Math.round(selectedNode.mastery * 100) }}%（{{ masteryLabel(selectedNode.mastery) }}）</span><span>考频 {{ Math.round(selectedNode.examFreqScore * 100) }}%</span></div>' +
                    '</div>' +
                  '</div>' +

                  '<div class="ed-topo-farrow" aria-hidden="true">→</div>' +

                  '<div class="ed-topo-fcol">' +
                    '<div class="ed-topo-fcol-head is-post">后续解锁 · {{ selectedSuccs.length }}</div>' +
                    '<div v-if="selectedSuccs.length" class="ed-topo-flist">' +
                      '<button v-for="s in selectedSuccs" :key="s.node.id" type="button" class="ed-topo-fcard is-post" @click="selectNode(s.node, true)">' +
                        '<div class="ed-topo-fcard-top"><span class="ed-topo-fcard-ch">{{ s.node.module }}</span><span class="ed-topo-fcard-w">关联 {{ Math.round((s.weight || 0.7) * 100) }}%</span></div>' +
                        '<div class="ed-topo-fcard-name">{{ s.node.name }}</div>' +
                        '<div v-if="s.desc" class="ed-topo-fcard-desc">{{ s.desc }}</div>' +
                      '</button>' +
                    '</div>' +
                    '<div v-else class="ed-topo-fempty">综合应用终点节点</div>' +
                  '</div>' +
                '</div>' +

                '<!-- 左下角图例 + 缩放控制条 -->' +
                '<div v-if="viewMode === \'lanes\'" class="ed-topo-hud">' +
                  '<div class="ed-topo-legend">' +
                    '<span><i class="ed-lg-dot is-good"></i>良好</span>' +
                    '<span><i class="ed-lg-dot is-mid"></i>临界</span>' +
                    '<span><i class="ed-lg-dot is-weak"></i>薄弱</span>' +
                    '<span class="ed-topbar-hide-sm"><i class="ed-lg-line is-pre"></i>前置依赖</span>' +
                    '<span class="ed-topbar-hide-sm"><i class="ed-lg-line is-post"></i>后续解锁</span>' +
                  '</div>' +
                  '<div class="ed-topo-zoom-bar">' +
                    '<button type="button" @click="stepZoom(-0.12)" title="缩小">−</button>' +
                    '<span>{{ Math.round(zoom * 100) }}%</span>' +
                    '<button type="button" @click="stepZoom(0.12)" title="放大">+</button>' +
                    '<button type="button" @click="fitCanvas" title="适配屏幕">适配</button>' +
                  '</div>' +
                '</div>' +
              '</div>' +

              '<!-- 右侧 Vue 3 知识点深度诊断与跳转面板 -->' +
              '<aside v-if="selectedNode" class="ed-topo-inspector">' +
                '<div class="ed-topo-insp-head">' +
                  '<div>' +
                    '<span class="ed-topo-insp-ch">{{ selectedNode.chapterCode }} · {{ selectedNode.module }}</span>' +
                    '<h2 class="ed-topo-insp-name">{{ selectedNode.name }}</h2>' +
                  '</div>' +
                  '<button type="button" class="ed-chat-rail-close" @click="inspectorOpen = false" aria-label="收起详情">✕</button>' +
                '</div>' +
                '<div class="ed-topo-insp-body">' +
                  '<p v-if="selectedNode.desc" class="ed-topo-insp-desc">{{ selectedNode.desc }}</p>' +
                  '<div class="ed-topo-kpi-grid">' +
                    '<div class="ed-topo-kpi"><span class="ed-topo-kpi-lbl">掌握度</span><strong :class="\'mast-txt-\' + masteryLevel(selectedNode.mastery)">{{ Math.round(selectedNode.mastery * 100) }}%</strong><small>{{ masteryLabel(selectedNode.mastery) }}</small></div>' +
                    '<div class="ed-topo-kpi"><span class="ed-topo-kpi-lbl">考频</span><strong>{{ Math.round(selectedNode.examFreqScore * 100) }}%</strong><small>{{ selectedNode.examFreqScore >= 0.75 ? "高频必考" : "常考" }}</small></div>' +
                    '<div class="ed-topo-kpi"><span class="ed-topo-kpi-lbl">易错度</span><strong>{{ Math.round(selectedNode.errorProneScore * 100) }}%</strong><small>{{ selectedNode.difficulty || "核心" }}</small></div>' +
                  '</div>' +

                  '<div class="ed-topo-insp-sec">' +
                    '<div class="ed-topo-insp-stitle is-pre">前置依赖（{{ selectedPrereqs.length }}）</div>' +
                    '<div v-if="selectedPrereqs.length" class="ed-topo-rel-chips">' +
                      '<button v-for="p in selectedPrereqs" :key="\'ip-\' + p.node.id" type="button" class="ed-topo-rel-chip is-pre" @click="selectNode(p.node, true)">{{ p.node.name }} →</button>' +
                    '</div>' +
                    '<div v-else class="ed-topo-insp-empty">入门基础节点，可直接学习</div>' +
                  '</div>' +

                  '<div class="ed-topo-insp-sec">' +
                    '<div class="ed-topo-insp-stitle is-post">后续解锁（{{ selectedSuccs.length }}）</div>' +
                    '<div v-if="selectedSuccs.length" class="ed-topo-rel-chips">' +
                      '<button v-for="s in selectedSuccs" :key="\'is-\' + s.node.id" type="button" class="ed-topo-rel-chip is-post" @click="selectNode(s.node, true)">→ {{ s.node.name }}</button>' +
                    '</div>' +
                    '<div v-else class="ed-topo-insp-empty">综合应用核心节点</div>' +
                  '</div>' +

                  '<div class="ed-topo-insp-sec">' +
                    '<div class="ed-topo-insp-stitle">高频易错预警（{{ selectedNode.errors.length }}）</div>' +
                    '<ul v-if="selectedNode.errors.length" class="ed-topo-err-list">' +
                      '<li v-for="(err, idx) in selectedNode.errors" :key="idx"><span class="ed-topo-err-num">{{ idx + 1 }}</span><span>{{ err }}</span></li>' +
                    '</ul>' +
                    '<div v-else class="ed-topo-insp-empty">暂无记录的易错陷阱</div>' +
                  '</div>' +
                '</div>' +
                '<div class="ed-topo-insp-foot">' +
                  '<button type="button" class="ed-btn primary" @click="goStudy">开始学习 →</button>' +
                  '<button type="button" class="ed-btn" @click="askTutor">问助教</button>' +
                  '<button type="button" class="ed-btn" @click="goPractice">去练习</button>' +
                '</div>' +
              '</aside>' +
            '</div>' +
          '</div>'
      });

      topoApp.mount(host);
    }

    // 接管 App.renderTopology 与 App.topologyDestroy，确保从星图/侧栏/聊天跳转全部走新版 Vue 3 拓扑图谱
    window.App.renderTopology = renderVueTopo;
    window.App.topologyDestroy = destroyVueTopo;

    // 若页面初始即处于 topology 视图，立即渲染
    var curView = document.getElementById('view-topology');
    if (curView && curView.classList.contains('active')) {
      renderVueTopo();
    }
  }

  // ---------- 8.10 Vue 3 左侧精装导航控制坞（即时检索模块 + 星图切回 + 4 套配色同步条） ----------
  function mountVueSidebarDock(Vue, stateRefs, actions) {
    var sidebar = document.querySelector('.sidebar');
    if (!sidebar || document.getElementById('vue-sidebar-tools-root')) return;
    sidebar.classList.add('ed-sidebar-vue-enhanced');

    // 1) 在侧栏头部下方挂载 Vue 3 快速筛选与星图切换条
    var header = sidebar.querySelector('.sidebar-header');
    var toolsHost = document.createElement('div');
    toolsHost.id = 'vue-sidebar-tools-root';
    toolsHost.className = 'ed-vue-root ed-sb-tools-host';
    if (header && header.nextSibling) sidebar.insertBefore(toolsHost, header.nextSibling);
    else sidebar.insertBefore(toolsHost, sidebar.firstChild);

    Vue.createApp({
      setup: function () {
        var ref = Vue.ref;
        var watch = Vue.watch;
        var query = ref('');

        function applySidebarFilter(val) {
          var q = (val || '').trim().toLowerCase();
          var items = sidebar.querySelectorAll('.nav-item');
          items.forEach(function (el) {
            if (el.id === 'nav-admin' && el.style.display === 'none' && !el.dataset.edAdminVisible) return;
            var txt = (el.textContent || '').toLowerCase();
            var match = !q || txt.indexOf(q) >= 0;
            el.classList.toggle('ed-sb-hidden', !match);
          });
          sidebar.querySelectorAll('.nav-group').forEach(function (grp) {
            var vis = grp.querySelectorAll('.nav-item:not(.ed-sb-hidden)').length;
            grp.classList.toggle('ed-sb-hidden', !!q && vis === 0);
          });
        }

        watch(query, applySidebarFilter);

        return {
          query: query,
          switchToStarMode: function () {
            if (!stateRefs.starNavMode.value && actions.toggleSidebarMode) {
              actions.toggleSidebarMode();
            } else if (actions.openStarOverlay) {
              actions.openStarOverlay();
            }
          }
        };
      },
      template:
        '<div class="ed-sb-tools">' +
          '<div class="ed-sb-search-wrap">' +
            '<input v-model="query" type="text" class="ed-sb-search" placeholder="快速检索侧栏模块…" aria-label="快速检索侧栏模块" />' +
            '<button v-if="query" type="button" class="ed-sb-clear" @click="query = \'\'" aria-label="清空">✕</button>' +
          '</div>' +
          '<button type="button" class="ed-sb-star-btn" @click="switchToStarMode" title="切回全屏动态星状功能导航">✦ 切回全屏星状导航</button>' +
        '</div>'
    }).mount(toolsHost);

    // 2) 在侧栏底部挂载 Vue 3 4 套配色同步切换条（替代旧版失步的「学术靛蓝」）
    var footer = sidebar.querySelector('.sidebar-footer');
    if (footer && !document.getElementById('vue-sidebar-palette-root')) {
      var palHost = document.createElement('div');
      palHost.id = 'vue-sidebar-palette-root';
      palHost.className = 'ed-vue-root ed-sb-pal-host';
      footer.insertBefore(palHost, footer.firstChild);

      Vue.createApp({
        setup: function () {
          return {
            palettes: ED_PALETTES,
            activeKey: stateRefs.palette,
            pick: function (key) { if (actions.setPalette) actions.setPalette(key); }
          };
        },
        template:
          '<div class="ed-sb-pal-strip" role="group" aria-label="侧栏快速切换配色">' +
            '<button v-for="p in palettes" :key="p.key" type="button" class="ed-sb-pal-btn" :class="{ active: activeKey === p.key }" :title="p.name + \' · \' + p.desc" @click="pick(p.key)">' +
              '<span class="ed-sb-pal-dot" :style="{ background: p.swatches[1], borderColor: p.swatches[2] }"></span>' +
              '<span>{{ p.name.slice(0, 2) }}</span>' +
            '</button>' +
          '</div>'
      }).mount(palHost);
    }
  }

  // ---------- 8.11 Vue 3 全站 12 大功能模块统一增强控制带（跨模块联动 + 实用快捷功能） ----------
  function mountVueModuleEnhancer(Vue, stateRefs, pushToast) {
    function openView(id) {
      if (window.App && typeof App.switchView === 'function') App.switchView(id);
    }

    // 1) 知识体系：跨 6 章瞬时知识点检索 + 一键联动拓扑/助教
    function enhanceKnowledge() {
      var panel = document.getElementById('view-knowledge');
      if (!panel || document.getElementById('vue-mod-knowledge-root')) return;
      var header = panel.querySelector('.page-header');
      var host = document.createElement('div');
      host.id = 'vue-mod-knowledge-root';
      host.className = 'ed-vue-root ed-mod-bar-host';
      if (header && header.nextSibling) panel.insertBefore(host, header.nextSibling);
      else panel.insertBefore(host, panel.firstChild);

      Vue.createApp({
        setup: function () {
          var ref = Vue.ref;
          var computed = Vue.computed;
          var q = ref('');
          var openDrop = ref(false);

          var allSections = computed(function () {
            var kb = (typeof KnowledgeBase !== 'undefined' && KnowledgeBase.chapters) ? KnowledgeBase.chapters : [];
            var out = [];
            kb.forEach(function (ch) {
              (ch.sections || []).forEach(function (s) {
                out.push({ id: s.id, title: s.title, chTitle: ch.title, summary: (s.content || '').slice(0, 40) });
              });
            });
            return out;
          });

          var hits = computed(function () {
            var kw = q.value.trim().toLowerCase();
            if (!kw) return [];
            return allSections.value.filter(function (s) {
              return (s.title + ' ' + s.chTitle + ' ' + s.summary).toLowerCase().indexOf(kw) >= 0;
            }).slice(0, 8);
          });

          function jumpSection(sec) {
            q.value = '';
            openDrop.value = false;
            if (window.App && typeof App.showSection === 'function') App.showSection(sec.id);
            if (pushToast) pushToast('已定位讲义：' + sec.title, 'info');
          }

          function askCurrent() {
            var activeEl = panel.querySelector('.section-item.active');
            var topic = activeEl ? activeEl.textContent.trim() : '线性代数核心定理体系';
            jumpToChatWithPrompt('请结合同济版《线性代数》，系统梳理「' + topic + '」的核心定义、定理证明脉络与典型例题。');
          }

          function closeDropLater() {
            setTimeout(function () { openDrop.value = false; }, 180);
          }

          return {
            q: q, openDrop: openDrop, hits: hits,
            closeDropLater: closeDropLater,
            jumpSection: jumpSection, askCurrent: askCurrent, openView: openView
          };
        },
        template:
          '<div class="ed-mod-ribbon">' +
            '<div class="ed-mod-search-wrap">' +
              '<input v-model="q" type="text" class="ed-mod-search" placeholder="跨 6 章瞬时检索知识点讲义（如：特征值、正交、秩）…" @focus="openDrop = true" @blur="closeDropLater" />' +
              '<div v-if="openDrop && hits.length" class="ed-mod-drop">' +
                '<button v-for="h in hits" :key="h.id" type="button" class="ed-mod-drop-item" @mousedown.prevent="jumpSection(h)">' +
                  '<span class="ed-mod-drop-title">{{ h.title }}</span>' +
                  '<span class="ed-mod-drop-ch">{{ h.chTitle }}</span>' +
                '</button>' +
              '</div>' +
            '</div>' +
            '<div class="ed-mod-actions">' +
              '<button type="button" class="ed-mod-pill primary" @click="askCurrent">✦ 问助教精讲当前节</button>' +
              '<button type="button" class="ed-mod-pill" @click="openView(\'topology\')">查看前置拓扑</button>' +
              '<button type="button" class="ed-mod-pill" @click="openView(\'practice\')">刷对应习题</button>' +
            '</div>' +
          '</div>'
      }).mount(host);
    }

    // 2) 计算工具：一键填入 5 套经典教学矩阵 + 联动双引擎/可视化
    function enhanceTools() {
      var panel = document.getElementById('view-tools');
      if (!panel || document.getElementById('vue-mod-tools-root')) return;
      var header = panel.querySelector('.page-header');
      var host = document.createElement('div');
      host.id = 'vue-mod-tools-root';
      host.className = 'ed-vue-root ed-mod-bar-host';
      if (header && header.nextSibling) panel.insertBefore(host, header.nextSibling);
      else panel.insertBefore(host, panel.firstChild);

      var PRESETS = [
        { label: '2×2 教材可逆', r: 2, c: 2, vals: [1, 2, 3, 8] },
        { label: '2×2 实对称', r: 2, c: 2, vals: [2, 1, 1, 2] },
        { label: '3×3 上三角', r: 3, c: 3, vals: [2, 1, 3, 0, 4, 2, 0, 0, 5] },
        { label: '3×3 奇异降秩', r: 3, c: 3, vals: [1, 2, 3, 2, 4, 6, 1, 1, 2] },
        { label: '3×3 可逆典例', r: 3, c: 3, vals: [1, 2, 0, 0, 1, 1, 1, 0, 2] }
      ];

      function fillMatrixA(p) {
        try {
          if (window.App && App.matrixDims && App.matrixDims.a) {
            App.matrixDims.a.rows = p.r;
            App.matrixDims.a.cols = p.c;
            var rEl = document.getElementById('matrix-a-rows');
            var cEl = document.getElementById('matrix-a-cols');
            if (rEl) rEl.textContent = String(p.r);
            if (cEl) cEl.textContent = String(p.c);
            if (typeof App.renderMatrixGrid === 'function') App.renderMatrixGrid('a');
          }
          setTimeout(function () {
            var inputs = document.querySelectorAll('#matrix-a-grid input');
            inputs.forEach(function (inp, i) {
              if (typeof p.vals[i] !== 'undefined') {
                inp.value = String(p.vals[i]);
                inp.dispatchEvent(new Event('input', { bubbles: true }));
              }
            });
            if (pushToast) pushToast('已一键填入矩阵 A：' + p.label, 'success');
          }, 30);
        } catch (e) {}
      }

      function readMatrixAString() {
        var rows = (window.App && App.matrixDims && App.matrixDims.a && App.matrixDims.a.rows) || 2;
        var cols = (window.App && App.matrixDims && App.matrixDims.a && App.matrixDims.a.cols) || 2;
        var inputs = Array.prototype.slice.call(document.querySelectorAll('#matrix-a-grid input'));
        if (!inputs.length) return '[[1,2],[3,8]]';
        var arr = [];
        for (var r = 0; r < rows; r++) {
          var row = [];
          for (var c = 0; c < cols; c++) {
            var el = inputs[r * cols + c];
            row.push(el && el.value !== '' ? el.value : '0');
          }
          arr.push('[' + row.join(', ') + ']');
        }
        return '[' + arr.join(', ') + ']';
      }

      Vue.createApp({
        setup: function () {
          return {
            presets: PRESETS,
            applyPreset: fillMatrixA,
            sendToEngine: function () {
              var rows = (window.App && App.matrixDims && App.matrixDims.a && App.matrixDims.a.rows) || 2;
              var cols = (window.App && App.matrixDims && App.matrixDims.a && App.matrixDims.a.cols) || 2;
              var inputs = Array.prototype.slice.call(document.querySelectorAll('#matrix-a-grid input'));
              var lines = [];
              for (var r = 0; r < rows; r++) {
                var row = [];
                for (var c = 0; c < cols; c++) {
                  var el = inputs[r * cols + c];
                  row.push(el && el.value !== '' ? el.value : '0');
                }
                lines.push(row.join(', '));
              }
              var textMat = lines.length ? lines.join('\n') : '1, 2\n3, 8';
              openView('engine');
              setTimeout(function () {
                var eng = document.getElementById('eng-matrix');
                if (eng) {
                  eng.value = textMat;
                  if (window.App && App.Engine && typeof App.Engine._renderEngGrid === 'function') {
                    App.Engine._renderEngGrid('matrix');
                  }
                }
                if (pushToast) pushToast('已将矩阵 A 带入双引擎校验台', 'info');
              }, 140);
            },
            askTutor: function () {
              jumpToChatWithPrompt('请对矩阵 A = ' + readMatrixAString() + ' 进行全面分析：计算行列式、秩、逆矩阵（若存在）与特征值，并逐步验证。');
            }
          };
        },
        template:
          '<div class="ed-mod-ribbon">' +
            '<div class="ed-mod-chip-row">' +
              '<span class="ed-mod-tag">一键快填矩阵 A</span>' +
              '<button v-for="p in presets" :key="p.label" type="button" class="ed-mod-chip" @click="applyPreset(p)">{{ p.label }}</button>' +
            '</div>' +
            '<div class="ed-mod-actions">' +
              '<button type="button" class="ed-mod-pill primary" @click="sendToEngine">✦ 送入双引擎核验</button>' +
              '<button type="button" class="ed-mod-pill" @click="askTutor">让助教逐步推导</button>' +
            '</div>' +
          '</div>'
      }).mount(host);
    }

    // 3) 可验证计算引擎：一键载入经典双核验样例
    function enhanceEngine() {
      var panel = document.getElementById('view-engine');
      if (!panel || document.getElementById('vue-mod-engine-root')) return;
      var header = panel.querySelector('.page-header');
      var host = document.createElement('div');
      host.id = 'vue-mod-engine-root';
      host.className = 'ed-vue-root ed-mod-bar-host';
      if (header && header.nextSibling) panel.insertBefore(host, header.nextSibling);
      else panel.insertBefore(host, panel.firstChild);

      var SAMPLES = [
        { label: '二阶求逆验算', task: 'inverse', matrix: '1, 2\n3, 8' },
        { label: '三阶行列式与秩', task: 'det', matrix: '1, 2, 0\n0, 1, 1\n1, 0, 2' },
        { label: '实对称特征值', task: 'eigen', matrix: '2, 1, 0\n1, 2, 0\n0, 0, 3' },
        { label: '奇异不可逆对照', task: 'inverse', matrix: '1, 2\n2, 4' }
      ];

      Vue.createApp({
        setup: function () {
          function loadSample(s) {
            var sel = document.getElementById('eng-task');
            if (sel && s.task && sel.querySelector('option[value="' + s.task + '"]')) {
              sel.value = s.task;
              sel.dispatchEvent(new Event('change', { bubbles: true }));
            }
            var mx = document.getElementById('eng-matrix');
            if (mx) {
              mx.value = s.matrix;
              mx.dispatchEvent(new Event('input', { bubbles: true }));
              if (window.App && App.Engine && typeof App.Engine._renderEngGrid === 'function') {
                App.Engine._renderEngGrid('matrix');
              }
            }
            if (pushToast) pushToast('已载入核验样例：' + s.label, 'success');
          }
          function explainInChat() {
            var mx = document.getElementById('eng-matrix');
            var val = (mx && mx.value.trim()) ? mx.value.trim().replace(/\n+/g, '; ') : '1 2; 3 8';
            jumpToChatWithPrompt('请逐步推导矩阵 [' + val + '] 的解析过程，并与 SymPy/NumPy 数值验证结果对照说明。');
          }
          return { samples: SAMPLES, loadSample: loadSample, explainInChat: explainInChat, openView: openView };
        },
        template:
          '<div class="ed-mod-ribbon">' +
            '<div class="ed-mod-chip-row">' +
              '<span class="ed-mod-tag">经典核验样例</span>' +
              '<button v-for="s in samples" :key="s.label" type="button" class="ed-mod-chip" @click="loadSample(s)">{{ s.label }}</button>' +
            '</div>' +
            '<div class="ed-mod-actions">' +
              '<button type="button" class="ed-mod-pill primary" @click="explainInChat">✦ 助教解析当前矩阵</button>' +
              '<button type="button" class="ed-mod-pill" @click="openView(\'visualizer\')">几何变换直观演示</button>' +
            '</div>' +
          '</div>'
      }).mount(host);
    }

    // 4) 其余 9 大模块统一 Vue 3 跨模块智能联动控制带
    var GENERIC_RIBBONS = [
      {
        view: 'resources',
        tag: '文献与样卷直达',
        chips: [
          { label: '解析典型样卷题', run: function () { jumpToChatWithPrompt('请为我精选 3 道线性代数期末高频综合大题（涵盖矩阵求逆、线性方程组与正交对角化），并给出标准解答步骤。'); } },
          { label: '核心公式速查表', run: function () { jumpToChatWithPrompt('请按同济版《线性代数》六章顺序，整理一份考前必背核心公式速查表。'); } }
        ],
        actions: [
          { label: '✦ 查看知识点拓扑', primary: true, run: function () { openView('topology'); } },
          { label: '进入知识体系', run: function () { openView('knowledge'); } }
        ]
      },
      {
        view: 'visualizer',
        tag: '几何直觉联动',
        chips: [
          { label: '解释行列式面积缩放', run: function () { jumpToChatWithPrompt('请用二维/三维几何直觉解释行列式 det(A) 的面积/体积缩放倍数及正负号定向含义。'); } },
          { label: '解释特征向量不变方向', run: function () { jumpToChatWithPrompt('在线性变换动画中，为什么绝大多数向量都会偏转方向，而特征向量始终停留在原直线上？'); } }
        ],
        actions: [
          { label: '✦ 首页 2D 变换图版', primary: true, run: function () { openView('home'); } },
          { label: '双引擎数值校验', run: function () { openView('engine'); } }
        ]
      },
      {
        view: 'workflow',
        tag: '工作流快速定位',
        chips: [
          { label: '自动出题', run: function () { var el = document.getElementById('wf-card-quiz'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } },
          { label: '分步解题', run: function () { var el = document.getElementById('wf-card-solve') || document.getElementById('wf-card-vision'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } },
          { label: '错因诊断', run: function () { var el = document.getElementById('wf-card-diagnose'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }
        ],
        actions: [
          { label: '✦ 进入智能问答工作台', primary: true, run: function () { openView('chat'); } },
          { label: '查看错题本', run: function () { openView('mistakes'); } }
        ]
      },
      {
        view: 'quiz',
        tag: '评测闭环导航',
        chips: [
          { label: '启动入门自适应诊断', run: function () { if (window.QuizUI && typeof QuizUI.startAdaptiveQuiz === 'function') QuizUI.startAdaptiveQuiz(); else if (pushToast) pushToast('请在下方选择测试模式开始', 'info'); } },
          { label: '考前薄弱点排查', run: function () { openView('topology'); } }
        ],
        actions: [
          { label: '✦ 查看学习画像', primary: true, run: function () { openView('student'); } },
          { label: '前往练习题库', run: function () { openView('practice'); } }
        ]
      },
      {
        view: 'practice',
        tag: '刷题增效联动',
        chips: [
          { label: '总结易错题型套路', run: function () { jumpToChatWithPrompt('请总结线性代数练习中最容易丢分的 5 类高频陷阱题，并给出避坑口诀。'); } }
        ],
        actions: [
          { label: '✦ 进入错题本复盘', primary: true, run: function () { openView('mistakes'); } },
          { label: '前往测试中心', run: function () { openView('quiz'); } }
        ]
      },
      {
        view: 'student',
        tag: '学情驱动行动',
        chips: [
          { label: '生成今日提分计划', run: function () { jumpToChatWithPrompt('请基于矩阵可逆性、线性方程组和特征值三个高分值模块，为我制定一份 30 分钟高效复习计划。'); } }
        ],
        actions: [
          { label: '✦ 拓扑图定位薄弱前置', primary: true, run: function () { openView('topology'); } },
          { label: '查看间隔复习队列', run: function () { openView('review'); } }
        ]
      },
      {
        view: 'mistakes',
        tag: '错题消灭闭环',
        chips: [
          { label: '助教诊断错因根源', run: function () { jumpToChatWithPrompt('我在矩阵求逆和特征值计算中经常符号出错，请帮我梳理系统化的自检验证步骤。'); } }
        ],
        actions: [
          { label: '✦ 拓扑图溯源前置漏洞', primary: true, run: function () { openView('topology'); } },
          { label: '间隔复习计划', run: function () { openView('review'); } }
        ]
      },
      {
        view: 'review',
        tag: '遗忘曲线调度',
        chips: [
          { label: '快速回顾六章核心结论', run: function () { jumpToChatWithPrompt('请用 6 条精炼结论带我快速过一遍线性代数六章的主干知识脉络。'); } }
        ],
        actions: [
          { label: '✦ 前往错题本专项巩固', primary: true, run: function () { openView('mistakes'); } },
          { label: '查看学习画像', run: function () { openView('student'); } }
        ]
      },
      {
        view: 'history',
        tag: '轨迹回溯联动',
        chips: [],
        actions: [
          { label: '✦ 开启新一轮问答', primary: true, run: function () { openView('chat'); } },
          { label: '返回全屏星图', run: function () { openView('home'); } }
        ]
      },
      {
        view: 'friends',
        tag: '同伴协作空间',
        chips: [],
        actions: [
          { label: '✦ 返回智能问答', primary: true, run: function () { openView('chat'); } },
          { label: '查看个人空间', run: function () { openView('profile'); } }
        ]
      },
      {
        view: 'profile',
        tag: '个人学习中枢',
        chips: [],
        actions: [
          { label: '✦ 查看八维学习画像', primary: true, run: function () { openView('student'); } },
          { label: '返回全屏星图', run: function () { openView('home'); } }
        ]
      }
    ];

    function mountGenericRibbon(cfg) {
      var panel = document.getElementById('view-' + cfg.view);
      var hostId = 'vue-mod-' + cfg.view + '-root';
      if (!panel || document.getElementById(hostId)) return;
      var header = panel.querySelector('.page-header');
      var host = document.createElement('div');
      host.id = hostId;
      host.className = 'ed-vue-root ed-mod-bar-host';
      if (header && header.nextSibling) panel.insertBefore(host, header.nextSibling);
      else panel.insertBefore(host, panel.firstChild);

      Vue.createApp({
        setup: function () {
          return { cfg: cfg };
        },
        template:
          '<div class="ed-mod-ribbon">' +
            '<div class="ed-mod-chip-row">' +
              '<span class="ed-mod-tag">{{ cfg.tag }}</span>' +
              '<button v-for="c in cfg.chips" :key="c.label" type="button" class="ed-mod-chip" @click="c.run">{{ c.label }}</button>' +
            '</div>' +
            '<div class="ed-mod-actions">' +
              '<button v-for="a in cfg.actions" :key="a.label" type="button" class="ed-mod-pill" :class="{ primary: a.primary }" @click="a.run">{{ a.label }}</button>' +
            '</div>' +
          '</div>'
      }).mount(host);
    }

    enhanceKnowledge();
    enhanceTools();
    enhanceEngine();
    GENERIC_RIBBONS.forEach(mountGenericRibbon);
  }

  function bootstrap() {
    if (typeof window.Vue === 'undefined' || !window.Vue.createApp) {
      console.warn('[editorial-vue] Vue 3 runtime 未加载');
      return;
    }
    protectVueFromKatex();

    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var saved = '';
    var savedNav = '';
    var savedPalette = '';
    try {
      saved = localStorage.getItem('zhiyan_motion_mode') || '';
      savedNav = localStorage.getItem('zhiyan_nav_mode') || '';
      savedPalette = localStorage.getItem('zhiyan_ed_palette_v1') || '';
    } catch (e) {}
    var initialMode = saved === 'reduced' ? 'reduced' : (prefersReduced ? 'reduced' : 'editorial');
    var motionState = { mode: initialMode };
    var initialPal = getPaletteObj(savedPalette || 'tech-obsidian');
    var paletteRef = Vue.ref(initialPal.key);
    var motionModeRef = Vue.ref(initialMode);

    function applyPaletteToDom(key) {
      var p = getPaletteObj(key);
      document.documentElement.setAttribute('data-ed-palette', p.key);
      document.documentElement.setAttribute('data-theme', p.isDark ? 'dark' : 'light');
      document.body.classList.toggle('dark-theme', !!p.isDark);
      return p;
    }
    applyPaletteToDom(paletteRef.value);
    // 防止旧版 App.init / App.setTheme 在启动期把 data-theme 重置回浅色
    setTimeout(function () { applyPaletteToDom(paletteRef.value); }, 140);

    function applyMotionClass(mode) {
      document.body.classList.toggle('ed-motion-on', mode !== 'reduced');
      document.body.classList.toggle('ed-motion-reduced', mode === 'reduced');
    }
    applyMotionClass(initialMode);

    // 默认开启「动态星状功能导航模式」（取代传统左侧竖栏）；可一键切换回列表侧栏
    var starNavMode = Vue.ref(savedNav !== 'sidebar');
    function applyNavMode(isStar) {
      var isStarBool = !!isStar;
      document.body.classList.toggle('ed-star-nav-mode', isStarBool);
      document.body.classList.toggle('ed-sidebar-force-open', !isStarBool);
      var appC = document.getElementById('app-container') || document.querySelector('.app-container');
      if (!isStarBool) {
        if (appC) appC.classList.remove('sidebar-hidden');
        document.body.classList.remove('sidebar-hidden');
        if (window.innerWidth <= 900 || document.body.classList.contains('mobile-mode')) {
          if (appC) appC.classList.add('sidebar-open');
          document.body.classList.add('sidebar-open');
        }
      } else {
        if (appC) appC.classList.remove('sidebar-open');
        document.body.classList.remove('sidebar-open');
      }
      setTimeout(function () {
        try { window.dispatchEvent(new Event('resize')); } catch (e) {}
      }, 45);
    }
    applyNavMode(starNavMode.value);

    var stateRefs = {
      currentView: Vue.ref((window.App && App.currentView) || 'home'),
      user: Vue.ref(readCachedUser()),
      starNavMode: starNavMode,
      palette: paletteRef,
      motionMode: motionModeRef
    };

    var overlay = null;
    function pushToast(text, type) {
      if (overlay && overlay.pushToast) overlay.pushToast(text, type);
    }

    function setPalette(key) {
      var p = applyPaletteToDom(key);
      paletteRef.value = p.key;
      try { localStorage.setItem('zhiyan_ed_palette_v1', p.key); } catch (e) {}
      pushToast('已切换主题配色：' + p.name + '（' + p.desc + '）', 'success');
    }

    function toggleSidebarMode() {
      starNavMode.value = !starNavMode.value;
      applyNavMode(starNavMode.value);
      try { localStorage.setItem('zhiyan_nav_mode', starNavMode.value ? 'star' : 'sidebar'); } catch (e) {}
      pushToast(starNavMode.value ? '已切换为动态星状导航全宽画布' : '已恢复传统左侧列表目录栏', 'info');
    }

    var StarComp = createStarConstellationComponent(Vue, motionState, paletteRef, pushToast);
    overlay = mountVueEditorialOverlay(Vue, StarComp, stateRefs, motionState, applyMotionClass, toggleSidebarMode, setPalette);

    mountEditorialTopbar(Vue, stateRefs, {
      openStarOverlay: function () { if (overlay) overlay.openStarOverlay(); },
      openCmd: function () { if (overlay) overlay.openCmd(); },
      toggleSidebarMode: toggleSidebarMode,
      setPalette: setPalette,
      toggleMotion: function () { if (overlay && overlay.toggleMotionMode) overlay.toggleMotionMode(); }
    });

    mountHomeStarHub(Vue, StarComp);
    mountVueMatrixPlate(Vue, paletteRef, pushToast);
    mountHomeStructureOptimizer(Vue, pushToast);
    mountVueChatStudio(Vue, stateRefs, pushToast);
    mountVueTopologyStudio(Vue, paletteRef, pushToast);
    mountVueSidebarDock(Vue, stateRefs, {
      toggleSidebarMode: toggleSidebarMode,
      openStarOverlay: function () { if (overlay) overlay.openStarOverlay(); },
      setPalette: setPalette
    });
    mountVueModuleEnhancer(Vue, stateRefs, pushToast);
    initEditorialDraftingCanvas(motionState, paletteRef);
    var inter = initEditorialInteractions();
    hookViewTransitions(motionState, function (v) {
      if (overlay) overlay.triggerRouteGlide(v);
    }, inter);

    // 同步登录态变化（如弹窗登录/退出后更新顶栏账号信息）
    window.addEventListener('storage', function () { stateRefs.user.value = readCachedUser(); });
    setInterval(function () {
      var cur = readCachedUser();
      var prev = stateRefs.user.value;
      if ((cur && cur.username) !== (prev && prev.username) || (cur && cur.nickname) !== (prev && prev.nickname)) {
        stateRefs.user.value = cur;
      }
    }, 1500);

    window.ZhiyanMotion = {
      version: '4.0.0-tech-palette-star-vue3',
      vueVersion: window.Vue.version || '3',
      toast: pushToast,
      openStarNav: function () { if (overlay) overlay.openStarOverlay(); },
      setPalette: setPalette,
      getPalette: function () { return paletteRef.value; },
      palettes: ED_PALETTES.map(function (p) { return p.key; }),
      getMode: function () { return motionState.mode; }
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
