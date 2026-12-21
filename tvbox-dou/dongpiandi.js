// 懂片帝 · 影视TV(FongMi/TV) QuickJS 源
// 站点形态：React SPA + 同源 /v1 JSON API，请求需客户端 HMAC-SHA256 签名
// 数据链路：feed/browse → catalog(detail+episodes) → playback/resolve →(必要时) resolve-line
//
// 部署：与 tvbox.json 同目录，配置里写
//   {"key":"dongpiandi","name":"懂片帝","type":3,"api":"./dongpiandi.js",
//    "ext":{"hosts":["https://dongpian10.com","https://dongpiandi.ai","https://dongpian6.com"],
//           "username":"","password":"","cookie":"",
//           "pageSize":20,"maxLines":20,"officialLines":20}}
// 线路策略（2026-12-20 用户修正）：官方+专享都显示，只过滤海外线路
// （含海外4K）一律不显示，采集不显示；排序 4K 放前面、清晰度高/码率高的放前面。
// 完全没有官方/专享线路时才逐级放宽（官方/专享其它清晰度→全部非海外可播），避免无源可播；
// 海外线路任何层级都不放行。首页推荐取网站追剧日历：今天在前、往前逐日
// （周六/周五/周四…）依次排后，跨天按 id 去重只留最近一天，组序/组内保持
// 网站顺序不重排，最多 100 条；日历接口失败/无条目时兜底最新目录六类
// 100 条，首页绝不空白（2026-12-20 真机主页空白修复）；
// 首页只显示电视剧/电影/国漫/日漫/纪录片/综艺（短剧/动态漫等不显示），最多 100 条。
// 分类顺序：动漫第一、电视剧第二、短剧在体育前面；各分类内也按追剧日历
// 多日倒序（今天在前、往前逐日、跨天去重），不再按更新时间字段重排。
// TMDB 核实（ext.tmdbApiKey/tmdbToken/tmdbBase 选填，私有订阅里填）：
// 日历里老资源仅清晰度更新也会占当日位，用 TMDB 最新集播出日/电影上映日
// 判真更新，播出已久的降权排后；匹配不到不误杀、排中间段保持原序。
// Rex 的 TMDB 是宿主 Widget.tmdb 代理（无 key），TVBox 无此通道，故走 ext 配置；
// 未配置不发 TMDB 请求、顺序与旧版一致。
// 电影卡片左下角角标(vod_remarks)显示评分（卡片有评分字段才显示，不编造）。
// 账号(手机/邮箱)/密码/手动Cookie 均选填、只留空占位由用户在订阅里填：
// 官方票据线路 resolve-line 必须带 ai_movie_session 会话（否则 401
// playback_user_session_required）。会话来源按序：手动 cookie → 账号密码登录
// (POST /v1/users/password/login) → 匿名游客会话 (POST /v1/users/anonymous，
// 游客配额也可换票)。账号登录失败自动降级游客会话，不再因登录接口问题整集黑屏。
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
    anonId: "", anonAt: 0, sessionRetryAt: 0, manualCookie: false,
    presetCache: {}, durCache: {}, ticketCache: {},
    calendarDate: "", calendarEntries: null, homeCalendarEntries: null, calendarAt: 0, tmdbCache: {}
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

  // ext 字段名兼容：订阅占位是 username/password，参考实现用 account/password，
  // 用户手填时两种都可能出现，全部认。
  function accountOf() {
    return str(ext.username || ext.account || ext.user || ext.email || ext.phone).trim();
  }
  function passwordOf() {
    return str(ext.password || ext.pass || ext.pwd);
  }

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
    var acct = accountOf();
    sh = sharedFor(hosts.join("|") + "#" + acct + "#" + fingerprint(passwordOf()) + "#" + fingerprint(str(ext.cookie)));
    if (sh.host && hosts.indexOf(sh.host) >= 0) host = sh.host;
    if (ext.cookie) { sh.cookie = normalizeCookie(ext.cookie); sh.manualCookie = true; }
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
      options.headers["Content-Type"] = "application/json";
      options.data = body;
    } else if (method === "POST") {
      options.method = "POST";
      options.postType = "json";
      options.data = {};
    }
    var res = await call(url, options);
    var code = num(res.code);
    if (code === 401 && !retried) {
      var raw = str(res.content);
      if (/playback_user_session_required|login_required|User session is required|登录后播放/.test(raw)) {
        // 会话缺失/失效（官方票据换票的典型 401）：清掉旧会话、重建
        // （账号登录优先、游客会话兜底）后重试一次。旧版把这类 401 当签名
        // 密钥轮换、重抓 bundle 后仍不带 cookie 重试，必然再 401。
        // 30 秒内只强制重建一次，避免多条线路逐条触发登录/游客注册风控。
        if (Date.now() - sh.sessionRetryAt > 30 * 1000) {
          sh.sessionRetryAt = Date.now();
          sh.cookie = ""; sh.authToken = ""; sh.loginState = 0;
          try { await ensureSession(true); } catch (err) { }
          if (loggedIn()) return apiOnce(method, pathWithQuery, body, true, timeout);
        }
      } else {
        // 签名密钥被站点轮换 → 重抓一次 bundle 再试一次
        await ensureConf(true);
        return apiOnce(method, pathWithQuery, body, true, timeout);
      }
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

  // 会话建立（官方/专享票据 resolve-line 必须带 ai_movie_session，否则 401
  // playback_user_session_required）。真实接口（明文参考实现核对）：
  //   账号登录 POST /v1/users/password/login {account,password}
  //   游客会话 POST /v1/users/anonymous {anonymous_id:"web_<hex>"}
  //     → 201 + Set-Cookie ai_movie_session=ums_…，响应体另有 session_token；
  //     官方线路按游客配额计费，有游客会话即可换票。
  // 旧版猜的 /v1/users/login、/v1/auth/login、/v1/users/password-login 全错，
  // 且无游客兜底，账号填了也永远拿不到会话。
  // 顺序：手动 cookie（init 已装）→ 账号登录 → 游客会话；账号失败降级游客。
  // 结果模块级缓存；全失败负缓存 15 分钟，force（401 后重建）绕过负缓存。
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
      sh.cookie = "ai_movie_session=" + (m ? m[1] : tok.trim());
    }
    return tok;
  }

  async function sessionPost(path, body) {
    var c = await ensureConf(false);
    var headers = signHeaders("POST", path, c.key);
    headers["Content-Type"] = "application/json";
    var res = await call(host + path, {
      headers: headers, timeout: 8000, method: "POST", postType: "json", data: body
    });
    var code = num(res.code);
    if (code < 200 || code >= 300) return false;
    var j = null;
    try { j = JSON.parse(str(res.content)); } catch (err) { }
    if (j && (j.error || /^(4|5)\d\d$/.test(str(j.statusCode || j.code)))) return false;
    captureSessionToken(j);   // Set-Cookie 已由 call() 捕获，这里补响应体 session_token
    return true;
  }

  async function ensureSession(force) {
    if (loggedIn() && !force) return true;
    if (!force && sh.loginState === 2 && Date.now() - sh.loginAt < 15 * 60 * 1000) return false;
    var account = accountOf(), password = passwordOf();
    // 1) 账号密码登录（配额高于游客）。2xx 但没捕获到会话（桥接藏 Set-Cookie
    //    且响应体无 token）时继续走游客，拿到自己能持有、能显式带上的 cookie。
    if (account && password) {
      try {
        if (await sessionPost("/v1/users/password/login", { account: account, password: password }) && loggedIn()) {
          sh.loginState = 1; sh.loginAt = Date.now();
          return true;
        }
      } catch (err) { }
    }
    // 2) 匿名游客会话兜底。20 秒内不重复注册防风控；force（401 重建）绕过。
    if (force || Date.now() - sh.anonAt > 20 * 1000) {
      sh.anonAt = Date.now();
      if (!sh.anonId) sh.anonId = "web_" + randomHex(16);
      try {
        if (await sessionPost("/v1/users/anonymous", { anonymous_id: sh.anonId })) {
          sh.loginState = 1; sh.loginAt = Date.now();
          // 2xx 即服务端已种会话；即使桥接藏了 Set-Cookie、响应体也没 token，
          // 桥接 cookie jar 也可能已持有，放行让 resolve-line 实测（401 会再重建）。
          return true;
        }
      } catch (err) { }
    } else if (loggedIn()) {
      return true;
    }
    if (loggedIn()) { sh.loginState = 1; sh.loginAt = Date.now(); return true; }
    sh.loginState = 2; sh.loginAt = Date.now();
    return false;
  }

  function apiGet(pathWithQuery) { return api("GET", pathWithQuery, null, false); }
  function apiPost(pathWithQuery, body, timeout) { return api("POST", pathWithQuery, body || {}, false, timeout); }

  /* ── 卡片映射 */

  // 卡片类型判读（首页白名单/电影角标共用）：字段名未 live 核，按常见字段+标签判读。
  // 返回 movie/series/anime/documentary/variety（白名单）、exclude（明确排除）、
  // unknown（无类型信息）。国漫/日漫同属 anime，靠地区/标签区分，海外动漫排除。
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
    // 明确排除优先：短剧/动态漫/体育等不在首页白名单
    if (/short_drama|short drama|微短剧|短剧|动态漫|动态漫画|dynamic_comic|motion_comic|motion comic|sports|体育/.test(t)) return "exclude";
    if (/documentary|纪录片|紀錄片/.test(t)) return "documentary";
    if (/variety|综艺|綜藝|真人秀/.test(t)) return "variety";
    if (/anime|animation|动漫|動漫|动画|動畫|国漫|日漫|番剧|番劇/.test(t)) {
      if (/国漫|国产动漫|中国动漫|日漫|日本动漫/.test(t)) return "anime";
      // 地区明确是中/日以外（欧美/韩漫等）不算国漫日漫，排除；无地区信息保留
      var area = str(c.area || c.region || c.country || c.origin_country);
      if (area && !/中国|大陆|国产|日本|内地|香港|台湾/.test(area)) return "exclude";
      return "anime";
    }
    if (/movie|film|电影|電影|影片/.test(t)) return "movie";
    if (/series|tv_drama|电视剧|電視劇|剧集|劇集|连续剧/.test(t)) return "series";
    return "unknown";
  }
  // 电影评分：常见字段判读，0~10 直接用、10~100 按百分制折算；无有效评分返回 ""
  function ratingOf(c) {
    var fields = [c.rating, c.score, c.douban_rating, c.douban_score, c.vote_average,
      c.rating_score, c.imdb_rating, c.rate, c.rating_value];
    for (var i = 0; i < fields.length; i++) {
      var v = fields[i];
      if (v === undefined || v === null || v === "") continue;
      var n = typeof v === "number" ? v : parseFloat(str(v));
      if (!isFinite(n) || n <= 0) continue;
      if (n > 10 && n <= 100) n = n / 10;
      if (n > 10) continue;
      return "★" + (Math.round(n * 10) / 10).toFixed(1);
    }
    return "";
  }

  function toVod(c, kindHint) {
    if (!c || !c.id) return null;
    var kind = cardKind(c);
    var isMovie = kind === "movie" || (kind === "unknown" && kindHint === "movie");
    var rating = isMovie ? ratingOf(c) : "";
    var vod = {
      vod_id: str(c.id),
      vod_name: str(c.title || c.normalized_title),
      vod_pic: str(c.poster_url || c.carousel_url || c.backdrop_url),
      // 电影左下角角标显示评分；无评分字段不编造，回退原 remarks
      vod_remarks: rating || str(c.remarks),
      vod_year: c.year ? str(c.year) : "",
      vod_area: str(c.area),
      type_name: KIND_LABEL[str(c.content_kind)] || str(c.content_kind),
      vod_content: ""
    };
    if (rating) vod.vod_score = rating.slice(1);
    return vod;
  }

  function toList(cards, kindHint) {
    var out = [];
    var seen = {};
    for (var i = 0; i < cards.length; i++) {
      var v = toVod(cards[i], kindHint);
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
    // 分类顺序（用户定版）：动漫第一、电视剧第二、短剧在体育前面，其余相对顺序不动
    var classList = [
      { type_id: "anime", type_name: "动漫" },
      { type_id: "series", type_name: "电视剧" },
      { type_id: "trend", type_name: "大家都在看" },
      { type_id: "movie", type_name: "电影" },
      { type_id: "short_drama", type_name: "短剧" },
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

  // 首页更新推荐：网站追剧日历今天在前、往前逐日依次排后，跨天去重只留
  // 最近一天，组序/组内保持网站顺序不重排（用户定版：最新更新时间重排是错的）。
  // 分类仍只用当日条目对序，不受首页多日影响。
  // 真实接口（明文参考实现 guocheng1378/guoapp-ci provider_dongpiandi_calendar.go
  // 2026-10-25 站点真值核对）：GET /v1/watch-calendar 无参数，响应
  // {title:"追剧周表", categories:[{key,label}...], days:[{date,
  //   groups:{<content_kind>:{more_url:"/v1/watch-calendar?kind=anime&weekday=3",
  //   preview:[{id/variant_id,title,poster_url,latest_episode_label,content_kind,
  //   heat_score,year,forecast}]}}}], snapshot:{generated_at,week_start_date}}，
  // days 固定 7 天（周一→周日），每组 preview 6 条、more_url 可翻到 20 条。
  // 旧版猜的 /v1/updates/*、/v1/calendar/* 候选接口全不存在且解析器不认
  // groups/preview 结构，首页必然抛错空白——本版按真实接口解析并跟 more_url 扩条，
  // 日历失败时兜底最新目录，绝不空白。
  function shanghaiToday() {
    var d = new Date(Date.now() + 8 * 3600 * 1000);   // UTC+8，不依赖设备时区
    return {
      iso: d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") +
        "-" + String(d.getUTCDate()).padStart(2, "0"),
      weekday: d.getUTCDay()   // 0=周日
    };
  }
  function shanghaiDateKey(ms) {
    var d = new Date(ms + 8 * 3600 * 1000);
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") +
      "-" + String(d.getUTCDate()).padStart(2, "0");
  }
  // 日期值归一成 YYYY-MM-DD；解析不了返回 ""
  function dateKeyOf(v) {
    if (v === undefined || v === null || v === "") return "";
    var s = str(v).trim();
    var m = s.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (m) return m[1] + "-" + m[2].padStart(2, "0") + "-" + m[3].padStart(2, "0");
    var n = num(v);
    if (n > 0) return shanghaiDateKey(n < 1e12 ? n * 1000 : n);
    var t = Date.parse(s.replace(/\//g, "-"));
    return isFinite(t) ? shanghaiDateKey(t) : "";
  }
  function isoAddDays(iso, n) {
    var p = iso.split("-");
    var d = new Date(Date.UTC(num(p[0]), num(p[1]) - 1, num(p[2]) + n));
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") +
      "-" + String(d.getUTCDate()).padStart(2, "0");
  }
  // 星期几 → 本周（周一→周日）对应日期：今天周日时周六=昨天、周五=前天；
  // 今天周一时周日是本周末（未来），首页自然排除。
  function weekdayIso(wd, today) {
    var pos = function (x) { return x === 0 ? 7 : x; };
    return isoAddDays(today.iso, pos(wd) - pos(today.weekday));
  }
  var WEEKDAY_CN = { "日": 0, "天": 0, "一": 1, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6 };
  // 节点(日历分组)日期判读：显式日期 / is_today 标记 / 星期几；无信息返回 null
  function nodeDateKey(node, today) {
    var fields = [node.date, node.day, node.date_key, node.calendar_date,
      node.update_date, node.air_date, node.schedule_date];
    for (var i = 0; i < fields.length; i++) {
      var k = dateKeyOf(fields[i]);
      if (k) return k;
    }
    if (node.is_today === true || node.today === true || node.is_current === true) return today.iso;
    var wd = node.weekday !== undefined ? node.weekday
      : node.day_of_week !== undefined ? node.day_of_week : node.week_day;
    if (wd !== undefined && wd !== null && wd !== "") {
      var n = num(wd);
      if (str(wd).match(/^\d+$/)) return weekdayIso(n % 7, today);
      var m = str(wd).match(/(?:周|星期|礼拜)([日天一二三四五六])/);
      if (m) return weekdayIso(WEEKDAY_CN[m[1]], today);
    }
    return null;
  }
  // 按接口原序收集卡片；ctxDate 为所在日历分组的日期(优先于卡片自身更新日期，
  // 网站把条目排进当日日历即算当日，哪怕卡片时间戳是昨晚)
  function collectCards(node, ctxDate, today, out, depth) {
    if (!node || depth > 6) return;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) collectCards(node[i], ctxDate, today, out, depth + 1);
      return;
    }
    if (typeof node !== "object") return;
    if (node.id && (node.title || node.normalized_title)) {
      var own = dateKeyOf(node.updated_at || node.update_at || node.updatedAt ||
        node.update_time || node.updated_time || node.last_update_at ||
        node.last_updated_at || node.publish_at || node.published_at ||
        node.date || node.update_date || node.air_date);
      out.push({ card: node, dateKey: ctxDate || own || null });
      return;
    }
    var dk = nodeDateKey(node, today);
    var keys = ["days", "sections", "items", "cards", "list", "data", "results", "entries", "preview"];
    for (var k = 0; k < keys.length; k++) {
      if (node[keys[k]]) collectCards(node[keys[k]], dk || ctxDate, today, out, depth + 1);
    }
  }
  // 首页白名单：只显示电视剧/电影/国漫/日漫/纪录片/综艺，短剧/动态漫等不显示。
  // 整批卡片都没有类型信息时（接口不带类型字段）无法判读，整批保留避免首页空白；
  // 只要有卡片能判读，无类型信息的卡片按不在白名单处理。
  var HOME_KINDS = { series: 1, movie: 1, anime: 1, documentary: 1, variety: 1 };
  // 周表条目归一成目录卡片形态：id 即 variant_id，进度文案进 remarks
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
  // 真实周表形态解析：onlyIso 给定只取那天（分类当日序/扩条），否则取
  // 今天及往前各天、日期倒序（今天→昨天→前天…，未来天排除）。每天内按
  // 站点 categories 顺序拼各组 preview（组内保持站点热度序不重排），
  // 跨天按 id 去重只留最近一天，more_url 记下供扩条。
  function watchCalendarEntries(j, today, onlyIso) {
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
      if (onlyIso && iso !== onlyIso) return;
      days.push({ day: day, iso: iso, idx: idx });
    });
    days.sort(function (a, b) {
      return a.iso < b.iso ? 1 : a.iso > b.iso ? -1 : a.idx - b.idx;
    });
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
          out.push({ card: card, dateKey: d.iso, groupKind: kind,
            moreUrl: str(g.more_url) });
        });
      });
    });
    return out;
  }
  // 日历条目（全类型、按 id 去重）：onlyIso 给定只取那天，否则今天及往前
  // 逐日倒序；首页再套白名单，分类只用当日条目按 id 对序。
  function calendarEntriesFor(j, today, onlyIso) {
    var wc = watchCalendarEntries(j, today, onlyIso);
    if (wc) return wc;
    var raw = [];
    collectCards(j, null, today, raw, 0);
    var anyDated = false;
    for (var i = 0; i < raw.length; i++) if (raw[i].dateKey) anyDated = true;
    var dated = raw.filter(function (x) {
      if (!anyDated) return true;
      if (!x.dateKey || x.dateKey > today.iso) return false;
      return !onlyIso || x.dateKey === onlyIso;
    });
    if (!onlyIso) {
      dated = dated.map(function (x, idx) { return { x: x, idx: idx }; })
        .sort(function (a, b) {
          var da = a.x.dateKey || "", db = b.x.dateKey || "";
          return da < db ? 1 : da > db ? -1 : a.idx - b.idx;
        })
        .map(function (x) { return x.x; });
    }
    var out = [], seen = {};
    for (var k = 0; k < dated.length; k++) {
      var id = str(dated[k].card.id);
      if (seen[id]) continue;
      seen[id] = 1;
      out.push(dated[k]);
    }
    return out;
  }
  function todayEntries(j, today) {
    return calendarEntriesFor(j, today, today.iso);
  }
  function homeCalendarEntries(j, today) {
    return calendarEntriesFor(j, today, null);
  }
  // 追剧日历只抓一次模块级缓存（成功 30 分钟、失败 10 分钟内不重试），
  // 首页（今天及往前逐日）与各分类（只当日）共用同一份抓取；抓不到返回
  // null，分类保持目录原序、首页走目录兜底。
  // preview 每组只有 6 条，跟各组 more_url（/v1/watch-calendar?kind=&weekday=）
  // 扩到 20 条/组：按「日期+分组」逐桶扩，当日各组全扩（分类对序要用），
  // 往前各天按序扩到首页白名单去重满 100 条为止，不多抓；more 响应同为
  // 周表形态时取其该日该组全量替换 preview 段，形态不同则通用解析补新；
  // more 失败保留 preview，不拖垮首页。
  function homeWhitelistCount(entries) {
    var seen = {}, n = 0;
    homeEntriesFrom(entries).forEach(function (x) {
      var id = str(x.card.id);
      if (seen[id]) return;
      seen[id] = 1;
      n++;
    });
    return n;
  }
  async function expandCalendarMore(entries, today) {
    var bucketSeq = [], buckets = {}, moreByBucket = {};
    entries.forEach(function (x) {
      var k = (x.dateKey || "") + "|" + (x.groupKind || "");
      if (!buckets[k]) { buckets[k] = []; bucketSeq.push(k); }
      buckets[k].push(x);
      if (x.moreUrl && !moreByBucket[k]) moreByBucket[k] = x.moreUrl;
    });
    function assemble() {
      var out = [], seen = {};
      bucketSeq.forEach(function (k) {
        buckets[k].forEach(function (x) {
          var id = str(x.card.id);
          if (seen[id]) return;
          seen[id] = 1;
          out.push(x);
        });
      });
      return out;
    }
    for (var i = 0; i < bucketSeq.length; i++) {
      var key = bucketSeq[i], url = moreByBucket[key];
      if (!url || !/^\/v1\//.test(url)) continue;
      var first = buckets[key][0] || {};
      var bucketDate = first.dateKey || today.iso;
      var kind = first.groupKind || "";
      if (bucketDate !== today.iso) {
        if (kind && !HOME_KINDS[kind]) continue;   // 往前天只扩首页白名单组
        if (homeWhitelistCount(assemble()) >= 100) break;
      }
      try {
        var more = calendarEntriesFor(await apiGet(url), today, bucketDate)
          .filter(function (x) { return !x.groupKind || x.groupKind === kind; });
        if (more.length > buckets[key].length) {
          more.forEach(function (x) {
            x.groupKind = kind;
            if (!x.dateKey) x.dateKey = bucketDate;
          });
          buckets[key] = more;
        }
      } catch (err) { /* more 扩条失败保留 preview */ }
    }
    var out = assemble();
    return out.length ? out : entries;
  }
  async function fetchCalendar() {
    var today = shanghaiToday();
    if (sh.calendarDate === today.iso && sh.calendarAt &&
        Date.now() - sh.calendarAt <
          (sh.homeCalendarEntries || sh.calendarEntries ? 30 : 10) * 60 * 1000)
      return { today: sh.calendarEntries, home: sh.homeCalendarEntries };
    try {
      var home = homeCalendarEntries(await apiGet("/v1/watch-calendar"), today);
      if (home.length) home = await expandCalendarMore(home, today);
      if (home.length) {
        var todayEntriesOnly = home.filter(function (x) {
          return !x.dateKey || x.dateKey === today.iso;
        });
        sh.calendarDate = today.iso;
        sh.calendarEntries = todayEntriesOnly.length ? todayEntriesOnly : null;
        sh.homeCalendarEntries = home;
        sh.calendarAt = Date.now();
        return { today: sh.calendarEntries, home: home };
      }
    } catch (err) { /* 日历接口不可用，首页走目录兜底、分类保持原序 */ }
    sh.calendarDate = today.iso;
    sh.calendarEntries = null;
    sh.homeCalendarEntries = null;
    sh.calendarAt = Date.now();
    return { today: null, home: null };
  }
  async function fetchTodayCalendar() {
    return (await fetchCalendar()).today;
  }
  async function fetchHomeCalendar() {
    return (await fetchCalendar()).home;
  }
  function entriesToList(entries) {
    var out = [], seen = {};
    for (var i = 0; i < entries.length && out.length < 100; i++) {
      var v = toVod(entries[i].card);
      if (!v || seen[v.vod_id]) continue;
      seen[v.vod_id] = 1;
      out.push(v);
    }
    return out;
  }
  // 首页兜底：日历失败/无条目时回退最新目录，只留六类白名单、100 条，
  // 保持目录接口原序（latest_catalog 本身即最新序），首页绝不空白。
  async function homeFallback() {
    var out = [], seen = {};
    for (var page = 1; page <= 3 && out.length < 100; page++) {
      var j = await apiGet("/v1/browse/catalog?" + qs({
        intent: "latest_catalog", page: String(page), limit: "60" }));
      var cards = arr(j.cards);
      if (!cards.length) break;
      var anyKnown = cards.some(function (c) { return cardKind(c) !== "unknown"; });
      for (var i = 0; i < cards.length && out.length < 100; i++) {
        var kind = cardKind(cards[i]);
        if (!HOME_KINDS[kind] && (anyKnown || kind !== "unknown")) continue;
        var v = toVod(cards[i]);
        if (!v || seen[v.vod_id]) continue;
        seen[v.vod_id] = 1;
        out.push(v);
      }
      if (!(j.pagination && j.pagination.has_more)) break;
    }
    return out;
  }

  /* ── TMDB 核实：老资源清晰度更新降权（用户 2026-12-20）
     日历按站点更新周期排，老旧资源今天更新了清晰度也会进当日日历占前面。
     用 TMDB 真实播出情况判读：剧集看 last_episode_to_air.air_date，
     电影看 release_date。只核实「可疑」条目（年份非今年，或标签含资源/
     清晰度更新类文案），今年新作直接算真更新，省请求（桥接不支持并发）。
     分层稳定排序：真更新(0) > 未匹配/核实失败(1) > 老资源(2)，层内保持
     日历原序。匹配不到不误杀。结果模块级缓存，首页与分类共用。 */
  function tmdbCfg() {
    if (ext.tmdbVerify === false) return null;
    var key = str(ext.tmdbApiKey || ext.tmdbKey || ext.tmdb_api_key).trim();
    var token = str(ext.tmdbToken || ext.tmdb_token).trim();
    var base = str(ext.tmdbBase || ext.tmdbProxy || ext.tmdb_base).trim().replace(/\/+$/, "");
    if (!key && !token && !base) return null;
    return { key: key, token: token, base: base || "https://api.themoviedb.org/3" };
  }
  async function tmdbGet(cfg, path, params) {
    params = params || {};
    if (cfg.key) params.api_key = cfg.key;
    var h = { "User-Agent": UA, "Accept": "application/json" };
    if (cfg.token) h.Authorization = "Bearer " + cfg.token;
    var res = await call(cfg.base + "/" + path + "?" + qs(params), { headers: h, timeout: 6000 });
    var code = num(res.code);
    if (code && (code < 200 || code >= 300)) throw new Error("TMDB HTTP " + code);
    return JSON.parse(str(res.content));
  }
  function normTitle(s) {
    return str(s).toLowerCase()
      .replace(/[\s\-_:：·・~～!！?？,，.。'’"“”()（）\[\]【】]/g, "")
      .replace(/第[一二三四五六七八九十\d]+[季部期]/g, "")
      .replace(/(年番|剧场版|劇場版|动态漫|真人版)$/, "");
  }
  function tmdbSuspect(card, today) {
    var label = str(card.latest_episode_label || card.remarks);
    if (/资源更新|清晰度|画质|修复|重制|蓝光更新|4k更新/i.test(label)) return true;
    var y = num(card.year);
    return y > 0 && y < num(today.iso.slice(0, 4));
  }
  async function tmdbVerdict(cfg, card, entryDate, today) {
    var media = cardKind(card) === "movie" ? "movie" : "tv";
    var title = str(card.title || card.normalized_title);
    var year = num(card.year);
    // 缓存键带日历日+今天：判定是相对日历日算的，跨天同一部剧真更新了
    // 必须重核，不能让昨天的老资源判定在模块存活期间一直压着它；
    // 同一天内首页与分类同条目仍共用缓存，不重复请求。
    var ck = media + "|" + normTitle(title) + "|" + year + "|" +
      (entryDate || today.iso) + "|" + today.iso;
    if (sh.tmdbCache[ck]) return sh.tmdbCache[ck];
    var verdict = { tier: 1, why: "unmatched" };
    try {
      var params = { query: title, language: "zh-CN", page: "1" };
      if (year) params[media === "movie" ? "primary_release_year" : "first_air_date_year"] = String(year);
      var body = await tmdbGet(cfg, "search/" + media, params);
      var nt = normTitle(title), best = null, bestScore = 0;
      arr(body.results).forEach(function (r, idx) {
        var score = 0;
        [r.name, r.title, r.original_name, r.original_title].forEach(function (n) {
          var nn = normTitle(n);
          if (!nn || !nt) return;
          if (nn === nt) score = Math.max(score, 100);
          else if (nn.indexOf(nt) === 0 || nt.indexOf(nn) === 0) score = Math.max(score, 60);
          else if (nn.indexOf(nt) >= 0 || nt.indexOf(nn) >= 0) score = Math.max(score, 30);
        });
        var ry = num(str(r.first_air_date || r.release_date).slice(0, 4));
        if (year && ry === year) score += 10;
        else if (year && ry && Math.abs(ry - year) > 2) score -= 20;
        score -= idx * 0.01;
        if (score > bestScore) { bestScore = score; best = r; }
      });
      if (best && bestScore >= 60) {
        var detail = await tmdbGet(cfg, media + "/" + best.id, { language: "zh-CN" });
        var firstAir = str(detail.first_air_date || detail.release_date ||
          best.first_air_date || best.release_date);
        var lastAir = media === "tv"
          ? str(detail.last_episode_to_air && detail.last_episode_to_air.air_date) : "";
        var ref = entryDate || today.iso;
        var ageDays = function (iso) {
          return Math.round((Date.parse(ref) - Date.parse(iso)) / 86400000);
        };
        if (media === "movie") {
          if (firstAir) verdict = ageDays(firstAir) <= 120
            ? { tier: 0, why: "movie-release " + firstAir }
            : { tier: 2, why: "movie-old " + firstAir };
        } else if (lastAir) {
          // 最新集在日历日 21 天内播出 = 真更新；播出已久 = 老资源换清晰度
          verdict = ageDays(lastAir) <= 21
            ? { tier: 0, why: "last-ep " + lastAir }
            : { tier: 2, why: "stale-last-ep " + lastAir };
        } else if (firstAir && ageDays(firstAir) <= 120) {
          verdict = { tier: 0, why: "new-series " + firstAir };
        }
        verdict.tmdbId = best.id;
        verdict.lastAir = lastAir;
        verdict.firstAir = firstAir;
      }
    } catch (err) { /* 核实失败按未匹配处理，不误杀 */ }
    sh.tmdbCache[ck] = verdict;
    return verdict;
  }
  // entries: [{card,dateKey}]，返回分层稳定排序后的新数组；未配置 TMDB 原样返回
  async function tmdbDemote(entries) {
    var cfg = tmdbCfg();
    if (!cfg || !entries.length) return entries;
    var today = shanghaiToday();
    var budget = Math.min(60, num(ext.tmdbLimit) || 40);
    var used = 0, decorated = [];
    for (var i = 0; i < entries.length; i++) {
      var x = entries[i], tier = 0;
      if (tmdbSuspect(x.card, today)) {
        if (used < budget) {
          used++;
          tier = (await tmdbVerdict(cfg, x.card, x.dateKey, today)).tier;
        } else tier = 1;
      }
      decorated.push({ x: x, idx: i, tier: tier });
    }
    decorated.sort(function (a, b) { return a.tier - b.tier || a.idx - b.idx; });
    return decorated.map(function (d) { return d.x; });
  }

  async function homeVod() {
    var entries = await fetchHomeCalendar();
    var list = entries ? entriesToList(await tmdbDemote(homeEntriesFrom(entries))) : [];
    if (!list.length) list = await homeFallback();
    if (!list.length) throw new Error("首页无可用内容（追剧日历与最新目录均为空）");
    return ret({ list: list });
  }
  function homeEntriesFrom(entries) {
    var anyKnown = false;
    for (var i = 0; i < entries.length; i++) {
      entries[i].kind = cardKind(entries[i].card);
      if (entries[i].kind !== "unknown") anyKnown = true;
    }
    return entries.filter(function (x) {
      return HOME_KINDS[x.kind] || (!anyKnown && x.kind === "unknown");
    });
  }

  /* ── 分类列表 */

  // 日历卡片是否属于该分类：content_kind 直等优先，其次类型文本判读
  function categoryMatch(c, tid) {
    if (str(c.content_kind) === tid) return true;
    var t = cardText(c);
    if (tid === "short_drama") return /short_drama|微短剧|短剧/.test(t);
    if (tid === "sports") return /sports|体育/.test(t);
    return cardKind(c) === tid;
  }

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
    var cards = arr(j.cards);
    // 各分类默认按追剧日历多日倒序（用户定版，与首页同规则）：今天在前、
    // 往前逐日、跨天去重，保持日历顺序，不再按更新时间字段重排。第一页且
    // 无地区/年份/类型筛选时，把日历里该分类的多日条目按日历序提到最前
    // （目录页里没有的也补进来，TMDB 核实老资源降权）；其余情况只在本页内
    // 按日历序稳定重排。日历抓不到时保持目录接口原序。
    if (tid !== "trend" && (!e.sort || e.sort === "latest")) {
      var cal = await fetchHomeCalendar();
      if (cal && cal.length) {
        var order = {};
        cal.forEach(function (x, idx) { order[str(x.card.id)] = idx; });
        if (page === 1 && !e.area && !e.year && !e.genre) {
          var frontEntries = cal.filter(function (x) { return categoryMatch(x.card, tid); });
          frontEntries = await tmdbDemote(frontEntries);
          var front = [], frontSeen = {};
          frontEntries.forEach(function (x) {
            front.push(x.card); frontSeen[str(x.card.id)] = 1;
          });
          cards = front.concat(cards.filter(function (c) { return !frontSeen[str(c.id)]; }));
        } else {
          cards = cards.map(function (c, idx) { return { c: c, idx: idx }; })
            .sort(function (a, b) {
              var oa = order[str(a.c.id)], ob = order[str(b.c.id)];
              if (oa !== undefined && ob !== undefined) return oa - ob;
              if (oa !== undefined) return -1;
              if (ob !== undefined) return 1;
              return a.idx - b.idx;
            }).map(function (x) { return x.c; });
        }
      }
    }
    var list = toList(cards, tid);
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

    if (!eps.length) throw new Error("详情没有剧集（token 为空）@ " + base);
    // 多播放源：用最后一集采样 line_options，官方+专享都显示（只去海外/采集），4K/高码率在前
    // （源名带清晰度），每源一份完整集数列表，电视可手动选源；采样失败回退单源。
    var sources = [];
    try {
      try { await ensureSession(false); } catch (err) { }
      var sample = await apiGet("/v1/playback/resolve/" + encodeURIComponent(eps[eps.length - 1].token));
      sources = sourceLines(arr(sample.line_options));
    } catch (err) { sources = []; }
    var playFrom, playUrl;
    if (sources.length) {
      var fromParts = [], urlParts = [];
      for (var si = 0; si < sources.length; si++) {
        fromParts.push(sources[si].name);
        var pieces2 = [];
        for (k = 0; k < eps.length; k++)
          pieces2.push(eps[k].name + "$" + eps[k].token + "@@dpd@@" + encodeURIComponent(sources[si].key));
        urlParts.push(pieces2.join("#"));
      }
      playFrom = fromParts.join("$$$");
      playUrl = urlParts.join("$$$");
    } else {
      playFrom = "懂片帝";
      var pieces = [];
      for (k = 0; k < eps.length; k++) pieces.push(eps[k].name + "$" + eps[k].token);
      playUrl = pieces.join("#");
    }

    var genres = arr(j.genres).join(" ");
    var actors = arr(j.actors).join(" ");
    var directors = arr(j.directors).join(" ");

    return ret({
      list: [{
        vod_id: vid,
        vod_name: str(j.title || j.normalized_title),
        vod_pic: str(j.poster_url || j.backdrop_url),
        vod_remarks: (cardKind(j) === "movie" && ratingOf(j)) || str(j.remarks || j.episode_progress_text),
        vod_score: ratingOf(j) ? ratingOf(j).slice(1) : "",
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
  function isOverseasLine(l) {   // 海外线路不显示（含海外4K）
    var t = (lineText(l) + " " + str(l.region) + " " + str(l.area) + " " + str(l.line_region)).toLowerCase();
    return t.indexOf("海外") >= 0 || t.indexOf("overseas") >= 0 ||
           t.indexOf("foreign") >= 0 || /(^|[^a-z])global([^a-z]|$)/.test(t);
  }
  function lineBitrate(l) {   // 归一 kbps：字段优先，标签里「12Mbps/8000kbps/码率12M」兜底
    var fields = [l.bitrate, l.bit_rate, l.bandwidth, l.rate_kbps, l.kbps, l.mbps, l.rate];
    for (var i = 0; i < fields.length; i++) {
      var n = num(fields[i]);
      if (n > 0) return n < 100 ? n * 1000 : n;   // <100 视为 Mbps
    }
    var t = (lineText(l) + " " + str(l.bitrate_label)).toLowerCase();
    var m = t.match(/([0-9]+(?:\.[0-9]+)?)\s*(mbps|m\s*码|码率\s*[:：]?\s*([0-9]+(?:\.[0-9]+)?)\s*m)/);
    if (m) return num(m[1] || m[3]) * 1000;
    m = t.match(/([0-9]+(?:\.[0-9]+)?)\s*kbps/);
    if (m) return num(m[1]);
    return 0;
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
    if (isOverseasLine(l)) return 9;   // 海外：任何层级不放行、不显示
    var src = lineSource(l), q = lineQuality(l);
    if ((src === "official" || src === "exclusive") && q >= 1080) return 0;   // 官方+专享 1080P/4K 都显示
    if (src === "official" || src === "exclusive") return 1;                // 官方/专享其它/未标注清晰度（无 tier0 时放宽）
    return 2;                                        // 采集等（完全无官方/专享时才兜底）
  }

  function lineRank(l, prefer) {
    // 数值越小越靠前：层级 → 清晰度高在前(4K>1080>720) → 码率高在前 →
    // ext.line 指定 → 直链优先于票据(少一次 resolve) → 站点 selected。
    var score = lineTier(l) * 10000000;
    score -= lineQuality(l) * 1000;
    score -= Math.min(lineBitrate(l), 50000) / 10;
    var src = lineSource(l);
    score += src === "official" ? 0 : src === "exclusive" ? 2 : 4;   // 同档官方>专享
    var label = lineText(l);
    var prov = str(l.provider_id);
    if (prefer && (prov.indexOf(prefer) >= 0 || label.indexOf(prefer) >= 0)) score -= 100000;
    var kind = str(l.url_kind);
    if (kind === "m3u8") score += 0;
    else if (kind === "mp4") score += 5;
    else if (isOfficialTicket(l)) score += 25;
    else score += 30;
    if (l.selected === true) score -= 0.5;
    return score;
  }

  function pickLines(lines, selector) {
    var prefer = str(ext.line);
    var cand = [];
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i];
      if (!str(l.url)) continue;
      if (num(l.minimum_user_level) > 0 && !loggedIn() && !(selector && lineMatches(l, selector))) continue;
      cand.push(l);
    }
    // 全量收集后分层：只留官方+专享 1080P/4K（只过滤海外，采集不显示）；
    // 一条官方/专享都没有时才放宽（官方/专享其它清晰度→全部非海外），海外永不放行。
    cand = cand.filter(function (l) { return !isOverseasLine(l); });
    var bestTier = 2;
    for (i = 0; i < cand.length; i++) bestTier = Math.min(bestTier, lineTier(cand[i]));
    cand = cand.filter(function (l) { return lineTier(l) === bestTier; });
    cand.sort(function (a, b) { return lineRank(a, prefer) - lineRank(b, prefer); });
    if (selector) {
      // 电视手动选源：所选线路排最前，其余同层线路作回退（选源不等于锁死一条）。
      var sel = cand.filter(function (l) { return lineMatches(l, selector); });
      if (sel.length) cand = sel.concat(cand.filter(function (l) { return !lineMatches(l, selector); }));
    }
    var out = [], officialUsed = 0;
    for (var k = 0; k < cand.length && out.length < MAX_LINES; k++) {
      if (isOfficialTicket(cand[k]) && officialUsed >= OFFICIAL_LINES) continue;
      if (isOfficialTicket(cand[k])) officialUsed++;
      cand[k]._dpdTier = bestTier;   // 0=官方/专享1080/4K，1/2=放宽兜底（成功响应不能带 msg 标注）
      out.push(cand[k]);
    }
    return out;
  }


  /* ── 多播放源分组：详情页把官方+专享各线路列为独立源（只去海外/采集），电视可手动选源。
     线路只在 resolve(集) 时才知道，详情用最后一集采样 line_options 分组；
     每源集 token 后缀 @@dpd@@<线路键>，play() 解析后把所选线路排最前。 */
  function lineKey(l) {
    return str(l.provider_id || l.label || l.display_label || l.provider_name).trim();
  }
  function lineMatches(l, selector) {
    var sel = str(selector).trim();
    if (!sel) return false;
    return lineKey(l) === sel || str(l.label).trim() === sel ||
           str(l.display_label).trim() === sel || sourceName(l) === sel;
  }
  function sourceName(l) {
    var name = str(l.display_label || l.label || l.provider_name || l.provider_id).trim();
    var q = lineQuality(l);
    var qLabel = q >= 2160 ? "4K" : q >= 1080 ? "1080P" : q >= 720 ? "720P" : q >= 480 ? "480P" : "";
    if (qLabel && name.toLowerCase().indexOf(qLabel.toLowerCase()) < 0 &&
        !(q >= 2160 && /2160/.test(name))) {
      var src = lineSource(l) === "official" ? "官方" : lineSource(l) === "exclusive" ? "专享" : "";
      name = qLabel + (src ? "-" + src : "") + (name ? " " + name : "");
    }
    return safeName(name).replace(/\$+/g, "＄") || "懂片帝";
  }
  function sourceLines(lines) {
    var cand = [];
    for (var i = 0; i < lines.length; i++) {
      if (str(lines[i].url)) cand.push(lines[i]);
    }
    cand = cand.filter(function (l) { return !isOverseasLine(l); });
    if (!cand.length) return [];
    var bestTier = 2;
    for (i = 0; i < cand.length; i++) bestTier = Math.min(bestTier, lineTier(cand[i]));
    cand = cand.filter(function (l) { return lineTier(l) === bestTier; });
    cand.sort(function (a, b) { return lineRank(a, str(ext.line)) - lineRank(b, str(ext.line)); });
    var out = [], seenKey = {}, seenName = {};
    for (var k = 0; k < cand.length && out.length < MAX_LINES; k++) {
      var key = lineKey(cand[k]);
      if (!key || seenKey[key]) continue;
      seenKey[key] = 1;
      var name = sourceName(cand[k]);
      if (seenName[name]) name = name + " " + key;   // 同名源加 provider 区分
      seenName[name] = 1;
      out.push({ key: key, name: name, line: cand[k] });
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
    // 多源选择器：详情集 token 后缀 @@dpd@@<线路键>；无后缀时用 flag（源名）匹配。
    var selector = "";
    var sep = token.lastIndexOf("@@dpd@@");
    if (sep > 0) {
      try { selector = decodeURIComponent(token.slice(sep + 7)); } catch (err) { selector = token.slice(sep + 7); }
      token = token.slice(0, sep);
    } else if (flag && str(flag).trim() !== "懂片帝") {
      selector = str(flag).trim();
    }
    try { await ensureSession(false); } catch (err) { /* 会话建立失败走采集线路 */ }
    var path = "/v1/playback/resolve/" + encodeURIComponent(token);
    var j = await apiGet(path);
    var lines = arr(j.line_options);
    if (!lines.length) return ret({ parse: 0, msg: "该集没有可用线路（line_options 为空）" });

    var cand = pickLines(lines, selector);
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
