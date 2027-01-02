#!/usr/bin/env python3
"""Danf V2 高分管道预构建：高分剧集 / 高分电影 / 高分纪录片三榜。

产出（data/ 下，workflow 现有 cp data-pipeline/data/*.json 到 data/ 自动带走）：
  top-tv.json / top-movies.json / top-documentary.json
三文件 schema 一致：
  {generated_at, total, counts:{...raw, merged, region, coverage, ...},
   sources:{tmdb:[], douban:[], imdb:[]}, items:[]}
  item 轻量字段：{tmdbId, id, title, mediaType, releaseDate, genreTitle,
    rating, posterPath, backdropPath, description, voteCount, origin[],
    doubanRating?, imdbRating?, ended?, lastAirDate?}
  - origin 为国家代码数组（地区筛选）：TMDB tv 条目 origin_country；
    movie 条目优先 origin_country，缺失时 detail production_countries 补；
    豆瓣源匹配 TMDB 后取 origin，仍空时豆瓣 region 文案映射兜底；
    IMDb 源 find 匹配后取 origin，仍空同样走 detail 补。
  - ended/lastAirDate 仅剧集（mediaType=tv，含纪录片剧集）：TMDB detail
    status in (Ended, Canceled) -> ended=true；取不到 ended=null。
  - rating/releaseDate/voteCount/genreTitle 供分类页排序，字段恒带
    （值可为 0/空串，覆盖率见 counts.coverage）。
  items 为三源加权 RRF 综合排序（2027-01-03 用户定版，取代交错轮转）：
  score = Σ 权重/(k+名次)，豆瓣 45 / IMDb 35 / TMDB 20，k=10，缺失
  平台不计项；TMDB 不是官方 250，先贝叶斯修正（m=300，先验=TMDB 池
  均分）重排名次再进 RRF，豆瓣/IMDb 用原榜名次；单源且首播/上映在
  近 2 年内的新作进候选尾部（主榜之后按分排），单平台经典不消失。
  去重 mediaType+tmdbId / 归一化标题，封顶 400；条目带 rrfScore /
  sourceRanks / candidate? 供核查。sources 为各源原序全量（过滤/匹配
  后，供单源筛选原序分页），RRF 只改 items 顺序、不动 sources。

口径：
  高分剧集：TMDB tv/top_rated 取深 250（13 页）；豆瓣剧集推荐 sort=S
    （m.douban.com rexxar tv/recommend，官方高分优先）拉 240 原始，
    剥季号多季合并后匹配 TMDB，只保留匹配上的（轻量条目无 tmdbId
    模块无法富集/进详情，匹配率与丢弃数见 counts）；IMDb Top250 剧集
    复用 yingshi-patched.js 内嵌 IMDB_TOP250_TV（250 条）逐条 TMDB
    find/{imdb_id}。三源均排除纪录片/动漫/综艺（TMDB genre_ids
    99/16/10764/10767 及豆瓣类型文案）。合并时 TMDB 独有（豆瓣/IMDb
    都无）且 vote_count<500 排除（单源 sources.tmdb 不排除，与现行
    模块单源口径一致），多榜重合保留。
  高分电影：TMDB movie/top_rated 250 + 豆瓣 movie_top250 合集 250
    （rexxar subject_collection 分页，匹配 TMDB，只保留匹配上的）+
    IMDb Top250 电影内嵌 250。无类型排除、无低票排除。
  高分纪录片：TMDB discover 纪录片（movie+tv 各取深 140，with_genres=99，
    vote_average.desc，vote_count.gte=200 现行口径）交错成 tmdb 源 250；
    豆瓣纪录片高分源（tv/movie recommend tags=纪录片&sort=S 各拉 240，
    过滤音乐/歌舞演唱会、剥季合并、评分人数>=1000，TMDB 匹配须带
    纪录片 genre 99 防串，tv/movie 交错封顶 250，2027-01-02 用户拍板加，
    补中国纪录片）；
    IMDb 纪录片源下载官方数据集 title.basics+title.ratings
    （datasets.imdbws.com，流式处理不全量载入），筛 genres 含
    Documentary、titleType movie/tvSeries/tvMiniSeries、非成人，
    票数门槛 >=5000（2027-01-02 实测：>=1000 池 3714 条、票数中位
    2329/90 分位 10489；>=25000 池仅 132 条凑不满 250，>=10000 池
    391 条尾部评分掉到 7.4；>=5000 池 876 条最合适），贝叶斯加权
    WR=(v/(v+m))*R+(m/(v+m))*C，m=10000（约池票数 90 分位，官方
    Top250 的 m=25000 对纪录片票数分布过重），C 为入池均分；
    取前 320 候选逐条 TMDB find 匹配，匹配满 250 停。
    热门纪录片不加 IMDb：IMDb 数据集是累计评分口径、无近期热度信号，
    与「热门=近期趋势」口径不合，故只用于高分纪录片。
  豆瓣匹配：标题精确（归一化后与 TMDB name/original_name 相等）+
    年份防错配（非季条目年份差 >2 拒绝；季条目合并后年份为季年份、
    与首播年可差多年，放宽年份但仍须标题精确）；豆瓣带动画/纪录片
    类型时 TMDB 候选须带对应 genre id（决定性类型防串）。宁缺毋滥。

失败保留上一版：无 TMDB key 时整批跳过、三文件都不动（本地无 key
跑 build_lists 不会把线上榜单冲成空榜）；单源抓取/匹配失败或为空时
该源沿用上一版 sources 对应源并在 counts.stale_sources 标注；合并
<50 条判整榜失败、保留上一版文件。缓存（data/ 下点文件，workflow
git add data-pipeline 会提交、cp *.json 不带走点文件）：
  .top-imdb-cache.json   IMDb find 结果（命中 7 天+抖动刷新，miss 30 天）
  .top-douban-cache.json 豆瓣匹配结果（同上，未匹配 7 天重试）
  .top-detail-cache.json origin/ended/lastAirDate（已完结/电影 origin
                         180 天，在播剧集 14 天+抖动，失败 3 天）

用法：
  TMDB_API_KEY=xxxx python3 build_top_lists.py            # 三榜全跑
  python3 build_top_lists.py --only documentary
  python3 build_top_lists.py --check-imdb-doc             # 无 key 验数据集名单
  python3 build_top_lists.py --check-douban               # 无 key 验豆瓣原始拉取
  python3 build_top_lists.py --imdb-basics /tmp/title.basics.tsv.gz \
      --imdb-ratings /tmp/title.ratings.tsv.gz            # 本地数据集文件
仅用标准库，Python 3.10+。礼貌限速：豆瓣 0.6s/请求，TMDB 0.15s/请求。
"""

from __future__ import annotations

import argparse
import gzip
import hashlib
import io
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

TZ = timezone(timedelta(hours=8), "Asia/Shanghai")
HERE = Path(__file__).resolve().parent
ONLINE_BASE = "https://raw.githubusercontent.com/q1azq1a/catpaw/main"
MERGED_CAP = 400
MIN_MERGED = 50

MOBILE_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
             "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 "
             "Mobile/15E148 Safari/604.1")
DESKTOP_UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
              "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 "
              "Safari/537.36")

TMDB_GENRES = {
    28: "动作", 12: "冒险", 16: "动画", 35: "喜剧", 80: "犯罪",
    99: "纪录", 18: "剧情", 10751: "家庭", 14: "奇幻", 36: "历史",
    27: "恐怖", 10402: "音乐", 9648: "悬疑", 10749: "爱情",
    878: "科幻", 10770: "电视电影", 53: "惊悚", 10752: "战争",
    37: "西部", 10759: "动作冒险", 10762: "儿童", 10763: "新闻",
    10764: "真人秀", 10765: "科幻奇幻", 10766: "肥皂剧",
    10767: "脱口秀", 10768: "战争政治",
}
# 高分剧集排除：纪录片/动漫/综艺（与现行模块口径一致）
EXCLUDE_GENRE_IDS = {99, 16, 10764, 10767}
EXCLUDE_DOUBAN_GENRES = {"纪录片", "纪录", "动画", "动漫", "真人秀",
                         "脱口秀", "综艺"}
DECISIVE_GENRES = {"动画": 16, "动漫": 16, "纪录片": 99, "纪录": 99}

# 豆瓣地区文案 -> 国家代码（origin 兜底；取自 fetch_douban 同口径并补全）
REGION_COUNTRIES = {
    "中国大陆": "CN", "中国香港": "HK", "中国台湾": "TW", "中国": "CN",
    "日本": "JP", "美国": "US", "英国": "GB", "韩国": "KR", "法国": "FR",
    "德国": "DE", "加拿大": "CA", "澳大利亚": "AU", "西班牙": "ES",
    "意大利": "IT", "俄罗斯": "RU", "印度": "IN", "泰国": "TH",
    "新加坡": "SG", "希腊": "GR", "爱尔兰": "IE", "荷兰": "NL",
    "瑞典": "SE", "挪威": "NO", "丹麦": "DK", "芬兰": "FI",
    "比利时": "BE", "瑞士": "CH", "奥地利": "AT", "葡萄牙": "PT",
    "土耳其": "TR", "巴西": "BR", "墨西哥": "MX", "阿根廷": "AR",
    "新西兰": "NZ", "南非": "ZA", "以色列": "IL", "波兰": "PL",
    "捷克": "CZ", "匈牙利": "HU", "乌克兰": "UA", "越南": "VN",
    "菲律宾": "PH", "印度尼西亚": "ID", "马来西亚": "MY",
    "冰岛": "IS", "伊朗": "IR", "捷克斯洛伐克": "CZ", "苏联": "RU",
    "南斯拉夫": "RS",
}


def now_iso() -> str:
    return datetime.now(TZ).isoformat(timespec="seconds")


def _norm(s: str) -> str:
    s = unicodedata.normalize("NFKC", s or "").lower()
    return re.sub(
        r"[\s\-·：:，,。．.！!？?~～「」『』《》〈〉()（）\[\]【】'\"’‘“”/\\|]+",
        "", s)


_SEASON_RE = re.compile(
    r"\s*(?:第[一二三四五六七八九十百\d]+[季章期部]|Season\s*\d+|"
    r"Part\s*\d+|最终季|完结篇)\s*$", re.I)


def strip_season(title: str) -> str:
    t = _SEASON_RE.sub("", str(title or "").strip())
    return t.strip() or str(title or "").strip()


def has_season(title: str) -> bool:
    return strip_season(title) != str(title or "").strip()


def region_codes(region: str) -> list[str]:
    """豆瓣地区文案（可空格分隔多地）-> 国家代码数组，去重保序。"""
    codes: list[str] = []
    for part in re.split(r"[\s/、]+", str(region or "").strip()):
        if not part:
            continue
        best = None
        for name, code in REGION_COUNTRIES.items():
            if part.startswith(name) and (best is None
                                          or len(name) > len(best[0])):
                best = (name, code)
        if best and best[1] not in codes:
            codes.append(best[1])
    return codes


# ---------------------------------------------------------------- HTTP ----
class FetchError(RuntimeError):
    pass


class Http:
    """按 host 节流的串行 HTTP（豆瓣礼貌限速、TMDB 适度限速）。"""

    DELAYS = {"m.douban.com": 0.6, "api.themoviedb.org": 0.15,
              "raw.githubusercontent.com": 0.3}

    def __init__(self):
        self.last: dict[str, float] = {}

    def _throttle(self, url: str) -> None:
        host = urllib.parse.urlparse(url).netloc
        delay = self.DELAYS.get(host, 0.2)
        wait = delay - (time.time() - self.last.get(host, 0.0))
        if wait > 0:
            time.sleep(wait)
        self.last[host] = time.time()

    def get_bytes(self, url: str, *, headers: dict | None = None,
                  retries: int = 3, timeout: int = 30) -> bytes:
        last_err: Exception | None = None
        for attempt in range(retries):
            self._throttle(url)
            req = urllib.request.Request(url, headers=headers or {})
            try:
                with urllib.request.urlopen(req, timeout=timeout) as resp:
                    return resp.read()
            except urllib.error.HTTPError as e:
                last_err = FetchError(f"HTTP {e.code} {url}")
                if e.code in (403, 404, 410):
                    break
                wait = min(float(e.headers.get("Retry-After") or 0)
                           or 2 ** attempt * 1.5, 30)
            except Exception as e:  # noqa: BLE001 - 退避重试后上抛
                last_err = FetchError(f"{type(e).__name__}: {e} ({url})")
                wait = 2 ** attempt * 1.5
            if attempt < retries - 1:
                time.sleep(wait)
        raise last_err if last_err else FetchError(url)

    def get_json(self, url: str, *, params: dict | None = None,
                 headers: dict | None = None, **kw) -> dict:
        if params:
            url = url + "?" + urllib.parse.urlencode(params)
        raw = self.get_bytes(url, headers={
            "Accept": "application/json", **(headers or {})}, **kw)
        try:
            return json.loads(raw.decode("utf-8"))
        except Exception as e:
            raise FetchError(f"JSON 解析失败 {url}: {e}") from e

    def get_text(self, url: str, **kw) -> str:
        return self.get_bytes(url, **kw).decode("utf-8", "ignore")


# ------------------------------------------------------------ 文件/缓存 ----
def atomic_write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + "\n",
                   encoding="utf-8")
    os.replace(tmp, path)


def load_json(path: Path) -> dict | None:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


class JsonCache:
    def __init__(self, path: Path):
        self.path = path
        self.data: dict = load_json(path) or {}
        self.dirty = False

    def get_fresh(self, key: str, ttl_days: float) -> dict | None:
        rec = self.data.get(key)
        if not isinstance(rec, dict):
            return None
        # 抖动 0-6 天摊开刷新，避免整批同日过期打爆 TMDB
        jitter = int(hashlib.md5(key.encode()).hexdigest(), 16) % 7
        try:
            checked = datetime.fromisoformat(rec.get("checked_at") or "")
        except ValueError:
            return None
        if checked > datetime.now(TZ) - timedelta(days=ttl_days + jitter):
            return rec
        return None

    def put(self, key: str, rec: dict) -> None:
        self.data[key] = {**rec, "checked_at": now_iso()}
        self.dirty = True

    def save(self) -> None:
        if self.dirty:
            atomic_write_json(self.path, self.data)
            self.dirty = False


# ---------------------------------------------------------------- TMDB ----
class Tmdb:
    def __init__(self, http: Http):
        self.http = http
        self.key = os.environ.get("TMDB_API_KEY", "").strip()
        self.token = os.environ.get("TMDB_ACCESS_TOKEN", "").strip()
        self.base = os.environ.get(
            "TMDB_BASE_URL", "https://api.themoviedb.org/3").rstrip("/")
        self.calls = 0

    @property
    def enabled(self) -> bool:
        return bool(self.key or self.token)

    def get(self, path: str, params: dict | None = None) -> dict:
        params = dict(params or {})
        headers = {"User-Agent": DESKTOP_UA}
        token = self.token
        if not token and self.key.count(".") == 2 and len(self.key) > 60:
            token = self.key  # JWT 形态的 API_KEY 按 Bearer 用（同 fetch_douban）
        if token:
            headers["Authorization"] = f"Bearer {token}"
        else:
            params["api_key"] = self.key
        self.calls += 1
        return self.http.get_json(f"{self.base}/{path}", params=params,
                                  headers=headers)

    def paged(self, path: str, target: int,
              params: dict | None = None) -> list[dict]:
        """分页拉到 target 条原始结果（20 条/页）。"""
        out: list[dict] = []
        page = 1
        while len(out) < target:
            data = self.get(path, {**(params or {}), "language": "zh-CN",
                                   "page": page})
            results = data.get("results") or []
            if not results:
                break
            out.extend(results)
            if page >= int(data.get("total_pages") or page):
                break
            page += 1
        return out[:target]


def tmdb_item(r: dict, media_type: str) -> dict:
    """TMDB list/search/find 结果 -> 轻量 item（带内部 _genreIds，落盘前剥）。"""
    genre_ids = [int(g) for g in (r.get("genre_ids") or [])]
    origin = [str(c).upper() for c in (r.get("origin_country") or []) if c]
    return {
        "tmdbId": int(r.get("id") or 0),
        "id": int(r.get("id") or 0),
        "title": str(r.get("name") or r.get("title") or "").strip(),
        "mediaType": media_type,
        "releaseDate": str(r.get("first_air_date")
                           or r.get("release_date") or ""),
        "genreTitle": ",".join(TMDB_GENRES[g] for g in genre_ids
                               if g in TMDB_GENRES),
        "rating": float(r.get("vote_average") or 0),
        "posterPath": str(r.get("poster_path") or ""),
        "backdropPath": str(r.get("backdrop_path") or ""),
        "description": str(r.get("overview") or "")[:300],
        "voteCount": int(r.get("vote_count") or 0),
        "origin": origin,
        "_genreIds": genre_ids,
    }


def cache_record(item: dict) -> dict:
    """item -> 缓存记录（可原样重建 item）。"""
    return dict(item)


def item_from_cache(rec: dict) -> dict:
    item = {k: v for k, v in rec.items() if k != "checked_at"}
    item.setdefault("_genreIds", [])
    item.setdefault("origin", [])
    return item


def dedupe_source(items: list[dict]) -> list[dict]:
    seen, out = set(), []
    for it in items:
        key = (it.get("mediaType"), it.get("tmdbId"))
        if not it.get("tmdbId") or not it.get("title") or key in seen:
            continue
        seen.add(key)
        out.append(it)
    return out


# ---------------------------------------------------------------- 豆瓣 ----
def parse_card_subtitle(s: str) -> tuple[str, str, list[str]]:
    """'2007 / 中国大陆 / 剧情 历史 / 导演 / 主演' -> (year, region, genres)。"""
    parts = [p.strip() for p in str(s or "").split("/")]
    year = parts[0] if parts and re.fullmatch(r"\d{4}", parts[0]) else ""
    region = parts[1] if len(parts) > 1 else ""
    genres = parts[2].split() if len(parts) > 2 else []
    return year, region, genres


def douban_rating_count_of(raw: dict) -> int:
    r = raw.get("rating")
    if isinstance(r, dict):
        return int(r.get("count") or 0)
    return 0


def douban_rating_of(raw: dict) -> float:
    r = raw.get("rating")
    if isinstance(r, dict):
        return float(r.get("value") or 0)
    try:
        return float(r or 0)
    except (TypeError, ValueError):
        return 0.0


def fetch_douban_tv_raw(http: Http, limit: int = 240) -> list[dict]:
    """豆瓣剧集推荐 sort=S（高分优先）拉深 limit 条原始条目。"""
    items: list[dict] = []
    start = 0
    while len(items) < limit:
        count = min(50, limit - len(items))
        data = http.get_json(
            "https://m.douban.com/rexxar/api/v2/tv/recommend",
            params={"refresh": 0, "start": start, "count": count,
                    "selected_categories": "{}", "uncollect": "false",
                    "score_range": "0,10", "sort": "S"},
            headers={"User-Agent": MOBILE_UA,
                     "Referer": "https://m.douban.com/movie/"})
        batch = [b for b in (data.get("items") or [])
                 if b.get("type") == "tv" and b.get("title")]
        if not batch:
            break
        items.extend(batch)
        start += count
        if start >= int(data.get("total") or 0):
            break
    return items[:limit]


def fetch_douban_movie_top250_raw(http: Http, limit: int = 250) -> list[dict]:
    items: list[dict] = []
    start = 0
    while len(items) < limit:
        count = min(50, limit - len(items))
        data = http.get_json(
            "https://m.douban.com/rexxar/api/v2/subject_collection/"
            "movie_top250/items",
            params={"start": start, "count": count, "items_only": 1},
            headers={"User-Agent": MOBILE_UA,
                     "Referer": "https://m.douban.com/movie/"})
        batch = data.get("subject_collection_items") or []
        if not batch:
            break
        items.extend(batch)
        start += len(batch)
        if start >= int(data.get("total") or 0):
            break
    return items[:limit]


def douban_entries_tv(raws: list[dict]) -> list[dict]:
    """原始条目剥季号多季合并：保首次出现序（sort=S 下即最高分季在前），
    doubanRating 取各季最高、year 取各季最早、类型取并集。"""
    order: list[str] = []
    by_key: dict[str, dict] = {}
    for raw in raws:
        title = str(raw.get("title") or "").strip()
        base = strip_season(title)
        year, region, genres = parse_card_subtitle(raw.get("card_subtitle"))
        year = str(raw.get("year") or year or "")
        key = _norm(base)
        if key not in by_key:
            by_key[key] = {
                "title": base, "year": year, "region": region,
                "genres": list(genres), "doubanRating": douban_rating_of(raw),
                "doubanRatingCount": douban_rating_count_of(raw),
                "doubanId": str(raw.get("id") or ""),
                "hadSeason": has_season(title), "seasonCount": 1,
            }
            order.append(key)
        else:
            e = by_key[key]
            e["seasonCount"] += 1
            e["hadSeason"] = e["hadSeason"] or has_season(title)
            e["doubanRating"] = max(e["doubanRating"], douban_rating_of(raw))
            e["doubanRatingCount"] = max(e.get("doubanRatingCount", 0), douban_rating_count_of(raw))
            if year.isdigit() and (not e["year"].isdigit()
                                   or int(year) < int(e["year"])):
                e["year"] = year
            for g in genres:
                if g not in e["genres"]:
                    e["genres"].append(g)
    return [by_key[k] for k in order]


def douban_entries_movie(raws: list[dict]) -> list[dict]:
    entries = []
    for raw in raws:
        title = str(raw.get("title") or "").strip()
        if not title:
            continue
        year, region, genres = parse_card_subtitle(raw.get("card_subtitle"))
        entries.append({
            "title": title, "year": str(raw.get("year") or year or ""),
            "region": region, "genres": genres,
            "doubanRating": douban_rating_of(raw),
            "doubanRatingCount": douban_rating_count_of(raw),
            "doubanId": str(raw.get("id") or ""),
            "hadSeason": False, "seasonCount": 1,
        })
    return entries


def pick_douban_match(results: list[dict], entry: dict,
                      media_type: str) -> dict | None:
    """标题精确 + 年份防错配 + 决定性类型防串；对不上返回 None。"""
    want = _norm(entry["title"])
    want_codes = set(region_codes(entry.get("region") or ""))
    year = int(entry["year"]) if str(entry.get("year") or "").isdigit() else None
    best, best_score = None, None
    for r in results[:20]:
        names = [r.get("name"), r.get("title"),
                 r.get("original_name"), r.get("original_title")]
        if not any(n and _norm(strip_season(str(n))) == want for n in names):
            continue
        gids = {int(g) for g in (r.get("genre_ids") or [])}
        if any(g in DECISIVE_GENRES and DECISIVE_GENRES[g] not in gids
               for g in entry.get("genres") or []):
            continue
        date = str(r.get("first_air_date") or r.get("release_date") or "")
        cand_year = int(date[:4]) if date[:4].isdigit() else None
        diff = abs(cand_year - year) if (year and cand_year) else 99
        if diff > 2 and not entry.get("hadSeason"):
            continue  # 同名不同作（翻拍/重名）防错配
        score = -diff * 10 + min(int(r.get("vote_count") or 0), 5000) / 5000
        origin = {str(c).upper() for c in (r.get("origin_country") or [])}
        if want_codes and origin:
            score += 2 if want_codes & origin else -2
        if best_score is None or score > best_score:
            best, best_score = r, score
    return best


def match_douban_entry(tmdb: Tmdb, cache: JsonCache, entry: dict,
                       media_type: str) -> dict | None:
    """豆瓣条目 -> TMDB 轻量 item（带 doubanRating）；未匹配 None。"""
    cache_key = f"{media_type}|{_norm(entry['title'])}"
    rec = cache.get_fresh(cache_key, ttl_days=30)
    if rec is not None and rec.get("miss"):
        rec = cache.get_fresh(cache_key, ttl_days=7)
    if rec is not None:
        if rec.get("miss"):
            return None
        item = item_from_cache(rec)
    else:
        params = {"query": entry["title"], "language": "zh-CN",
                  "include_adult": "false", "page": 1}
        results = tmdb.get(f"search/{media_type}", params).get("results") or []
        hit = pick_douban_match(results, entry, media_type)
        if hit is None and str(entry.get("year") or "").isdigit() \
                and not entry.get("hadSeason"):
            # 无年份搜索没精确命中时带年份再查一次（冷门同名作靠年份浮上来）
            year_key = ("first_air_date_year" if media_type == "tv"
                        else "year")
            results = tmdb.get(f"search/{media_type}",
                               {**params, year_key: entry["year"]}) \
                .get("results") or []
            hit = pick_douban_match(results, entry, media_type)
        if hit is None:
            cache.put(cache_key, {"miss": True})
            return None
        item = tmdb_item(hit, media_type)
        cache.put(cache_key, cache_record(item))
    item = dict(item)
    item["doubanRating"] = entry["doubanRating"]
    if not item.get("origin"):
        item["origin"] = region_codes(entry.get("region") or "")
    if not item.get("genreTitle") and entry.get("genres"):
        item["genreTitle"] = ",".join(entry["genres"])
    return item


def fetch_douban_doc_raw(http: Http, media_type: str,
                         limit: int = 240) -> list[dict]:
    """豆瓣纪录片高分：recommend tags=纪录片&sort=S 拉深 limit 条。"""
    items: list[dict] = []
    start = 0
    while len(items) < limit:
        count = min(50, limit - len(items))
        data = http.get_json(
            f"https://m.douban.com/rexxar/api/v2/{media_type}/recommend",
            params={"refresh": 0, "start": start, "count": count,
                    "selected_categories": "{}", "uncollect": "false",
                    "score_range": "0,10", "sort": "S", "tags": "纪录片"},
            headers={"User-Agent": MOBILE_UA,
                     "Referer": "https://m.douban.com/movie/"})
        batch = [b for b in (data.get("items") or [])
                 if b.get("type") == media_type and b.get("title")]
        if not batch:
            break
        items.extend(batch)
        start += count
        if start >= int(data.get("total") or 0):
            break
    return items[:limit]


DOC_DOUBAN_VOTE_MIN = 1000
DOC_DOUBAN_EXCLUDE_GENRES = {"音乐", "歌舞"}


def build_douban_doc_source(http: Http, tmdb: Tmdb,
                            cache: JsonCache) -> tuple[list[dict], dict]:
    """豆瓣纪录片源：tv/movie 各拉 240，过滤演唱会/低票，剥季合并，
    TMDB 匹配（决定性类型纪录片 genre 99 防串），交错封顶 250。"""
    per_type: dict[str, list[dict]] = {}
    counts: dict = {}
    raw_total = attempted_total = unmatched_total = 0
    for media_type in ("tv", "movie"):
        raws = fetch_douban_doc_raw(http, media_type, 240)
        entries = (douban_entries_tv(raws) if media_type == "tv"
                   else douban_entries_movie(raws))
        kept = [e for e in entries
                if not (set(e["genres"]) & DOC_DOUBAN_EXCLUDE_GENRES)
                and e.get("doubanRatingCount", 0) >= DOC_DOUBAN_VOTE_MIN]
        counts[f"douban_{media_type}_raw"] = len(raws)
        counts[f"douban_{media_type}_merged"] = len(entries)
        counts[f"douban_{media_type}_kept"] = len(kept)
        raw_total += len(raws)
        attempted_total += len(kept)
        items = []
        for entry in kept:
            try:
                item = match_douban_entry(tmdb, cache, entry, media_type)
            except Exception as e:  # noqa: BLE001
                print(f"  ! 豆瓣纪录片匹配失败 {entry['title']}: {e}",
                      file=sys.stderr)
                item = None
            if item is None or 99 not in (item.get("_genreIds") or []):
                unmatched_total += 1
                continue
            items.append(item)
        per_type[media_type] = dedupe_source(items)
        counts[f"douban_{media_type}"] = len(per_type[media_type])
    items = interleave([per_type["tv"], per_type["movie"]], cap=250)
    counts.update({
        "douban_raw": raw_total,
        "douban_merged": attempted_total,
        "douban": len(items),
        "douban_unmatched": unmatched_total,
        "douban_match_rate": round(
            (attempted_total - unmatched_total) / attempted_total, 3)
        if attempted_total else 0,
        "douban_vote_min": DOC_DOUBAN_VOTE_MIN,
    })
    return items, counts



def build_douban_source(http: Http, tmdb: Tmdb, cache: JsonCache,
                        media_type: str) -> tuple[list[dict], dict]:
    if media_type == "tv":
        raws = fetch_douban_tv_raw(http, 240)
        entries = douban_entries_tv(raws)
    else:
        raws = fetch_douban_movie_top250_raw(http, 250)
        entries = douban_entries_movie(raws)
    counts = {"douban_raw": len(raws), "douban_merged": len(entries)}
    attempted = entries
    if media_type == "tv":
        attempted = [e for e in entries
                     if not (set(e["genres"]) & EXCLUDE_DOUBAN_GENRES)]
        counts["douban_genre_excluded"] = len(entries) - len(attempted)
    items, unmatched = [], 0
    for entry in attempted:
        try:
            item = match_douban_entry(tmdb, cache, entry, media_type)
        except Exception as e:  # noqa: BLE001 - 单条失败计未匹配，不拖垮整源
            print(f"  ! 豆瓣匹配失败 {entry['title']}: {e}", file=sys.stderr)
            item = None
        if item is None:
            unmatched += 1
            continue
        if media_type == "tv" and set(item.get("_genreIds") or []) \
                & EXCLUDE_GENRE_IDS:
            counts["douban_genre_excluded"] = \
                counts.get("douban_genre_excluded", 0) + 1
            continue
        items.append(item)
    items = dedupe_source(items)
    counts["douban"] = len(items)
    counts["douban_unmatched"] = unmatched
    counts["douban_match_rate"] = round(
        (len(attempted) - unmatched) / len(attempted), 3) if attempted else 0
    return items, counts


# ---------------------------------------------------------------- IMDb ----
IMDB_EMBED_RE = re.compile(
    r'\["(tt\d+)",\s*([\d.]+),\s*"(\d{4})",\s*"((?:[^"\\]|\\.)*)"')


def load_imdb_embedded(http: Http) -> dict[str, list[tuple]]:
    """解析 yingshi-patched.js 内嵌 IMDb Top250 名单（本地优先，线上兜底）。

    Actions 仓布局 yingshi-patched.js 在仓根（data-pipeline 上一级）；
    本机在 push-stage-final/ 等暂存目录。只读不改。"""
    candidates = [HERE.parent / "yingshi-patched.js",
                  HERE.parent / "push-stage-final" / "yingshi-patched.js",
                  HERE.parent / "push-stage" / "yingshi-patched.js"]
    text = ""
    for path in candidates:
        try:
            text = path.read_text(encoding="utf-8")
        except Exception:
            continue
        if "IMDB_TOP250_MOVIES" in text and "IMDB_TOP250_TV" in text:
            break
        text = ""
    if not text:
        text = http.get_text(f"{ONLINE_BASE}/yingshi-patched.js",
                             headers={"User-Agent": DESKTOP_UA}, retries=2)
    out: dict[str, list[tuple]] = {}
    for key, marker in (("movies", "IMDB_TOP250_MOVIES"),
                        ("tv", "IMDB_TOP250_TV")):
        seg = text.split(marker, 1)[1] if marker in text else ""
        seg = seg.split("];", 1)[0]
        out[key] = [(m.group(1), float(m.group(2)), m.group(3),
                     m.group(4).replace('\\"', '"'))
                    for m in IMDB_EMBED_RE.finditer(seg)]
    return out


def find_imdb(tmdb: Tmdb, cache: JsonCache, imdb_id: str,
              prefer: str) -> dict | None:
    """TMDB find/{imdb_id} -> 轻量 item（不带 imdbRating，调用方加）。"""
    rec = cache.get_fresh(imdb_id, ttl_days=30)
    if rec is not None and rec.get("miss"):
        rec = cache.get_fresh(imdb_id, ttl_days=7)
    if rec is not None:
        if rec.get("miss"):
            return None
        return item_from_cache(rec)
    data = tmdb.get(f"find/{imdb_id}",
                    {"external_source": "imdb_id", "language": "zh-CN"})
    order = [prefer, "movie" if prefer == "tv" else "tv"]
    for media_type in order:
        results = data.get(f"{media_type}_results") or []
        if results:
            item = tmdb_item(results[0], media_type)
            if item["tmdbId"] and item["title"]:
                cache.put(imdb_id, cache_record(item))
                return item
    cache.put(imdb_id, {"miss": True})
    return None


def build_imdb_embedded_source(http: Http, tmdb: Tmdb, cache: JsonCache,
                               media_type: str,
                               embedded: list[tuple]) -> tuple[list[dict], dict]:
    items, unmatched = [], 0
    for imdb_id, rating, _year, _title in embedded:
        try:
            item = find_imdb(tmdb, cache, imdb_id, media_type)
        except Exception as e:  # noqa: BLE001
            print(f"  ! IMDb find 失败 {imdb_id}: {e}", file=sys.stderr)
            item = None
        if item is None:
            unmatched += 1
            continue
        if media_type == "tv" and set(item.get("_genreIds") or []) \
                & EXCLUDE_GENRE_IDS:
            continue
        item = dict(item)
        item["imdbRating"] = rating
        items.append(item)
    items = dedupe_source(items)
    return items, {"imdb_raw": len(embedded), "imdb": len(items),
                   "imdb_unmatched": unmatched}


# ---- IMDb 纪录片：官方数据集流式构建 ----
DOC_VOTE_MIN = 5000     # 票数门槛（实测分布见文件头）
DOC_BAYES_M = 10000     # 贝叶斯 m（约入池票数 90 分位）
DOC_CANDIDATES = 320    # 取前 N 候选匹配，匹配满 250 停
DOC_TARGET = 250
DATASETS = {"basics": "https://datasets.imdbws.com/title.basics.tsv.gz",
            "ratings": "https://datasets.imdbws.com/title.ratings.tsv.gz"}


def _open_dataset(url_or_path: str):
    """打开 tsv.gz（本地路径或 URL 流式），返回文本流。"""
    if os.path.exists(url_or_path):
        return gzip.open(url_or_path, "rt", encoding="utf-8")
    req = urllib.request.Request(
        url_or_path, headers={"User-Agent": DESKTOP_UA})
    resp = urllib.request.urlopen(req, timeout=60)
    return io.TextIOWrapper(
        gzip.GzipFile(fileobj=resp, mode="rb"), encoding="utf-8")


def imdb_doc_candidates(basics_src: str, ratings_src: str,
                        log=print) -> tuple[list[dict], dict]:
    """流式扫 ratings（只留票数>=门槛）+ basics（只留纪录片类型），
    贝叶斯加权排序取前 DOC_CANDIDATES。内存只存门槛内评分与纪录片池。"""
    ratings: dict[str, tuple[float, int]] = {}
    with _open_dataset(ratings_src) as f:
        next(f)
        for line in f:
            parts = line.rstrip("\n").split("\t")
            if len(parts) < 3:
                continue
            votes = int(parts[2])
            if votes >= DOC_VOTE_MIN:
                ratings[parts[0]] = (float(parts[1]), votes)
    pool: list[dict] = []
    with _open_dataset(basics_src) as f:
        next(f)
        for line in f:
            p = line.rstrip("\n").split("\t")
            if len(p) < 9:
                continue
            tconst, title_type, primary = p[0], p[1], p[2]
            if title_type not in ("movie", "tvSeries", "tvMiniSeries"):
                continue
            if p[4] == "1":  # isAdult
                continue
            if "Documentary" not in p[8].split(","):
                continue
            hit = ratings.get(tconst)
            if not hit:
                continue
            pool.append({
                "imdbId": tconst, "titleType": title_type,
                "title": primary, "year": p[5] if p[5] != r"\N" else "",
                "genres": p[8], "imdbRating": hit[0], "imdbVotes": hit[1],
            })
    if not pool:
        raise FetchError("IMDb 纪录片池为空（数据集结构可能已变）")
    mean_c = sum(x["imdbRating"] for x in pool) / len(pool)
    for x in pool:
        v, r = x["imdbVotes"], x["imdbRating"]
        x["weighted"] = (v / (v + DOC_BAYES_M)) * r \
            + (DOC_BAYES_M / (v + DOC_BAYES_M)) * mean_c
    pool.sort(key=lambda x: -x["weighted"])
    stats = {"imdb_pool": len(pool), "imdb_pool_mean": round(mean_c, 3),
             "imdb_vote_min": DOC_VOTE_MIN, "imdb_bayes_m": DOC_BAYES_M}
    log(f"  IMDb 纪录片池 {len(pool)} 条（票数>={DOC_VOTE_MIN}，"
        f"C={mean_c:.3f}，m={DOC_BAYES_M}），候选前 {DOC_CANDIDATES}")
    return pool[:DOC_CANDIDATES], stats


def build_imdb_doc_source(tmdb: Tmdb, cache: JsonCache, basics_src: str,
                          ratings_src: str,
                          log=print) -> tuple[list[dict], dict]:
    try:
        candidates, stats = imdb_doc_candidates(basics_src, ratings_src,
                                                log=log)
    except Exception as e:  # 数据集大文件流式下载偶发断流，重试一次
        log(f"  IMDb 数据集构建失败重试一次: {e}")
        candidates, stats = imdb_doc_candidates(basics_src, ratings_src,
                                                log=log)
    items, unmatched, attempted = [], 0, 0
    for cand in candidates:
        if len(items) >= DOC_TARGET:
            break
        attempted += 1
        prefer = "movie" if cand["titleType"] == "movie" else "tv"
        try:
            item = find_imdb(tmdb, cache, cand["imdbId"], prefer)
        except Exception as e:  # noqa: BLE001
            print(f"  ! IMDb 纪录片 find 失败 {cand['imdbId']}: {e}",
                  file=sys.stderr)
            item = None
        if item is None:
            unmatched += 1
            continue
        item = dict(item)
        item["imdbRating"] = cand["imdbRating"]
        items.append(item)
    items = dedupe_source(items)
    counts = {**stats, "imdb_raw": attempted, "imdb": len(items),
              "imdb_unmatched": unmatched}
    return items, counts


# ------------------------------------------------------------ TMDB 源 ----
def build_tmdb_top_source(tmdb: Tmdb,
                          media_type: str) -> tuple[list[dict], dict]:
    raws = tmdb.paged(f"{media_type}/top_rated", 250)
    items = [tmdb_item(r, media_type) for r in raws]
    counts = {"tmdb_raw": len(raws)}
    if media_type == "tv":
        kept = [it for it in items
                if not (set(it["_genreIds"]) & EXCLUDE_GENRE_IDS)]
        counts["tmdb_genre_excluded"] = len(items) - len(kept)
        items = kept
    items = dedupe_source(items)
    counts["tmdb"] = len(items)
    return items, counts


def build_tmdb_doc_source(tmdb: Tmdb) -> tuple[list[dict], dict]:
    """discover 纪录片 movie+tv 各取深 140，交错去重成 tmdb 源 250。"""
    per_type: dict[str, list[dict]] = {}
    raw_total = 0
    for media_type in ("movie", "tv"):
        raws = tmdb.paged(f"discover/{media_type}", 140, {
            "with_genres": "99", "sort_by": "vote_average.desc",
            "vote_count.gte": 200, "include_adult": "false"})
        raw_total += len(raws)
        per_type[media_type] = [tmdb_item(r, media_type) for r in raws]
    items = interleave([per_type["movie"], per_type["tv"]], cap=250)
    return items, {"tmdb_raw": raw_total, "tmdb": len(items)}


# ------------------------------------------------- detail 富集 origin/ended ----
def fetch_detail(tmdb: Tmdb, media_type: str, tmdb_id: int) -> dict:
    """detail -> {origin, ended, lastAirDate}（movie 无 ended/lastAirDate）。"""
    d = tmdb.get(f"{media_type}/{tmdb_id}", {"language": "zh-CN"})
    origin = [str(c).upper() for c in (d.get("origin_country") or []) if c]
    if not origin:
        origin = [str(c.get("iso_3166_1") or "").upper()
                  for c in (d.get("production_countries") or [])
                  if c.get("iso_3166_1")]
    rec: dict = {"origin": origin}
    if media_type == "tv":
        status = str(d.get("status") or "")
        rec["ended"] = status in ("Ended", "Canceled") if status else None
        rec["lastAirDate"] = str(d.get("last_air_date") or "")
    return rec


def enrich_details(tmdb: Tmdb, cache: JsonCache,
                   all_items: list[dict]) -> dict:
    """给所有源条目补 origin（movie 缺失时）与剧集 ended/lastAirDate。

    按 (mediaType, tmdbId) 去重查 detail；缓存 TTL：已完结剧集/电影
    origin 180 天，在播剧集 14 天，失败 3 天（失败时保留条目原有值，
    上一版沿用源的 ended 不会被冲掉）。"""
    by_key: dict[tuple, list[dict]] = {}
    for it in all_items:
        if it.get("tmdbId"):
            by_key.setdefault((it["mediaType"], it["tmdbId"]), []).append(it)
    stats = {"detail_calls": 0, "detail_cache_hits": 0, "detail_failed": 0}
    for (media_type, tmdb_id), refs in by_key.items():
        need = media_type == "tv" or any(not r.get("origin") for r in refs)
        if not need:
            continue
        cache_key = f"{media_type}:{tmdb_id}"
        cached = cache.data.get(cache_key)
        ttl = 180
        if isinstance(cached, dict) and media_type == "tv" \
                and cached.get("ended") is not True:
            ttl = 14
        if isinstance(cached, dict) and cached.get("error"):
            ttl = 3
        rec = cache.get_fresh(cache_key, ttl_days=ttl)
        if rec is not None:
            stats["detail_cache_hits"] += 1
        else:
            try:
                rec = fetch_detail(tmdb, media_type, tmdb_id)
                cache.put(cache_key, rec)
                stats["detail_calls"] += 1
            except Exception as e:  # noqa: BLE001 - 单条失败留空/保留原值
                print(f"  ! detail 失败 {media_type}/{tmdb_id}: {e}",
                      file=sys.stderr)
                cache.put(cache_key, {"error": True})
                stats["detail_failed"] += 1
                continue
        if rec.get("error"):
            continue
        for ref in refs:
            if rec.get("origin") and not ref.get("origin"):
                ref["origin"] = list(rec["origin"])
            if media_type == "tv":
                if rec.get("ended") is not None:
                    ref["ended"] = rec["ended"]
                if rec.get("lastAirDate"):
                    ref["lastAirDate"] = rec["lastAirDate"]
    # 剧集条目恒带 ended/lastAirDate 键（取不到 ended=null、lastAirDate=""）
    for it in all_items:
        if it.get("mediaType") == "tv":
            it.setdefault("ended", None)
            it.setdefault("lastAirDate", "")
        it.setdefault("origin", [])
    return stats


# ---------------------------------------------------------------- 合并 ----
def merge_keys(it: dict) -> list[tuple]:
    keys = []
    if it.get("tmdbId"):
        keys.append(("tmdb", it.get("mediaType"), it["tmdbId"]))
    title_key = _norm(strip_season(it.get("title") or ""))
    if title_key:
        keys.append(("title", title_key))
    return keys


def interleave(lists: list[list[dict]], cap: int) -> list[dict]:
    """多源交错轮转去重；重复条目把 douban/imdb 评分与缺失字段补给保留条目。"""
    seen: dict[tuple, dict] = {}
    out: list[dict] = []
    idx = 0
    while len(out) < cap:
        progressed = False
        for lst in lists:
            if idx >= len(lst):
                continue
            progressed = True
            src = lst[idx]
            kept = None
            for k in merge_keys(src):
                if k in seen:
                    kept = seen[k]
                    break
            if kept is not None:
                for field in ("doubanRating", "imdbRating", "posterPath",
                              "backdropPath", "description", "genreTitle",
                              "releaseDate", "origin", "ended",
                              "lastAirDate"):
                    if not kept.get(field) and src.get(field):
                        kept[field] = src[field]
                if (src.get("voteCount") or 0) > (kept.get("voteCount") or 0):
                    kept["voteCount"] = src["voteCount"]
                continue
            item = dict(src)
            for k in merge_keys(item):
                seen[k] = item
            out.append(item)
            if len(out) >= cap:
                break
        if not progressed:
            break
        idx += 1
    return out


# 高分综合 RRF 定版参数（2027-01-03 用户拍板）：豆瓣 45 / IMDb 35 /
# TMDB 20，k=10；TMDB 贝叶斯 m=300 重排；单源近 2 年新作候选尾部。
def _load_ranking_config() -> dict:
    """算法参数集中配置 config/ranking.json，改权重/k/规则不用改代码、
    不用重抓原始榜单（sources 原序落盘，items 由配置重算）。缺失/损坏
    回退定版默认值（全量兜底）。"""
    defaults = {"weights": {"douban": 45, "imdb": 35, "tmdb": 20},
                "k": 10, "tmdb_bayes_m": 300, "candidate_years": 2}
    try:
        raw = json.loads((Path(__file__).parent / "config" /
                          "ranking.json").read_text(encoding="utf-8"))
        top = raw.get("top") or {}
        for key in defaults:
            if top.get(key) is not None:
                defaults[key] = top[key]
    except Exception:
        pass
    return defaults


_RANKING = _load_ranking_config()
RRF_WEIGHTS = {k: float(v) for k, v in _RANKING["weights"].items()}
RRF_K = float(_RANKING["k"])
TMDB_BAYES_M = float(_RANKING["tmdb_bayes_m"])
CANDIDATE_YEARS = int(_RANKING["candidate_years"])
_FILL_FIELDS = ("doubanRating", "imdbRating", "posterPath",
                "backdropPath", "description", "genreTitle",
                "releaseDate", "origin", "ended", "lastAirDate")


def tmdb_bayes_ranks(items: list[dict]) -> tuple[dict[int, int], float]:
    """TMDB 源按贝叶斯修正分重排名次（1 起），返回 {id(item): 名次} 与池均分。

    TMDB top_rated 不是官方 250、小样本高分易冲榜（如 1063 票 9.33 分
    第 1），先修正再进 RRF；只影响 RRF 用的名次，sources.tmdb 原序不变。
    B=(v*R+m*C)/(v+m)，C=池内 rating>0 条目均分，m=300；同分保原序。"""
    rated = [float(it.get("rating") or 0) for it in items
             if float(it.get("rating") or 0) > 0]
    mean_c = sum(rated) / len(rated) if rated else 0.0
    scored = []
    for idx, it in enumerate(items):
        v = int(it.get("voteCount") or 0)
        r = float(it.get("rating") or 0)
        bayes = (v * r + TMDB_BAYES_M * mean_c) / (v + TMDB_BAYES_M) \
            if mean_c else r
        scored.append((-bayes, idx, it))
    scored.sort(key=lambda x: (x[0], x[1]))
    return {id(it): rank for rank, (_b, _i, it) in enumerate(scored, 1)}, mean_c


def _is_recent(release_date: str, today: date) -> bool:
    """首播/上映在近 CANDIDATE_YEARS 年内（含未来日期）；日期缺失/非法
    不判新作（单平台经典不因缺日期被打入候选尾部）。"""
    m = re.fullmatch(r"(\d{4})-(\d{2})-(\d{2})", str(release_date or ""))
    if not m:
        return False
    try:
        d = date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
        cutoff = date(today.year - CANDIDATE_YEARS, today.month, today.day)
    except ValueError:
        return False
    return d >= cutoff


def merge_rrf(sources: dict[str, list[dict]], cap: int = MERGED_CAP,
              today: date | None = None,
              tmdb_ranks: dict[int, int] | None = None,
              tmdb_mean: float | None = None) -> tuple[list[dict], dict]:
    """三源加权 RRF 综合合并（剧集/电影/纪录片共用）。

    score = Σ 权重/(k+名次)，缺失平台不计项；豆瓣/IMDb 名次为原榜序，
    TMDB 名次为贝叶斯修正重排序。单源且近 2 年新作排主榜之后（候选
    尾部，内部仍按分排）。不改 sources 各源顺序，代表条目为副本。
    返回 (items, stats)，stats 供 counts 落盘核查。"""
    today = today or datetime.now(TZ).date()
    if tmdb_ranks is None:
        tmdb_ranks, tmdb_mean = tmdb_bayes_ranks(sources.get("tmdb") or [])
    elif tmdb_mean is None:
        tmdb_mean = 0.0
    records: list[dict] = []          # {item, ranks:{src:rank}}
    by_key: dict[tuple, dict] = {}

    def absorb(rec: dict, src: dict) -> None:
        kept = rec["item"]
        for field in _FILL_FIELDS:
            if not kept.get(field) and src.get(field):
                kept[field] = src[field]
        if (src.get("voteCount") or 0) > (kept.get("voteCount") or 0):
            kept["voteCount"] = src["voteCount"]

    for name in ("douban", "imdb", "tmdb"):
        for idx, src in enumerate(sources.get(name) or [], 1):
            rank = tmdb_ranks.get(id(src), idx) if name == "tmdb" else idx
            matched = []
            for k in merge_keys(src):
                rec = by_key.get(k)
                if rec is not None and rec not in matched:
                    matched.append(rec)
            if not matched:
                rec = {"item": dict(src), "ranks": {}}
                records.append(rec)
                matched = [rec]
            else:
                rec = matched[0]
                for other in matched[1:]:  # 两键命中两条记录时并成一条
                    absorb(rec, other["item"])
                    for s, r in other["ranks"].items():
                        if s not in rec["ranks"] or r < rec["ranks"][s]:
                            rec["ranks"][s] = r
                    records.remove(other)
                    for k, v in list(by_key.items()):
                        if v is other:
                            by_key[k] = rec
                absorb(rec, src)
            if name not in rec["ranks"] or rank < rec["ranks"][name]:
                rec["ranks"][name] = rank
            for k in merge_keys(src):
                by_key[k] = rec

    for rec in records:
        rec["score"] = sum(RRF_WEIGHTS[s] / (RRF_K + r)
                           for s, r in rec["ranks"].items())
        rec["candidate"] = len(rec["ranks"]) == 1 and _is_recent(
            rec["item"].get("releaseDate") or "", today)

    def sort_key(rec: dict):
        return (rec["candidate"], -rec["score"], -len(rec["ranks"]),
                min(rec["ranks"].values()), rec["item"].get("title") or "")

    records.sort(key=sort_key)
    out = []
    for rec in records[:cap]:
        item = rec["item"]
        item["rrfScore"] = round(rec["score"], 4)
        item["sourceRanks"] = dict(rec["ranks"])
        if rec["candidate"]:
            item["candidate"] = True
        out.append(item)
    stats = {
        "rrf_weights": dict(RRF_WEIGHTS), "rrf_k": RRF_K,
        "tmdb_bayes_m": TMDB_BAYES_M,
        "tmdb_pool_mean": round(tmdb_mean, 3),
        "rrf_union": len(records),
        "rrf_candidate_tail": sum(1 for r in records[:cap]
                                  if r["candidate"]),
        "rrf_candidate_total": sum(1 for r in records if r["candidate"]),
    }
    return out, stats


def merge_top_tv(sources: dict[str, list[dict]],
                 today: date | None = None) -> tuple[list[dict], int, dict]:
    """高分剧集合并：TMDB 独有且 voteCount<500 排除（2027-01-02 用户定，
    RRF 下保留），其余三源 RRF 综合排序。"""
    other_keys = set()
    for name in ("douban", "imdb"):
        for it in sources.get(name) or []:
            other_keys.update(merge_keys(it))
    tmdb_list, excluded = [], 0
    for it in sources.get("tmdb") or []:
        vc = it.get("voteCount") or 0
        if 0 < vc < 500 and not (set(merge_keys(it)) & other_keys):
            excluded += 1
            continue
        tmdb_list.append(it)
    # 贝叶斯名次按 TMDB 全池算，低票排除只影响合并资格、不压缩名次
    ranks, mean_c = tmdb_bayes_ranks(sources.get("tmdb") or [])
    merged, stats = merge_rrf(
        {"tmdb": tmdb_list, "douban": sources.get("douban") or [],
         "imdb": sources.get("imdb") or []}, today=today,
        tmdb_ranks=ranks, tmdb_mean=mean_c)
    return merged, excluded, stats


# ---------------------------------------------------------------- 落盘 ----
EMIT_FIELDS = ("tmdbId", "id", "title", "mediaType", "releaseDate",
               "genreTitle", "rating", "posterPath", "backdropPath",
               "description", "voteCount", "origin")


def emit_item(it: dict) -> dict:
    out = {f: it.get(f) for f in EMIT_FIELDS}
    out["origin"] = list(it.get("origin") or [])
    if it.get("doubanRating"):
        out["doubanRating"] = it["doubanRating"]
    if it.get("imdbRating"):
        out["imdbRating"] = it["imdbRating"]
    if it.get("mediaType") == "tv":
        out["ended"] = it.get("ended")
        out["lastAirDate"] = it.get("lastAirDate") or ""
    if it.get("rrfScore") is not None:  # 仅合并 items 带，sources 原序不带
        out["rrfScore"] = it["rrfScore"]
        out["sourceRanks"] = dict(it.get("sourceRanks") or {})
        if it.get("candidate"):
            out["candidate"] = True
    return out


def coverage_of(items: list[dict]) -> dict:
    n = len(items) or 1
    tv_items = [i for i in items if i.get("mediaType") == "tv"]

    def frac(pred, pool):
        if not pool:
            return None
        return round(sum(1 for i in pool if pred(i)) / len(pool), 3)

    return {
        "origin": frac(lambda i: bool(i.get("origin")), items),
        "rating": frac(lambda i: bool(i.get("rating")), items),
        "releaseDate": frac(
            lambda i: bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}",
                                        str(i.get("releaseDate") or ""))),
            items),
        "voteCount": frac(lambda i: bool(i.get("voteCount")), items),
        "genreTitle": frac(lambda i: bool(i.get("genreTitle")), items),
        "ended": frac(lambda i: i.get("ended") is not None, tv_items),
        "lastAirDate": frac(lambda i: bool(i.get("lastAirDate")), tv_items),
        "_n": n, "_tv_n": len(tv_items),
    }


def region_distribution(items: list[dict]) -> dict:
    dist: dict[str, int] = {}
    for it in items:
        codes = it.get("origin") or []
        if not codes:
            dist["_empty"] = dist.get("_empty", 0) + 1
        for c in codes:
            dist[c] = dist.get(c, 0) + 1
    return dict(sorted(dist.items(), key=lambda kv: -kv[1]))


LISTS = {
    "tv": "top-tv.json",
    "movies": "top-movies.json",
    "documentary": "top-documentary.json",
}


def build_all(out_dir: Path, lists: tuple[str, ...] = tuple(LISTS),
              imdb_basics: str = DATASETS["basics"],
              imdb_ratings: str = DATASETS["ratings"],
              log=print) -> dict:
    """三榜构建入口（build_lists 钩入与 CLI 共用）。

    返回 {ok, failures, lists:{name:{ok,file,count,error,retained_previous,
    counts}}, tmdb_calls}。无 TMDB key 时不写任何文件、三榜全失败。"""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    http = Http()
    tmdb = Tmdb(http)
    report: dict = {"ok": False, "lists": {}, "failures": 0, "tmdb_calls": 0}
    if not tmdb.enabled:
        for name in lists:
            prev = load_json(out_dir / LISTS[name])
            report["lists"][name] = {
                "ok": False, "file": LISTS[name],
                "error": "未配置 TMDB_API_KEY/TMDB_ACCESS_TOKEN，跳过高分管道",
                "retained_previous": prev is not None}
            report["failures"] += 1
        log("[top] 未配置 TMDB key，跳过（保留上一版三文件不动）")
        return report

    imdb_cache = JsonCache(out_dir / ".top-imdb-cache.json")
    douban_cache = JsonCache(out_dir / ".top-douban-cache.json")
    detail_cache = JsonCache(out_dir / ".top-detail-cache.json")
    previous = {name: load_json(out_dir / LISTS[name]) for name in lists}
    built: dict[str, dict] = {}  # name -> {sources, counts}

    def run_source(list_name: str, src: str, builder) -> tuple[list, dict]:
        """单源构建；失败/为空时沿用上一版该源（stale 标注），无上一版为空。"""
        try:
            items, counts = builder()
            if items:
                return items, counts
            raise FetchError(f"{src} 源为空")
        except Exception as e:  # noqa: BLE001
            prev_items = ((previous.get(list_name) or {}).get("sources")
                          or {}).get(src) or []
            prev_counts = (previous.get(list_name) or {}).get("counts") or {}
            counts = {k: prev_counts[k] for k in prev_counts
                      if k.startswith(src)}
            if prev_items:
                log(f"[top-{list_name}] {src} 源失败沿用上一版 "
                    f"{len(prev_items)} 条: {e}")
                return [dict(i) for i in prev_items], {
                    **counts, f"{src}_stale": 1, f"{src}_error": str(e)}
            log(f"[top-{list_name}] {src} 源失败且无上一版: {e}")
            return [], {f"{src}_error": str(e)}

    try:
        embedded = None
        if "tv" in lists or "movies" in lists:
            try:
                embedded = load_imdb_embedded(http)
            except Exception as e:  # noqa: BLE001
                log(f"[top] IMDb 内嵌名单解析失败: {e}")
                embedded = {"tv": [], "movies": []}
        if "tv" in lists:
            sources, counts = {}, {}
            sources["tmdb"], c = run_source(
                "tv", "tmdb", lambda: build_tmdb_top_source(tmdb, "tv"))
            counts.update(c)
            sources["douban"], c = run_source(
                "tv", "douban",
                lambda: build_douban_source(http, tmdb, douban_cache, "tv"))
            counts.update(c)
            sources["imdb"], c = run_source(
                "tv", "imdb",
                lambda: build_imdb_embedded_source(
                    http, tmdb, imdb_cache, "tv", embedded["tv"]))
            counts.update(c)
            built["tv"] = {"sources": sources, "counts": counts}
        if "movies" in lists:
            sources, counts = {}, {}
            sources["tmdb"], c = run_source(
                "movies", "tmdb",
                lambda: build_tmdb_top_source(tmdb, "movie"))
            counts.update(c)
            sources["douban"], c = run_source(
                "movies", "douban",
                lambda: build_douban_source(http, tmdb, douban_cache,
                                            "movie"))
            counts.update(c)
            sources["imdb"], c = run_source(
                "movies", "imdb",
                lambda: build_imdb_embedded_source(
                    http, tmdb, imdb_cache, "movie", embedded["movies"]))
            counts.update(c)
            built["movies"] = {"sources": sources, "counts": counts}
        if "documentary" in lists:
            sources, counts = {}, {}
            sources["tmdb"], c = run_source(
                "documentary", "tmdb", lambda: build_tmdb_doc_source(tmdb))
            counts.update(c)
            sources["douban"], c = run_source(
                "documentary", "douban",
                lambda: build_douban_doc_source(http, tmdb, douban_cache))
            counts.update(c)
            sources["imdb"], c = run_source(
                "documentary", "imdb",
                lambda: build_imdb_doc_source(tmdb, imdb_cache, imdb_basics,
                                              imdb_ratings, log=log))
            counts.update(c)
            built["documentary"] = {"sources": sources, "counts": counts}

        # detail 富集跨三榜去重（origin/ended/lastAirDate）
        all_items = [it for b in built.values()
                     for lst in b["sources"].values() for it in lst]
        detail_stats = enrich_details(tmdb, detail_cache, all_items)
        log(f"[top] detail 富集: {detail_stats}")

        for name in lists:
            sources = built[name]["sources"]
            counts = built[name]["counts"]
            if name == "tv":
                merged, low_excluded, rrf_stats = merge_top_tv(sources)
                counts["tmdb_low_vote_excluded"] = low_excluded
            else:
                merged, rrf_stats = merge_rrf(sources)
            counts.update(rrf_stats)
            counts["merged"] = len(merged)
            counts["region"] = region_distribution(merged)
            counts["coverage"] = coverage_of(merged)
            stale = [s for s in ("tmdb", "douban", "imdb")
                     if counts.get(f"{s}_stale")]
            if stale:
                counts["stale_sources"] = stale
            errors = {s: counts.pop(f"{s}_error") for s in
                      ("tmdb", "douban", "imdb") if counts.get(f"{s}_error")}
            if errors:
                counts["errors"] = errors
            if len(merged) < MIN_MERGED:
                report["lists"][name] = {
                    "ok": False, "file": LISTS[name],
                    "error": f"合并仅 {len(merged)} 条 < {MIN_MERGED}，"
                             "保留上一版",
                    "retained_previous": previous.get(name) is not None,
                    "counts": counts}
                report["failures"] += 1
                log(f"[top-{name}] 失败：合并仅 {len(merged)} 条，保留上一版")
                continue
            payload = {
                "generated_at": now_iso(),
                "total": len(merged),
                "counts": counts,
                "sources": {s: [emit_item(i) for i in sources[s]]
                            for s in ("tmdb", "douban", "imdb")},
                "items": [emit_item(i) for i in merged],
            }
            atomic_write_json(out_dir / LISTS[name], payload)
            # 无上一版可沿用而缺源时仍落盘降级榜（好过无榜），但计入
            # failures 告警；沿用上一版源（stale）视为成功，与骨朵单分类
            # 兜底口径一致。
            degraded = bool(errors)
            if degraded:
                report["failures"] += 1
            report["lists"][name] = {
                "ok": not degraded, "degraded": degraded,
                "file": LISTS[name], "count": len(merged),
                "counts": counts}
            log(f"[top-{name}] OK merged={len(merged)} "
                f"tmdb={len(sources['tmdb'])} douban={len(sources['douban'])} "
                f"imdb={len(sources['imdb'])} -> {out_dir / LISTS[name]}")
    finally:
        imdb_cache.save()
        douban_cache.save()
        detail_cache.save()
    report["tmdb_calls"] = tmdb.calls
    report["ok"] = report["failures"] == 0
    return report


def recompute_from_sources(out_dir: Path, lists=tuple(LISTS), log=print) -> dict:
    """纯重算：读已有 top-*.json 的 sources 原始榜单，按 config/ranking.json
    当前参数重排 items，不联网、不重抓。改权重/k/候选规则后跑这个即可。"""
    out_dir = Path(out_dir); report = {"ok": True, "lists": {}}
    for name in lists:
        payload = load_json(out_dir / LISTS[name])
        if not payload or not payload.get("sources"):
            report["ok"] = False
            report["lists"][name] = {"ok": False, "error": "无上一版 sources"}
            continue
        sources = {s: [dict(i) for i in (payload["sources"].get(s) or [])]
                   for s in ("tmdb", "douban", "imdb")}
        if name == "tv":
            merged, low, stats = merge_top_tv(sources)
        else:
            merged, stats = merge_rrf(sources); low = None
        counts = dict(payload.get("counts") or {}); counts.update(stats)
        counts["merged"] = len(merged); counts["recomputed"] = True
        if low is not None: counts["tmdb_low_vote_excluded"] = low
        payload.update({"generated_at": now_iso(), "total": len(merged),
                        "counts": counts,
                        "items": [emit_item(i) for i in merged]})
        atomic_write_json(out_dir / LISTS[name], payload)
        report["lists"][name] = {"ok": True, "count": len(merged)}
        log(f"[recompute-{name}] {len(merged)} 条，前3: "
            + "、".join(i.get("title","") for i in merged[:3]))
    return report


# ---------------------------------------------------------------- CLI ----
def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Danf V2 高分管道预构建")
    ap.add_argument("--only", default=",".join(LISTS),
                    help="逗号分隔：tv,movies,documentary")
    ap.add_argument("--out", default=str(HERE / "data"),
                    help="输出目录（默认脚本同级 data/）")
    ap.add_argument("--imdb-basics", default=DATASETS["basics"],
                    help="title.basics.tsv.gz URL 或本地路径")
    ap.add_argument("--imdb-ratings", default=DATASETS["ratings"],
                    help="title.ratings.tsv.gz URL 或本地路径")
    ap.add_argument("--recompute", action="store_true", help="只按 config/ranking.json 重算已有 sources，不联网")
    ap.add_argument("--check-imdb-doc", action="store_true",
                    help="只构建 IMDb 纪录片候选名单并打印样本（无需 TMDB key）")
    ap.add_argument("--check-douban", action="store_true",
                    help="只拉豆瓣原始榜单并打印条数/样本（无需 TMDB key）")
    args = ap.parse_args(argv)

    if args.recompute:
        only=[x.strip() for x in args.only.split(',') if x.strip() in LISTS]
        return 0 if recompute_from_sources(Path(args.out), tuple(only))['ok'] else 1
    if args.check_imdb_doc:
        candidates, stats = imdb_doc_candidates(args.imdb_basics,
                                                args.imdb_ratings)
        print(f"stats: {stats}")
        print(f"candidates: {len(candidates)}")
        for i, c in enumerate(candidates[:15], 1):
            print(f"{i:3d}. WR={c['weighted']:.3f} R={c['imdbRating']} "
                  f"v={c['imdbVotes']} {c['titleType']} {c['year']} "
                  f"{c['title']} [{c['genres']}] {c['imdbId']}")
        print("...")
        for i, c in enumerate(candidates[245:255], 246):
            print(f"{i:3d}. WR={c['weighted']:.3f} R={c['imdbRating']} "
                  f"v={c['imdbVotes']} {c['titleType']} {c['year']} "
                  f"{c['title']} [{c['genres']}] {c['imdbId']}")
        return 0
    if args.check_douban:
        http = Http()
        raws = fetch_douban_tv_raw(http, 240)
        entries = douban_entries_tv(raws)
        kept = [e for e in entries
                if not (set(e["genres"]) & EXCLUDE_DOUBAN_GENRES)]
        print(f"豆瓣剧集 sort=S: raw={len(raws)} 剥季合并={len(entries)} "
              f"排除纪录/动漫/综艺后={len(kept)}")
        for e in entries[:10]:
            print(f"  {e['doubanRating']} {e['year']} {e['title']} "
                  f"[{','.join(e['genres'])}] {e['region']} "
                  f"季条目x{e['seasonCount']}")
        raws_m = fetch_douban_movie_top250_raw(http, 250)
        entries_m = douban_entries_movie(raws_m)
        print(f"豆瓣 movie_top250: raw={len(raws_m)} entries={len(entries_m)}")
        for mt in ("tv", "movie"):
            raws_d = fetch_douban_doc_raw(http, mt, 240)
            entries_d = (douban_entries_tv(raws_d) if mt == "tv"
                         else douban_entries_movie(raws_d))
            kept_d = [e for e in entries_d
                      if not (set(e["genres"]) & DOC_DOUBAN_EXCLUDE_GENRES)
                      and e.get("doubanRatingCount", 0)
                      >= DOC_DOUBAN_VOTE_MIN]
            cn = [e for e in kept_d if "CN" in region_codes(e["region"])]
            print(f"豆瓣纪录片 {mt}: raw={len(raws_d)} 合并={len(entries_d)} "
                  f"过滤后={len(kept_d)} 中国={len(cn)}")
            for e in kept_d[:5]:
                print(f"  {e['doubanRating']}({e['doubanRatingCount']}) "
                      f"{e['year']} {e['title']} {e['region']}")
        for e in entries_m[:5]:
            print(f"  {e['doubanRating']} {e['year']} {e['title']} "
                  f"[{','.join(e['genres'])}] {e['region']}")
        return 0

    lists = tuple(s.strip() for s in args.only.split(",")
                  if s.strip() in LISTS)
    if not lists:
        print(f"--only 无有效榜单（可选 {','.join(LISTS)}）", file=sys.stderr)
        return 2
    report = build_all(Path(args.out), lists=lists,
                       imdb_basics=args.imdb_basics,
                       imdb_ratings=args.imdb_ratings)
    print(f"TMDB 请求数: {report['tmdb_calls']}")
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
