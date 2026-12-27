/**
 * MissAV 安全去广告脚本（精简版）
 * 仅处理 HTML，出错直接放行，避免网站打不开
 */

const url = $request.url;
let body = $response.body;

// 只处理 HTML
const contentType = $response.headers['Content-Type'] || $response.headers['content-type'] || '';
if (!body || !contentType.includes('text/html') || !/missav\.(ws|ai)/i.test(url)) {
  $done({});
}

try {
  // 删除明显的广告脚本
  body = body.replace(/<script[^>]*src=["'][^"']*(ads?|banner|pop|htmlAds|popAds|bannerAds|adsConfig|1aad5686|inpage\.push|hartattenuate)[^"']*["'][^>]*>[\s\S]*?<\/script>/gi, '');

  // 删除常见广告容器
  body = body.replace(/<div[^>]*(id|class)=["'][^"']*(ads?|banner|ad-container|under_player|root--ujvuu|rootContent--)[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '');

  // 删除所有 iframe（MissAV 广告常用）
  body = body.replace(/<iframe[\s\S]*?<\/iframe>/gi, '');

  // 简单注入 CSS 隐藏残留广告
  const css = `<style>
div[id*="ads"],div[id*="banner"],div[class*="ads"],div[class*="banner"],
.ad-container,#ad-container,div.under_player,div[class^="root--"],
div[class^="rootContent--"],iframe{display:none!important;height:0!important;visibility:hidden!important}
</style>`;

  if (body.includes('</head>')) {
    body = body.replace('</head>', css + '</head>');
  } else {
    body = css + body;
  }

  $done({ body });
} catch (e) {
  // 出错直接放行，保证网站能打开
  $done({});
}