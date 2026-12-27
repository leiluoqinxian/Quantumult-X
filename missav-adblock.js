#MissAV去广告


[rewrite_local] 
# 只对 MissAV 强制手机 UA（不影响其他网站）
^https?://.*missav\.(ws|ai)/ url request-header (\r\n)User-Agent:.+(\r\n) request-header $1User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1$2

# 只对 MissAV 页面做去广告处理
^https?://(www\.)?missav\.(ws|ai)/ url script-response-body https://raw.githubusercontent.com/leiluoqinxian/Quantumult-X/refs/heads/main/missav-Aadblock.js


[mitm]
hostname = missav.ws, missav.ai, *.missav.ws, *.missav.ai