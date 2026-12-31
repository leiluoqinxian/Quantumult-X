/**
 * 123av.com 完整去广告脚本
 * 功能：
 * 1. 强制手机 UA（配合 rewrite）
 * 2. 禁用 window.open 和新标签页跳转
 * 3. 阻止 /pop 以及常见广告域名跳转
 * 4. CSS 隐藏页面内广告
 * 已包含域名：
 * - tsyndicate.com
 * - pemsrv.com
 * - dsehybrid.com
 * - attacheatableoverlabor.com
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
  // 禁用 window.open
  window.open = function () { return null; };

  // 需要拦截的广告关键词
  const adKeywords = [
    '/pop',
    'pemsrv.com',
    'tsyndicate.com',
    'dsehybrid.com',
    'attacheatableoverlabor.com',
    'pop?url='
  ];

  const isAd = (u) => {
    if (typeof u !== 'string') return false;
    return adKeywords.some(k => u.includes(k));
  };

  // 拦截 location 跳转
  const rawAssign = Location.prototype.assign;
  const rawReplace = Location.prototype.replace;
  const hrefDesc = Object.getOwnPropertyDescriptor(Location.prototype, 'href');

  Location.prototype.assign = function (u) {
    if (isAd(u)) return;
    return rawAssign.call(this, u);
  };
  Location.prototype.replace = function (u) {
    if (isAd(u)) return;
    return rawReplace.call(this, u);
  };
  if (hrefDesc && hrefDesc.set) {
    Object.defineProperty(Location.prototype, 'href', {
      set(u) {
        if (isAd(u)) return;
        hrefDesc.set.call(this, u);
      },
      get: hrefDesc.get
    });
  }

  // 拦截点击广告链接
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a');
    if (a && a.href && isAd(a.href)) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
})();
</script>

<style>
/* 隐藏页面内广告 */
div[id*="ads"],
div[id*="banner"],
div[class*="ads"],
div[class*="banner"],
div[class*="ad-"],
.ad-container,
#ad-container,
div.under_player,
div[class^="root--"],
div[class^="rootContent--"],
iframe[src*="pemsrv"],
iframe[src*="tsyndicate"],
iframe[src*="dsehybrid"],
iframe[src*="attacheatableoverlabor"],
iframe[src*="ads"],
iframe[src*="banner"] {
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