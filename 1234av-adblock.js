/**
 * 123av.com 去广告脚本（最保守版）
 * 尽量不干扰页面正常点击和播放器
 */

const url = $request.url;
let body = $response.body;

const contentType = ($response.headers['Content-Type'] || $response.headers['content-type'] || '').toLowerCase();

if (!body || !contentType.includes('text/html') || !/123av\.com/i.test(url)) {
  $done({});
}

try {
  // 只做最基础的 window.open 禁用 + CSS 隐藏
  const inject = `
<script>
// 仅禁用新窗口，不做其他事件拦截
window.open = function(){ return null; };
</script>

<style>
/* 只隐藏广告相关元素，避开播放器区域 */
div[id*="ads"]:not([class*="player"]):not([id*="player"]),
div[id*="banner"]:not([class*="player"]),
div[class*="ads"]:not([class*="player"]):not([class*="video"]),
div[class*="banner"]:not([class*="player"]),
.ad-container,
#ad-container,
iframe[src*="pemsrv"],
iframe[src*="tsyndicate"],
iframe[src*="dsehybrid"],
iframe[src*="attacheatableoverlabor"],
iframe[src*="ads"],
iframe[src*="banner"] {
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