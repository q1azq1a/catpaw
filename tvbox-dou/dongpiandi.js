// 懂片帝 · 影视TV(FongMi/TV) QuickJS 源
// 站点形态：React SPA + 同源 /v1 JSON API，请求需客户端 HMAC-SHA256 签名
// 数据链路：feed/browse → catalog(detail+episodes) → playback/resolve →(必要时) resolve-line
//
// 部署：与 tvbox.json 同目录，配置里写
//   {"key":"dongpiandi","name":"懂片帝","type":3,"api":"./dongpiandi.js",
//    "ext":{"hosts":["https://dongpian10.com","https://dongpiandi.ai","https://dongpian6.com"],
//           "username":"","password":"","cookie":"",
//           "pageSize":20,"maxLines":20,"officialLines":20,"preferQuality":"1080"}}
// 线路策略：line_options 全量收集，只优先官方/专享的 1080P/4K；
// 起播默认 1080P 先行（带宽约为 4K 的 1/3~1/4、首帧快，1080 不可达自动回退 4K），
// ext.preferQuality 填 "4k" 则 4K 先行。
// 无符合线路时才逐级放宽到官方/专享其它清晰度、再到全部可播线路，避免无源可播。
// 账号(手机/邮箱)/密码/手动Cookie 均选填、只留空占位由用户在订阅里填：
// 填 cookie 直接用登录态；只填账号密码则播放时尝试登录换 session；都不填匿名用采集线路。
// 多域名：首次顺序测速（桥接不支持并发、并发会互相取消），首选域名够快就不再测其余；
// 选定域名/签名密钥/登录态/票据解析结果在模块级缓存，跨集、跨实例复用，不重复测速登录。
//
// 说明：
//  * 不落任何密钥常量 —— 首次调用时从站点 bundle 里提取签名密钥，进程内缓存；
//    站点换域名/换构建自动跟随（也可用 ext.key 手工指定）。
//  * 只用注入的 net/http，不自建请求栈。
//  * 失败一律抛错或返回 msg，绝不返回「成功但空列表」。

var DEF_HOSTS = ["https://dongpian10.com", "https://dongpiandi.ai", "https://dongpian6.com"];
var DEF_HOST = DEF_HOSTS[0];
var UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
var PAGE_LIMIT = 20;   // 列表每页
var EP_PAGE = 120;     // 站点剧集接口单次上限（实测硬顶 120）
var MAX_LINES = 20;     // 筛选后最多保留/尝试几条（ext.maxLines；全量收集后再截断）
var OFFICIAL_LINES = 20; // 官方票据线路最多保留几条（ext.officialLines）

var HDR_TS = "x-ai-movie-timestamp";
var HDR_NONCE = "x-ai-movie-nonce";
var HDR_SIGN = "x-ai-movie-signature";

var KIND_LABEL = {
  movie: "电影", series: "电视剧", short_drama: "短剧", anime: "动漫",
  variety: "综艺", documentary: "纪录片", sports: "体育"
};

/* ───────────────────────── 纯 JS SHA-256 / HMAC-SHA256（QuickJS 无 WebCrypto） */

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

function utf8Bytes(str) {
  var s = String(str == null ? "" : str);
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
  for (var i = 0; i < bytes.length; i++) s += (bytes[i] < 16 ? "0" : "") + bytes[i].toString(16);
  return s;
}

function sha256Bytes(bytes) {
  var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  var msg = bytes.slice();
  var bitLen = msg.length * 8;
  msg.push(0x80);
  while (msg.length % 64 !== 56) msg.push(0);
  msg.push(0, 0, 0, 0, (bitLen >>> 24) & 0xff, (bitLen >>> 16) & 0xff, (bitLen >>> 8) & 0xff, bitLen & 0xff);

  var w = new Array(64);
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }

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
  var block = 64;
  var k = utf8Bytes(key);
  if (k.length > block) k = sha256Bytes(k);
  while (k.length < block) k.push(0);
  var ipad = [], opad = [];
  for (var i = 0; i < block; i++) { ipad.push(k[i] ^ 0x36); opad.push(k[i] ^ 0x5c); }
  return bytesToHex(sha256Bytes(opad.concat(sha256Bytes(ipad.concat(utf8Bytes(msg))))));
}

/* ───────────────────────────────── 工具 */

function num(v) {
  var n = Number(v);
  return isFinite(n) ? n : 0;
}

function str(v) {
  return v == null ? "" : String(v);
}

function arr(v) {
  return Array.isArray(v) ? v : [];
}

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
  while (s.length < n * 2) {
    s += Math.floor(Math.random() * 0x100000000).toString(16);
  }
  return s.slice(0, n * 2);
}

// 集数名里的分隔符要替换，避免污染播放串
function safeName(s) {
  return str(s).replace(/\$/g, "＄").replace(/#/g, "＃").replace(/\{/g, "｛").replace(/\}/g, "｝").trim();
}

// 返回类型兼容：多数分支（OK影视/看剧AI 这类 FongMi 内核分支）要求业务方法返回 **JSON 字符串**，
// 返回对象会 ClassCastException 并表现为「首页空白、分类为空」。默认给字符串，
// 只有 ext.json === false 时才返回对象（官方新版两者都吃）。
var RETURN_JSON = true;

/* ───────────────────────────────── 站点实现 */

// 模块级共享缓存：TVBox 可能每集新建 spider 实例，闭包内缓存会每集重测域名/重抓 bundle/重登录。
// 按 hosts+账号指纹分桶（密码只取内存哈希做键、不落盘不进日志），ext 变更自动换桶。
var SHARED = {};
function sharedFor(key) {
  if (!SHARED[key]) SHARED[key] = {
    host: "", hostPicked: false, confByHost: {}, htmlByHost: {},
    cookie: "", authToken: "", loginState: 0, loginAt: 0,
    presetCache: {}, durCache: {}, ticketCache: {}
  };
  return SHARED[key];
}
function fingerprint(str) {
  var h = 5381;
  for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function createSpider(site) {
  var hosts = DEF_HOSTS.slice();
  var host = DEF_HOST;
  var ext = {};
  var conf = null;
  var sh = sharedFor("default");

  function init(e) {
    if (!e) return;
    if (typeof e === "string") {
      try { ext = JSON.parse(e) || {}; } catch (err) { ext = {}; }
    } else if (typeof e === "object") {
      ext = e;
    }
    var hs = [];
    if (Array.isArray(ext.hosts)) hs = ext.hosts;
    else if (ext.host) hs = str(ext.host).split(/[,;\s]+/);
    hs = hs.map(function (h) { return str(h).trim().replace(/\/+$/, ""); })
           .filter(function (h) { return /^https?:\/\//i.test(h); });
    if (hs.length) { hosts = hs; host = hs[0]; }
    var acct = str(ext.username || ext.account).trim();
    sh = sharedFor(hosts.join("|") + "#" + acct + "#" + fingerprint(str(ext.password)) + "#" + fingerprint(str(ext.cookie)));
    if (sh.host && hosts.indexOf(sh.host) >= 0) host = sh.host;
    if (ext.cookie) sh.cookie = normalizeCookie(ext.cookie);
    if (num(ext.pageSize) > 0) PAGE_LIMIT = Math.min(60, num(ext.pageSize));
    if (num(ext.maxLines) > 0) MAX_LINES = Math.min(40, num(ext.maxLines));
    if (num(ext.officialLines) >= 0 && ext.officialLines !== undefined && ext.officialLines !== "")
      OFFICIAL_LINES = Math.min(40, num(ext.officialLines));
    if (ext.json === false) RETURN_JSON = false;
  }

  function normalizeCookie(v) {
    var c = str(v).trim();
    if (!c) return "";
    return c.indexOf("=") >= 0 ? c : "ai_movie_session=" + c;
  }
  function loggedIn() { return !!(sh.cookie || sh.authToken); }

  // 多域名测速：顺序探测（桥接并发会互相取消）。首选域名 ≤900ms 直接采用、不再测其余
  // （旧版 3 个域名首页全下载一遍才选）；慢/失败才继续测，选最快者。
  // 探测拿到的首页 HTML 存下给 ensureConf 复用，省一次首页抓取。结果模块级缓存，跨集只测一次。
  async function pickHost() {
    if (sh.hostPicked || hosts.length < 2) { sh.hostPicked = true; if (sh.host) host = sh.host; return host; }
    sh.hostPicked = true;
    var best = null, bestMs = Infinity;
    for (var i = 0; i < hosts.length; i++) {
      var t0 = Date.now();
      try {
        var res = await call(hosts[i] + "/", {
          headers: { "User-Agent": UA, "Accept": "text/html" }, timeout: 2000
        });
        var code = num(res.code), ms = Date.now() - t0;
        if (code >= 200 && code < 400) {
          if (res.content) sh.htmlByHost[hosts[i]] = str(res.content);
          if (ms < bestMs) { best = hosts[i]; bestMs = ms; }
          if (ms <= 900) break;
        }
      } catch (err) { }
    }
    if (best) host = best;
    sh.host = host;
    return host;
  }
  function rotateHost() {
    var i = hosts.indexOf(host);
    host = hosts[(i + 1) % hosts.length];
    sh.host = host;
    conf = sh.confByHost[host] || null;
    return host;
  }

  function ret(o) {
    return RETURN_JSON ? JSON.stringify(o) : o;
  }

  /* ── 网络：只用注入的 net/http，兼容「对象」与「JSON 字符串」两种返回 */

  async function call(url, options) {
    var res;
    if (typeof net !== "undefined" && net && typeof net.req === "function") {
      res = await net.req(url, options);
    } else if (typeof net !== "undefined" && net && typeof net.http === "function") {
      res = await net.http(url, options);
    } else if (typeof http === "function") {
      res = await http(url, options);   // 部分分支：全局 http
    } else {
      throw new Error("运行环境未注入 net/http，无法联网（换官方 FongMi 版本或检查运行时）");
    }
    if (typeof res === "string") {
      try { res = JSON.parse(res); } catch (err) { res = { code: 200, content: res }; }
    }
    if (!res || typeof res !== "object") throw new Error("网络返回异常：" + str(res));
    try {
      var hs2 = res.headers || {};
      for (var k in hs2) {
        if (String(k).toLowerCase() === "set-cookie") {
          var v = Array.isArray(hs2[k]) ? hs2[k].join("; ") : str(hs2[k]);
          var m = v.match(/ai_movie_session=[^;]+/);
          if (m) sh.cookie = m[0];
        }
      }
    } catch (err) { /* 忽略 */ }
    return res;
  }

  function baseHeaders() {
    var h = {
      "User-Agent": UA,
      "Accept": "application/json, text/html;q=0.9, */*;q=0.8",
      "Accept-Language": "zh-CN,zh;q=0.9",
      "Referer": host + "/",
      "Origin": host
    };
    if (sh.cookie) h.Cookie = sh.cookie;
    if (sh.authToken) h.Authorization = "Bearer " + sh.authToken;
    return h;
  }

  async function getText(url, timeout) {
    var res = await call(url, { headers: baseHeaders(), timeout: timeout || 20000 });
    var code = num(res.code);
    if (code && (code < 200 || code >= 300)) {
      throw new Error("HTTP " + code + " @ " + url);
    }
    return str(res.content);
  }

  /* ── 签名密钥：运行时从 bundle 提取（进程内缓存，不落盘不进日志） */

  function pickBundles(html) {
    var urls = [];
    var re = /(?:href|src)\s*=\s*["']([^"']*\/assets\/[A-Za-z0-9._\-\/]+\.js)["']/g;
    var m;
    while ((m = re.exec(html)) !== null) {
      var u = m[1];
      if (u.indexOf("//") === 0) u = "https:" + u;
      else if (u.charAt(0) === "/") u = host + u;
      if (urls.indexOf(u) < 0) urls.push(u);
    }
    // 密钥通常在 runtime / main 这类包里，优先取，且限制抓取数量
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

  async function ensureConf(force) {
    await pickHost();
    if (!force && sh.confByHost[host] && sh.confByHost[host].key) { conf = sh.confByHost[host]; return conf; }
    if (!force && conf && conf.key) return conf;
    if (ext.key) {
      conf = { key: str(ext.key) };
      sh.confByHost[host] = conf;
      return conf;
    }
    var html = sh.htmlByHost[host] || await getText(host + "/", 8000);
    var urls = pickBundles(html);
    if (!urls.length) throw new Error("首页未找到 /assets/*.js，站点可能改版 @ " + host);
    for (var i = 0; i < urls.length; i++) {
      var js = "";
      try {
        js = await getText(urls[i], 10000);
      } catch (err) {
        continue;
      }
      var m = js.match(/"([0-9a-f]{64})"\.trim\(\)/) || js.match(/"([0-9a-f]{64})"/);
      if (m && m[1]) {
        conf = { key: m[1], from: urls[i] };
        sh.confByHost[host] = conf;
        return conf;
      }
    }
    throw new Error("未能从 bundle 提取签名密钥；可在配置 ext.key 手工指定（见 README「维护点」）");
  }

  function signHeaders(method, pathWithQuery, key) {
    var ts = String(Date.now());
    var nonce = randomHex(16);
    var canon = method.toUpperCase() + "\n" + pathWithQuery + "\n" + ts + "\n" + nonce;
    var h = baseHeaders();
    h[HDR_TS] = ts;
    h[HDR_NONCE] = nonce;
    h[HDR_SIGN] = hmacSha256Hex(key, canon);
    return h;
  }

  function errText(res, path) {
    var body = str(res.content);
    var code = "";
    var msg = "";
    try {
      var j = JSON.parse(body);
      if (j && typeof j === "object") {
        var er = j.error;
        if (er && typeof er === "object") {
          code = str(er.code);
          msg = str(er.message);
        } else if (typeof er === "string") {
          code = er;
          msg = str(j.message);
        } else {
          code = str(j.code);
          msg = str(j.message);
        }
      }
    } catch (err) { /* 非 JSON */ }
    return "HTTP " + num(res.code) + " " + (code ? "[" + code + "] " : "") +
      (msg ? msg + " " : "") + "@ " + path + (body ? " | " + body.slice(0, 120) : "");
  }

  // pathWithQuery 形如 "/v1/browse/catalog?page=1&limit=20"；签名对它整体计算
  async function apiOnce(method, pathWithQuery, body, retried, timeout) {
    var c = await ensureConf(false);
    var url = host + pathWithQuery;
    var options = { headers: signHeaders(method, pathWithQuery, c.key), timeout: timeout || 12000 };
    if (body !== undefined && body !== null) {
      options.method = "POST";
      options.postType = "json";
      options.data = body;
    } else if (method === "POST") {
      options.method = "POST";
      options.postType = "json";
      options.data = {};
    }
    var res = await call(url, options);
    var code = num(res.code);
    if (code === 401 && !retried) {
      // 签名密钥被站点轮换 → 重抓一次 bundle 再试一次
      await ensureConf(true);
      return apiOnce(method, pathWithQuery, body, true, timeout);
    }
    if (code && (code < 200 || code >= 300)) throw new Error(errText(res, pathWithQuery));
    var txt = str(res.content);
    if (!txt) throw new Error("空响应 @ " + pathWithQuery);
    try {
      return JSON.parse(txt);
    } catch (err) {
      throw new Error("响应不是 JSON @ " + pathWithQuery + " | " + txt.slice(0, 120));
    }
  }

  async function api(method, pathWithQuery, body, retried, timeout) {
    var lastErr = null;
    for (var i = 0; i < Math.max(1, hosts.length); i++) {
      try {
        return await apiOnce(method, pathWithQuery, body, retried, timeout);
      } catch (err) {
        lastErr = err;
        var msg = err && err.message ? err.message : str(err);
        // 业务错误(4xx,除403)换域名没用；网络/403/5xx 才切域名
        if (/^HTTP 4(?!03)/.test(msg) || i === hosts.length - 1) throw err;
        rotateHost();
      }
    }
    throw lastErr;
  }

  // 账号密码登录（选填）：换 ai_movie_session / token；接口为同族 /v1 约定，未真机验证，
  // 失败不阻断匿名播放。手动 cookie 优先，填了 cookie 不再走账号登录。
  // 旧版 3 路径×3 字段名=9 次×12s 全串行、每集重试，是起播慢的大头；现只试 3 个
  // 路径/字段名对角组合、6s 超时，结果模块级缓存（失败负缓存 15 分钟，跨集不重试）。
  async function ensureLogin() {
    if (loggedIn()) return true;
    if (sh.loginState === 2 && Date.now() - sh.loginAt < 15 * 60 * 1000) return false;
    var account = str(ext.username || ext.account).trim();
    var password = str(ext.password);
    if (!account || !password) return false;
    var c = await ensureConf(false);
    var tries = [
      { path: "/v1/users/login", body: { account: account, password: password } },
      { path: "/v1/auth/login", body: { username: account, password: password } },
      { path: "/v1/users/password-login", body: { identifier: account, password: password } }
    ];
    for (var i = 0; i < tries.length; i++) {
      try {
        var res = await call(host + tries[i].path, {
          headers: signHeaders("POST", tries[i].path, c.key),
          timeout: 6000, method: "POST", postType: "json", data: tries[i].body
        });
        var code = num(res.code);
        if (code < 200 || code >= 300) continue;
        if (sh.cookie) { sh.loginState = 1; sh.loginAt = Date.now(); return true; }
        try {
          var jj = JSON.parse(str(res.content));
          var tok = str(jj.token || jj.access_token || jj.session ||
                        (jj.data && (jj.data.token || jj.data.access_token)) ||
                        (jj.user && jj.user.token));
          if (tok) {
            if (tok.indexOf("ums") === 0 || tok.indexOf(".") > 0) sh.cookie = "ai_movie_session=" + tok;
            else sh.authToken = tok;
            sh.loginState = 1; sh.loginAt = Date.now();
            return true;
          }
        } catch (err) { }
        if (sh.cookie) { sh.loginState = 1; sh.loginAt = Date.now(); return true; }
      } catch (err) { }
    }
    sh.loginState = 2; sh.loginAt = Date.now();
    return loggedIn();
  }

  function apiGet(pathWithQuery) { return api("GET", pathWithQuery, null, false); }
  function apiPost(pathWithQuery, body, timeout) { return api("POST", pathWithQuery, body || {}, false, timeout); }

  /* ── 卡片映射 */

  function toVod(c) {
    if (!c || !c.id) return null;
    return {
      vod_id: str(c.id),
      vod_name: str(c.title || c.normalized_title),
      vod_pic: str(c.poster_url || c.carousel_url || c.backdrop_url),
      vod_remarks: str(c.remarks),
      vod_year: c.year ? str(c.year) : "",
      vod_area: str(c.area),
      type_name: KIND_LABEL[str(c.content_kind)] || str(c.content_kind),
      vod_content: ""
    };
  }

  function toList(cards) {
    var out = [];
    var seen = {};
    for (var i = 0; i < cards.length; i++) {
      var v = toVod(cards[i]);
      if (!v || seen[v.vod_id]) continue;
      seen[v.vod_id] = 1;
      out.push(v);
    }
    return out;
  }

  function pageOf(j, pg, limit) {
    var p = j.pagination || {};
    var page = num(p.page) || num(pg) || 1;
    var total = num(p.total);
    var pagecount;
    if (total > 0) pagecount = Math.max(1, Math.ceil(total / limit));
    else if (p.has_more === true) pagecount = page + 1;
    else pagecount = page;
    return { page: page, pagecount: pagecount, limit: limit };
  }

  /* ── 首页分类 + 筛选 */

  function areaFilter() {
    return [
      { n: "全部", v: "" }, { n: "中国大陆", v: "中国大陆" }, { n: "美国", v: "美国" },
      { n: "韩国", v: "韩国" }, { n: "日本", v: "日本" }, { n: "中国香港", v: "中国香港" },
      { n: "中国台湾", v: "中国台湾" }, { n: "英国", v: "英国" }, { n: "泰国", v: "泰国" },
      { n: "法国", v: "法国" }, { n: "印度", v: "印度" }
    ];
  }

  function yearFilter() {
    var out = [{ n: "全部", v: "" }];
    var y = new Date().getFullYear() + 1;
    for (var i = 0; i < 12; i++) out.push({ n: String(y - i), v: String(y - i) });
    return out;
  }

  function genreFilter() {
    var gs = ["动作", "喜剧", "爱情", "悬疑", "科幻", "恐怖", "剧情", "战争", "犯罪",
      "奇幻", "冒险", "武侠", "家庭", "历史", "音乐", "运动", "灾难", "青春", "古装", "惊悚"];
    var out = [{ n: "全部", v: "" }];
    for (var i = 0; i < gs.length; i++) out.push({ n: gs[i], v: gs[i] });
    return out;
  }

  function sortFilter() {
    return [
      { n: "最新", v: "latest" },
      { n: "日榜", v: "trending_day" },
      { n: "周榜", v: "trending_week" }
    ];
  }

  function home(filter) {
    var classList = [
      { type_id: "trend", type_name: "大家都在看" },
      { type_id: "movie", type_name: "电影" },
      { type_id: "series", type_name: "电视剧" },
      { type_id: "short_drama", type_name: "短剧" },
      { type_id: "anime", type_name: "动漫" },
      { type_id: "variety", type_name: "综艺" },
      { type_id: "documentary", type_name: "纪录片" },
      { type_id: "sports", type_name: "体育" }
    ];
    var result = { class: classList };
    if (filter) {
      var rows = [
        { key: "sort", name: "排序", init: "latest", value: sortFilter() },
        { key: "area", name: "地区", init: "", value: areaFilter() },
        { key: "year", name: "年份", init: "", value: yearFilter() },
        { key: "genre", name: "类型", init: "", value: genreFilter() }
      ];
      var trendRows = [
        { key: "window", name: "周期", init: "day", value: [{ n: "今日", v: "day" }, { n: "本周", v: "week" }] }
      ];
      var filters = {};
      for (var i = 0; i < classList.length; i++) {
        var tid = classList[i].type_id;
        // 键必须与 type_id 逐字一致
        filters[tid] = tid === "trend" ? trendRows : rows;
      }
      result.filters = filters;
    }
    return ret(result);
  }

  async function homeVod() {
    try {
      var j = await apiGet("/v1/feed/home?" + qs({ scope: "public", mode: "page", sections: 6, cards: 12 }));
      var secs = arr(j.sections);
      var cards = [];
      for (var i = 0; i < secs.length; i++) {
        var cs = arr(secs[i].cards);
        for (var k = 0; k < cs.length; k++) cards.push(cs[k]);
      }
      var list = toList(cards);
      if (list.length) return ret({ list: list });
      throw new Error("feed 返回 0 条");
    } catch (err) {
      // 推荐流是锦上添花：失败就用「大家都在看」垫上，不让首页空白
      var c = await category("trend", 1, false, {});
      return ret({ list: c.list });
    }
  }

  /* ── 分类列表 */

  async function category(tid, pg, filter, extend) {
    var e = extend || {};
    var page = num(pg) || 1;
    var params = { page: String(page), limit: String(PAGE_LIMIT) };

    if (tid === "trend") {
      params.sort = "trending";
      params.window = e.window === "week" ? "week" : "day";
    } else {
      params.kind = tid;
      var sortKey = e.sort || "latest";
      if (sortKey === "trending_day") { params.sort = "trending"; params.window = "day"; }
      else if (sortKey === "trending_week") { params.sort = "trending"; params.window = "week"; }
      else params.intent = "latest_catalog";
      if (e.area) params.area = str(e.area);
      if (e.year) params.year = str(e.year);
      if (e.genre) params.genre = str(e.genre);
    }

    var path = "/v1/browse/catalog?" + qs(params);
    var j = await apiGet(path);
    var list = toList(arr(j.cards));
    if (!list.length && page === 1) {
      var st = arr(j.source_statuses);
      for (var i = 0; i < st.length; i++) {
        if (str(st[i].status) === "failed") {
          throw new Error("数据源失败：" + str(st[i].message) + " @ " + path);
        }
      }
    }
    var p = pageOf(j, page, PAGE_LIMIT);
    return ret({ list: list, page: p.page, pagecount: p.pagecount, limit: p.limit });
  }

  /* ── 搜索 */

  async function search(key, quick, pg) {
    var word = str(key).trim();
    var page = num(pg) || 1;
    if (!word) return ret({ list: [], page: 1, pagecount: 1, limit: PAGE_LIMIT });
    var params = { q: word, page: String(page), limit: String(PAGE_LIMIT), intent: "catalog_search" };
    var path = "/v1/browse/catalog?" + qs(params);
    var j = await apiGet(path);
    var list = toList(arr(j.cards));
    var p = pageOf(j, page, PAGE_LIMIT);
    return ret({ list: list, page: p.page, pagecount: p.pagecount, limit: p.limit });
  }

  /* ── 详情：剧集（站点单次最多 120，按 offset 补齐） */

  function epList(j) {
    var out = [];
    var seen = {};
    var eps = arr(j.episodes);
    for (var i = 0; i < eps.length; i++) {
      var e = eps[i];
      var tok = str(e.token);
      if (!tok || seen[tok]) continue;
      seen[tok] = 1;
      var name = str(e.title) || ("第" + num(e.number) + "集");
      out.push({ name: safeName(name), token: tok, number: num(e.number) });
    }
    return out;
  }

  async function detail(id) {
    var vid = str(id).trim();
    if (!vid) throw new Error("detail: 缺少影片 ID");
    var base = "/v1/catalog/" + encodeURIComponent(vid);
    var j = await apiGet(base + "?" + qs({ episode_limit: String(EP_PAGE), episode_offset: "0" }));

    var eps = epList(j);
    var total = num(j.episode_count) || num(j.total_episode_count) || eps.length;
    var guard = 0;
    while (eps.length > 0 && eps.length < total && guard < 4) {
      guard++;
      var more = await apiGet(base + "/episodes?" + qs({ limit: String(EP_PAGE), offset: String(eps.length) }));
      var batch = epList(more);
      if (!batch.length) break;
      var seen = {};
      for (var i = 0; i < eps.length; i++) seen[eps[i].token] = 1;
      var added = 0;
      for (i = 0; i < batch.length; i++) {
        if (seen[batch[i].token]) continue;
        seen[batch[i].token] = 1;
        eps.push(batch[i]);
        added++;
      }
      if (!added) break;
    }

    // 跳过片头/片尾预设：按 token 暂存，play() 时生成 skips
    var preset = j.playback_skip_settings_preset || {};
    var introEnd = num(preset.intro_end_seconds);
    var outroFromEnd = num(preset.outro_from_end_seconds);
    for (var k = 0; k < eps.length; k++) {
      if (introEnd > 0 || outroFromEnd > 0) {
        sh.presetCache[eps[k].token] = { intro: introEnd, outro: outroFromEnd };
      }
    }

    var playFrom = "懂片帝";
    var pieces = [];
    for (k = 0; k < eps.length; k++) pieces.push(eps[k].name + "$" + eps[k].token);
    var playUrl = pieces.join("#");
    if (!playUrl) throw new Error("详情没有剧集（token 为空）@ " + base);

    var genres = arr(j.genres).join(" ");
    var actors = arr(j.actors).join(" ");
    var directors = arr(j.directors).join(" ");

    return ret({
      list: [{
        vod_id: vid,
        vod_name: str(j.title || j.normalized_title),
        vod_pic: str(j.poster_url || j.backdrop_url),
        vod_remarks: str(j.remarks || j.episode_progress_text),
        vod_year: j.year ? str(j.year) : "",
        vod_area: str(j.area),
        type_name: KIND_LABEL[str(j.content_kind)] || str(j.content_kind),
        vod_actor: actors,
        vod_director: directors,
        vod_content: str(j.description) + (genres ? "\n类型：" + genres : ""),
        vod_play_from: playFrom,
        vod_play_url: playUrl
      }]
    });
  }

  /* ── 播放：resolve → 按 url_kind 决定是否需要 resolve-line */

  // 线路名样本（站点评论/播放页）：「1080P-官方D」「专享4K-Y」「1080P-专享P」
  // 「高清-官方B」「索尼资源」。来源与清晰度主要在 label/display_label 里，
  // provider_id/quality/resolution 等字段有则一并判读，不靠单一字段。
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
  function lineSource(l) {   // "official" | "exclusive" | ""
    var t = lineText(l).toLowerCase();
    if (t.indexOf("专享") >= 0 || t.indexOf("exclusive") >= 0) return "exclusive";
    if (t.indexOf("官方") >= 0 || t.indexOf("official") >= 0 || isOfficialTicket(l)) return "official";
    return "";
  }
  function lineQuality(l) {  // 归一为纵向分辨率：2160/1080/720/480，0=未标注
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
    // 「高清」在本站样本里与 1080P 分开标注（如高清-官方B），不冒充 1080。
    return 0;
  }
  function lineTier(l) {
    var src = lineSource(l), q = lineQuality(l);
    if (src && q >= 1080) return 0;   // 官方/专享 1080P/4K：唯一优先层
    if (src) return 1;                // 官方/专享其它/未标注清晰度
    return 2;                         // 采集等其它来源
  }

  function lineRank(l, prefer) {
    var score = lineTier(l) * 1000;
    // 起播速度优先：默认 1080P 先于 4K（4K 码率数倍、首帧与缓冲都慢；1080 不可达自动回退 4K，
    // 筛选范围不变仍只留官方/专享 1080/4K）。ext.preferQuality="4k" 则 4K 先行。
    var q = lineQuality(l);
    var prefer4k = /4k|2160/i.test(str(ext.preferQuality));
    if (prefer4k) score += q >= 2160 ? 0 : q >= 1080 ? 30 : q >= 720 ? 60 : q >= 480 ? 90 : 120;
    else score += q >= 1080 && q < 2160 ? 0 : q >= 2160 ? 30 : q >= 720 ? 60 : q >= 480 ? 90 : 120;
    if (lineSource(l) === "official") score -= 20;
    var label = lineText(l);
    var prov = str(l.provider_id);
    if (prefer && (prov.indexOf(prefer) >= 0 || label.indexOf(prefer) >= 0)) score -= 100;
    var kind = str(l.url_kind);
    if (kind === "m3u8") score += 0;
    else if (kind === "mp4") score += 5;
    else if (isOfficialTicket(l)) score += 25;
    else score += 30;
    if (l.selected === true) score -= 0.5;
    return score;
  }

  function pickLines(lines) {
    var prefer = str(ext.line);
    var cand = [];
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i];
      if (!str(l.url)) continue;
      if (num(l.minimum_user_level) > 0 && !loggedIn()) continue;   // 未登录跳过要登录/付费的线路
      cand.push(l);
    }
    // 全量收集后分层：有官方/专享 1080P/4K 就只留这一层，不混入低清/采集；
    // 一条都没有时才放宽一层（官方/专享其它清晰度），再没有才用全部可播线路。
    var bestTier = 2;
    for (i = 0; i < cand.length; i++) bestTier = Math.min(bestTier, lineTier(cand[i]));
    cand = cand.filter(function (l) { return lineTier(l) === bestTier; });
    cand.sort(function (a, b) { return lineRank(a, prefer) - lineRank(b, prefer); });
    var out = [], officialUsed = 0;
    for (var k = 0; k < cand.length && out.length < MAX_LINES; k++) {
      if (isOfficialTicket(cand[k]) && officialUsed >= OFFICIAL_LINES) continue;
      if (isOfficialTicket(cand[k])) officialUsed++;
      cand[k]._dpdTier = bestTier;   // 0=官方/专享1080/4K，1/2=放宽兜底（成功响应不能带 msg 标注）
      out.push(cand[k]);
    }
    return out;
  }

  async function resolveLine(ticket) {
    var hit = sh.ticketCache[ticket];
    if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.url;
    var j = await apiPost("/v1/playback/resolve-line?" + qs({ view: "compact" }), { ticket: ticket }, 6000);
    var line = j.line || {};
    var url = str(line.url);
    if (!url) throw new Error("resolve-line 返回空地址");
    sh.ticketCache[ticket] = { url: url, at: Date.now() };
    return url;
  }

  function isHls(url) {
    var u = str(url).toLowerCase();
    return u.indexOf(".m3u8") >= 0 || u.indexOf("m3u8") >= 0;
  }

  // 校验线路可达性：只取头部 16KB（Range）确认清单可达，不再整份 m3u8 下载一遍
  // （播放器还要再下一次）；4s 短超时。代价：Range 被 CDN 遵守时拿不到总时长，
  // 片尾跳过失效（片头跳过不受影响）；ext.verifyDuration=true 可恢复整份下载算时长。
  async function probeMedia(url) {
    var hls = isHls(url);
    if (sh.durCache[url] != null) return { ok: true, duration: sh.durCache[url] };
    var headers = { "User-Agent": UA, "Referer": host + "/" };
    if (!hls || ext.verifyDuration !== true) headers.Range = "bytes=0-16383";
    var res;
    try {
      res = await call(url, { headers: headers, timeout: num(ext.probeTimeoutMs) || 4000 });
    } catch (err) {
      return { ok: false, duration: 0, why: "连接失败" };
    }
    var code = num(res.code);
    var txt = str(res.content);
    if (!code) return { ok: false, duration: 0, why: "无响应" + (res.error ? " " + str(res.error) : "") };
    if (code === 416) return { ok: true, duration: 0 };
    if (code < 200 || code >= 400) return { ok: false, duration: 0, why: "HTTP " + code };
    var duration = 0;
    if (hls) {
      if (txt.indexOf("#EXTM3U") < 0) return { ok: false, duration: 0, why: "不是 HLS 清单" };
      if (txt.indexOf("#EXT-X-ENDLIST") >= 0) {
        var re = /#EXTINF:\s*([0-9.]+)/g;
        var m;
        while ((m = re.exec(txt)) !== null) duration += num(m[1]);
        sh.durCache[url] = duration;
      }
    }
    return { ok: true, duration: duration };
  }

  function buildSkips(token, url, duration) {
    var pre = sh.presetCache[token];
    if (!pre || ext.skips === false) return null;
    var skips = [];
    if (pre.intro > 0 && ext.skipIntro !== false) {
      skips.push({ type: "opening", start: 0, end: Math.round(pre.intro * 1000) });
    }
    if (pre.outro > 0 && ext.skipOutro !== false && duration > pre.outro + 60) {
      skips.push({ type: "ending", start: Math.round((duration - pre.outro) * 1000) });
    }
    return skips.length ? skips : null;
  }

  async function play(flag, id, vipFlags) {
    var token = str(id).trim();
    if (!token) return ret({ parse: 0, msg: "缺少播放 token" });
    try { await ensureLogin(); } catch (err) { /* 登录失败走匿名线路 */ }
    var path = "/v1/playback/resolve/" + encodeURIComponent(token);
    var j = await apiGet(path);
    var lines = arr(j.line_options);
    if (!lines.length) return ret({ parse: 0, msg: "该集没有可用线路（line_options 为空）" });

    var cand = pickLines(lines);
    if (!cand.length) return ret({ parse: 0, msg: "所有线路都需要登录/付费（minimum_user_level > 0）" });

    var lastErr = "";
    var unverified = null;
    var verify = ext.verify !== false;
    // 最多逐条校验 6 条（旧版 20 条×12s 最坏等 4 分钟）；超限直接用第一条未校验兜底起播。
    var maxProbe = num(ext.maxProbeLines) > 0 ? Math.min(20, num(ext.maxProbeLines)) : 6;
    var attempts = 0;

    for (var i = 0; i < cand.length; i++) {
      if (attempts >= maxProbe) break;
      attempts++;
      var l = cand[i];
      var url = str(l.url);
      try {
        if (url.indexOf("resolve://") === 0) {
          url = await resolveLine(url.slice("resolve://".length).trim());
        }
        if (!/^https?:\/\//i.test(url)) throw new Error("线路地址不是 http(s)：" + url.slice(0, 60));

        var probe = { ok: true, duration: 0 };
        if (verify) {
          probe = await probeMedia(url);
          if (!probe.ok) {
            lastErr = str(l.provider_id) + " 不可达（" + str(probe.why) + "）";
            if (!unverified) unverified = { url: url, line: l };
            continue;
          }
        }

        var skips = null;
        try { skips = buildSkips(token, url, num(probe.duration)); } catch (err) { skips = null; }
        var res1 = {
          parse: 0,
          url: url,
          header: { "User-Agent": UA, "Referer": host + "/" }
        };
        // 注意：成功时切勿带 msg —— 多数分支把 msg 当「错误提示/失败原因」，
        // 带了会直接中止播放（实测：mpv 停在 idle，视频区只剩一个报错标签）。
        if (isHls(url)) res1.format = "application/x-mpegURL";
        if (skips) res1.skips = skips;
        return ret(res1);
      } catch (err) {
        lastErr = str(l.provider_id) + ":" + (err && err.message ? err.message : str(err));
      }
    }

    // 全部未通过校验：仍给第一条（设备网络/临时故障时比黑屏好），并把原因带出去
    if (unverified) {
      var u2 = unverified.url;
      var o2 = {
        parse: 0,
        url: u2,
        header: { "User-Agent": UA, "Referer": host + "/" }
      };
      if (isHls(u2)) o2.format = "application/x-mpegURL";
      return ret(o2);
    }

    // 全部线路失败：交给 App 嗅探站点播放页，并带上原因
    return ret({
      parse: 1,
      url: host + "/player/" + encodeURIComponent(token),
      header: { "User-Agent": UA, "Referer": host + "/" },
      msg: "线路解析失败（" + lastErr + "），已改用网页嗅探"
    });
  }

  return { init: init, home: home, homeVod: homeVod, category: category, search: search, detail: detail, play: play };
}

export default createSpider;
