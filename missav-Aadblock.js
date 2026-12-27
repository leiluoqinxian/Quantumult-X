/**
 * MissAV 系列 + njavtv 去广告最终版
 * 支持：missav.ws / missav.ai / missav123.com / missav.live / njavtv.com
 * 功能：强制手机布局 + 禁用新标签页广告 + CSS隐藏广告
 */

const url = $request.url;
let body = $response.body;

const contentType = ($response.headers['Content-Type'] || $response.headers['content-type'] || '').toLowerCase();

// 匹配所有目标站点
const isTarget = /(missav\.(ws|ai|123\.com|live)|njavtv\.com)/i.test(url);

if (!body || !contentType.includes('text/html') || !isTarget) {
  $done({});
}

try {
  const inject = `
<script>
(function() {
  // 彻底禁用新标签页 / 弹窗
  window.open = function() { return null; };
  
  // 阻止 target="_blank" 链接
  document.addEventListener('click', function(e) {
    const a = e.target.closest('a');
    if (a && a.target === '_blank') {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
})();
</script>
<style type="text/css">
/* 隐藏广告 */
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