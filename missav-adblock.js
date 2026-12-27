[rewrite_local]
# 拒绝常见广告脚本 / 域名
^https?://.+\.(1aad5686|hartattenuate|ads|pop|banner|htmlAds|popAds|bannerAds|adsConfig)\.js$ url reject
^https?://.+\.(tapioni|afcdn|exo-native|trafficjunky|ktkjmp)\.com url reject
^https?://.+/ads?(/|$|\?) url reject
^https?://.+/banner url reject
^https?://.+/pop url reject

# 修改 HTML 响应，清理页面内广告
^https?://(www\.)?missav\.(ws|ai)/ url script-response-body missav-adblock.js


/**
 * MissAV 仅去广告（横幅 / 弹窗 / 视频内 / 新窗口）
 * 基于原 userscript AdBlocker 精简移植
 * 适用于 Quantumult X script-response-body
 */

const url = $request.url;
const body = $response.body;

if (!body || !/missav\.(ws|ai)/.test(url)) {
  $done({});
}

let html = body;

// 1. 删除广告脚本
const adScriptPatterns = [
  /<script[^>]*src=["'][^"']*(app\.1aad5686|inpage\.push|hartattenuate|ads|pop|banner|htmlAds|popAds|bannerAds|adsConfig)[^"']*["'][^>]*>[\s\S]*?<\/script>/gi,
  /<script[^>]*>[\s\S]*?(htmlAds|popAds|bannerAds|adsConfig)[\s\S]*?<\/script>/gi
];

adScriptPatterns.forEach(re => {
  html = html.replace(re, '');
});

// 2. 删除广告元素（横幅、弹窗容器、视频下方广告等）
const adElementSelectors = [
  // 常见容器
  /<div[^>]*class=["'][^"']*(under_player|root--ujvuu|space-y-5 mb-5|space-y-6 mb-6|space-y-2 mb-4)[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
  /<div[^>]*class=["'][^"']*rootContent--[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
  /<div[^>]*class=["'][^"']*fixed right-2 bottom-2[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
  /<div[^>]*id=["'][^"']*(ads|banner)[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
  /<div[^>]*class=["'][^"']*(ads|banner|ad-container)[^"']*["'][^>]*>[\s\S]*?<\/div>/gi,
  // 列表型广告
  /<ul[^>]*class=["'][^"']*mb-4 list-none text-nord14 grid grid-cols-2[^"']*["'][^>]*>[\s\S]*?<\/ul>/gi,
  // iframe 广告
  /<iframe[^>]*>[\s\S]*?<\/iframe>/gi
];

adElementSelectors.forEach(re => {
  html = html.replace(re, '');
});

// 3. 阻止新窗口弹窗（window.open 拦截）
html = html.replace(
  /window\.open\s*\(/g,
  'window.open = function(){return null}; // blocked by adblock\nwindow.open('
);

// 4. 简单注入 CSS 作为兜底（隐藏残留广告）
const css = `
<style>
  div[id*="ads"], div[id*="banner"],
  div[class*="ads"], div[class*="banner"],
  .ad-container, #ad-container,
  div.under_player, div.root--ujvuu,
  div[class^="rootContent--"],
  div[class^="fixed right-2 bottom-2"],
  iframe { display: none !important; visibility: hidden !important; height: 0 !important; }
</style>
`;

if (html.includes('</head>')) {
  html = html.replace('</head>', css + '</head>');
} else {
  html = css + html;
}

$done({ body: html });


[mitm]
hostname = missav.ws, missav.ai, *.missav.ws, *.missav.ai