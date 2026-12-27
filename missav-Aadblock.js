/**
 * MissAV 去广告最终版
 * 1. 强制手机布局（已有）
 * 2. CSS 隐藏页面内广告
 * 3. 禁用 window.open（阻止新标签页广告）
 */

const url = $request.url;
let body = $response.body;

const contentType = ($response.headers['Content-Type'] || $response.headers['content-type'] || '').toLowerCase();

if (!body || !contentType.includes('text/html') || !/missav\.(ws|ai)/i.test(url)) {
  $done({});
}

try {
  // 注入禁用新窗口 + CSS
  const inject = `
<script>
(function() {
  // 彻底禁用新标签页 / 弹窗
  window.open = function() { return null; };
  window.open = null;
  
  // 额外防护
  const originalCreateElement = document.createElement;
  document.createElement = function(tag) {
    const el = originalCreateElement.call(document, tag);
    if (tag.toLowerCase() === 'a') {
      el.addEventListener('click', function(e) {
        if (this.target === '_blank') {
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);
    }
    return el;
  };
})();
</script>
<style type="text/css">
div[id*="ads"], div[id*="banner"], div[class*="ads"], div[class*="banner"],
div[class*="ad-"], .ad-container, #ad-container,
div.under_player, div[class^="root--"], div[class^="rootContent--"],
div[class*="fixed"][class*="bottom"],
iframe[src*="ads"], iframe[src*="banner"], iframe[src*="pop"],
iframe[src*="tsyndicate"] {
  display: none !important;
  height: 0 !important;
  visibility: hidden !important;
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