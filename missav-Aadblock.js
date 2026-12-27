/**
 * MissAV 最安全去广告脚本
 * 只注入 CSS 隐藏广告，不删除任何脚本和元素，避免页面加载失败
 */

const url = $request.url;
let body = $response.body;

const contentType = ($response.headers['Content-Type'] || $response.headers['content-type'] || '').toLowerCase();

if (!body || !contentType.includes('text/html') || !/missav\.(ws|ai)/i.test(url)) {
  $done({});
}

try {
  // 只注入 CSS，隐藏常见广告位置
  const css = `
<style type="text/css">
/* 隐藏广告相关元素 */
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
div[class*="fixed"][class*="bottom"],
iframe[src*="ads"],
iframe[src*="banner"],
iframe[src*="pop"] {
  display: none !important;
  height: 0 !important;
  width: 0 !important;
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

/* 防止弹窗相关 */
body > div[style*="z-index"][style*="position: fixed"] {
  display: none !important;
}
</style>
`;

  if (body.includes('</head>')) {
    body = body.replace('</head>', css + '</head>');
  } else if (body.includes('<body')) {
    body = body.replace('<body', css + '<body');
  } else {
    body = css + body;
  }

  $done({ body });
} catch (err) {
  // 任何错误都直接放行，保证网站能正常打开
  $done({});
}