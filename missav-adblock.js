#MissAV去广告


[rewrite_local] 
# 强制手机 UA（只针对 MissAV）
^https?://.*missav\.(ws|ai)/ url request-header (\r\n)User-Agent:.+(\r\n) request-header $1User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1$2
# 强制手机 UA（所有支持的站点）
^https?://.*(missav\.(ws|ai|123\.com|live)|njavtv\.com)/ url request-header (\r\n)User-Agent:.+(\r\n) request-header $1User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1$2

# 去广告脚本（所有支持的站点）
^https?://(www\.)?(missav\.(ws|ai|123\.com|live)|njavtv\.com)/ url script-response-body https://raw.githubusercontent.com/leiluoqinxian/Quantumult-X/refs/heads/main/missav-Aadblock.js
# 只注入 CSS 隐藏广告（不删除任何内容）
^https?://(www\.)?missav\.(ws|ai)/ url script-response-body https://raw.githubusercontent.com/leiluoqinxian/Quantumult-X/refs/heads/main/missav-Aadblock.js

# 直接拦截广告请求
^https?://.*tsyndicate\.com url reject
^https?://cdn\.tsyndicate\.com url reject
^https?://jssdk\.tsyndicate\.com url reject
^https?://.*\.tsyndicate\.com url reject
^https?://.*tsyndicate\.com url reject
^https?://.*diffusedpassionquaking\.com url reject


[mitm]
hostname = missav.ws, missav.ai, *.missav.ws, *.missav.ai, njavtv.com, *.njavtv.com, missav123.com, *.missav123.com, missav.live, *.missav.live