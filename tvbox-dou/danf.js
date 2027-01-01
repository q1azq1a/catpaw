// Danf · 影视TV(FongMi/TV) QuickJS 源
// 把 Rex Danf 首页榜单搬到电视，7 分类：最新动漫 / 最新电视剧 / 最新电影 / 热门电视剧 / 热门电影 / 高分电视剧 / 高分电影。
// 数据来自自建管道聚合文件 danf-tv.json
// （catpaw 仓 data/，raw 优先、jsDelivr 兜底），本站只做榜单展示，不做播放解析。
// 条目 vod_id = "msearch:" + 片名（同豆瓣站）：点条目由宿主多站搜索找资源，
// 不进本站 detail/play；detail/play 只回 msg 说明（兜底，正常不会被调用）。
//
// 部署：与 tvbox.json 同目录，配置里写
// {"key":"danf","name":"「荐」Danf","type":3,"api":"./danf.js",
// "searchable":1,"quickSearch":1,"filterable":0,"changeable":0,"timeout":30,
// "ext":{}}
// ext 可选：url（单个数据地址）/ urls（地址数组，按序尝试）、
// cacheMinutes（缓存分钟数，默认 60）、timeoutMs（单次请求超时，默认 15000）、
// json:false（返回对象而非 JSON 字符串，默认字符串，同 dongpiandi.js）。
//
// 数据形态兼容（管道产物字段名以现行 data/*.json 为准，另做宽容解析）：
// {rows:[{title,items:[...]}]} / {categories|lists|sections|groups:[...]} /
// {"最新·国漫":[...],...} 行名映射 / [{title,items}] / 外层再包一层 {data:...}
// 行结构两种都认：26 行（最新·*/热门·*/高分·* 等，按行名合并进 4 分类）与
// 已分组（最新动漫/最新/热门/高分 4 组，或最新/热门/高分 3 组——3 组时「最新」
// 组内带来源行名 sourceRow/row/remarks 的动漫条目会拆到最新动漫）。
// 条目字段：title/name/displayTitle、posterPath/backdropPath（TMDB 相对路径自动拼
// 图床）或 poster/pic/cover/sourceCover 直链、rating/doubanRating/bgmRating/score、
// episodeText/remarks、releaseDate/year、description/overview。
// 行名兼容 Rex 原名：最热门·X ≡ 热门·X、新剧来袭 ≡ 新片来袭（归一后匹配）。
//
// 说明：
// * 只用注入的 net/http（call 实现照 dongpiandi.js 最小版），不自建请求栈。
// * home() 静态返回 4 分类不联网（秒开）；数据在 homeVod/category/search 时
// 懒加载，模块级缓存（跨实例复用），刷新失败时用旧缓存兜底。
// * 合并去重按同名同年（保留先出现的一条，行序按下方 ROW_NAMES）；
// 角标（宿主卡片只有左下 remarks 位）：「更新到n集·★9.1」，有总集数「更新到n/总集·★9.1」，
// 完结「全n集·★9.1」，电影只「★9.1」；评分另进 vod_score/vod_douban_score 纯数字。
// 豆瓣海报带 @Referer 防 418 灰块。
// * 两个数据源都拉不到且无缓存时抛错说明原因，绝不返回「成功但空列表」。

var DATA_URLS = [
"https://raw.githubusercontent.com/q1azq1a/catpaw/main/data/danf-tv.json",
"https://cdn.jsdelivr.net/gh/q1azq1a/catpaw@main/data/danf-tv.json"
];
var UA = "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";
var PAGE_SIZE = 40; // 每页条数（category 靠分页翻完）
var HOME_SIZE = 60; // 首页更新推荐条数（同动漫共和国站：国漫+日漫+剧场版最新更新交错 60）
var TMDB_IMG = "https://image.tmdb.org/t/p/w500";

// 7 分类定版（2027-01-02 用户：电视剧和电影分开，最新动漫保留）
var CATEGORIES = [
{ id: "anime", name: "最新动漫" },
{ id: "latest_tv", name: "最新电视剧" },
{ id: "latest_movie", name: "最新电影" },
{ id: "hot_tv", name: "热门电视剧" },
{ id: "hot_movie", name: "热门电影" },
{ id: "top_tv", name: "高分电视剧" },
{ id: "top_movie", name: "高分电影" }
];

// 26 行行序（合并时桶内按此序排，决定去重保留哪条与展示顺序）
var ROW_NAMES = [
"最新·国漫", "最新·日漫", "最新·国产剧", "最新·欧美剧", "最新·电影",
"最新·剧场版", "最新·日剧", "最新·韩剧", "最新·国产综艺",
"热门·全球剧集", "热门·豆瓣剧集", "热门·TMDB剧集", "热门·电影",
"热门·豆瓣电影", "热门·TMDB电影", "热门·国漫", "热门·Bangumi动漫",
"热门·纪录片", "高分·TMDB剧集", "IMDb Top250剧集", "高分·TMDB电影",
"豆瓣Top250", "IMDb Top250电影", "Bangumi动漫总排行", "高分·纪录片",
"新片来袭"
];

// 返回类型兼容：同 dongpiandi.js，多数 FongMi 分支要求业务方法返回 JSON 字符串，
// 返回对象会 ClassCastException 表现为「首页空白、分类为空」。默认字符串，
// 只有 ext.json === false 时才返回对象。
var RETURN_JSON = true;

/* ───────────────────────────────── 工具 */

function num(v) {
var n = Number(v);
return isFinite(n)? n: 0;
}

function str(v) {
return v == null? "": String(v);
}

function arr(v) {
return Array.isArray(v)? v: [];
}

// 行名归一：去空白与分隔符、最热门→热门、新剧来袭→新片来袭，大小写不敏感。
// 只用于匹配，不改展示名。
function normRowName(s) {
var t = str(s).replace(/[\s·・.。\-—_\/|]+/g, "").toLowerCase();
if (t.indexOf("最热门") === 0) t = "热门" + t.slice(3);
if (t === "新剧来袭") t = "新片来袭";
return t;
}

// 片名归一（搜索匹配）：去空白标点、大小写不敏感。
function normTitle(s) {
return str(s).replace(/[\s·・.。:：,，、\-—_\/|()（）\[\]'"“”‘’!！?？]+/g, "").toLowerCase();
}

/* ───────────────────────────────── 站点实现 */

// 模块级共享缓存：TVBox 可能每集/每页新建 spider 实例，闭包缓存会反复拉数据。
// 按数据地址分桶，ext 改地址自动换桶。
var SHARED = {};
function sharedFor(key) {
if (!SHARED[key]) SHARED[key] = { rows: null, at: 0, inflight: null};
return SHARED[key];
}

function createSpider(site) {
var ext = {};
var urls = DATA_URLS.slice();
var cacheMs = 10 * 60 * 1000; // 10分钟：数据更新后电视尽快拿到新海报，勿拉长
var timeoutMs = 15000;
var sh = sharedFor(urls.join("|"));

function init(e) {
if (!e) return;
if (typeof e === "string") {
try { ext = JSON.parse(e) || {};} catch (err) { ext = {};}
} else if (typeof e === "object") {
ext = e;
}
var us = [];
if (Array.isArray(ext.urls)) us = ext.urls;
else if (ext.url) us = str(ext.url).split(/[,;\s]+/);
us = us.map(function (u) { return str(u).trim();})
.filter(function (u) { return /^https?:\/\//i.test(u);});
if (us.length) urls = us;
if (num(ext.cacheMinutes) > 0) cacheMs = num(ext.cacheMinutes) * 60 * 1000;
if (num(ext.timeoutMs) > 0) timeoutMs = num(ext.timeoutMs);
if (ext.json === false) RETURN_JSON = false;
sh = sharedFor(urls.join("|"));
}

function ret(o) {
return RETURN_JSON? JSON.stringify(o): o;
}

/* ── 网络：只用注入的 net/http，兼容「对象」与「JSON 字符串」两种返回
（照 dongpiandi.js call 最小版，去掉懂片帝专属的 cookie 捕获） */

async function call(url, options) {
var res;
if (typeof net!== "undefined" && net && typeof net.req === "function") {
res = await net.req(url, options);
} else if (typeof net!== "undefined" && net && typeof net.http === "function") {
res = await net.http(url, options);
} else if (typeof http === "function") {
res = await http(url, options); // 部分分支：全局 http
} else {
throw new Error("运行环境未注入 net/http，无法联网（换官方 FongMi 版本或检查运行时）");
}
if (typeof res === "string") {
try { res = JSON.parse(res);} catch (err) { res = { code: 200, content: res};}
}
if (!res || typeof res!== "object") throw new Error("网络返回异常：" + str(res));
return res;
}

/* ── 数据拉取与缓存：raw 优先、jsDelivr 兜底；新鲜缓存直接用，
过期刷新失败用旧缓存，都没有才抛错 */

async function fetchRows() {
var errs = [];
for (var i = 0; i < urls.length; i++) {
try {
var bust = urls[i] + (urls[i].indexOf("?")>=0?"&":"?") + "v=" + Math.floor(Date.now()/600000);
var res = await call(bust, {
headers: { "User-Agent": UA, "Accept": "application/json, */*;q=0.8"},
timeout: timeoutMs
});
var code = num(res.code);
if (code && (code < 200 || code >= 300)) throw new Error("HTTP " + code);
var text = str(res.content);
if (!text) throw new Error("返回为空");
var json;
try { json = JSON.parse(text);} catch (err) { throw new Error("JSON 解析失败");}
var rows = parseRows(json);
if (!rows.length) throw new Error("JSON 里没解析到任何榜单行");
return rows;
} catch (err) {
errs.push(urls[i] + "：" + (err && err.message? err.message: str(err)));
}
}
throw new Error("Danf 榜单数据拉取失败（" + errs.join("；") + "）");
}

async function loadRows() {
if (sh.rows && Date.now() - sh.at < cacheMs) return sh.rows;
if (!sh.inflight) {
sh.inflight = fetchRows().then(function (rows) {
sh.rows = rows;
sh.at = Date.now();
sh.inflight = null;
return rows;
}, function (err) {
sh.inflight = null;
if (sh.rows) return sh.rows; // 刷新失败用旧缓存，不让首页空白
throw err;
});
}
return sh.inflight;
}

/* ── danf-tv.json 解析：归一成 [{name, items:[原始条目]}]，保持文件内行序 */

function rowItemsOf(o) {
if (Array.isArray(o)) return o;
if (!o || typeof o!== "object") return null;
var keys = ["items", "list", "data", "vods", "cards", "results"];
for (var i = 0; i < keys.length; i++) {
if (Array.isArray(o[keys[i]])) return o[keys[i]];
}
return null;
}

function rowNameOf(o) {
return str(o.title || o.name || o.type_name || o.label || o.key || o.id).trim();
}

function parseRows(json) {
var root = json;
// 外层包一层 {data: {...}} 时下钻一层（data 本身是行数组则不下钻，交给下面）
if (root && typeof root === "object" &&!Array.isArray(root) &&
root.data && typeof root.data === "object" &&!Array.isArray(root.data) &&
!rowItemsOf(root)) {
root = root.data;
}
var out = [];
var list = null;
if (Array.isArray(root)) {
list = root;
} else if (root && typeof root === "object") {
var keys = ["rows", "categories", "lists", "sections", "groups", "class"];
for (var i = 0; i < keys.length; i++) {
if (root[keys[i]] && typeof root[keys[i]] === "object") { list = root[keys[i]]; break;}
}
// {data:[行,...]}：data 是行数组时直接用（行元素本身带 items 才算行数组）
if (!list && Array.isArray(root.data) && root.data.length &&
root.data[0] && typeof root.data[0] === "object" && rowItemsOf(root.data[0])) {
list = root.data;
}
if (!list) list = root; // 行名 → 条目数组 的映射形态
}
if (Array.isArray(list)) {
for (var j = 0; j < list.length; j++) {
var r = list[j];
if (!r || typeof r!== "object") continue;
var items = rowItemsOf(r);
if (!items) continue; // 不是行（可能是散条目），跳过
out.push({ name: rowNameOf(r), items: items});
}
} else if (list && typeof list === "object") {
for (var k in list) {
if (!Object.prototype.hasOwnProperty.call(list, k)) continue;
var its = rowItemsOf(list[k]);
if (its) out.push({ name: k, items: its});
}
}
return out;
}

// 行名 → 4 分类桶：
// 最新·国漫/日漫/剧场版 → anime（最新动漫）；其余最新·*、新片来袭 → latest；
// 热门·*/最热门·* → hot；高分·*、IMDb/豆瓣 Top250、Bangumi动漫总排行 → top。
// 已分组行名（最新动漫/最新/热门/高分 或 anime/latest/hot/top）直接入对应桶。
// 认不出的行返回 null（进 extras，分类不展示、搜索仍可命中）。
function classifyRow(name) {
var n = normRowName(name);
if (!n) return null;
// 7 分类组名/id 直入
var direct = { "最新动漫":"anime", "动漫":"anime", "anime":"anime", "latestanime":"anime",
"最新电视剧":"latest_tv", "latesttv":"latest_tv", "latest_tv":"latest_tv",
"最新电影":"latest_movie", "latestmovie":"latest_movie", "latest_movie":"latest_movie",
"热门电视剧":"hot_tv", "hottv":"hot_tv", "hot_tv":"hot_tv",
"热门电影":"hot_movie", "hotmovie":"hot_movie", "hot_movie":"hot_movie",
"高分电视剧":"top_tv", "toptv":"top_tv", "top_tv":"top_tv",
"高分电影":"top_movie", "topmovie":"top_movie", "top_movie":"top_movie" };
if (direct[n]) return direct[n];
// 旧 4 组名：无来源拆分时的兜底桶（有 from/sourceRow 时按子行拆，见 buildBuckets）
if (n === "最新" || n === "latest") return "latest_tv";
if (n === "热门" || n === "hot") return "hot_tv";
if (n === "高分" || n === "top") return "top_tv";
if (n === "新片来袭") return "latest_tv"; // 剧影混合，归最新电视剧（备注保留来源）
var isMovie = n.indexOf("电影") >= 0 || n === "豆瓣top250";
if (n.indexOf("最新") === 0) {
var suffix = n.slice(2);
if (suffix === "国漫" || suffix === "日漫" || suffix === "剧场版") return "anime";
return isMovie ? "latest_movie" : "latest_tv";
}
if (n.indexOf("热门") === 0) return isMovie ? "hot_movie" : "hot_tv";
if (n.indexOf("高分") === 0) return isMovie ? "top_movie" : "top_tv";
if (n.indexOf("top250") >= 0) return n.indexOf("电影") >= 0 || n === "豆瓣top250" ? "top_movie" : "top_tv";
if (n.indexOf("总排行") >= 0) return "top_tv"; // Bangumi动漫总排行
return null;
}

function isGroupName(name) {
var n = normRowName(name);
return ["最新动漫","动漫","anime","latestanime","最新","latest","热门","hot","高分","top",
"最新电视剧","latesttv","latest_tv","最新电影","latestmovie","latest_movie",
"热门电视剧","hottv","hot_tv","热门电影","hotmovie","hot_movie",
"高分电视剧","toptv","top_tv","高分电影","topmovie","top_movie"].indexOf(n) >= 0;
}

// 条目自带来源行名（已分组数据里拆桶/保留来源用）：显式字段优先，
// 其次 remarks/episodeText 里出现的已知 26 行名。
function itemSourceRow(c) {
var fields = [c.from, c.sourceRow, c.rowName, c.sourceRowName, c.row, c.fromRow,
c.category, c.type_name, c.source];
for (var i = 0; i < fields.length; i++) {
var v = str(fields[i]).trim();
if (v && classifyRow(v)) return v;
}
var text = str(c.remarks || c.episodeText || c.vod_remarks);
for (var j = 0; j < ROW_NAMES.length; j++) {
if (text.indexOf(ROW_NAMES[j]) >= 0) return ROW_NAMES[j];
}
return "";
}

// 解析出的行 → 4 桶 [{card, sourceRow}] + extras。
// 桶内顺序：已知 26 行按 ROW_NAMES 序、分组行按 CATEGORIES 序、其余按文件序；
// 同桶内同名同年去重保留先出现的一条。
function buildBuckets(rows) {
var buckets = {}, seen = {};
CATEGORIES.forEach(function (c) { buckets[c.id] = []; seen[c.id] = {}; });
var extras = [];
function rowRank(name) {
var n = normRowName(name);
for (var i = 0; i < ROW_NAMES.length; i++) {
if (normRowName(ROW_NAMES[i]) === n) return i;
}
for (var j = 0; j < CATEGORIES.length; j++) {
if (normRowName(CATEGORIES[j].name) === n || n === CATEGORIES[j].id) return 100 + j;
}
return 200;
}
var ordered = rows.map(function (r, i) { return { r: r, i: i, rank: rowRank(r.name) }; })
.sort(function (a, b) { return a.rank - b.rank || a.i - b.i; })
.map(function (x) { return x.r; });
for (var i = 0; i < ordered.length; i++) {
var row = ordered[i];
var bucket = classifyRow(row.name);
if (!bucket) { extras.push(row); continue; }
var grouped = isGroupName(row.name);
for (var j = 0; j < row.items.length; j++) {
var c = row.items[j];
if (!c || typeof c !== "object") continue;
var name = nameOf(c);
if (!name) continue;
var sourceRow = row.name;
var target = bucket;
// 分组行（尤其 3 组的「最新」）里条目自带来源行名时按来源拆桶，
// 如最新组里的最新·国漫条目进最新动漫；具体行则以行名为准不拆。
if (grouped) {
var src = itemSourceRow(c);
if (src) { sourceRow = src; target = classifyRow(src) || bucket; }
}
var key = normTitle(name) + "|" + yearOf(c);
if (seen[target][key]) continue;
seen[target][key] = 1;
buckets[target].push({ card: c, sourceRow: sourceRow });
}
}
return { buckets: buckets, extras: extras };
}

/* ── 条目 → vod */

function nameOf(c) {
return str(c.title || c.name || c.vod_name || c.displayTitle ||
c.sourceTitle || c.originalTitle).trim();
}

function picOf(c) {
var direct = str(c.vod_pic || c.pic || c.poster || c.cover ||
c.sourceCover || c.image).trim();
var path = str(c.posterPath || c.poster_path || c.backdropPath ||
c.backdrop_path).trim();
var url = "";
// 海报兜底顺序 TMDB -> IMDb -> 豆瓣：posterPath(TMDB) 优先于直链图
if (/^https?:\/\//i.test(path)) url = path;
else if (path) url = TMDB_IMG + (path.charAt(0) === "/"? path: "/" + path);
else url = direct;
// 豆瓣图床防盗链：裸 URL 返回 418（海报灰块主因），带 @Referer 后缀宿主才带头请求
if (/doubanio\.com/i.test(url) && url.indexOf("@Referer=") < 0) {
url += "@Referer=https://movie.douban.com/";
}
// 国外图床（TMDB/IMDb/TVMaze/Bangumi）电视直连不通/极慢（2027-01-02 真机一堆空封面，
// 线上 URL 本身全 200）：走 weserv 图片代理并缩到宽 400，豆瓣国内图床保持直连
if (/^https?:\/\/(image\.tmdb\.org|m\.media-amazon\.com|static\.tvmaze\.com|lain\.bgm\.tv)\//i.test(url)) {
url = "https://images.weserv.nl/?url=" + encodeURIComponent(url) + "&w=400";
}
return url;
}

// 评分：0~10 直接用、10~100 按百分制折算；无有效评分返回 ""（不编造）
function ratingOf(c) {
var fields = [c.rating, c.doubanRating, c.bgmRating, c.score,
c.vote_average, c.douban_rating, c.imdbRating, c.rate];
for (var i = 0; i < fields.length; i++) {
var v = fields[i];
if (v === undefined || v === null || v === "") continue;
var n = typeof v === "number"? v: parseFloat(str(v));
if (!isFinite(n) || n <= 0) continue;
if (n > 10 && n <= 100) n = n / 10;
if (n > 10) continue;
return (Math.round(n * 10) / 10).toFixed(1);
}
// danf-tv.json 条目评分只在 remarks 的「★8.3」里，解析出来放 vod_score（纯数字，宿主右上角标位）
var m = /★\s*(\d+(?:\.\d+)?)/.exec(str(c.remarks || c.episodeText || ""));
if (m) {
var rn = parseFloat(m[1]);
if (isFinite(rn) && rn > 0 && rn <= 10) return (Math.round(rn * 10) / 10).toFixed(1);
}
return "";
}

function yearOf(c) {
var y = str(c.year).trim();
if (/^\d{4}/.test(y)) return y.slice(0, 4);
var d = str(c.releaseDate || c.first_air_date || c.release_date || c.date).trim();
if (/^\d{4}/.test(d)) return d.slice(0, 4);
return "";
}

// remarks（宿主左下角标位，用户 2027-01-02 定版）：
// 连载「更新到n集·★9.1」，有总集数「更新到n/总集·★9.1」，完结「全n集·★9.1」，
// 电影只「★9.1」；无评分省略★段，无集数只留★段。综艺「更新到n期·★9.1」，
// 新片来袭保留上线日期「2027-01-02 上线·★9.1」。数据无季信息，不编 S05 前缀。
function remarksOf(c, rating, sourceRow, categoryName) {
var ep = str(c.episodeText || c.remarks || c.vod_remarks ||
c.latest_episode_label || c.subtitle).trim();
// 去掉评分段、来源行前缀与首尾分隔符
ep = ep.replace(/★\s*\d+(?:\.\d+)?/g, "");
for (var i = 0; i < ROW_NAMES.length; i++) ep = ep.split(ROW_NAMES[i]).join("");
ep = ep.replace(/^\s*·\s*/, "").replace(/\s*·\s*$/, "").trim();
var star = rating? "★" + rating: "";
// 电影只显评分：分类/来源行带「电影」、豆瓣Top250（电影榜）、条目自带 movie 类型
var isMovie = str(categoryName).indexOf("电影") >= 0 ||
str(sourceRow).indexOf("电影") >= 0 || normRowName(sourceRow) === "豆瓣top250" ||
c.mediaType === "movie" || c.media_type === "movie" || c.type === "movie";
if (isMovie) return star;
var label = "";
var m, cur, tot;
// 当前+总集数组合先判：「更新至2/12集」「更新至2集·共12集」「共12集·更新至2集」
if ((m = /更新[至到]\s*(\d+)\s*\/\s*(\d+)\s*集?/.exec(ep)) ||
(m = /(\d+)\s*\/\s*(\d+)\s*集/.exec(ep))) {
label = "更新到" + parseInt(m[1], 10) + "/" + parseInt(m[2], 10) + "集";
} else if ((cur = /更新[至到]\s*(\d+)\s*[集话]/.exec(ep)) &&
(tot = /(?:全|共)\s*(\d+)\s*[集话]|(\d+)\s*[集话]全/.exec(ep))) {
label = "更新到" + parseInt(cur[1], 10) + "/" + parseInt(tot[1] || tot[2], 10) + "集";
} else if ((m = /(\d+)\s*[集话]全|全\s*(\d+)\s*[集话]|共\s*(\d+)\s*[集话]/.exec(ep))) {
label = "全" + parseInt(m[1] || m[2] || m[3], 10) + "集";
} else if ((m = /更新[至到]\s*(\d+)\s*期/.exec(ep))) {
label = "更新到" + parseInt(m[1], 10) + "期";
} else if ((m = /更新[至到]\s*(\d+)\s*[集话]/.exec(ep))) {
label = "更新到" + parseInt(m[1], 10) + "集";
} else if ((m = /^(\d+)\s*集$/.exec(ep))) {
label = "更新到" + parseInt(m[1], 10) + "集";
// 动漫共和国 continu 原文：「03|周五10:00更」「1#周五22:30更」「1全」「1080P」
} else if ((m = /^(\d+)\s*全/.exec(ep))) {
label = "全" + parseInt(m[1], 10) + "集";
} else if ((m = /^(\d+)\s*[#|]/.exec(ep))) {
label = "更新到" + parseInt(m[1], 10) + "集";
} else if (/^(1080P|720P|正片|HD)$/i.test(ep)) {
label = "";
} else {
label = ep; // 上线日期等原文保留
}
if (label && star) return label + "·" + star;
return label || star;
}

// 桶内条目 [{card, sourceRow}] → vod 列表：同名不同年搜索词加年份防 vod_id
// 撞车被宿主去重（同 Imdb250 的做法）；同名同年已在 buildBuckets 去重，
// 这里再按 vod_id 兜底去重。typeName 为空时逐条用来源行名（搜索用）。
function toList(entries, typeName) {
var cards = [];
var nameCount = {};
var i, e, name;
for (i = 0; i < entries.length; i++) {
e = entries[i];
if (!e || !e.card) continue;
name = nameOf(e.card);
if (!name) continue;
cards.push(e);
nameCount[name] = (nameCount[name] || 0) + 1;
}
var out = [];
var seen = {};
for (i = 0; i < cards.length; i++) {
e = cards[i];
var c = e.card;
name = nameOf(c);
var year = yearOf(c);
var keyword = (nameCount[name] > 1 && year)? name + " " + year: name;
var vid = "msearch:" + keyword;
if (seen[vid]) continue;
seen[vid] = 1;
var rating = ratingOf(c);
var vod = {
vod_id: vid,
vod_name: name,
vod_pic: picOf(c),
vod_remarks: remarksOf(c, rating, e.sourceRow, typeName),
vod_year: year,
vod_area: str(c.area || c.region),
type_name: typeName || e.sourceRow || "",
vod_content: str(c.description || c.overview)
};
if (rating) { vod.vod_score = rating; vod.vod_douban_score = rating; }
out.push(vod);
}
return out;
}

function pageSlice(list, pg) {
var total = list.length;
var pagecount = Math.max(1, Math.ceil(total / PAGE_SIZE));
var page = Math.min(Math.max(1, num(pg) || 1), pagecount);
var start = (page - 1) * PAGE_SIZE;
return {
list: list.slice(start, start + PAGE_SIZE),
page: page,
pagecount: pagecount,
limit: PAGE_SIZE,
total: total
};
}

/* ── 首页分类：静态 7 分类，不联网 */

function home(filter) {
return ret({
class: CATEGORIES.map(function (c) {
return { type_id: c.id, type_name: c.name };
})
});
}

function categoryNameOf(id) {
for (var i = 0; i < CATEGORIES.length; i++) {
if (CATEGORIES[i].id === id) return CATEGORIES[i].name;
}
return "";
}

/* ── 动漫共和国上游（首页推荐实时拉，加密协议同 Rex dmghg 模块） ── */
var BASE = "http://bkbfdm.cenmo.fun";
var AUTH_KEY = "ziISjqkXPsGUMRNGyWigxDGtJbfTdcGv";
var AUTH_IV = "WonrnVkxeIxDcFbv";
var RSA_N_HEX = "bdb1e04c2ec2e43729b1cec63c366d0f967da905e884e6f9743bf2b760319059cc3454ac4c5aefb30ff98e405010da311651c936e0ff9bcb22b4d593f1e08612db4eab0223aa14df2cbd3c692790787c0eb63d61e33b7839a1a9933279552d8c478c016c06ec77dfa2996181be1778b67c641294af31d166f05bb4a2458b52cb36f3a1aca6c5cf4394f4bbec321332fb71f7bda9f1364e5b008d988055ac958828f89ee543d224c4418b873a2abe39f3f56f822ce77aefc91140c8dee0bdfb7133d38c6a2a31a9d588cb570640e6c1ac5eac2566d85be351933ce97b8cf91498b29cff8bace433dfabb99834b1e8b4ab63052ea093d1f63f166f012bcab2791d";
var RSA_D_HEX = "11b2607c7af84f961ddbaab0afb95c1f5228d2f5ec2549ef07baf7ffc7879831e86d116129966a3a48493dce1e2a1450f40619417768213ea8343aa09cb6178bf6cdb602731550f12919566370ff775e0b7950ecaae847650901eaeb908a33bf9c852134d4c886be644aeedfcdbe1ed2d773f68fcc70575ac51da912626e8700a8e68844ff3d4ea3e3c2d8e1a25d1b95a019b819672405d3e2d57c8aff99c83667049173750340e72f3aa548c052caa156cf792541c2972bd285a038cb2f49216b552acb3e58bf9603fed19e0bb8c366b2e67d2ac93973855da1d95d7879c9f90bada851933e625c43f43ea815a6ee0b1ad55142d9df6c590b90d332c630c279";

// ===== UTF-8 =====
function utf8Encode(str) {
    var bytes = [];
    str = String(str);
    for (var i = 0; i < str.length; i++) {
        var c = str.charCodeAt(i);
        if (c < 0x80) {
            bytes.push(c);
        } else if (c < 0x800) {
            bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
        } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
            var c2 = str.charCodeAt(i + 1);
            if (c2 >= 0xdc00 && c2 <= 0xdfff) {
                var cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
                bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
                i++;
            } else {
                bytes.push(0xef, 0xbf, 0xbd);
            }
        } else {
            bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
        }
    }
    return bytes;
}
function utf8Decode(bytes) {
    var out = "";
    var i = 0;
    while (i < bytes.length) {
        var b = bytes[i] & 0xff;
        var cp;
        if (b < 0x80) { cp = b; i += 1; }
        else if ((b & 0xe0) === 0xc0) { cp = ((b & 0x1f) << 6) | (bytes[i + 1] & 0x3f); i += 2; }
        else if ((b & 0xf0) === 0xe0) { cp = ((b & 0x0f) << 12) | ((bytes[i + 1] & 0x3f) << 6) | (bytes[i + 2] & 0x3f); i += 3; }
        else if ((b & 0xf8) === 0xf0) { cp = ((b & 0x07) << 18) | ((bytes[i + 1] & 0x3f) << 12) | ((bytes[i + 2] & 0x3f) << 6) | (bytes[i + 3] & 0x3f); i += 4; }
        else { cp = 0xfffd; i += 1; }
        if (cp < 0x10000) out += String.fromCharCode(cp);
        else { cp -= 0x10000; out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff)); }
    }
    return out;
}

// ===== Base64 =====
var B64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
var B64_VAL = {};
for (var b64i = 0; b64i < B64_CHARS.length; b64i++) B64_VAL[B64_CHARS[b64i]] = b64i;
function b64Encode(bytes) {
    var out = "";
    for (var i = 0; i < bytes.length; i += 3) {
        var b0 = bytes[i] & 0xff;
        var has1 = i + 1 < bytes.length, has2 = i + 2 < bytes.length;
        var b1 = has1 ? bytes[i + 1] & 0xff : 0;
        var b2 = has2 ? bytes[i + 2] & 0xff : 0;
        out += B64_CHARS[b0 >> 2];
        out += B64_CHARS[((b0 & 0x03) << 4) | (b1 >> 4)];
        out += has1 ? B64_CHARS[((b1 & 0x0f) << 2) | (b2 >> 6)] : "=";
        out += has2 ? B64_CHARS[b2 & 0x3f] : "=";
    }
    return out;
}
function b64Decode(str) {
    var s = String(str).replace(/-/g, "+").replace(/_/g, "/").replace(/[^A-Za-z0-9+/=]/g, "");
    var bytes = [];
    var buf = 0, bits = 0;
    for (var i = 0; i < s.length; i++) {
        var ch = s[i];
        if (ch === "=") break;
        var v = B64_VAL[ch];
        if (v === undefined) continue;
        buf = (buf << 6) | v;
        bits += 6;
        if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 0xff); }
    }
    return bytes;
}
function b64UrlEncodeUtf8(str) {
    return b64Encode(utf8Encode(str)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64UrlDecodeToUtf8(b64url) {
    return utf8Decode(b64Decode(b64url));
}

// ===== MD5 =====
var MD5_K = [
    0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee, 0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501,
    0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be, 0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821,
    0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa, 0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8,
    0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed, 0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a,
    0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c, 0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70,
    0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05, 0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665,
    0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039, 0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1,
    0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1, 0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391
];
var MD5_S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
];
function md5hex(str) {
    var msg = utf8Encode(str);
    var origLen = msg.length;
    msg.push(0x80);
    while (msg.length % 64 !== 56) msg.push(0);
    var bitLenLo = (origLen << 3) >>> 0;
    var bitLenHi = Math.floor(origLen / 536870912) >>> 0;
    msg.push(bitLenLo & 0xff, (bitLenLo >> 8) & 0xff, (bitLenLo >> 16) & 0xff, (bitLenLo >> 24) & 0xff);
    msg.push(bitLenHi & 0xff, (bitLenHi >> 8) & 0xff, (bitLenHi >> 16) & 0xff, (bitLenHi >> 24) & 0xff);
    var a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    function rotl(x, n) { return ((x << n) | (x >>> (32 - n))) | 0; }
    for (var chunk = 0; chunk < msg.length; chunk += 64) {
        var M = [];
        for (var j = 0; j < 16; j++) {
            var o = chunk + j * 4;
            M[j] = (msg[o] | (msg[o + 1] << 8) | (msg[o + 2] << 16) | (msg[o + 3] << 24)) | 0;
        }
        var A = a0, B = b0, C = c0, D = d0;
        for (var i = 0; i < 64; i++) {
            var F, g;
            if (i < 16) { F = (B & C) | (~B & D); g = i; }
            else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
            else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
            else { F = C ^ (B | ~D); g = (7 * i) % 16; }
            F = (F + A + MD5_K[i] + M[g]) | 0;
            A = D; D = C; C = B;
            B = (B + rotl(F, MD5_S[i])) | 0;
        }
        a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
    }
    function wordHex(w) {
        var s = "";
        for (var k = 0; k < 4; k++) s += ("0" + ((w >> (k * 8)) & 0xff).toString(16)).slice(-2);
        return s;
    }
    return wordHex(a0) + wordHex(b0) + wordHex(c0) + wordHex(d0);
}

// ===== AES (CBC, PKCS7) =====
var AES_SBOX = [
    0x63,0x7c,0x77,0x7b,0xf2,0x6b,0x6f,0xc5,0x30,0x01,0x67,0x2b,0xfe,0xd7,0xab,0x76,
    0xca,0x82,0xc9,0x7d,0xfa,0x59,0x47,0xf0,0xad,0xd4,0xa2,0xaf,0x9c,0xa4,0x72,0xc0,
    0xb7,0xfd,0x93,0x26,0x36,0x3f,0xf7,0xcc,0x34,0xa5,0xe5,0xf1,0x71,0xd8,0x31,0x15,
    0x04,0xc7,0x23,0xc3,0x18,0x96,0x05,0x9a,0x07,0x12,0x80,0xe2,0xeb,0x27,0xb2,0x75,
    0x09,0x83,0x2c,0x1a,0x1b,0x6e,0x5a,0xa0,0x52,0x3b,0xd6,0xb3,0x29,0xe3,0x2f,0x84,
    0x53,0xd1,0x00,0xed,0x20,0xfc,0xb1,0x5b,0x6a,0xcb,0xbe,0x39,0x4a,0x4c,0x58,0xcf,
    0xd0,0xef,0xaa,0xfb,0x43,0x4d,0x33,0x85,0x45,0xf9,0x02,0x7f,0x50,0x3c,0x9f,0xa8,
    0x51,0xa3,0x40,0x8f,0x92,0x9d,0x38,0xf5,0xbc,0xb6,0xda,0x21,0x10,0xff,0xf3,0xd2,
    0xcd,0x0c,0x13,0xec,0x5f,0x97,0x44,0x17,0xc4,0xa7,0x7e,0x3d,0x64,0x5d,0x19,0x73,
    0x60,0x81,0x4f,0xdc,0x22,0x2a,0x90,0x88,0x46,0xee,0xb8,0x14,0xde,0x5e,0x0b,0xdb,
    0xe0,0x32,0x3a,0x0a,0x49,0x06,0x24,0x5c,0xc2,0xd3,0xac,0x62,0x91,0x95,0xe4,0x79,
    0xe7,0xc8,0x37,0x6d,0x8d,0xd5,0x4e,0xa9,0x6c,0x56,0xf4,0xea,0x65,0x7a,0xae,0x08,
    0xba,0x78,0x25,0x2e,0x1c,0xa6,0xb4,0xc6,0xe8,0xdd,0x74,0x1f,0x4b,0xbd,0x8b,0x8a,
    0x70,0x3e,0xb5,0x66,0x48,0x03,0xf6,0x0e,0x61,0x35,0x57,0xb9,0x86,0xc1,0x1d,0x9e,
    0xe1,0xf8,0x98,0x11,0x69,0xd9,0x8e,0x94,0x9b,0x1e,0x87,0xe9,0xce,0x55,0x28,0xdf,
    0x8c,0xa1,0x89,0x0d,0xbf,0xe6,0x42,0x68,0x41,0x99,0x2d,0x0f,0xb0,0x54,0xbb,0x16
];
var AES_INV_SBOX = [
    0x52,0x09,0x6a,0xd5,0x30,0x36,0xa5,0x38,0xbf,0x40,0xa3,0x9e,0x81,0xf3,0xd7,0xfb,
    0x7c,0xe3,0x39,0x82,0x9b,0x2f,0xff,0x87,0x34,0x8e,0x43,0x44,0xc4,0xde,0xe9,0xcb,
    0x54,0x7b,0x94,0x32,0xa6,0xc2,0x23,0x3d,0xee,0x4c,0x95,0x0b,0x42,0xfa,0xc3,0x4e,
    0x08,0x2e,0xa1,0x66,0x28,0xd9,0x24,0xb2,0x76,0x5b,0xa2,0x49,0x6d,0x8b,0xd1,0x25,
    0x72,0xf8,0xf6,0x64,0x86,0x68,0x98,0x16,0xd4,0xa4,0x5c,0xcc,0x5d,0x65,0xb6,0x92,
    0x6c,0x70,0x48,0x50,0xfd,0xed,0xb9,0xda,0x5e,0x15,0x46,0x57,0xa7,0x8d,0x9d,0x84,
    0x90,0xd8,0xab,0x00,0x8c,0xbc,0xd3,0x0a,0xf7,0xe4,0x58,0x05,0xb8,0xb3,0x45,0x06,
    0xd0,0x2c,0x1e,0x8f,0xca,0x3f,0x0f,0x02,0xc1,0xaf,0xbd,0x03,0x01,0x13,0x8a,0x6b,
    0x3a,0x91,0x11,0x41,0x4f,0x67,0xdc,0xea,0x97,0xf2,0xcf,0xce,0xf0,0xb4,0xe6,0x73,
    0x96,0xac,0x74,0x22,0xe7,0xad,0x35,0x85,0xe2,0xf9,0x37,0xe8,0x1c,0x75,0xdf,0x6e,
    0x47,0xf1,0x1a,0x71,0x1d,0x29,0xc5,0x89,0x6f,0xb7,0x62,0x0e,0xaa,0x18,0xbe,0x1b,
    0xfc,0x56,0x3e,0x4b,0xc6,0xd2,0x79,0x20,0x9a,0xdb,0xc0,0xfe,0x78,0xcd,0x5a,0xf4,
    0x1f,0xdd,0xa8,0x33,0x88,0x07,0xc7,0x31,0xb1,0x12,0x10,0x59,0x27,0x80,0xec,0x5f,
    0x60,0x51,0x7f,0xa9,0x19,0xb5,0x4a,0x0d,0x2d,0xe5,0x7a,0x9f,0x93,0xc9,0x9c,0xef,
    0xa0,0xe0,0x3b,0x4d,0xae,0x2a,0xf5,0xb0,0xc8,0xeb,0xbb,0x3c,0x83,0x53,0x99,0x61,
    0x17,0x2b,0x04,0x7e,0xba,0x77,0xd6,0x26,0xe1,0x69,0x14,0x63,0x55,0x21,0x0c,0x7d
];
var AES_RCON = [0x01,0x02,0x04,0x08,0x10,0x20,0x40,0x80,0x1b,0x36,0x6c,0xd8,0xab,0x4d];
function aesExpandKey(key) {
    var Nk = key.length / 4;
    var Nr = Nk + 6;
    var w = [];
    var i;
    for (i = 0; i < Nk * 4; i++) w[i] = key[i] & 0xff;
    for (i = Nk; i < 4 * (Nr + 1); i++) {
        var t0 = w[(i - 1) * 4], t1 = w[(i - 1) * 4 + 1], t2 = w[(i - 1) * 4 + 2], t3 = w[(i - 1) * 4 + 3];
        if (i % Nk === 0) {
            var r = t0;
            t0 = AES_SBOX[t1] ^ AES_RCON[i / Nk - 1];
            t1 = AES_SBOX[t2];
            t2 = AES_SBOX[t3];
            t3 = AES_SBOX[r];
        } else if (Nk > 6 && i % Nk === 4) {
            t0 = AES_SBOX[t0]; t1 = AES_SBOX[t1]; t2 = AES_SBOX[t2]; t3 = AES_SBOX[t3];
        }
        w[i * 4] = w[(i - Nk) * 4] ^ t0;
        w[i * 4 + 1] = w[(i - Nk) * 4 + 1] ^ t1;
        w[i * 4 + 2] = w[(i - Nk) * 4 + 2] ^ t2;
        w[i * 4 + 3] = w[(i - Nk) * 4 + 3] ^ t3;
    }
    return {w: w, Nr: Nr};
}
function aesXtime(x) { return ((x << 1) ^ ((x & 0x80) ? 0x1b : 0)) & 0xff; }
function aesMul(a, b) {
    var r = 0;
    while (b) { if (b & 1) r ^= a; a = aesXtime(a); b >>= 1; }
    return r & 0xff;
}
// MixColumns 乘法查表 (2/3/9/11/13/14), 避免逐位乘法
var AES_MUL = {};
[2, 3, 9, 11, 13, 14].forEach(function (c) {
    var t = [];
    for (var x = 0; x < 256; x++) t[x] = aesMul(x, c);
    AES_MUL[c] = t;
});
function aesAddRoundKey(s, w, round) {
    for (var i = 0; i < 16; i++) s[i] ^= w[round * 16 + i];
}
function aesEncryptBlock(block, ek) {
    var s = block.slice(0, 16);
    var Nr = ek.Nr, w = ek.w;
    aesAddRoundKey(s, w, 0);
    for (var round = 1; round < Nr; round++) {
        var i;
        for (i = 0; i < 16; i++) s[i] = AES_SBOX[s[i]];
        var t = s.slice();
        for (i = 0; i < 4; i++) for (var r2 = 0; r2 < 4; r2++) s[r2 + i * 4] = t[r2 + ((i + r2) % 4) * 4];
        for (i = 0; i < 4; i++) {
            var a0 = s[i * 4], a1 = s[i * 4 + 1], a2 = s[i * 4 + 2], a3 = s[i * 4 + 3];
            s[i * 4] = AES_MUL[2][a0] ^ AES_MUL[3][a1] ^ a2 ^ a3;
            s[i * 4 + 1] = a0 ^ AES_MUL[2][a1] ^ AES_MUL[3][a2] ^ a3;
            s[i * 4 + 2] = a0 ^ a1 ^ AES_MUL[2][a2] ^ AES_MUL[3][a3];
            s[i * 4 + 3] = AES_MUL[3][a0] ^ a1 ^ a2 ^ AES_MUL[2][a3];
        }
        aesAddRoundKey(s, w, round);
    }
    for (var j = 0; j < 16; j++) s[j] = AES_SBOX[s[j]];
    var t2 = s.slice();
    for (var c = 0; c < 4; c++) for (var r3 = 0; r3 < 4; r3++) s[r3 + c * 4] = t2[r3 + ((c + r3) % 4) * 4];
    aesAddRoundKey(s, w, Nr);
    return s;
}
function aesDecryptBlock(block, ek) {
    var s = block.slice(0, 16);
    var Nr = ek.Nr, w = ek.w;
    aesAddRoundKey(s, w, Nr);
    for (var round = Nr - 1; round >= 1; round--) {
        var t = s.slice();
        for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) s[r + c * 4] = t[r + ((c - r + 4) % 4) * 4];
        for (var i = 0; i < 16; i++) s[i] = AES_INV_SBOX[s[i]];
        aesAddRoundKey(s, w, round);
        for (var col = 0; col < 4; col++) {
            var a0 = s[col * 4], a1 = s[col * 4 + 1], a2 = s[col * 4 + 2], a3 = s[col * 4 + 3];
            s[col * 4] = AES_MUL[14][a0] ^ AES_MUL[11][a1] ^ AES_MUL[13][a2] ^ AES_MUL[9][a3];
            s[col * 4 + 1] = AES_MUL[9][a0] ^ AES_MUL[14][a1] ^ AES_MUL[11][a2] ^ AES_MUL[13][a3];
            s[col * 4 + 2] = AES_MUL[13][a0] ^ AES_MUL[9][a1] ^ AES_MUL[14][a2] ^ AES_MUL[11][a3];
            s[col * 4 + 3] = AES_MUL[11][a0] ^ AES_MUL[13][a1] ^ AES_MUL[9][a2] ^ AES_MUL[14][a3];
        }
    }
    var t2 = s.slice();
    for (var c2 = 0; c2 < 4; c2++) for (var r2 = 0; r2 < 4; r2++) s[r2 + c2 * 4] = t2[r2 + ((c2 - r2 + 4) % 4) * 4];
    for (var j = 0; j < 16; j++) s[j] = AES_INV_SBOX[s[j]];
    aesAddRoundKey(s, w, 0);
    return s;
}
function aesCbcEncrypt(plainBytes, keyBytes, ivBytes) {
    var ek = aesExpandKey(keyBytes);
    var pad = 16 - (plainBytes.length % 16);
    var data = plainBytes.slice();
    for (var i = 0; i < pad; i++) data.push(pad);
    var out = [];
    var prev = ivBytes.slice(0, 16);
    for (var off = 0; off < data.length; off += 16) {
        var block = [];
        for (var j = 0; j < 16; j++) block.push(data[off + j] ^ prev[j]);
        var enc = aesEncryptBlock(block, ek);
        for (var k = 0; k < 16; k++) out.push(enc[k]);
        prev = enc;
    }
    return out;
}
function aesCbcDecrypt(cipherBytes, keyBytes, ivBytes) {
    var ek = aesExpandKey(keyBytes);
    var out = [];
    var prev = ivBytes.slice(0, 16);
    for (var off = 0; off + 16 <= cipherBytes.length; off += 16) {
        var block = cipherBytes.slice(off, off + 16);
        var dec = aesDecryptBlock(block, ek);
        for (var j = 0; j < 16; j++) out.push(dec[j] ^ prev[j]);
        prev = block;
    }
    if (out.length) {
        var pad = out[out.length - 1];
        if (pad >= 1 && pad <= 16 && pad <= out.length) {
            var ok = true;
            for (var k = out.length - pad; k < out.length; k++) if (out[k] !== pad) ok = false;
            if (ok) out = out.slice(0, out.length - pad);
        }
    }
    return out;
}
function aesEncryptB64(plain, keyStr, ivStr) {
    return b64Encode(aesCbcEncrypt(utf8Encode(plain), utf8Encode(keyStr), utf8Encode(ivStr)));
}
function aesDecryptB64ToUtf8(b64, keyBytes, ivBytes) {
    return utf8Decode(aesCbcDecrypt(b64Decode(b64), keyBytes, ivBytes));
}

var RSA_N_BIG = BigInt("0x" + RSA_N_HEX);
var RSA_D_BIG = BigInt("0x" + RSA_D_HEX);
// 固定窗口 w=5: 预计算 b^0..b^31, 指数按 5 位窗口从高位处理。
// 2048 位指数下乘法次数由约 1024 降至约 440, 结果与逐位平方乘一致。
function modexp(b, e, m) {
    if (m === 1n) return 0n;
    b = b % m;
    if (e === 0n) return 1n;
    var W = 5, WSIZE = 32;
    var table = [1n];
    for (var i = 1; i < WSIZE; i++) table.push((table[i - 1] * b) % m);
    var bits = e.toString(2);
    var r = 1n;
    var pos = 0;
    var firstLen = bits.length % W;
    if (firstLen) {
        r = table[parseInt(bits.slice(0, firstLen), 2)];
        pos = firstLen;
    }
    while (pos < bits.length) {
        for (var s = 0; s < W; s++) r = (r * r) % m;
        var wv = parseInt(bits.slice(pos, pos + W), 2);
        if (wv) r = (r * table[wv]) % m;
        pos += W;
    }
    return r;
}
function hexToBytes(hex) {
    var a = [];
    for (var i = 0; i < hex.length; i += 2) a.push(parseInt(hex.substr(i, 2), 16));
    return a;
}
// RSA CRT 加速 (v2.2.3): 每个上游响应都要做一次 1024 位私钥模幂, 实测约 28ms/次
// (本机 VM; 手机 JS 引擎更慢), 多响应串行解密是冷开慢的重要成分。
// 由 (e=65537, d, N) 可分解出 p、q (ed-1 的平方根因子法), 验证 p*q=N 后用 CRT 做
// 两次 512 位模幂, 约快 3 倍。参数派生一次后存 Widget.storage 复用; 派生或校验失败
// 一律回退原窗口法, 结果与原实现逐字节一致 (测试含等价断言)。

function rsaDecryptKeyBytes(b64) {
    var bytes = b64Decode(b64);
    var c = 0n;
    for (var i = 0; i < bytes.length; i++) c = (c << 8n) | BigInt(bytes[i]);
    var m = modexp(c, RSA_D_BIG, RSA_N_BIG);
    var mhex = m.toString(16).padStart(512, "0");
    var mb = hexToBytes(mhex);
    var j = 2;
    while (j < mb.length && mb[j] !== 0) j++;
    return mb.slice(j + 1);
}
function dmghgDecrypt(body) {
    var txt = String(body == null ? "" : body).trim();
    try { return JSON.parse(txt); } catch (e) {}
    var parts = txt.split(".");
    if (parts.length !== 2) throw new Error("动漫共和国接口响应解密失败");
    var keyBytes = rsaDecryptKeyBytes(parts[0]);
    var ivBytes = keyBytes.slice().reverse();
    return JSON.parse(aesDecryptB64ToUtf8(parts[1], keyBytes, ivBytes));
}
async function dmghgList(channel) {
    var ts = String(Date.now());
    var plainB64 = b64Encode(utf8Encode("0.1.0-" + ts + "-3-1.0.0-win32"));
    var auth = aesEncryptB64(plainB64, AUTH_KEY, AUTH_IV);
    var url = BASE + "/pc/video/list?channel=" + channel + "&page=1&limit=40&sort=addtime";
    var res = await call(url, {
        headers: {
            "Accept": "application/json",
            "Content-Type": "application/json",
            "x-version": "2024-09-24",
            "appid": "4150439554430627",
            "system": "3",
            "requrl": BASE,
            "ts": ts,
            "authentication": auth
        },
        timeout: timeoutMs
    });
    var code = num(res.code);
    if (code && (code < 200 || code >= 300)) throw new Error("动漫共和国 HTTP " + code);
    var obj = dmghgDecrypt(res.content);
    if (Number(obj && obj.code) !== 20000) throw new Error("动漫共和国接口未成功(code " + (obj && obj.code) + ")");
    var items = (obj.data && Array.isArray(obj.data.items)) ? obj.data.items : [];
    return items;
}

/* ── 首页更新推荐：同动漫共和国站，国漫+日漫+剧场版最新更新交错 60 个 */

async function homeVod() {
// 实时拉动漫共和国上游（国漫21/日漫20/剧场22，addtime 最新更新），与动漫共和国站
// 首页更新推荐同内容同顺序（交错60）；上游失败才退管道打包数据，不让首页空白。
try {
var chans = await Promise.all([dmghgList("21"), dmghgList("20"), dmghgList("22")]);
var queues2 = chans.map(function (items, qi) {
return items.filter(function (o) { return o && o.name; }).map(function (o) {
return { card: { name: String(o.name), pic: String(o.pic || ""), remarks: String(o.continu || ""), year: String(o.year || "") },
sourceRow: ["最新·国漫", "最新·日漫", "最新·剧场版"][qi] };
});
});
var picked2 = [], seen2 = {}, idx2 = 0;
while (picked2.length < HOME_SIZE) {
var progressed2 = false;
for (var q2 = 0; q2 < queues2.length && picked2.length < HOME_SIZE; q2++) {
if (idx2 < queues2[q2].length) {
progressed2 = true;
var e2 = queues2[q2][idx2];
var k2 = normTitle(nameOf(e2.card)) + "|" + yearOf(e2.card);
if (!seen2[k2]) { seen2[k2] = 1; picked2.push(e2); }
}
}
idx2++;
if (!progressed2) break;
}
// 上游 continu 只有当前集、无评分：用 danf-tv 数据按片名补评分与总集数
try {
var enrichRows = await loadRows();
var enrichMap = {};
enrichRows.forEach(function (r) {
(r.items || []).forEach(function (it) {
var k = normTitle(nameOf(it));
if (k && !enrichMap[k]) enrichMap[k] = it;
});
});
picked2.forEach(function (e) {
var hit = enrichMap[normTitle(e.card.name)];
if (!hit) return;
var hr = ratingOf(hit);
if (hr) e.card.rating = hr;
var curM = /^(\d+)\s*[#|]/.exec(e.card.remarks) || /更新至\s*(\d+)/.exec(e.card.remarks);
var totM = /\d+\s*\/\s*(\d+)/.exec(str(hit.remarks)) || /全\s*(\d+)\s*[集话]/.exec(str(hit.remarks));
if (curM && totM && parseInt(totM[1], 10) > parseInt(curM[1], 10)) {
e.card.remarks = "更新至" + parseInt(curM[1], 10) + "/" + parseInt(totM[1], 10) + "集";
}
});
} catch (err) { /* 补不上不影响首页 */ }
var liveList = toList(picked2, "最新动漫").slice(0, HOME_SIZE);
if (liveList.length) return ret({ list: liveList });
} catch (err) { /* 上游失败退管道数据 */ }
var rows = await loadRows();
var buckets = buildBuckets(rows).buckets;
// 同 TV 动漫共和国站首页更新推荐：国漫+日漫+剧场版最新更新交错 60 个。
// 三子行各自已按最新更新排序，轮流各取 1 条交错，去重后凑满 60。
var sub = { "最新·国漫": [], "最新·日漫": [], "最新·剧场版": [] };
var rest = [];
buckets.anime.forEach(function (e) {
if (sub[e.sourceRow]) sub[e.sourceRow].push(e); else rest.push(e);
});
var queues = [sub["最新·国漫"], sub["最新·日漫"], sub["最新·剧场版"]];
var picked = [], seenKey = {};
function tryPick(e) {
if (!e) return;
var k = normTitle(nameOf(e.card)) + "|" + yearOf(e.card);
if (seenKey[k]) return;
seenKey[k] = 1;
picked.push(e);
}
var idx = 0;
while (picked.length < HOME_SIZE) {
var progressed = false;
for (var q = 0; q < queues.length && picked.length < HOME_SIZE; q++) {
if (idx < queues[q].length) { tryPick(queues[q][idx]); progressed = true; }
}
idx++;
if (!progressed) break;
}
// 子行来源缺失（旧分组数据）时用 anime 桶其余条目补满，再退最新电视剧不空白
for (var i = 0; i < rest.length && picked.length < HOME_SIZE; i++) tryPick(rest[i]);
var list = toList(picked, "最新动漫").slice(0, HOME_SIZE);
if (!list.length) list = toList(buckets.latest_tv, "最新电视剧").slice(0, HOME_SIZE);
if (!list.length) {
throw new Error("Danf 最新动漫/最新电视剧均无数据（danf-tv.json 行名对不上或为空）");
}
return ret({ list: list });
}

/* ── 分类：7 桶分页 40 条/页。tid 认 anime/latest/hot/top、分类名、
// 旧版 r01..r26 与 26 行名（都映射到所属桶，兼容旧缓存/配置） */

function bucketIdOf(tid) {
var t = str(tid).trim();
var m = t.match(/^r(\d{1,2})$/i);
if (m) {
var idx = num(m[1]) - 1;
return idx >= 0 && idx < ROW_NAMES.length? classifyRow(ROW_NAMES[idx]): null;
}
return classifyRow(t);
}

async function category(tid, pg, filter, extend) {
var id = bucketIdOf(tid);
if (!id) throw new Error("Danf 未知分类：" + str(tid));
var rows = await loadRows();
var buckets = buildBuckets(rows).buckets;
var list = toList(buckets[id], categoryNameOf(id));
if (!list.length) {
return ret({
list: [], page: 1, pagecount: 1, limit: PAGE_SIZE, total: 0,
msg: "「" + categoryNameOf(id) + "」暂无数据（danf-tv.json 未包含对应行或为空）"
});
}
return ret(pageSlice(list, pg));
}

/* ── 搜索：7 桶 + 数据里多出的行内按片名过滤，跨桶同名同年去重 */

async function search(key, quick, pg) {
var word = normTitle(key);
if (!word) return ret({ list: [], page: 1, pagecount: 1, limit: PAGE_SIZE, total: 0 });
var rows = await loadRows();
var built = buildBuckets(rows);
var pools = [];
var i;
for (i = 0; i < CATEGORIES.length; i++) {
pools.push(built.buckets[CATEGORIES[i].id]);
}
for (i = 0; i < built.extras.length; i++) {
pools.push(built.extras[i].items.map(function (c) {
return { card: c, sourceRow: built.extras[i].name };
}));
}
var hits = [];
var seen = {};
for (i = 0; i < pools.length; i++) {
for (var j = 0; j < pools[i].length; j++) {
var e = pools[i][j];
var c = e.card;
if (!c || typeof c !== "object") continue;
var name = nameOf(c);
if (!name) continue;
var hay = normTitle(name) + "|" + normTitle(c.originalTitle) + "|" +
normTitle(c.sourceTitle) + "|" + normTitle(c.displayTitle);
if (hay.indexOf(word) < 0) continue;
var dedupeKey = normTitle(name) + "|" + yearOf(c);
if (seen[dedupeKey]) continue;
seen[dedupeKey] = 1;
hits.push(e);
}
}
return ret(pageSlice(toList(hits, ""), pg));
}

/* ── 详情/播放：msearch 条目宿主直接多站搜索、不进这里；被调用时回 msg 说明 */

function detail(id) {
return ret({
list: [],
msg: "Danf 是榜单站：点条目会通过多站搜索找资源，本站不提供详情/播放"
});
}

function play(flag, id, vipFlags) {
return ret({
parse: 0,
msg: "Danf 是榜单站：请点条目走多站搜索选源播放，本站不提供播放解析"
});
}

return { init: init, home: home, homeVod: homeVod, category: category, search: search, detail: detail, play: play};
}

export default createSpider;
