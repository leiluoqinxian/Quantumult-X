#missav123去广告

[rewrite_local]

# 强制手机 UA
^https?://(www\.)?missav123\.com/ url request-header (\r\n)User-Agent:.+(\r\n) request-header $1User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1$2

# 拦截站内 /pop 跳转（核心）
^https?://(www\.)?missav123\.com/pop url reject
^https?://(www\.)?missav123\.com/pop\? url reject

# 拦截广告网络
^https?://.*tsyndicate\.com url reject
^https?://.*cdn\.tsyndicate\.com url reject

# 页面去广告脚本
^https?://(www\.)?missav123\.com/ url script-response-body https://raw.githubusercontent.com/leiluoqinxian/Quantumult-X/refs/heads/main/missav1234-adblock.js

[mitm]

hostname = missav123.com, *.missav123.com