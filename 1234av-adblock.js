/**
 * 123av.com 去广告脚本（优化版）
 * 只拦截广告相关跳转，不影响视频播放按钮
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
(function () {
  // 只禁用 window.open（防止新标签页广告）
  window.open = function () { return null; };

  // 广告关键词
  const adKeywords = [
    '/pop',
    'pemsrv.com',
    'tsyndicate.com',
    'dsehybrid.com',
    'attacheatableoverlabor.com'
  ];

  const isAdUrl = (u) => {
    if (typeof u !== 'string') return false;
    return adKeywords.some(k => u.includes(k));
  };

  // 只拦截 location 跳转到广告
  const rawAssign = Location.prototype.assign;
  const rawReplace = Location.prototype.replace;

  Location.prototype.assign = function (u) {
    if (isAdUrl(u)) return;
    return rawAssign.call(this, u);
  };
  Location.prototype.replace = function (u) {
    if (isAdUrl(u)) return;
    return rawReplace.call(this, u);
  };

  // 更精准的点击拦截：只拦截带广告链接的 <a> 标签
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a');
    if (a && a.href && isAdUrl(a.href)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
})();
</script>

<style>
/* 只隐藏明显广告，不影响播放器 */
div[id*="ads"]:not([class*="player"]),
div[id*="banner"],
div[class*="ads"]:not([class*="player"]),
div[class*="banner"],
.ad-container,
#ad-container,
iframe[src*="pemsrv"],
iframe[src*="tsyndicate"],
iframe[src*="dsehybrid"],
iframe[src*="attacheatableoverlabor"] {
  display: none !important;
  visibility: hidden !important;
  height: 0 !important;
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