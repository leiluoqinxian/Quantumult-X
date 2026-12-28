/**
 * missav123.com 去广告专用脚本
 * 目标：阻止新标签页广告 + 隐藏页面广告
 * 基于原 userscript 去广告思路精简
 */

const url = $request.url;
let body = $response.body;

const contentType = ($response.headers['Content-Type'] || $response.headers['content-type'] || '').toLowerCase();

if (!body || !contentType.includes('text/html') || !/missav123\.com/i.test(url)) {
  $done({});
}

try {
  const inject = `
<script>
(function () {
  // 1. 彻底禁用 window.open
  window.open = function () { return null; };

  // 2. 阻止 location 跳转到 /pop
  const blockPop = (url) => typeof url === 'string' && url.includes('/pop');

  const rawAssign = Location.prototype.assign;
  const rawReplace = Location.prototype.replace;
  const hrefDesc = Object.getOwnPropertyDescriptor(Location.prototype, 'href');

  Location.prototype.assign = function (u) {
    if (blockPop(u)) return;
    return rawAssign.call(this, u);
  };
  Location.prototype.replace = function (u) {
    if (blockPop(u)) return;
    return rawReplace.call(this, u);
  };
  if (hrefDesc && hrefDesc.set) {
    Object.defineProperty(Location.prototype, 'href', {
      set(u) {
        if (blockPop(u)) return;
        hrefDesc.set.call(this, u);
      },
      get: hrefDesc.get
    });
  }

  // 3. 阻止点击带 /pop 的链接
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a');
    if (a && a.href && a.href.includes('/pop')) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
})();
</script>

<style>
/* 隐藏常见广告位置 */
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
iframe[src*="tsyndicate"],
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