/**
 * 123AV 强力去广告脚本
 * 基于原油猴脚本思路重写
 * 重点拦截：attacheatableoverlabor.com / dsehybrid.com / tsyndicate / pemsrv 等
 * 尽量不影响视频播放器正常点击
 */

const url = $request.url;
let body = $response.body;

const contentType = ($response.headers['Content-Type'] || $response.headers['content-type'] || '').toLowerCase();

if (!body || !contentType.includes('text/html') || !/123av\.com/i.test(url)) {
  $done({});
}

try {
  const inject = `
<script>
(function() {
  'use strict';

  // ========== 1. 禁用新窗口 / 弹窗 ==========
  window.open = function() { return null; };
  window.open = null;

  // ========== 2. 拦截跳转到广告域名 ==========
  const adDomains = [
    'attacheatableoverlabor.com',
    'dsehybrid.com',
    'tsyndicate.com',
    'pemsrv.com',
    'cdn.tsyndicate.com',
    's.pemsrv.com'
  ];

  const isAd = (u) => {
    if (!u || typeof u !== 'string') return false;
    const lower = u.toLowerCase();
    return adDomains.some(d => lower.includes(d)) || lower.includes('/pop?url=');
  };

  // 拦截 location 跳转
  const rawAssign = Location.prototype.assign;
  const rawReplace = Location.prototype.replace;
  Location.prototype.assign = function(u) {
    if (isAd(u)) return;
    return rawAssign.call(this, u);
  };
  Location.prototype.replace = function(u) {
    if (isAd(u)) return;
    return rawReplace.call(this, u);
  };

  // 拦截 a 标签点击（只拦广告链接，尽量不影响播放器）
  document.addEventListener('click', function(e) {
    const a = e.target.closest('a');
    if (a && a.href && isAd(a.href)) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }, true);

  // ========== 3. 持续清理广告元素（参考原油猴 MutationObserver） ==========
  const adSelectors = [
    'iframe[src*="attacheatableoverlabor"]',
    'iframe[src*="dsehybrid"]',
    'iframe[src*="tsyndicate"]',
    'iframe[src*="pemsrv"]',
    'iframe[src*="ads"]',
    'iframe[src*="banner"]',
    'div[id*="ads"]',
    'div[class*="ads"]',
    'div[id*="banner"]',
    'div[class*="banner"]',
    'div[class*="ad-"]',
    '.ad-container',
    '#ad-container'
  ];

  function removeAds() {
    adSelectors.forEach(sel => {
      document.querySelectorAll(sel).forEach(el => {
        // 避免误删播放器相关元素
        if (!el.closest('video, .plyr, .player, [class*="video-player"]')) {
          el.remove();
        }
      });
    });
  }

  // 初始清理 + 监听动态加载
  removeAds();
  const observer = new MutationObserver(removeAds);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  // ========== 4. 拦截动态创建广告脚本 ==========
  const originalCreateElement = document.createElement.bind(document);
  document.createElement = function(tag) {
    const el = originalCreateElement(tag);
    if (tag.toLowerCase() === 'script') {
      const originalSetAttribute = el.setAttribute.bind(el);
      el.setAttribute = function(name, value) {
        if (name === 'src' && isAd(value)) {
          return; // 阻止加载广告脚本
        }
        return originalSetAttribute(name, value);
      };
    }
    return el;
  };

})();
</script>

<style>
/* CSS 兜底隐藏 */
iframe[src*="attacheatableoverlabor"],
iframe[src*="dsehybrid"],
iframe[src*="tsyndicate"],
iframe[src*="pemsrv"],
div[id*="ads"]:not([class*="player"]):not([id*="player"]),
div[class*="ads"]:not([class*="player"]):not([class*="video"]),
div[id*="banner"],
div[class*="banner"],
.ad-container,
#ad-container {
  display: none !important;
  visibility: hidden !important;
  height: 0 !important;
  width: 0 !important;
  pointer-events: none !important;
}
</style>
`;

  if (body.includes('</head>')) {
    body = body.replace('</head>', inject + '</head>');
  } else if (body.includes('<body')) {
    body = body.replace('<body', inject + '<body');
  } else {
    body = inject + body;
  }

  $done({ body });
} catch (e) {
  $done({});
}