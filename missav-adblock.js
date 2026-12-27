[rewrite_local]
# 拒绝常见广告脚本 / 域名
^https?://.+\.(1aad5686|hartattenuate|ads|pop|banner|htmlAds|popAds|bannerAds|adsConfig)\.js$ url reject
^https?://.+\.(tapioni|afcdn|exo-native|trafficjunky|ktkjmp)\.com url reject
^https?://.+/ads?(/|$|\?) url reject
^https?://.+/banner url reject
^https?://.+/pop url reject

# 修改 HTML 响应，清理页面内广告
^https?://(www\.)?missav\.(ws|ai)/ url script-response-body https://raw.githubusercontent.com/leiluoqinxian/Quantumult-X/refs/heads/main/missav-Aadblock.js




[mitm]
hostname = missav.ws, missav.ai, *.missav.ws, *.missav.ai