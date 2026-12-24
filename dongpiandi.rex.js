// 懂片帝 (dongpiandi) — Rex 明文模块 v1.0.2
// 移植自 TVBox 版 ~/workspace/tvbox-dou/dongpiandi.js 已验证逻辑：
// 多域名测速/失败切换、bundle 提取 HMAC 签名密钥、账号登录失败降级游客、
// 追剧日历多日倒序去重、分类顺序、首页六类白名单。
// 线路口径（2026-12-24 用户定）：只要官方和 4K —— 官方任意清晰度保留，
// 专享只留 4K，海外（含海外 4K）一律过滤，采集不显示；无符合线路时
// 逐级放宽防黑屏（专享任意清晰度 → 全部非海外），海外永不放行。
// 速度：顶层 search 首页可搜；列表/搜索单请求直出不做 TMDB 富集；
// 起播 loadResource 会话与目录并行、票据线路并行换票、不做媒体探测。
// 账号/密码/手动 Cookie 在模块设置里自填，源码不内嵌任何凭证。
var WidgetMetadata = {
id: "rex.dongpiandi",
title: "懂片帝",
version: "1.0.2",
requiredVersion: "0.1.0",
contentType: "video",
detailCacheDuration: 600,
description: "懂片帝视频源：更新推荐、动漫/电视剧/电影等分类、搜索与播放。只留官方与4K线路，海外与采集不显示。（v1.0.2 修登录请求体字段）",
author: "q1azq1a",
globalParams: [
{name: "account", title: "懂片帝账号（手机/邮箱，选填）", type: "input"},
{name: "password", title: "懂片帝密码（选填）", type: "input"},
{name: "cookie", title: "手动 Cookie（选填，ai_movie_session）", type: "input"}
],
modules: [
{id: "home", title: "更新推荐", functionName: "loadHome", type: "video", cacheDuration: 1800, params: [
{name: "page", title: "页码", type: "page"}
]},
{id: "anime", title: "动漫", functionName: "loadList", type: "video", cacheDuration: 1800, params: [
{name: "kind", title: "分类", type: "constant", value: "anime"},
{name: "page", title: "页码", type: "page"}
]},
{id: "series", title: "电视剧", functionName: "loadList", type: "video", cacheDuration: 1800, params: [
{name: "kind", title: "分类", type: "constant", value: "series"},
{name: "page", title: "页码", type: "page"}
]},
{id: "trend", title: "大家都在看", functionName: "loadList", type: "video", cacheDuration: 1800, params: [
{name: "kind", title: "分类", type: "constant", value: "trend"},
{name: "page", title: "页码", type: "page"}
]},
{id: "movie", title: "电影", functionName: "loadList", type: "video", cacheDuration: 1800, params: [
{name: "kind", title: "分类", type: "constant", value: "movie"},
{name: "page", title: "页码", type: "page"}
]},
{id: "short_drama", title: "短剧", functionName: "loadList", type: "video", cacheDuration: 1800, params: [
{name: "kind", title: "分类", type: "constant", value: "short_drama"},
{name: "page", title: "页码", type: "page"}
]},
{id: "variety", title: "综艺", functionName: "loadList", type: "video", cacheDuration: 1800, params: [
{name: "kind", title: "分类", type: "constant", value: "variety"},
{name: "page", title: "页码", type: "page"}
]},
{id: "documentary", title: "纪录片", functionName: "loadList", type: "video", cacheDuration: 1800, params: [
{name: "kind", title: "分类", type: "constant", value: "documentary"},
{name: "page", title: "页码", type: "page"}
]},
{id: "sports", title: "体育", functionName: "loadList", type: "video", cacheDuration: 1800, params: [
{name: "kind", title: "分类", type: "constant", value: "sports"},
{name: "page", title: "页码", type: "page"}
]},
{id: "loginStatus", title: "登录状态", functionName: "loadLoginStatus", type: "video", cacheDuration: 0, params: []},
        {id: "loadResource", title: "播放资源", functionName: "loadResource", type: "stream", cacheDuration: 300, params: [
{name: "link", title: "链接", type: "input"}
]}
],
globalActions: [
        {id: "checkLogin", title: "校验懂片帝登录", functionName: "checkLoginAction"}
    ],
    search: {
id: "search",
title: "搜索",
functionName: "search",
cacheDuration: 3600,
params: [
{name: "keyword", title: "关键词", type: "input"},
{name: "page", title: "页码", type: "page"}
]
}
};

// ===== 常量 =====
// 镜像清单：前三个为 TV 版已验证域名；其余为公开检索实证的编号镜像
// （dongpian1/2/9/13/17/26/27、ai.dongpian20，2026-12-24 检索）。
// 启动并行测速全部镜像，选当前网络（广东直连）可达且最快者，缓存 24 小时。
var HOSTS = [
"https://dongpian10.com", "https://dongpiandi.ai", "https://dongpian6.com",
"https://dongpian1.com", "https://dongpian2.com", "https://dongpian9.com",
"https://dongpian13.com", "https://dongpian17.com", "https://ai.dongpian20.com",
"https://dongpian26.com", "https://dongpian27.com"
];
var UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
var PAGE_LIMIT = 40;
var EP_PAGE = 120;
var MAX_LINES = 12;
var KIND_LABEL = {
movie: "电影", series: "电视剧", short_drama: "短剧", anime: "动漫",
variety: "综艺", documentary: "纪录片", sports: "体育"
};
var HOME_KINDS = {series: 1, movie: 1, anime: 1, documentary: 1, variety: 1};

// ===== 工具 =====
function num(v) { var n = Number(v); return isFinite(n)? n: 0;}
function str(v) { return v == null? "": String(v);}
function arr(v) { return Array.isArray(v)? v: [];}
function qs(params) {
var parts = [];
for (var k in params) {
if (!Object.prototype.hasOwnProperty.call(params, k)) continue;
var v = params[k];
if (v === undefined || v === null || v === "") continue;
parts.push(encodeURIComponent(k) + "=" + encodeURIComponent(String(v)));
}
return parts.join("&");
}
function randomHex(n) {
var s = "";
while (s.length < n * 2) s += Math.floor(Math.random() * 0x100000000).toString(16);
return s.slice(0, n * 2);
}
function fingerprint(s) {
var h = 5381;
s = str(s);
for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
return h.toString(36);
}
function normTitle(s) {
return str(s).toLowerCase()
.replace(/[\s\-_:：·・~～!！?？,，。.'’"“”()（）\[\]]/g, "")
.replace(/第[一二三四五六七八九十\d]+[季部期]/g, "")
.replace(/(年番|剧场版|劇場版|动态漫|真人版)$/, "");
}
function shanghaiToday() {
var d = new Date(Date.now() + 8 * 3600 * 1000);
return {
iso: d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") +
"-" + String(d.getUTCDate()).padStart(2, "0"),
weekday: d.getUTCDay()
};
}
function dateKeyOf(v) {
if (v === undefined || v === null || v === "") return "";
var m = str(v).trim().match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
if (m) return m[1] + "-" + m[2].padStart(2, "0") + "-" + m[3].padStart(2, "0");
return "";
}

// ===== 纯 JS SHA-256 / HMAC-SHA256（Rex 无 WebCrypto）=====
var SHA_K = [
0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
];
function utf8Bytes(s) {
s = String(s == null? "": s);
var out = [];
for (var i = 0; i < s.length; i++) {
var c = s.charCodeAt(i);
if (c < 0x80) out.push(c);
else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
var c2 = s.charCodeAt(++i);
var cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
} else out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
}
return out;
}
function bytesToHex(bytes) {
var s = "";
for (var i = 0; i < bytes.length; i++) s += (bytes[i] < 16? "0": "") + bytes[i].toString(16);
return s;
}
function sha256Bytes(bytes) {
var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
var msg = bytes.slice();
var bitLen = msg.length * 8;
msg.push(0x80);
while (msg.length % 64!== 56) msg.push(0);
msg.push(0, 0, 0, 0, (bitLen >>> 24) & 0xff, (bitLen >>> 16) & 0xff, (bitLen >>> 8) & 0xff, bitLen & 0xff);
var w = new Array(64);
function rotr(x, n) { return (x >>> n) | (x << (32 - n));}
for (var off = 0; off < msg.length; off += 64) {
for (var i = 0; i < 16; i++) {
var j = off + i * 4;
w[i] = ((msg[j] << 24) | (msg[j + 1] << 16) | (msg[j + 2] << 8) | msg[j + 3]) >>> 0;
}
for (i = 16; i < 64; i++) {
var s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
var s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
}
var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
for (i = 0; i < 64; i++) {
var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
var ch = (e & f) ^ (~e & g);
var t1 = (h + S1 + ch + SHA_K[i] + w[i]) >>> 0;
var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
var maj = (a & b) ^ (a & c) ^ (b & c);
var t2 = (S0 + maj) >>> 0;
h = g; g = f; f = e; e = (d + t1) >>> 0;
d = c; c = b; b = a; a = (t1 + t2) >>> 0;
}
H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0; H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0; H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h) >>> 0;
}
var out = new Array(32);
for (i = 0; i < 8; i++) {
out[i * 4] = (H[i] >>> 24) & 0xff;
out[i * 4 + 1] = (H[i] >>> 16) & 0xff;
out[i * 4 + 2] = (H[i] >>> 8) & 0xff;
out[i * 4 + 3] = H[i] & 0xff;
}
return out;
}
function hmacSha256Hex(key, msg) {
var k = utf8Bytes(key);
if (k.length > 64) k = sha256Bytes(k);
while (k.length < 64) k.push(0);
var ipad = [], opad = [];
for (var i = 0; i < 64; i++) { ipad.push(k[i] ^ 0x36); opad.push(k[i] ^ 0x5c);}
return bytesToHex(sha256Bytes(opad.concat(sha256Bytes(ipad.concat(utf8Bytes(msg))))));
}

// ===== 状态与缓存（storage 持久化，跨调用复用）=====
var S = {host: "", key: "", cookie: "", authToken: "", params: {}};
function storeGet(k) { try { return Widget.storage.get(k); } catch (e) { return null; } }
function storeSet(k, v) { try { Widget.storage.set(k, v); } catch (e) {} }
function cacheGet(k, ttlMs) {
    var v = storeGet(k);
    if (v && typeof v === "object" && v.at && Date.now() - v.at < ttlMs) return v.data;
    return null;
}
function cacheSet(k, data) { storeSet(k, {at: Date.now(), data: data}); }
function accountOf(p) { return str((p || S.params).account).trim(); }
function passwordOf(p) { return str((p || S.params).password); }
function normalizeCookie(v) {
    var c = str(v).trim();
    if (!c) return "";
    return c.indexOf("=") >= 0 ? c : "ai_movie_session=" + c;
}
function loggedIn() { return !!(S.cookie || S.authToken); }
function sessionCacheKey(p) {
    return "session:" + fingerprint(accountOf(p) + "#" + passwordOf(p) + "#" + str((p || S.params).cookie));
}
function applyParams(params) {
    S.params = params || {};
    var manual = normalizeCookie(S.params.cookie);
    if (manual) { S.cookie = manual; return; }
    if (!S.cookie) {
        var cached = cacheGet(sessionCacheKey(), 7 * 24 * 3600 * 1000);
        if (cached && cached.cookie) S.cookie = cached.cookie;
        if (cached && cached.authToken) S.authToken = cached.authToken;
    }
}

// ===== 网络层（Widget.http）=====
function baseHeaders() {
    var h = {
        "User-Agent": UA,
        "Accept": "application/json, text/html;q=0.9, */*;q=0.8",
        "Accept-Language": "zh-CN,zh;q=0.9",
        "Referer": S.host + "/",
        "Origin": S.host
    };
    if (S.cookie) h.Cookie = S.cookie;
    if (S.authToken) h.Authorization = "Bearer " + S.authToken;
    return h;
}
function captureSetCookie(headers) {
    if (!headers) return;
    for (var k in headers) {
        if (String(k).toLowerCase() === "set-cookie") {
            var v = Array.isArray(headers[k]) ? headers[k].join("; ") : str(headers[k]);
            var m = v.match(/ai_movie_session=[^;]+/);
            if (m) S.cookie = m[0];
        }
    }
}
async function httpReq(url, options) {
    options = options || {};
    var req = {
        url: url,
        method: options.method || "GET",
        headers: options.headers || baseHeaders(),
        timeout: options.timeout || 12
    };
    // Rex Widget.http.request 请求体字段是 data（见官方 shim post 实现），
    // 传 body 会被宿主忽略发空请求体，登录/游客双双 HTTP 400（v1.0.1 真机故障）。
    if (options.body !== undefined && options.body !== null) req.data = options.body;
    if (options.decodable === false) req.decodable = false;
    var r = await Widget.http.request(req);
    captureSetCookie(r && r.headers);
    return r;
}
async function getText(url, timeout) {
    var r = await httpReq(url, {timeout: timeout || 10, decodable: false});
    return typeof r.data === "string" ? r.data : str(r.data);
}

// 镜像并行测速：全部镜像同时轻量探测首页（3 秒超时），校验是懂片帝站点
// （含 /assets/ bundle 或站名）后按耗时排序，选最快为主域名并缓存排名
// 24 小时；有缓存直接用最快者不测速、不拖首屏，失败按排名切次快。
async function probeHost(host) {
    var t0 = Date.now();
    try {
        var html = await getText(host + "/", 3);
        var ms = Date.now() - t0;
        if (html && (html.indexOf("/assets/") >= 0 || html.indexOf("懂片帝") >= 0)) {
            return {host: host, ms: ms, html: html};
        }
    } catch (e) { /* 不可达/超时 */ }
    return null;
}
async function pickHost(force) {
    if (!force) {
        var ranking = cacheGet("hostRanking", 24 * 3600 * 1000);
        if (ranking && ranking.length && HOSTS.indexOf(ranking[0].host) >= 0) {
            S.host = ranking[0].host;
            return S.host;
        }
        if (S.host && cacheGet("host", 24 * 3600 * 1000)) return S.host;
    }
    var results = await Promise.all(HOSTS.map(probeHost));
    var ok = results.filter(Boolean).sort(function (a, b) { return a.ms - b.ms; });
    if (ok.length) {
        S.host = ok[0].host;
        cacheSet("hostRanking", ok.map(function (r) { return {host: r.host, ms: r.ms}; }));
        cacheSet("html:" + S.host, ok[0].html);
    } else {
        S.host = HOSTS[0];
    }
    cacheSet("host", S.host);
    return S.host;
}
function rotateHost() {
    var ranking = cacheGet("hostRanking", 24 * 3600 * 1000) || [];
    var order = ranking.map(function (r) { return r.host; });
    HOSTS.forEach(function (h) { if (order.indexOf(h) < 0) order.push(h); });
    var i = order.indexOf(S.host);
    S.host = order[(i + 1) % order.length];
    S.key = "";
    cacheSet("host", S.host);
    return S.host;
}
function hostRankingText() {
    var ranking = cacheGet("hostRanking", 24 * 3600 * 1000) || [];
    if (!ranking.length) return S.host ? "当前域名 " + S.host.replace("https://", "") : "";
    return "域名测速：" + ranking.slice(0, 3).map(function (r) {
        return r.host.replace("https://", "") + " " + r.ms + "ms";
    }).join(" · ");
}

// 签名密钥：运行时从站点 bundle 提取，storage 缓存 7 天，不落源码。
function pickBundles(html) {
    var urls = [];
    var re = /(?:href|src)\s*=\s*["']([^"']*\/assets\/[A-Za-z0-9._\-\/]+\.js)["']/g;
    var m;
    while ((m = re.exec(html)) !== null) {
        var u = m[1];
        if (u.indexOf("//") === 0) u = "https:" + u;
        else if (u.charAt(0) === "/") u = S.host + u;
        if (urls.indexOf(u) < 0) urls.push(u);
    }
    urls.sort(function (a, b) {
        function rank(x) {
            if (/movie-card-runtime/i.test(x)) return 0;
            if (/runtime/i.test(x)) return 1;
            if (/\/main-/i.test(x)) return 2;
            return 3;
        }
        return rank(a) - rank(b);
    });
    return urls.slice(0, 6);
}
async function ensureKey(force) {
    await pickHost(false);
    if (!force) {
        if (S.key) return S.key;
        var cached = cacheGet("key:" + S.host, 7 * 24 * 3600 * 1000);
        if (cached) { S.key = cached; return S.key; }
    }
    var html = cacheGet("html:" + S.host, 3600 * 1000) || await getText(S.host + "/", 8);
    var urls = pickBundles(html);
    if (!urls.length) throw new Error("首页未找到 /assets/*.js，站点可能改版 @ " + S.host);
    // 并行抓 bundle 找密钥（速度优先），任一命中即用
    var found = await Promise.all(urls.map(async function (u) {
        try {
            var js = await getText(u, 10);
            var m = js.match(/"([0-9a-f]{64})"\.trim\(\)/) || js.match(/"([0-9a-f]{64})"/);
            return m && m[1] ? m[1] : "";
        } catch (e) { return ""; }
    }));
    for (var i = 0; i < found.length; i++) {
        if (found[i]) {
            S.key = found[i];
            cacheSet("key:" + S.host, S.key);
            return S.key;
        }
    }
    throw new Error("未能从 bundle 提取签名密钥 @ " + S.host);
}
function signHeaders(method, pathWithQuery, key) {
    var ts = String(Date.now());
    var nonce = randomHex(16);
    var canon = method.toUpperCase() + "\n" + pathWithQuery + "\n" + ts + "\n" + nonce;
    var h = baseHeaders();
    h["x-ai-movie-timestamp"] = ts;
    h["x-ai-movie-nonce"] = nonce;
    h["x-ai-movie-signature"] = hmacSha256Hex(key, canon);
    return h;
}
function httpCodeOf(err) {
    var m = str(err && err.message).match(/HTTP\s+(\d{3})/);
    return m ? num(m[1]) : 0;
}
async function apiOnce(method, pathWithQuery, body, retried, timeout) {
    var key = await ensureKey(false);
    var headers = signHeaders(method, pathWithQuery, key);
    var options = {method: method, headers: headers, timeout: timeout || 12};
    if (method === "POST") {
        headers["Content-Type"] = "application/json";
        options.body = body || {};
    }
    var r;
    try {
        r = await httpReq(S.host + pathWithQuery, options);
    } catch (err) {
        var code = httpCodeOf(err);
        if (code === 401 && !retried) {
            // 会话失效或签名密钥轮换：先重建会话重试，仍失败再换密钥重试
            var rebuilt = false;
            try { rebuilt = await ensureSession(true); } catch (e) {}
            if (rebuilt) {
                try { return await apiOnce(method, pathWithQuery, body, true, timeout); }
                catch (e2) { if (httpCodeOf(e2) !== 401) throw e2; }
            }
            await ensureKey(true);
            return apiOnce(method, pathWithQuery, body, true, timeout);
        }
        throw err;
    }
    var data = r.data;
    if (typeof data === "string") {
        try { data = JSON.parse(data); } catch (e) { throw new Error("响应不是 JSON @ " + pathWithQuery); }
    }
    if (!data || typeof data !== "object") throw new Error("空响应 @ " + pathWithQuery);
    return data;
}
async function api(method, pathWithQuery, body, timeout) {
    var lastErr = null;
    for (var i = 0; i < Math.min(4, HOSTS.length); i++) {
        try {
            return await apiOnce(method, pathWithQuery, body, false, timeout);
        } catch (err) {
            lastErr = err;
            var code = httpCodeOf(err);
            // 业务 4xx（除 403）换域名没用；网络/403/5xx 切域名
            if ((code >= 400 && code < 500 && code !== 403) || i === Math.min(4, HOSTS.length) - 1) throw err;
            rotateHost();
        }
    }
    throw lastErr;
}
function apiGet(path) { return api("GET", path, null); }
function apiPost(path, body, timeout) { return api("POST", path, body || {}, timeout); }

// ===== 会话：账号登录 → 游客降级；登录状态可校验、失败可见 =====
function captureSessionToken(j) {
    if (!j || typeof j !== "object") return "";
    var tok = str(j.session_token || j.sessionToken || j.token || j.access_token ||
                  j.session || j.ai_movie_session || j.cookie);
    if (!tok) {
        var subs = [j.data, j.user, j.session_info, j.result];
        for (var i = 0; i < subs.length; i++) {
            tok = captureSessionToken(subs[i]);
            if (tok) break;
        }
    }
    if (tok) {
        var m = tok.match(/ai_movie_session=([^;\s]+)/);
        S.cookie = "ai_movie_session=" + (m ? m[1] : tok.trim());
    }
    return tok;
}
async function sessionPost(path, body) {
    var lastErr = null;
    for (var attempt = 0; attempt < Math.min(4, HOSTS.length); attempt++) {
        try { return await sessionPostOnce(path, body); }
        catch (err) { lastErr = err; if (attempt < Math.min(4, HOSTS.length) - 1) rotateHost(); }
    }
    throw lastErr;
}
async function sessionPostOnce(path, body) {
    var key = await ensureKey(false);
    var headers = signHeaders("POST", path, key);
    headers["Content-Type"] = "application/json";
    var r = await httpReq(S.host + path, {method: "POST", headers: headers, body: body, timeout: 8});
    var j = r.data;
    if (typeof j === "string") { try { j = JSON.parse(j); } catch (e) { j = null; } }
    if (j && (j.error || /^(4|5)\d\d$/.test(str(j.statusCode || j.code)))) {
        var msg = str((j.error && j.error.message) || j.message || j.error);
        throw new Error(msg || "接口返回错误");
    }
    captureSessionToken(j);
    return j;
}
// 真实登录校验：返回 {ok, mode: account|guest|manual|none, message}
// 不静默：失败原因写入 storage 供「登录状态」入口展示。
async function checkLogin(force) {
    applyParams(S.params);
    var manual = normalizeCookie(S.params.cookie);
    if (manual) {
        S.cookie = manual;
        return saveLoginStatus({ok: true, mode: "manual", message: "已使用手动 Cookie 会话"});
    }
    var account = accountOf(), password = passwordOf();
    if (account && password) {
        if (!force && loggedIn()) {
            return saveLoginStatus({ok: true, mode: "account", message: "已登录账号 " + maskAccount(account) + "（缓存会话）"});
        }
        S.cookie = ""; S.authToken = "";
        try {
            await sessionPost("/v1/users/password/login", {account: account, password: password});
            if (loggedIn()) {
                cacheSet(sessionCacheKey(), {cookie: S.cookie, authToken: S.authToken});
                return saveLoginStatus({ok: true, mode: "account", message: "已登录账号 " + maskAccount(account)});
            }
            return saveLoginStatus({ok: false, mode: "none",
                message: "登录接口返回成功但未拿到会话（Set-Cookie/token 均缺失），已降级游客"});
        } catch (err) {
            var why = str(err && err.message) || "未知错误";
            var guest = await tryGuest();
            return saveLoginStatus({ok: false, mode: guest ? "guest" : "none",
                message: "账号登录失败：" + why + (guest ? "；已降级游客会话（官方线路按游客配额）" : "；游客会话也失败")});
        }
    }
    if (loggedIn() && !force) {
        return saveLoginStatus({ok: true, mode: "guest", message: "未填账号，当前为游客会话（缓存）"});
    }
    var okGuest = await tryGuest();
    return saveLoginStatus({ok: okGuest, mode: okGuest ? "guest" : "none",
        message: okGuest ? "未填账号，已建立游客会话（官方线路按游客配额）" : "游客会话建立失败，官方线路可能无法换票"});
}
function maskAccount(a) {
    a = str(a);
    if (a.length <= 4) return a;
    return a.slice(0, 2) + "***" + a.slice(-2);
}
function saveLoginStatus(st) {
    st.at = Date.now();
    storeSet("loginStatus", st);
    return st;
}
async function tryGuest() {
    var anonId = storeGet("anonId");
    if (!anonId) { anonId = "web_" + randomHex(16); storeSet("anonId", anonId); }
    try {
        await sessionPost("/v1/users/anonymous", {anonymous_id: anonId});
        if (loggedIn()) cacheSet(sessionCacheKey(), {cookie: S.cookie, authToken: S.authToken});
        return true; // 2xx 即服务端已种会话
    } catch (e) { return false; }
}
async function ensureSession(force) {
    applyParams(S.params);
    if (loggedIn() && !force) return true;
    var st = await checkLogin(force);
    return st.ok || st.mode === "guest" || loggedIn();
}

// ===== 卡片映射 =====
function cardText(c) {
    var parts = [];
    var fields = [c.content_kind, c.kind, c.type, c.category, c.content_type, c.media_type,
        c.type_name, c.category_name, c.area, c.region, c.country, c.origin_country, c.language];
    for (var i = 0; i < fields.length; i++) if (fields[i]) parts.push(str(fields[i]));
    var lists = [c.genres, c.genre, c.tags, c.labels, c.categories];
    for (var j = 0; j < lists.length; j++) {
        var v = lists[j];
        if (Array.isArray(v)) {
            for (var k = 0; k < v.length; k++) {
                var it = v[k];
                parts.push(typeof it === "object" && it ? str(it.name || it.label || it.title) : str(it));
            }
        } else if (v) parts.push(str(v));
    }
    return parts.join(" ").toLowerCase();
}
function cardKind(c) {
    var t = cardText(c);
    if (!t) return "unknown";
    if (/short_drama|short drama|微短剧|短剧|动态漫|动态漫画|dynamic_comic|motion_comic|motion comic|sports|体育/.test(t)) return "exclude";
    if (/documentary|纪录片|紀錄片/.test(t)) return "documentary";
    if (/variety|综艺|綜藝|真人秀/.test(t)) return "variety";
    if (/anime|animation|动漫|動漫|动画|動畫|国漫|日漫|番剧|番劇/.test(t)) {
        if (/国漫|国产动漫|中国动漫|日漫|日本动漫/.test(t)) return "anime";
        var area = str(c.area || c.region || c.country || c.origin_country);
        if (area && !/中国|大陆|国产|日本|内地|香港|台湾/.test(area)) return "exclude";
        return "anime";
    }
    if (/movie|film|电影|電影|影片/.test(t)) return "movie";
    if (/series|tv_drama|电视剧|電視劇|剧集|劇集|连续剧/.test(t)) return "series";
    return "unknown";
}
function ratingNum(c) {
    var fields = [c.rating, c.score, c.douban_rating, c.douban_score, c.vote_average,
        c.rating_score, c.imdb_rating, c.rate, c.rating_value];
    for (var i = 0; i < fields.length; i++) {
        var v = fields[i];
        if (v === undefined || v === null || v === "") continue;
        var n = typeof v === "number" ? v : parseFloat(str(v));
        if (!isFinite(n) || n <= 0) continue;
        if (n > 10 && n <= 100) n = n / 10;
        if (n > 10) continue;
        return Math.round(n * 10) / 10;
    }
    return 0;
}
function epLabel(c) {
    return str(c.latest_episode_label || c.episode_progress_text || c.remarks).trim();
}
// 列表/搜索条目：url 型直出（速度优先，不做 TMDB 富集），link 带站点 id。
// 副标题按定版近似：年份 · 类型（无真实首播月不编造年月）；评分走 rating
// 字段（右上角标），集数文案走 durationText（右下角标）。
function toItem(c, kindHint) {
    if (!c || !c.id) return null;
    var title = str(c.title || c.normalized_title).trim();
    if (!title) return null;
    var kind = cardKind(c);
    var kindLabel = KIND_LABEL[str(c.content_kind)] || KIND_LABEL[kind] || KIND_LABEL[kindHint] || "";
    var year = num(c.year);
    var rating = ratingNum(c);
    var label = epLabel(c);
    var item = {
        id: "dpd:" + str(c.id),
        type: "url",
        link: "dpd:" + str(c.id),
        title: title,
        mediaType: kind === "movie" || kindHint === "movie" ? "movie" : "tv",
        posterPath: str(c.poster_url || c.carousel_url || c.backdrop_url),
        backdropPath: str(c.backdrop_url || c.carousel_url || c.poster_url),
        subtitle: [year ? String(year) : "", kindLabel].filter(Boolean).join(" · "),
        genreTitle: kindLabel,
        description: label
    };
    if (rating > 0) item.rating = rating;
    if (label && kind !== "movie") item.durationText = label;
    if (year) item.releaseDate = year + "-01-01";
    // 标题→站点 id 映射缓存，loadResource 收到 TMDB 上下文时免搜索
    storeSet("map:" + normTitle(title), {id: str(c.id), title: title, year: year, at: Date.now()});
    return item;
}
function toItems(cards, kindHint) {
    var out = [], seen = {};
    for (var i = 0; i < cards.length; i++) {
        var it = toItem(cards[i], kindHint);
        if (!it || seen[it.id]) continue;
        seen[it.id] = 1;
        out.push(it);
    }
    return out;
}

// ===== 追剧日历（多日倒序去重，照搬 TV 版口径）=====
function calendarCard(item, groupKind) {
    if (!item || typeof item !== "object") return null;
    var id = str(item.id) || str(item.variant_id);
    if (!id || !str(item.title)) return null;
    var c = {};
    for (var k in item) if (Object.prototype.hasOwnProperty.call(item, k)) c[k] = item[k];
    c.id = id;
    if (!c.content_kind && groupKind) c.content_kind = groupKind;
    if (!c.remarks && item.latest_episode_label) c.remarks = str(item.latest_episode_label);
    return c;
}
function watchCalendarEntries(j, today) {
    if (!j || !Array.isArray(j.days)) return null;
    var kindOrder = [];
    arr(j.categories).forEach(function (cat) {
        var key = str(cat && cat.key);
        if (key && key !== "all" && kindOrder.indexOf(key) < 0) kindOrder.push(key);
    });
    var days = [];
    j.days.forEach(function (day, idx) {
        var iso = day && dateKeyOf(day.date);
        if (!iso || iso > today.iso) return;
        days.push({day: day, iso: iso, idx: idx});
    });
    days.sort(function (a, b) { return a.iso < b.iso ? 1 : a.iso > b.iso ? -1 : a.idx - b.idx; });
    var out = [], seen = {};
    days.forEach(function (d) {
        var groups = d.day.groups || {};
        var keys = kindOrder.filter(function (k) { return groups[k]; });
        Object.keys(groups).forEach(function (k) { if (keys.indexOf(k) < 0) keys.push(k); });
        keys.forEach(function (kind) {
            var g = groups[kind] || {};
            arr(g.preview).forEach(function (item) {
                var card = calendarCard(item, kind);
                if (!card || seen[card.id]) return;
                seen[card.id] = 1;
                out.push({card: card, dateKey: d.iso, groupKind: kind, moreUrl: str(g.more_url)});
            });
        });
    });
    return out;
}
// more_url 并行扩条（TV 版串行是桥接限制，Rex 可并行）：当日各组 + 往前白名单组
async function expandCalendarMore(entries, today) {
    var bucketSeq = [], buckets = {}, moreByBucket = {};
    entries.forEach(function (x) {
        var k = (x.dateKey || "") + "|" + (x.groupKind || "");
        if (!buckets[k]) { buckets[k] = []; bucketSeq.push(k); }
        buckets[k].push(x);
        if (x.moreUrl && !moreByBucket[k]) moreByBucket[k] = x.moreUrl;
    });
    var jobs = [];
    bucketSeq.forEach(function (key) {
        var url = moreByBucket[key];
        if (!url || !/^\/v1\//.test(url)) return;
        var first = buckets[key][0] || {};
        var bucketDate = first.dateKey || today.iso;
        var kind = first.groupKind || "";
        if (bucketDate !== today.iso && kind && !HOME_KINDS[kind]) return;
        jobs.push((async function () {
            try {
                var more = watchCalendarEntries(await apiGet(url), today) || [];
                more = more.filter(function (x) {
                    return x.dateKey === bucketDate && (!x.groupKind || x.groupKind === kind);
                });
                if (more.length > buckets[key].length) buckets[key] = more;
            } catch (e) { /* 扩条失败保留 preview */ }
        })());
    });
    await Promise.all(jobs);
    var out = [], seen = {};
    bucketSeq.forEach(function (k) {
        buckets[k].forEach(function (x) {
            var id = str(x.card.id);
            if (seen[id]) return;
            seen[id] = 1;
            out.push(x);
        });
    });
    return out.length ? out : entries;
}
async function fetchCalendar() {
    var today = shanghaiToday();
    var cached = cacheGet("calendar:" + today.iso, 30 * 60 * 1000);
    if (cached) return cached;
    try {
        var entries = watchCalendarEntries(await apiGet("/v1/watch-calendar"), today);
        if (entries && entries.length) {
            entries = await expandCalendarMore(entries, today);
            cacheSet("calendar:" + today.iso, entries);
            return entries;
        }
    } catch (e) { /* 日历失败走目录兜底 */ }
    return null;
}
function homeEntriesFrom(entries) {
    var anyKnown = false;
    entries.forEach(function (x) {
        x.kind = cardKind(x.card);
        if (x.kind !== "unknown") anyKnown = true;
    });
    return entries.filter(function (x) {
        return HOME_KINDS[x.kind] || (!anyKnown && x.kind === "unknown");
    });
}
async function homeFallback() {
    var pages = await Promise.all([1, 2].map(async function (page) {
        try {
            var j = await apiGet("/v1/browse/catalog?" + qs({
                intent: "latest_catalog", page: String(page), limit: "60"}));
            return arr(j.cards);
        } catch (e) { return []; }
    }));
    var cards = pages[0].concat(pages[1]);
    var anyKnown = cards.some(function (c) { return cardKind(c) !== "unknown"; });
    var out = [], seen = {};
    for (var i = 0; i < cards.length && out.length < 100; i++) {
        var kind = cardKind(cards[i]);
        if (!HOME_KINDS[kind] && (anyKnown || kind !== "unknown")) continue;
        var it = toItem(cards[i]);
        if (!it || seen[it.id]) continue;
        seen[it.id] = 1;
        out.push(it);
    }
    return out;
}

// ===== 入口：首页 / 分类 / 搜索 / 登录状态 =====
async function loadHome(params) {
    applyParams(params);
    var page = num(params && params.page) || 1;
    if (page > 1) return [];
    var entries = await fetchCalendar();
    var items = entries ? toItems(homeEntriesFrom(entries).map(function (x) { return x.card; })).slice(0, 100) : [];
    if (!items.length) items = await homeFallback();
    if (!items.length) throw new Error("首页无可用内容（追剧日历与最新目录均为空）");
    return items;
}
function categoryMatch(c, tid) {
    if (str(c.content_kind) === tid) return true;
    var t = cardText(c);
    if (tid === "short_drama") return /short_drama|微短剧|短剧/.test(t);
    if (tid === "sports") return /sports|体育/.test(t);
    return cardKind(c) === tid;
}
async function loadList(params) {
    applyParams(params);
    var tid = str(params && params.kind) || "series";
    var page = num(params && params.page) || 1;
    var q = {page: String(page), limit: String(PAGE_LIMIT)};
    if (tid === "trend") {
        q.sort = "trending";
        q.window = "day";
    } else {
        q.kind = tid;
        q.intent = "latest_catalog";
    }
    // 目录与日历并行（第一页分类按日历多日倒序置前，与 TV 版同口径）
    var both = await Promise.all([
        apiGet("/v1/browse/catalog?" + qs(q)),
        tid !== "trend" && page === 1 ? fetchCalendar() : Promise.resolve(null)
    ]);
    var cards = arr(both[0].cards);
    var cal = both[1];
    if (cal && cal.length) {
        var front = [], frontSeen = {};
        cal.forEach(function (x) {
            if (categoryMatch(x.card, tid) && !frontSeen[str(x.card.id)]) {
                frontSeen[str(x.card.id)] = 1;
                front.push(x.card);
            }
        });
        cards = front.concat(cards.filter(function (c) { return !frontSeen[str(c.id)]; }));
    }
    var items = toItems(cards, tid);
    if (!items.length && page === 1) {
        var st = arr(both[0].source_statuses);
        for (var i = 0; i < st.length; i++) {
            if (str(st[i].status) === "failed") throw new Error("数据源失败：" + str(st[i].message));
        }
    }
    return items;
}
async function search(params) {
    applyParams(params);
    var word = str(params && params.keyword).trim();
    var page = num(params && params.page) || 1;
    if (!word) return [];
    var j = await apiGet("/v1/browse/catalog?" + qs({
        q: word, page: String(page), limit: String(PAGE_LIMIT), intent: "catalog_search"}));
    var items = toItems(arr(j.cards));
    // 精确命中置前
    var nw = normTitle(word);
    items.sort(function (a, b) {
        var ea = normTitle(a.title) === nw ? 0 : 1;
        var eb = normTitle(b.title) === nw ? 0 : 1;
        return ea - eb;
    });
    return items;
}
// 登录状态入口：在模块里点「登录状态」即可看到校验结果（强制真实校验）
async function loadLoginStatus(params) {
    applyParams(params);
    var st;
    try {
        st = await checkLogin(true);
    } catch (err) {
        st = {ok: false, mode: "none", message: "校验异常：" + str(err && err.message)};
    }
    var icon = st.ok && st.mode === "account" ? "✅ 已登录"
        : st.mode === "manual" ? "✅ 手动 Cookie"
        : st.mode === "guest" ? "⚠️ 游客会话" : "❌ 未登录";
    return [{
        id: "dpd:login-status",
        type: "url",
        link: "dpd:login-status",
        title: icon + " · " + st.message,
        subtitle: hostRankingText() || "账号密码在模块设置里填写；改完回来点这里重新校验",
        description: st.message,
        mediaType: "tv"
    }];
}
async function checkLoginAction(params) {
    applyParams(params);
    var st = await checkLogin(true);
    var text = (st.ok && st.mode === "account" ? "✅ " : st.mode === "guest" ? "⚠️ " : "❌ ") + st.message;
    if (typeof Widget !== "undefined" && Widget.alert) {
        try { await Widget.alert({title: "懂片帝登录状态", message: text, confirmText: "好"}); } catch (e) {}
    }
    return {message: text, refresh: true};
}

// ===== 详情 =====
function epList(j) {
    var out = [], seen = {};
    arr(j.episodes).forEach(function (e) {
        var tok = str(e.token);
        if (!tok || seen[tok]) return;
        seen[tok] = 1;
        out.push({
            name: str(e.title) || ("第" + num(e.number) + "集"),
            token: tok,
            number: num(e.number)
        });
    });
    return out;
}
async function fetchCatalog(vid) {
    var cached = cacheGet("catalog:" + vid, 10 * 60 * 1000);
    if (cached) return cached;
    var base = "/v1/catalog/" + encodeURIComponent(vid);
    var j = await apiGet(base + "?" + qs({episode_limit: String(EP_PAGE), episode_offset: "0"}));
    var eps = epList(j);
    var total = num(j.episode_count) || num(j.total_episode_count) || eps.length;
    var guard = 0;
    while (eps.length > 0 && eps.length < total && guard < 4) {
        guard++;
        var more = await apiGet(base + "/episodes?" + qs({limit: String(EP_PAGE), offset: String(eps.length)}));
        var batch = epList(more);
        if (!batch.length) break;
        var seen = {};
        eps.forEach(function (e) { seen[e.token] = 1; });
        var added = 0;
        batch.forEach(function (e) {
            if (seen[e.token]) return;
            seen[e.token] = 1;
            eps.push(e);
            added++;
        });
        if (!added) break;
    }
    var data = {meta: j, eps: eps};
    cacheSet("catalog:" + vid, data);
    return data;
}
async function loadDetail(link) {
    var m = str(link).match(/^dpd:(.+)$/);
    if (!m) return [];
    if (m[1] === "login-status") {
        var st = storeGet("loginStatus") || {message: "尚未校验，点「登录状态」入口校验"};
        return {
            id: "dpd:login-status", type: "url", link: link,
            title: "懂片帝登录状态", description: st.message, mediaType: "tv",
            episodeItems: []
        };
    }
    var vid = m[1];
    var data = await fetchCatalog(vid);
    var j = data.meta, eps = data.eps;
    if (!eps.length) throw new Error("详情没有剧集（token 为空）");
    var kind = cardKind(j);
    var rating = ratingNum(j);
    var genres = arr(j.genres).join(" ");
    // 分集倒序（最新集在前）；episode link 带 token，起播免拉目录
    var episodeItems = eps.slice().reverse().map(function (e, idx) {
        return {
            id: "dpd-ep:" + e.token,
            type: "url",
            link: "dpd-ep:" + e.token,
            title: e.name,
            episode: e.number || (eps.length - idx),
            mediaType: "tv"
        };
    });
    var item = {
        id: "dpd:" + vid,
        type: "url",
        link: link,
        title: str(j.title || j.normalized_title),
        mediaType: kind === "movie" ? "movie" : "tv",
        posterPath: str(j.poster_url || j.backdrop_url),
        backdropPath: str(j.backdrop_url || j.poster_url),
        description: str(j.description) + (genres ? "\n类型：" + genres : ""),
        genreTitle: KIND_LABEL[str(j.content_kind)] || genres,
        subtitle: [num(j.year) ? String(num(j.year)) : "", KIND_LABEL[str(j.content_kind)] || ""]
            .filter(Boolean).join(" · "),
        episodeItems: episodeItems
    };
    if (rating > 0) item.rating = rating;
    if (num(j.year)) item.releaseDate = num(j.year) + "-01-01";
    var peoples = [];
    arr(j.directors).forEach(function (n) { peoples.push({id: "d:" + n, title: str(n), role: "导演"}); });
    arr(j.actors).forEach(function (n) { peoples.push({id: "a:" + n, title: str(n), role: "演员"}); });
    if (peoples.length) item.peoples = peoples;
    return item;
}

// ===== 线路：只要官方和 4K =====
function lineText(l) {
    return [
        l.label, l.display_label, l.provider_id, l.provider_name, l.name,
        l.source, l.source_name, l.type, l.category, l.badge,
        Array.isArray(l.tags) ? l.tags.join(" ") : l.tags
    ].map(str).join(" ");
}
function isOfficialTicket(l) {
    return str(l.url_kind) === "resolve_ticket" || str(l.url).indexOf("resolve://") === 0;
}
function lineSource(l) {
    var t = lineText(l).toLowerCase();
    if (t.indexOf("专享") >= 0 || t.indexOf("exclusive") >= 0) return "exclusive";
    if (t.indexOf("官方") >= 0 || t.indexOf("official") >= 0 || isOfficialTicket(l)) return "official";
    return "";
}
function isOverseasLine(l) {
    var t = (lineText(l) + " " + str(l.region) + " " + str(l.area) + " " + str(l.line_region)).toLowerCase();
    return t.indexOf("海外") >= 0 || t.indexOf("overseas") >= 0 ||
           t.indexOf("foreign") >= 0 || /(^|[^a-z])global([^a-z]|$)/.test(t);
}
function lineBitrate(l) {
    var fields = [l.bitrate, l.bit_rate, l.bandwidth, l.rate_kbps, l.kbps, l.mbps, l.rate];
    for (var i = 0; i < fields.length; i++) {
        var n = num(fields[i]);
        if (n > 0) return n < 100 ? n * 1000 : n;
    }
    var t = (lineText(l) + " " + str(l.bitrate_label)).toLowerCase();
    var m = t.match(/([0-9]+(?:\.[0-9]+)?)\s*(mbps|m\s*码|码率\s*[:：]?\s*([0-9]+(?:\.[0-9]+)?)\s*m)/);
    if (m) return num(m[1] || m[3]) * 1000;
    m = t.match(/([0-9]+(?:\.[0-9]+)?)\s*kbps/);
    if (m) return num(m[1]);
    return 0;
}
function lineQuality(l) {
    var t = (lineText(l) + " " + [
        l.quality, l.quality_label, l.resolution, l.clarity, l.definition,
        l.height, l.video_height, l.width, l.video_width
    ].map(str).join(" ")).toLowerCase();
    var h = Math.max(num(l.height), num(l.video_height));
    if (h >= 2000) return 2160;
    if (h >= 1000) return 1080;
    if (h >= 700) return 720;
    if (h >= 400) return 480;
    if (/(^|[^0-9])2160\s*p?([^0-9]|$)/.test(t) || /(^|[^a-z0-9])4\s*k([^a-z0-9]|$)/.test(t) ||
        t.indexOf("uhd") >= 0 || t.indexOf("超高清") >= 0) return 2160;
    if (/(^|[^0-9])1080\s*p?([^0-9]|$)/.test(t) || t.indexOf("fhd") >= 0 ||
        t.indexOf("full hd") >= 0 || t.indexOf("fullhd") >= 0) return 1080;
    if (/(^|[^0-9])720\s*p?([^0-9]|$)/.test(t)) return 720;
    if (/(^|[^0-9])480\s*p?([^0-9]|$)/.test(t)) return 480;
    return 0;
}
// 层级（2026-12-24 用户口径：只要官方和4K）
// 0=官方任意清晰度 / 专享4K；1=专享其它清晰度（放宽）；2=采集等非海外（兜底）；9=海外永不放行
function lineTier(l) {
    if (isOverseasLine(l)) return 9;
    var src = lineSource(l), q = lineQuality(l);
    if (src === "official") return 0;
    if (src === "exclusive" && q >= 2160) return 0;
    if (src === "exclusive") return 1;
    return 2;
}
function lineRank(l) {
    var score = lineTier(l) * 10000000;
    score -= lineQuality(l) * 1000;                       // 4K 靠前
    score -= Math.min(lineBitrate(l), 50000) / 10;        // 同清晰度码率高靠前
    var src = lineSource(l);
    score += src === "official" ? 0 : src === "exclusive" ? 2 : 4;
    var kind = str(l.url_kind);
    if (kind === "m3u8") score += 0;
    else if (kind === "mp4") score += 5;
    else if (isOfficialTicket(l)) score += 25;            // 直链少一次换票，起播更快
    else score += 30;
    if (l.selected === true) score -= 0.5;
    return score;
}
function pickLines(lines) {
    var cand = lines.filter(function (l) { return str(l.url) && !isOverseasLine(l); });
    if (!cand.length) return [];
    var bestTier = 2;
    cand.forEach(function (l) { bestTier = Math.min(bestTier, lineTier(l)); });
    cand = cand.filter(function (l) { return lineTier(l) === bestTier; });
    cand.sort(function (a, b) { return lineRank(a) - lineRank(b); });
    return cand.slice(0, MAX_LINES);
}
function lineName(l) {
    var name = str(l.display_label || l.label || l.provider_name || l.provider_id).trim();
    var q = lineQuality(l);
    var qLabel = q >= 2160 ? "4K" : q >= 1080 ? "1080P" : q >= 720 ? "720P" : q >= 480 ? "480P" : "";
    var src = lineSource(l) === "official" ? "官方" : lineSource(l) === "exclusive" ? "专享" : "";
    var head = [qLabel, src].filter(Boolean).join("-");
    if (head && name.toLowerCase().indexOf(head.toLowerCase()) < 0) {
        name = head + (name ? " " + name : "");
    }
    return name || "懂片帝";
}
async function resolveTicket(ticket) {
    var cached = cacheGet("ticket:" + fingerprint(ticket), 10 * 60 * 1000);
    if (cached) return cached;
    var j = await apiPost("/v1/playback/resolve-line?" + qs({view: "compact"}), {ticket: ticket}, 6);
    var url = str(j.line && j.line.url);
    if (!url) throw new Error("resolve-line 返回空地址");
    cacheSet("ticket:" + fingerprint(ticket), url);
    return url;
}

// ===== 播放资源 =====
async function findCatalogIdByTitle(title, year) {
    var mapped = storeGet("map:" + normTitle(title));
    if (mapped && mapped.id) return mapped.id;
    var j = await apiGet("/v1/browse/catalog?" + qs({
        q: title, page: "1", limit: "20", intent: "catalog_search"}));
    var nt = normTitle(title), best = null, bestScore = 0;
    arr(j.cards).forEach(function (c, idx) {
        var score = 0;
        [c.title, c.normalized_title].forEach(function (n) {
            var nn = normTitle(n);
            if (!nn || !nt) return;
            if (nn === nt) score = Math.max(score, 100);
            else if (nn.indexOf(nt) === 0 || nt.indexOf(nn) === 0) score = Math.max(score, 60);
            else if (nn.indexOf(nt) >= 0 || nt.indexOf(nn) >= 0) score = Math.max(score, 30);
        });
        if (year && num(c.year) === num(year)) score += 10;
        score -= idx * 0.01;
        if (score > bestScore) { bestScore = score; best = c; }
    });
    if (best && bestScore >= 60) {
        storeSet("map:" + nt, {id: str(best.id), title: title, at: Date.now()});
        return str(best.id);
    }
    return "";
}
async function loadResource(params) {
    applyParams(params);
    params = params || {};
    var link = str(params.link);
    var token = "";
    var epMatch = link.match(/^dpd-ep:(.+)$/);
    var idMatch = link.match(/^dpd:(.+)$/);
    if (epMatch) {
        token = epMatch[1];
    } else {
        var vid = "";
        if (idMatch && idMatch[1] !== "login-status") vid = idMatch[1];
        else if (str(params.id).indexOf("dpd:") === 0) vid = str(params.id).slice(4);
        // 会话与目录/搜索并行，起播少等一轮
        var sessionJob = ensureSession(false).catch(function () { return false; });
        if (!vid) {
            var title = str(params.seriesName);
            if (!title) return [];
            vid = await findCatalogIdByTitle(title, num(str(params.airDate).slice(0, 4)));
            if (!vid) return [];
        }
        var data = await fetchCatalog(vid);
        var eps = data.eps;
        if (!eps.length) return [];
        var epNo = num(params.episode);
        var chosen = null;
        if (epNo > 0) {
            for (var i = 0; i < eps.length; i++) {
                if (eps[i].number === epNo) { chosen = eps[i]; break; }
            }
            if (!chosen && epNo <= eps.length) chosen = eps[epNo - 1];
        }
        if (!chosen) chosen = eps[eps.length - 1];
        token = chosen.token;
        await sessionJob;
    }
    if (!token) return [];
    if (epMatch) { try { await ensureSession(false); } catch (e) {} }
    var j = await apiGet("/v1/playback/resolve/" + encodeURIComponent(token));
    var lines = pickLines(arr(j.line_options));
    if (!lines.length) return [];
    // 票据线路并行换票，直链直接用；单条失败不拖垮其余
    var resolved = await Promise.all(lines.map(async function (l) {
        var url = str(l.url);
        try {
            if (url.indexOf("resolve://") === 0) {
                url = await resolveTicket(url.slice("resolve://".length).trim());
            }
        } catch (e) { return null; }
        if (!/^https?:\/\//i.test(url)) return null;
        var bitrate = lineBitrate(l);
        return {
            name: lineName(l),
            url: url,
            description: [lineQuality(l) >= 2160 ? "4K" : lineQuality(l) ? lineQuality(l) + "P" : "",
                bitrate ? (Math.round(bitrate / 100) / 10) + "Mbps" : "",
                lineSource(l) === "official" ? "官方" : lineSource(l) === "exclusive" ? "专享" : ""]
                .filter(Boolean).join(" · "),
            customHeaders: {"User-Agent": UA, "Referer": S.host + "/"},
            playerType: "app"
        };
    }));
    return resolved.filter(Boolean);
}
