/**
 * GitHub Pages 前端运行配置
 *
 * 1. 若已部署独立的公网 HTTPS 后端（例如 Render / 云服务器），可直接填写到 DEFAULT_API_BASE，
 *    或在浏览器 URL 后追加 ?api_base=https://你的后端地址 ，或在控制台执行：
 *    localStorage.setItem('zhiyan_api_base', 'https://你的后端地址')
 * 2. 若未配置后端地址，或远程后端暂时不可达，pages-shim.js 会自动启用浏览器本地降级模式
 *    （使用 localStorage 完成注册、登录、演示账号、错题本、历史记录、收藏与学习画像），
 *    避免出现 "Failed to fetch" 阻塞体验。
 */
(function () {
  var DEFAULT_API_BASE = '';
  try {
    var params = new URLSearchParams(location.search || '');
    var qBase = params.get('api_base');
    if (qBase !== null) {
      qBase = qBase.trim().replace(/\/+$/, '');
      if (!qBase || qBase === 'clear' || qBase === 'local' || qBase === 'off') {
        localStorage.removeItem('zhiyan_api_base');
      } else if (/^https?:\/\//i.test(qBase)) {
        localStorage.setItem('zhiyan_api_base', qBase);
      }
    }
  } catch (e) {}

  var saved = '';
  try {
    saved = (localStorage.getItem('zhiyan_api_base') || '').trim().replace(/\/+$/, '');
    // 自动清理历史上已失效的 trycloudflare 临时隧道缓存
    if (/\.trycloudflare\.com$/i.test(saved.replace(/^https?:\/\//i, ''))) {
      localStorage.removeItem('zhiyan_api_base');
      saved = '';
    }
  } catch (e) {}

  window.APP_CONFIG = window.APP_CONFIG || {};
  window.APP_CONFIG.API_BASE = saved || DEFAULT_API_BASE;
  window.APP_CONFIG.PAGES_BUILD = true;
  window.APP_CONFIG.LOCAL_FALLBACK = true;
})();
