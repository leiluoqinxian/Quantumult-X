/**
 * 123av.com 去广告脚本
 * 阻止新标签页广告 + 隐藏页面广告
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

  // 阻止跳转到广告域名或 /pop
  const block = (u) => typeof u === 'string' && (u.includes('/pop') || u.includes('pemsrv.com') || u.includes('tsyndicate.com'));

  const rawAssign = Location.prototype.assign;
  const rawReplace = Location.prototype.replace;
  const hrefDesc = Object.getOwnPropertyDescriptor(Location.prototype, 'href');

  Location.prototype.assign = function (u) {
    if (block(u)) return;
    return rawAssign.call(this, u);
  };
  Location.prototype.replace = function (u) {
    if (block(u)) return;
    return rawReplace.call(this, u);
  };
  if (hrefDesc && hrefDesc.set) {
    Object.defineProperty(Location.prototype, 'href', {
      set(u) {
        if (block(u)) return;
        hrefDesc.set.call(this, u);
      },
      get: hrefDesc.get
    });
  }

  // 阻止点击广告链接
  document.addEventListener('click', function (e) {
    const a = e.target.closest('a');
    if (a && a.href && (a.href.includes('/pop') || a.href.includes('pemsrv.com') || a.href.includes('tsyndicate.com'))) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);
})();
</script>

<style>
div[id*="ads"], div[id*="banner"], div[class*="ads"], div[class*="banner"],
div[class*="ad-"], .ad-container, #ad-container,
iframe[src*="pemsrv"], iframe[src*="tsyndicate"], iframe[src*="ads"] {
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