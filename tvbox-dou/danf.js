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
// 条目 vod_remarks 前缀保留来源行名，如「最新·国漫 · 更新至120集 ★8.3」。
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
var cacheMs = 60 * 60 * 1000;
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
var res = await call(urls[i], {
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
if (/^https?:\/\//i.test(direct)) return direct;
var path = str(c.posterPath || c.poster_path || c.backdropPath ||
c.backdrop_path).trim();
if (/^https?:\/\//i.test(path)) return path;
if (path) return TMDB_IMG + (path.charAt(0) === "/"? path: "/" + path);
return direct;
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
return "";
}

function yearOf(c) {
var y = str(c.year).trim();
if (/^\d{4}/.test(y)) return y.slice(0, 4);
var d = str(c.releaseDate || c.first_air_date || c.release_date || c.date).trim();
if (/^\d{4}/.test(d)) return d.slice(0, 4);
return "";
}

// remarks：来源行名保留在最前（分组名与分类同名时不重复缀），
// 后接集数/上映等原文与评分，如「最新·国漫 · 更新至120集 ★8.3」。
function remarksOf(c, rating, sourceRow, categoryName) {
var ep = str(c.episodeText || c.remarks || c.vod_remarks ||
c.latest_episode_label || c.subtitle).trim();
var base = ep;
if (ep && rating && ep.indexOf("★") < 0 && ep.indexOf(rating) < 0) {
base = ep + " ★" + rating;
} else if (!ep && rating) {
base = "★" + rating;
}
var src = str(sourceRow).trim();
if (src && src !== categoryName && base.indexOf(src) < 0) {
return base? src + " · " + base: src;
}
return base;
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
if (rating) vod.vod_score = rating;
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

/* ── 首页更新推荐：同动漫共和国站，国漫+日漫+剧场版最新更新交错 60 个 */

async function homeVod() {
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
