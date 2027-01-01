/**
 * 123AV 去广告脚本（最轻量版）
 * 只做 CSS 隐藏广告 + 禁用新窗口
 * 尽量不干扰视频播放器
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
// 仅禁用新窗口弹窗，不做其他任何拦截
window.open = function(){ return null; };
</script>

<style>
/* 只隐藏广告，避开播放器 */
iframe[src*="attacheatableoverlabor"],
iframe[src*="dsehybrid"],
iframe[src*="tsyndicate"],
iframe[src*="pemsrv"],
iframe[src*="ads"],
iframe[src*="banner"],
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