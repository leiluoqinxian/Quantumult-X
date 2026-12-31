#123av-adblock

[rewrite_local]

# 123av 强制手机 UA
^https?://(www\.)?123av\.com/ url request-header (\r\n)User-Agent:.+(\r\n) request-header $1User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1$2

# 拦截广告域名
^https?://.*tsyndicate\.com url reject
^https?://.*pemsrv\.com url reject
^https?://.*dsehybrid\.com url reject
^https?://.*attacheatableoverlabor\.com url reject

# 拦截站内 /pop
^https?://(www\.)?123av\.com/pop url reject

# 脚本
^https?://(www\.)?123av\.com/ url script-response-body https://raw.githubusercontent.com/leiluoqinxian/Quantumult-X/refs/heads/main/1234av-adblock.js
[mitm]
hostname = missav123.com, *.missav123.com, 123av.com, *.123av.com