#!/usr/bin/env python3
"""自建榜单数据管线：骨朵热榜 / 巴哈姆特动画疯月榜 / Bangumi trends。

背景：Danf Rex 平台补丁此前借用第三方预抓 JSON（guduo-hot.json、
anigamer-hot.json、anigamer-status.json、bangumi-hot.json）。本脚本从各
榜单的公开页面/接口自行抓取，产出字段兼容现模块（platform-patched.js 的
loadGuduo / loadAniGamer / loadBangumi、ultime-patched.js 的
fetchRecentHot）的同名 JSON，托管到自有仓库后把模块的数据基地址换过去
即可，不再依赖他人仓库。

数据源（均为公开页面，未登录、无付费墙后内容）：
  - 骨朵：https://d2.guduomedia.com/ 页面自身调用的 /api/days、/api/rank
    （官方页面公开展示前 20 名，本脚本只取 limit=20，不绕过展示上限）。
  - 动画疯：https://ani.gamer.com.tw/animeList.php?sort=2（月人气）/
    sort=1（年份），robots.txt 未禁止该路径。部分机房 IP 会被站点 WAF
    以 403 拦截——此时保留上一版文件并写 anigamer-status.json 说明原因，
    与现模块 loadAniGamer 的失败处理约定一致。
  - Bangumi：https://bgm.tv/anime/browser?sort=trends（近期注目/trends）。
  - IMDb Most Popular TV/Movies：GraphQL https://api.graphql.imdb.com/
    chartTitles(chart:{chartType:MOST_POPULAR_TV_SHOWS /
    MOST_POPULAR_MOVIES}, first:50)，头 x-imdb-client-name:
    imdb-web-next（IMDb 网页端自身调用的接口）。IMDb 官方数据集
    （datasets.imdbws.com）只有评分/票数、没有热度榜，Most Popular
    只能走此 GraphQL；其响应 extensions.disclaimer 明确限制公开/
    商业/非私人使用（"Public, commercial, and/or non-private use
    ... is not allowed"），本管线仅作个人非商业用途抓取，公开分发
    前须自行评估该限制——此处如实标注，不做合规背书。

TMDB 前置匹配：环境变量 TMDB_API_KEY（v3 key）或 TMDB_ACCESS_TOKEN
（v4 read token）任一存在时，逐条搜索 TMDB 回填 tmdbId/posterPath/
backdropPath/rating/genreTitle/releaseDate/description；无 key 时跳过，
tmdbId 为 null、源字段（sourceTitle/sourceId/sourceUrl/sourceCover/heat
等）完整保留，补上 key 重跑即可匹配。注意现模块 toVideoItem 会丢弃
无 tmdbId 的条目，所以生产环境（GitHub Actions / NAS 定时任务）必须
配 TMDB key，榜单才在 Rex 里可见。匹配结果缓存到 data/tmdb-cache.json。

失败保留上一版：任一源抓取/校验失败时不覆盖已有 JSON（内容与 mtime
都不动），只更新 data/pipeline-status.json（动画疯另有
anigamer-status.json）。骨朵按分类粒度兜底：单个分类失败时该分类沿用
上一版、其余分类照常更新。首次运行且某源失败时不生成伪造的榜单文件，
只写状态文件（模块据此走 status.reason 报错路径）。

用法：
  python3 build_lists.py                 # 全跑（含高分三榜 top、最新动漫 anime），输出到 ./data
  python3 build_lists.py --only guduo,bangumi
  python3 build_lists.py --only top      # 只跑高分三榜（build_top_lists.py）
  python3 build_lists.py --only anime    # 只跑最新·动漫（build_anime_latest.py）
  python3 build_lists.py --only imdb     # 只跑 IMDb Most Popular TV/Movies
  python3 build_lists.py --only hotdoc   # 只跑热门纪录片 IMDb/TMDB 近1年源
  TMDB_API_KEY=xxxx python3 build_lists.py --out /path/to/data
退出码：全部成功 0；任一源失败（已保留上一版）1，方便定时任务告警。
仅用标准库，Python 3.9+。
"""

from __future__ import annotations

import argparse
import html as html_lib
import json
import os
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

TZ = timezone(timedelta(hours=8), "Asia/Shanghai")
USER_AGENT = "danf-rex-data-pipeline/1.0 (+https://github.com/q1azq1a/catpaw)"
REQUEST_DELAY = 0.8  # 秒，串行请求间隔，对源站友好


def now_iso() -> str:
    return datetime.now(TZ).isoformat(timespec="seconds")


# ---------------------------------------------------------------- HTTP ----
class FetchError(RuntimeError):
    pass


def http_get(url: str, *, timeout: int = 25, retries: int = 2,
             headers: dict | None = None) -> bytes:
    last: Exception | None = None
    for attempt in range(retries + 1):
        req = urllib.request.Request(url, headers={
            "User-Agent": USER_AGENT,
            "Accept-Language": "zh-CN,zh-TW;q=0.9,zh;q=0.8",
            **(headers or {}),
        })
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.read()
        except urllib.error.HTTPError as e:
            last = FetchError(f"HTTP {e.code} {url}")
            if e.code in (403, 404, 410):  # 重试无意义（WAF 拦截/不存在）
                break
            wait = min(float(e.headers.get("Retry-After") or 0) or 2 ** attempt, 30)
        except Exception as e:  # URLError / 超时 / 连接重置
            last = FetchError(f"{type(e).__name__}: {e} ({url})")
            wait = 2 ** attempt
        if attempt < retries:
            time.sleep(wait)
    raise last if last else FetchError(url)


def http_get_json(url: str, **kw) -> dict:
    headers = {"Accept": "application/json", **(kw.pop("headers", None) or {})}
    raw = http_get(url, headers=headers, **kw)
    try:
        return json.loads(raw.decode("utf-8"))
    except Exception as e:
        raise FetchError(f"JSON 解析失败 {url}: {e}") from e


def http_get_text(url: str, **kw) -> str:
    return http_get(url, **kw).decode("utf-8", "ignore")


def http_post_json(url: str, payload: dict, *, timeout: int = 25,
                   retries: int = 2, headers: dict | None = None) -> dict:
    """POST JSON -> JSON 响应；重试口径与 http_get 一致（403/404 不重试）。"""
    body = json.dumps(payload).encode("utf-8")
    last: Exception | None = None
    for attempt in range(retries + 1):
        req = urllib.request.Request(url, data=body, method="POST", headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
            "Content-Type": "application/json",
            **(headers or {}),
        })
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                raw = resp.read()
            try:
                return json.loads(raw.decode("utf-8"))
            except Exception as e:
                raise FetchError(f"JSON 解析失败 {url}: {e}") from e
        except FetchError:
            raise
        except urllib.error.HTTPError as e:
            last = FetchError(f"HTTP {e.code} {url}")
            if e.code in (400, 403, 404, 410):
                break
            wait = min(float(e.headers.get("Retry-After") or 0) or 2 ** attempt, 30)
        except Exception as e:  # URLError / 超时 / 连接重置
            last = FetchError(f"{type(e).__name__}: {e} ({url})")
            wait = 2 ** attempt
        if attempt < retries:
            time.sleep(wait)
    raise last if last else FetchError(url)


# ------------------------------------------------------------ 文件写入 ----
def atomic_write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(payload, ensure_ascii=False, indent=1) + "\n",
                   encoding="utf-8")
    os.replace(tmp, path)


def load_previous(path: Path) -> dict | None:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


# ------------------------------------------------------------ TMDB 匹配 ----
TMDB_GENRES = {
    28: "动作", 12: "冒险", 16: "动画", 35: "喜剧", 80: "犯罪",
    99: "纪录", 18: "剧情", 10751: "家庭", 14: "奇幻", 36: "历史",
    27: "恐怖", 10402: "音乐", 9648: "悬疑", 10749: "爱情",
    878: "科幻", 10770: "电视电影", 53: "惊悚", 10752: "战争",
    37: "西部", 10759: "动作冒险", 10762: "儿童", 10763: "新闻",
    10764: "真人秀", 10765: "科幻奇幻", 10766: "肥皂剧",
    10767: "脱口秀", 10768: "战争政治",
}

_SEASON_RE = re.compile(
    r"(第[一二三四五六七八九十百\d]+[季章期部]|Season\s*\d+|S\d{1,2}\b|年番|"
    r"Part\s*\d+|完结篇|最终季)", re.I)


def clean_title(title: str) -> str:
    """去掉季数/年番等后缀，提高 TMDB 搜索命中（原名另作变体保留）。"""
    t = _SEASON_RE.sub("", title or "")
    t = re.sub(r"[【\[（(].*?[】\]）)]\s*$", "", t)
    return re.sub(r"\s+", " ", t).strip(" -·：:")


def _norm(s: str) -> str:
    s = unicodedata.normalize("NFKC", s or "").lower()
    return re.sub(r"[\s\-·：:，,。．.！!？?~～「」『』《》〈〉()（）\[\]【】'\"’‘“”/\\|]+", "", s)


class TmdbMatcher:
    """有 key 才启用；匹配缓存落盘，未命中 7 天内不重复查。"""

    def __init__(self, cache_path: Path, *, rematch: bool = False):
        self.api_key = os.environ.get("TMDB_API_KEY", "").strip()
        self.token = os.environ.get("TMDB_ACCESS_TOKEN", "").strip()
        self.enabled = bool(self.api_key or self.token)
        self.rematch = rematch
        self.cache_path = cache_path
        self.cache: dict = load_previous(cache_path) or {}
        self.stats = {"matched": 0, "cached": 0, "unmatched": 0, "skipped": 0,
                      "detail_fetched": 0, "detail_cached": 0}

    def _tmdb_get(self, path: str, params: dict | None = None) -> dict:
        params = {"language": "zh-CN", **(params or {})}
        if self.api_key:
            params["api_key"] = self.api_key
        url = (f"https://api.themoviedb.org/3/{path}?"
               + urllib.parse.urlencode(params))
        headers = {"Authorization": f"Bearer {self.token}"} if self.token else {}
        return http_get_json(url, headers=headers)

    def _search(self, media_type: str, query: str, year: str | None) -> list:
        params = {"query": query, "include_adult": "false", "page": "1"}
        if year:
            params["first_air_date_year" if media_type == "tv" else "year"] = year
        data = self._tmdb_get(f"search/{media_type}", params)
        return data.get("results") or []

    def _score(self, cand: dict, variants: list[str], year: str | None) -> float:
        names = [cand.get("name") or cand.get("title") or "",
                 cand.get("original_name") or cand.get("original_title") or ""]
        score = 0.0
        for v in variants:
            nv = _norm(v)
            if not nv:
                continue
            for n in names:
                nn = _norm(n)
                if not nn:
                    continue
                if nv == nn:
                    score = max(score, 100)
                elif nv in nn or nn in nv:
                    score = max(score, 70)
        date = cand.get("first_air_date") or cand.get("release_date") or ""
        if year and date[:4] == year:
            score += 15
        elif year and date[:4].isdigit() and abs(int(date[:4]) - int(year)) <= 1:
            score += 5
        score += min(float(cand.get("popularity") or 0), 50) / 50
        return score

    def match(self, item: dict) -> dict:
        """就地回填 item 的 TMDB 字段；无 key/未命中时保持源字段。"""
        if not self.enabled:
            self.stats["skipped"] += 1
            return item
        media_type = item.get("mediaType") or "tv"
        title = item.get("sourceTitle") or item.get("title") or ""
        year = (item.get("releaseDate") or "")[:4] or None
        if year and not year.isdigit():
            year = None
        cache_key = f"{media_type}|{_norm(title)}|{year or ''}"
        hit = self.cache.get(cache_key)
        if hit and not self.rematch:
            if hit.get("tmdbId"):
                self._apply(item, hit)
                self.stats["cached"] += 1
                return item
            try:
                fresh = datetime.fromisoformat(hit.get("checked_at") or "") \
                    > datetime.now(TZ) - timedelta(days=7)
            except ValueError:
                fresh = False
            if fresh:
                self.stats["unmatched"] += 1
                return item
        variants = []
        for v in (title, clean_title(title), item.get("originalTitle") or "",
                  clean_title(item.get("originalTitle") or "")):
            if v and v not in variants:
                variants.append(v)
        types = [media_type, "movie" if media_type == "tv" else "tv"]
        best, best_score, best_type = None, 0.0, media_type
        try:
            for mt in types:
                for query in variants[:2]:
                    for use_year in ((year, None) if year else (None,)):
                        for cand in self._search(mt, query, use_year)[:10]:
                            s = self._score(cand, variants, year)
                            if s > best_score:
                                best, best_score, best_type = cand, s, mt
                        if best_score >= 100:
                            break
                    if best_score >= 100:
                        break
                if best_score >= 85:
                    break
                time.sleep(REQUEST_DELAY / 2)
        except FetchError:
            self.stats["unmatched"] += 1
            return item
        if best and best_score >= 70:
            record = {
                "tmdbId": best.get("id"),
                "mediaType": best_type,
                "tmdbTitle": best.get("name") or best.get("title") or "",
                "releaseDate": best.get("first_air_date") or best.get("release_date") or "",
                "posterPath": best.get("poster_path") or "",
                "backdropPath": best.get("backdrop_path") or "",
                "rating": best.get("vote_average") or None,
                "voteCount": best.get("vote_count") or None,
                "popularity": best.get("popularity") or None,
                "genreTitle": ",".join(
                    TMDB_GENRES[g] for g in (best.get("genre_ids") or [])
                    if g in TMDB_GENRES),
                "genreIds": [int(g) for g in (best.get("genre_ids") or [])],
                "origin": [str(c).upper()
                           for c in (best.get("origin_country") or []) if c],
                "description": best.get("overview") or "",
                "checked_at": now_iso(),
            }
            self.cache[cache_key] = record
            self._apply(item, record)
            self.stats["matched"] += 1
        else:
            self.cache[cache_key] = {"tmdbId": None, "checked_at": now_iso()}
            self.stats["unmatched"] += 1
        return item

    @staticmethod
    def _apply(item: dict, rec: dict) -> None:
        item["tmdbId"] = rec.get("tmdbId")
        item["id"] = rec.get("tmdbId")
        item["mediaType"] = rec.get("mediaType") or item.get("mediaType") or "tv"
        if rec.get("tmdbTitle"):
            item["tmdbTitle"] = rec["tmdbTitle"]
            item["title"] = rec["tmdbTitle"]
        if not item.get("releaseDate") and rec.get("releaseDate"):
            item["releaseDate"] = rec["releaseDate"]
        item["posterPath"] = rec.get("posterPath") or ""
        item["backdropPath"] = rec.get("backdropPath") or ""
        if rec.get("rating"):
            item["rating"] = rec["rating"]
        if rec.get("voteCount"):
            item["voteCount"] = rec["voteCount"]
        if rec.get("genreTitle"):
            item["genreTitle"] = rec["genreTitle"]
        if rec.get("genreIds") is not None:
            item["genreIds"] = list(rec["genreIds"])
        if rec.get("origin") is not None:
            item["origin"] = list(rec["origin"])
        if rec.get("description") and not item.get("description"):
            item["description"] = rec["description"]
            item["overview"] = rec["description"]

    def match_imdb(self, item: dict) -> dict:
        """TMDB find/{imdb_id} 精确匹配（IMDb 热门榜专用）。

        缓存与标题匹配共用同一 tmdb-cache.json，键加 imdb| 前缀隔离；
        命中不重查（--rematch 除外），未命中 7 天内不重查。find 的
        movie 结果通常不带 origin_country，origin 为空时补一次
        detail（production_countries 兜底）再落缓存；detail 失败则
        本轮照常回填但不写缓存，避免把缺 origin 的记录锁死。
        find 请求本身失败不写未命中缓存（与 match() 一致），下轮重试。
        """
        if not self.enabled:
            self.stats["skipped"] += 1
            return item
        imdb_id = item.get("imdbId") or ""
        if not imdb_id:
            self.stats["unmatched"] += 1
            return item
        cache_key = f"imdb|{imdb_id}"
        hit = self.cache.get(cache_key)
        if hit and not self.rematch:
            if hit.get("tmdbId"):
                self._apply(item, hit)
                self.stats["cached"] += 1
                return item
            try:
                fresh = datetime.fromisoformat(hit.get("checked_at") or "") \
                    > datetime.now(TZ) - timedelta(days=7)
            except ValueError:
                fresh = False
            if fresh:
                self.stats["unmatched"] += 1
                return item
        prefer = item.get("mediaType") or "tv"
        try:
            data = self._tmdb_get(f"find/{imdb_id}",
                                  {"external_source": "imdb_id"})
        except FetchError:
            self.stats["unmatched"] += 1
            return item
        best, best_type = None, prefer
        for media_type in (prefer, "movie" if prefer == "tv" else "tv"):
            results = data.get(f"{media_type}_results") or []
            if results and results[0].get("id"):
                best, best_type = results[0], media_type
                break
        if not best:
            self.cache[cache_key] = {"tmdbId": None, "checked_at": now_iso()}
            self.stats["unmatched"] += 1
            return item
        genre_ids = [int(g) for g in (best.get("genre_ids") or [])]
        record = {
            "tmdbId": best.get("id"),
            "mediaType": best_type,
            "tmdbTitle": best.get("name") or best.get("title") or "",
            "releaseDate": best.get("first_air_date") or best.get("release_date") or "",
            "posterPath": best.get("poster_path") or "",
            "backdropPath": best.get("backdrop_path") or "",
            "rating": best.get("vote_average") or None,
            "voteCount": best.get("vote_count") or None,
            "popularity": best.get("popularity") or None,
            "genreTitle": ",".join(TMDB_GENRES[g] for g in genre_ids
                                   if g in TMDB_GENRES),
            "genreIds": genre_ids,
            "origin": [str(c).upper()
                       for c in (best.get("origin_country") or []) if c],
            "description": best.get("overview") or "",
            "checked_at": now_iso(),
        }
        cacheable = True
        if not record["origin"]:
            try:
                detail = self._tmdb_get(f"{best_type}/{best['id']}")
                record["origin"] = (
                    [str(c).upper()
                     for c in (detail.get("origin_country") or []) if c]
                    or [str(c.get("iso_3166_1") or "").upper()
                        for c in (detail.get("production_countries") or [])
                        if c.get("iso_3166_1")])
            except FetchError:
                cacheable = False  # 缺 origin 不落缓存，下轮补查
        if cacheable:
            self.cache[cache_key] = record
        self._apply(item, record)
        self.stats["matched"] += 1
        return item

    def tv_detail(self, tmdb_id: int) -> dict | None:
        """TMDB tv detail 增量缓存（热门纪录片最新季筛选专用）。

        缓存键 docdetail|tv|<id> 与匹配缓存共用 tmdb-cache.json，
        14 天内命中不重查；请求失败时有旧缓存用旧缓存、无则 None
        （调用方据此过滤，不把未知最新季冒充近1年）。
        """
        if not self.enabled or not tmdb_id:
            return None
        cache_key = f"docdetail|tv|{tmdb_id}"
        hit = self.cache.get(cache_key)
        if hit and not self.rematch:
            try:
                fresh = datetime.fromisoformat(hit.get("checked_at") or "") \
                    > datetime.now(TZ) - timedelta(days=14)
            except ValueError:
                fresh = False
            if fresh:
                self.stats["detail_cached"] += 1
                return hit
        try:
            detail = self._tmdb_get(f"tv/{tmdb_id}")
        except FetchError:
            return hit
        seasons = [x for x in (detail.get("seasons") or [])
                   if int(x.get("season_number") or 0) > 0
                   and re.fullmatch(r"\d{4}-\d{2}-\d{2}",
                                    str(x.get("air_date") or ""))]
        latest = max(seasons, key=lambda x: x["air_date"], default=None)
        genre_ids = [int(g.get("id")) for g in (detail.get("genres") or [])
                     if g.get("id")]
        record = {
            "tmdbId": tmdb_id,
            "mediaType": "tv",
            "title": detail.get("name") or detail.get("original_name") or "",
            "releaseDate": detail.get("first_air_date") or "",
            "latestSeasonDate": (latest or {}).get("air_date") or "",
            "latestSeasonNumber": (latest or {}).get("season_number"),
            "lastAirDate": ((detail.get("last_episode_to_air") or {})
                            .get("air_date") or ""),
            "status": detail.get("status") or "",
            "posterPath": detail.get("poster_path") or "",
            "backdropPath": detail.get("backdrop_path") or "",
            "rating": detail.get("vote_average") or None,
            "voteCount": detail.get("vote_count") or None,
            "popularity": detail.get("popularity") or None,
            "genreIds": genre_ids,
            "genreTitle": ",".join(TMDB_GENRES[g] for g in genre_ids
                                   if g in TMDB_GENRES),
            "origin": [str(c).upper() for c in
                       (detail.get("origin_country") or []) if c],
            "description": detail.get("overview") or "",
            "checked_at": now_iso(),
        }
        self.cache[cache_key] = record
        self.stats["detail_fetched"] += 1
        return record

    def save_cache(self) -> None:
        if self.enabled:
            atomic_write_json(self.cache_path, self.cache)


def base_item(*, rank: int, title: str, media_type: str) -> dict:
    """与现模块消费字段对齐的条目骨架（见文件头说明）。"""
    return {
        "rank": rank,
        "id": None,
        "tmdbId": None,
        "title": title,
        "sourceTitle": title,
        "mediaType": media_type,
        "releaseDate": "",
        "genreTitle": "",
        "description": "",
        "overview": "",
        "posterPath": "",
        "backdropPath": "",
        "rating": None,
        "voteCount": None,
        "popularity": None,
    }


# ---------------------------------------------------------------- 骨朵 ----
# 模块 category 参数值 -> (骨朵 category, sub, mediaType)
GUDUO_CATEGORIES = {
    "剧集": ("DRAMA", "ALL", "tv"),
    "动漫": ("ANIME", "ALL", "tv"),
    "综艺": ("VARIETY", "ALL", "tv"),
    "电影": ("MOVIE", "NETWORK_MOVIE", "movie"),
}
GUDUO_BASE = "https://d2.guduomedia.com"


def fetch_guduo_category(cat: str, sub: str) -> tuple[str, list[dict]]:
    days = http_get_json(
        f"{GUDUO_BASE}/api/days?category={cat}&sub={sub}&type=DAILY")
    day = days.get("max")
    if not day:
        raise FetchError(f"骨朵 {cat} 无可用日期")
    time.sleep(REQUEST_DELAY)
    rank = http_get_json(
        f"{GUDUO_BASE}/api/rank?day={day}&category={cat}&sub={sub}"
        f"&type=DAILY&limit=20")  # 官方页面公开展示前 20，不取更多
    rows = rank.get("rows") or []
    if len(rows) < 10:
        raise FetchError(f"骨朵 {cat} 仅返回 {len(rows)} 条，疑似异常")
    return day, rows


def build_guduo(matcher: TmdbMatcher, previous: dict | None) -> dict:
    categories: dict[str, list] = {}
    days: dict[str, str] = {}
    errors: dict[str, str] = {}
    for label, (cat, sub, media_type) in GUDUO_CATEGORIES.items():
        try:
            day, rows = fetch_guduo_category(cat, sub)
        except FetchError as e:
            errors[label] = str(e)
            prev_items = (previous or {}).get("categories", {}).get(label)
            if prev_items:
                categories[label] = prev_items  # 单分类失败沿用上一版
                days[label] = (previous or {}).get("days", {}).get(label, "")
            continue
        days[label] = day
        items = []
        for i, row in enumerate(rows, 1):
            title = (row.get("exact_name") or row.get("display_name") or "").strip()
            if not title:
                continue
            item = base_item(rank=i, title=title, media_type=media_type)
            item.update({
                "displayTitle": (row.get("display_name") or title).strip(),
                "releaseDate": row.get("release_date") or "",
                "genreTitle": label,
                "description": f"骨朵全网热度 {row.get('gdi')} · {row.get('platforms') or ''}".strip(" ·"),
                "popularity": row.get("gdi"),
                "heat": row.get("gdi"),
                "gdi": row.get("gdi"),
                "gdiRise": row.get("gdi_rise"),
                "platforms": row.get("platforms") or "",
                "sourceId": row.get("project_id"),
                "sourceCover": row.get("cover_img") or "",
                "source": "guduo",
            })
            _before = matcher.stats["matched"] + matcher.stats["unmatched"]
            items.append(matcher.match(item))
            if matcher.stats["matched"] + matcher.stats["unmatched"] > _before:
                time.sleep(REQUEST_DELAY / 2)  # 缓存命中不等待（增量）
        categories[label] = items
    if not categories:
        raise FetchError("骨朵四类全部失败：" + "; ".join(errors.values()))
    return {
        "generated_at": now_iso(),
        "source": "骨朵数据 d2.guduomedia.com 公开热度指数排行榜（前20）",
        "days": days,
        "category_errors": errors,
        "categories": categories,
    }


# -------------------------------------------------------------- Bangumi ----
BGM_BASE = "https://bgm.tv"


def parse_bangumi_trends(page_html: str) -> list[dict]:
    """解析 bgm.tv/anime/browser?sort=trends 的 browserItemList。"""
    items = []
    for sid, body in re.findall(
            r'<li id="item_(\d+)" class="item[^"]*"\s*>(.*?)</li>',
            page_html, re.S):
        title_m = re.search(
            r'<h3>.*?<a href="/subject/\d+" class="l">(.*?)</a>'
            r'(?:\s*<small class="grey">(.*?)</small>)?', body, re.S)
        if not title_m:
            continue
        title = html_lib.unescape(
            re.sub(r"<[^>]+>", "", title_m.group(1))).strip()
        original = html_lib.unescape(
            re.sub(r"<[^>]+>", "", title_m.group(2) or "")).strip()
        cover_m = re.search(r'<img src="([^"]+)" class="cover"', body)
        cover = cover_m.group(1) if cover_m else ""
        if cover.startswith("//"):
            cover = "https:" + cover
        info_m = re.search(r'<p class="info tip">(.*?)</p>', body, re.S)
        info = html_lib.unescape(
            re.sub(r"<[^>]+>", " ", info_m.group(1) if info_m else ""))
        date_m = re.search(r"(\d{4})年(\d{1,2})月(\d{1,2})日", info)
        release = (f"{date_m.group(1)}-{int(date_m.group(2)):02d}-"
                   f"{int(date_m.group(3)):02d}") if date_m else ""
        eps_m = re.search(r"(\d+)\s*话", info)
        rate_m = re.search(
            r'<small class="fade">([\d.]+)</small>\s*'
            r'<span class="tip_j">\((\d+)人评分\)</span>', body)
        rank_m = re.search(
            r'<span class="rank"><small>Rank </small>(\d+)</span>', body)
        items.append({
            "sourceId": int(sid),
            "title": title,
            "originalTitle": original,
            "sourceCover": cover,
            "releaseDate": release,
            "episodeText": f"共{eps_m.group(1)}话" if eps_m else "",
            "bgmRating": float(rate_m.group(1)) if rate_m else None,
            "bgmVotes": int(rate_m.group(2)) if rate_m else None,
            "bgmRank": int(rank_m.group(1)) if rank_m else None,
        })
    return items


def build_bangumi(matcher: TmdbMatcher, pages: int, sort: str = "trends") -> dict:
    raw_items: list[dict] = []
    seen: set[int] = set()
    for page in range(1, pages + 1):
        url = f"{BGM_BASE}/anime/browser?sort={sort}&page={page}"
        parsed = parse_bangumi_trends(http_get_text(url))
        if page == 1 and len(parsed) < 10:
            raise FetchError(
                f"Bangumi {sort} 首页仅解析到 {len(parsed)} 条，页面结构可能已变")
        for it in parsed:
            if it["sourceId"] not in seen:
                seen.add(it["sourceId"])
                raw_items.append(it)
        if page < pages:
            time.sleep(REQUEST_DELAY)
    items = []
    for i, raw in enumerate(raw_items, 1):
        media_type = "movie" if re.search(r"剧场版|劇場版|映画", raw["title"]) else "tv"
        item = base_item(rank=i, title=raw["title"], media_type=media_type)
        item.update({
            "originalTitle": raw["originalTitle"],
            "releaseDate": raw["releaseDate"],
            "genreTitle": "动画",
            "rating": raw["bgmRating"],       # TMDB 命中后会被 TMDB 分覆盖
            "voteCount": raw["bgmVotes"],
            "popularity": raw["bgmVotes"],    # trends 热度代理，供 sort_type=trending
            "episodeText": raw["episodeText"],
            "bgmRating": raw["bgmRating"],
            "bgmRank": raw["bgmRank"],
            "sourceId": raw["sourceId"],
            "sourceUrl": f"{BGM_BASE}/subject/{raw['sourceId']}",
            "sourceCover": raw["sourceCover"],
            "source": "bangumi",
        })
        _before = matcher.stats["matched"] + matcher.stats["unmatched"]
        items.append(matcher.match(item))
        if matcher.stats["matched"] + matcher.stats["unmatched"] > _before:
            time.sleep(REQUEST_DELAY / 2)  # 缓存命中不等待（增量）
    # 瘦身（2027-01-01）：删 items 重复键与 overview/sourceUrl 等冗余字段，
    # 文件约减半；消费端 platform/ultime/yingshi 均读 hot_anime
    for it in items:
        for k in ("overview", "sourceUrl", "tmdbTitle", "originalTitle", "sourceTitle"):
            it.pop(k, None)
    return {
        "generated_at": now_iso(),
        "source": f"Bangumi bgm.tv/anime/browser?sort={sort}",
        "hot_anime": items,
    }


# ------------------------------------------------------------ 动画疯 ----
ANIGAMER_BASE = "https://ani.gamer.com.tw"
# 与现模块 loadAniGamer 的筛选枚举一致（繁体原文）
ANIGAMER_FILTERS = {
    "tags": ["動作", "冒險", "奇幻", "異世界", "科幻", "校園", "喜劇",
             "戀愛", "懸疑", "運動", "特攝", "BL", "GL"],
    "categories": ["電影", "OVA", "雙語", "泡麵番", "真人演出"],
    "targets": ["闔家觀賞", "付費會員", "年齡限制"],
}


def parse_anigamer_list(page_html: str) -> list[dict]:
    """解析 animeList.php 卡片（a.theme-list-main / .theme-name）。

    站点结构若变化导致解析为空，上层会判失败并保留上一版 + 写 status，
    不会把空榜单覆盖出去。
    """
    items = []
    cards = re.findall(
        r'<a[^>]+class="[^"]*theme-list-main[^"]*"[^>]+'
        r'href="([^"]*animeRef\.php\?sn=(\d+)[^"]*)"[^>]*>(.*?)</a>',
        page_html, re.S)
    if not cards:  # href 在 class 之前的写法兜底
        cards = [(m.group(1), m.group(2), m.group(3)) for m in re.finditer(
            r'<a[^>]+href="([^"]*animeRef\.php\?sn=(\d+)[^"]*)"[^>]+'
            r'class="[^"]*theme-list-main[^"]*"[^>]*>(.*?)</a>',
            page_html, re.S)]
    for href, sn, body in cards:
        name_m = re.search(r'class="[^"]*theme-name[^"]*"[^>]*>(.*?)</', body, re.S)
        if not name_m:
            continue
        title = html_lib.unescape(
            re.sub(r"<[^>]+>", "", name_m.group(1))).strip()
        if not title:
            continue
        img_m = re.search(r'<img[^>]+(?:data-src|src)="([^"]+)"', body)
        text = html_lib.unescape(re.sub(r"<[^>]+>", " ", body))
        year_m = re.search(r"(?:年份[:：]?\s*)?(20\d{2})", text)
        views_m = re.search(r"([\d,.]+)\s*(萬|万)?\s*(?:次觀看|觀看|人氣)", text)
        views = None
        if views_m:
            views = float(views_m.group(1).replace(",", ""))
            if views_m.group(2):
                views *= 10000
        labels = [v for vals in ANIGAMER_FILTERS.values() for v in vals
                  if v in text]
        items.append({
            "sourceId": int(sn),
            "title": title,
            "sourceUrl": urllib.parse.urljoin(ANIGAMER_BASE + "/", href),
            "sourceCover": img_m.group(1) if img_m else "",
            "releaseDate": f"{year_m.group(1)}-01-01" if year_m else "",
            "year": year_m.group(1) if year_m else "",
            "views": views,
            "labels": labels,
        })
    return items


def _anigamer_items(raw_items: list[dict], matcher: TmdbMatcher,
                    start_rank: int = 1) -> list[dict]:
    items = []
    for i, raw in enumerate(raw_items, start_rank):
        media_type = "movie" if "電影" in raw["labels"] else "tv"
        item = base_item(rank=i, title=raw["title"], media_type=media_type)
        item.update({
            "releaseDate": raw["releaseDate"],
            "genreTitle": ",".join(raw["labels"]),
            "popularity": raw["views"],
            "labels": raw["labels"],
            "sourceId": raw["sourceId"],
            "sourceUrl": raw["sourceUrl"],
            "sourceCover": raw["sourceCover"],
            "source": "anigamer",
        })
        items.append(matcher.match(item))
    return items


def build_anigamer(matcher: TmdbMatcher, pages: int) -> dict:
    """lists.monthly/yearly 各 pages 页；filters 由月榜全量池按卡片标签
    本地派生（每组最多 3 页，与模块 pageLimit 一致），不猜站点筛选 ID。"""
    lists: dict[str, dict[str, list]] = {}
    page_size = 24
    for sort_name, sort_val in (("monthly", 2), ("yearly", 1)):
        lists[sort_name] = {}
        for page in range(1, pages + 1):
            url = f"{ANIGAMER_BASE}/animeList.php?sort={sort_val}&page={page}"
            parsed = parse_anigamer_list(http_get_text(url))
            if page == 1 and len(parsed) < 10:
                raise FetchError(
                    f"动画疯 {sort_name} 首页仅解析到 {len(parsed)} 条"
                    "（站点拦截或结构变化）")
            if sort_name == "monthly" and page == 1:
                page_size = len(parsed) or page_size
            lists[sort_name][str(page)] = _anigamer_items(
                parsed, matcher, start_rank=(page - 1) * page_size + 1)
            time.sleep(REQUEST_DELAY)
    matched_pool = [it for p in range(1, pages + 1)
                    for it in lists["monthly"][str(p)]]
    filters: dict = {"monthly": {}}
    for group, values in ANIGAMER_FILTERS.items():
        filters["monthly"][group] = {}
        for value in values:
            pool = [it for it in matched_pool
                    if value in (it.get("labels") or [])]
            filters["monthly"][group][value] = {
                str(p + 1): pool[p * page_size:(p + 1) * page_size]
                for p in range(3)
            }
    return {
        "generated_at": now_iso(),
        "source": "巴哈姆特动画疯 ani.gamer.com.tw/animeList.php（sort=2 月人气 / sort=1 年份）",
        "lists": lists,
        "filters": filters,
    }


# ------------------------------------------------- IMDb Most Popular ----
# 数据源与使用限制见文件头：官方数据集无热度榜，Most Popular 只能走
# IMDb 网页端 GraphQL；其 disclaimer 限制公开/商业/非私人使用，
# 本管线仅个人非商业用途，公开分发前须自行评估。
IMDB_GRAPHQL_URL = "https://api.graphql.imdb.com/"
IMDB_CHARTS = {  # 输出键 -> (chartType, mediaType)
    "tv": ("MOST_POPULAR_TV_SHOWS", "tv"),
    "movies": ("MOST_POPULAR_MOVIES", "movie"),
}
IMDB_CHART_FIRST = 50
IMDB_CHART_MIN = 25  # first=50，解析不足半数视为接口异常，保留上一版
IMDB_QUERY = (
    "query { chartTitles(chart: {chartType: %s}, first: %d) { edges { node {"
    " id titleText { text } releaseYear { year }"
    " ratingsSummary { aggregateRating voteCount } } } } }"
)


def parse_imdb_chart(payload: dict) -> list[dict]:
    """GraphQL chartTitles 响应 -> 原始条目（按榜单原序、imdbId 去重）。"""
    errors = payload.get("errors") or []
    if errors:
        msgs = "; ".join(str(e.get("message") or e) for e in errors[:3])
        raise FetchError(f"IMDb GraphQL errors: {msgs}")
    edges = ((payload.get("data") or {}).get("chartTitles") or {}).get("edges")
    if not isinstance(edges, list):
        raise FetchError("IMDb GraphQL 响应缺 data.chartTitles.edges，结构可能已变")
    items, seen = [], set()
    for edge in edges:
        node = (edge or {}).get("node") or {}
        imdb_id = str(node.get("id") or "").strip()
        title = str((node.get("titleText") or {}).get("text") or "").strip()
        if not imdb_id or not title or imdb_id in seen:
            continue
        seen.add(imdb_id)
        year = (node.get("releaseYear") or {}).get("year")
        ratings = node.get("ratingsSummary") or {}
        items.append({
            "rank": len(items) + 1,
            "imdbId": imdb_id,
            "sourceTitle": title,
            "year": int(year) if isinstance(year, (int, float)) else None,
            "imdbRating": ratings.get("aggregateRating"),
            "imdbVotes": ratings.get("voteCount"),
        })
    return items


def fetch_imdb_chart(chart_type: str) -> list[dict]:
    payload = http_post_json(
        IMDB_GRAPHQL_URL,
        {"query": IMDB_QUERY % (chart_type, IMDB_CHART_FIRST)},
        headers={"x-imdb-client-name": "imdb-web-next"})
    items = parse_imdb_chart(payload)
    if len(items) < IMDB_CHART_MIN:
        raise FetchError(
            f"IMDb {chart_type} 仅解析到 {len(items)} 条"
            f"（first={IMDB_CHART_FIRST}），疑似异常")
    return items


def build_imdb(matcher: TmdbMatcher, previous: dict | None) -> dict:
    """tv/movies 两榜各 50 条；任一榜抓取/校验失败整源抛错，
    由主流程保留上一版 imdb-popular.json（不半新半旧）。"""
    out: dict[str, list] = {}
    for key, (chart_type, media_type) in IMDB_CHARTS.items():
        items = []
        for raw in fetch_imdb_chart(chart_type):
            item = base_item(rank=raw["rank"], title=raw["sourceTitle"],
                             media_type=media_type)
            item.update({
                "imdbId": raw["imdbId"],
                "year": raw["year"],
                "imdbRating": raw["imdbRating"],
                "imdbVotes": raw["imdbVotes"],
                "genreIds": [],
                "origin": [],
                "source": "imdb",
            })
            _before = matcher.stats["matched"] + matcher.stats["unmatched"]
            items.append(matcher.match_imdb(item))
            if matcher.stats["matched"] + matcher.stats["unmatched"] > _before:
                time.sleep(REQUEST_DELAY / 2)  # 缓存命中不等待（增量）
        out[key] = items
    return {
        "generated_at": now_iso(),
        "source": ("IMDb Most Popular TV/Movies（api.graphql.imdb.com "
                   "chartTitles，first=50）"),
        "tv": out["tv"],
        "movies": out["movies"],
    }



# ------------------------------------------------- 热门纪录片三源 ----
# 豆瓣源由模块读 douban-hot.json；此处管道缓存 IMDb/TMDB 两源，
# 均只留剧集纪录片且最新季首播在近 365 天内。IMDb 用
# advancedTitleSearch（tvSeries/tvMiniSeries + Documentary，
# POPULARITY ASC 即热度名次升序）取候选 100，TMDB find 精确匹配后
# 以 TMDB genre 99 + detail 最新季日期过滤；TMDB 用 discover/tv
# genre99 + air_date 近1年窗口按 popularity 取候选，同样 detail 过滤。
# 匹配与 detail 均走 tmdb-cache.json 增量缓存；任一源不足 5 条整源
# 抛错保留上一版 hot-documentary.json，模块无文件时回退豆瓣现行口径。
HOTDOC_WINDOW_DAYS = 365
HOTDOC_CAP = 40
HOTDOC_MIN = 5
HOTDOC_IMDB_FIRST = 100
HOTDOC_WEIGHTS = {"douban": 45, "imdb": 35, "tmdb": 20}
HOTDOC_QUERY = (
    "query { advancedTitleSearch(first: %d, "
    "sort: {sortBy: POPULARITY, sortOrder: ASC}, constraints: {"
    "titleTypeConstraint: {anyTitleTypeIds: [\"tvSeries\", \"tvMiniSeries\"]}, "
    "genreConstraint: {allGenreIds: [\"Documentary\"]}}) { total edges { node { "
    "title { id titleText { text } releaseYear { year endYear } "
    "titleType { text } ratingsSummary { aggregateRating voteCount } "
    "genres { genres { text } } } } } } }"
)


def parse_imdb_documentary(payload: dict) -> list[dict]:
    errors = payload.get("errors") or []
    if errors:
        msgs = "; ".join(str(e.get("message") or e) for e in errors[:3])
        raise FetchError(f"IMDb GraphQL errors: {msgs}")
    edges = ((payload.get("data") or {}).get("advancedTitleSearch")
             or {}).get("edges")
    if not isinstance(edges, list):
        raise FetchError("IMDb GraphQL 响应缺 advancedTitleSearch.edges")
    items, seen = [], set()
    for edge in edges:
        title = ((edge or {}).get("node") or {}).get("title") or {}
        imdb_id = str(title.get("id") or "").strip()
        name = str((title.get("titleText") or {}).get("text") or "").strip()
        if not imdb_id or not name or imdb_id in seen:
            continue
        seen.add(imdb_id)
        year = (title.get("releaseYear") or {}).get("year")
        ratings = title.get("ratingsSummary") or {}
        items.append({
            "rank": len(items) + 1, "imdbId": imdb_id,
            "sourceTitle": name,
            "year": int(year) if isinstance(year, (int, float)) else None,
            "imdbRating": ratings.get("aggregateRating"),
            "imdbVotes": ratings.get("voteCount"),
        })
    return items


def fetch_imdb_documentary() -> list[dict]:
    payload = http_post_json(
        IMDB_GRAPHQL_URL, {"query": HOTDOC_QUERY % HOTDOC_IMDB_FIRST},
        headers={"x-imdb-client-name": "imdb-web-next"})
    items = parse_imdb_documentary(payload)
    if len(items) < HOTDOC_MIN:
        raise FetchError(f"IMDb 纪录片候选仅 {len(items)} 条，疑似异常")
    return items


def _hotdoc_recent(detail: dict | None, cutoff: str, today: str) -> bool:
    date = str((detail or {}).get("latestSeasonDate") or "")
    return bool(re.fullmatch(r"\d{4}-\d{2}-\d{2}", date)
                and cutoff <= date <= today)


def _hotdoc_apply_detail(item: dict, detail: dict) -> dict:
    for key in ("latestSeasonDate", "latestSeasonNumber", "lastAirDate",
                "status", "genreIds", "genreTitle", "origin"):
        if detail.get(key) not in (None, "", []):
            item[key] = detail[key]
    if detail.get("title"):
        item["title"] = detail["title"]
    if detail.get("releaseDate"):
        item["releaseDate"] = detail["releaseDate"]
    for key in ("posterPath", "backdropPath", "rating", "voteCount",
                "popularity", "description"):
        if detail.get(key):
            item[key] = detail[key]
            if key == "description":
                item["overview"] = detail[key]
    return item


def build_hot_documentary(matcher: TmdbMatcher,
                          previous: dict | None = None,
                          today: str | None = None) -> dict:
    if not matcher.enabled:
        raise FetchError("热门纪录片需 TMDB key 做匹配与最新季筛选")
    today_date = (datetime.strptime(today, "%Y-%m-%d").date()
                  if today else datetime.now(TZ).date())
    today = today_date.isoformat()
    cutoff = (today_date - timedelta(days=HOTDOC_WINDOW_DAYS)).isoformat()

    imdb_items, seen = [], set()
    for raw in fetch_imdb_documentary():
        if len(imdb_items) >= HOTDOC_CAP:
            break
        item = base_item(rank=raw["rank"], title=raw["sourceTitle"],
                         media_type="tv")
        item.update({"imdbId": raw["imdbId"], "year": raw["year"],
                     "imdbRating": raw["imdbRating"],
                     "imdbVotes": raw["imdbVotes"], "genreIds": [],
                     "origin": [], "source": "imdb"})
        before = (matcher.stats["matched"] + matcher.stats["unmatched"]
                  + matcher.stats["detail_fetched"])
        matcher.match_imdb(item)
        tmdb_id = int(item.get("tmdbId") or 0)
        if (item.get("mediaType") == "tv" and tmdb_id
                and tmdb_id not in seen and item.get("posterPath")):
            detail = matcher.tv_detail(tmdb_id)
            if (detail and 99 in (detail.get("genreIds") or [])
                    and _hotdoc_recent(detail, cutoff, today)):
                seen.add(tmdb_id)
                _hotdoc_apply_detail(item, detail)
                item["rank"] = len(imdb_items) + 1
                imdb_items.append(item)
        if (matcher.stats["matched"] + matcher.stats["unmatched"]
                + matcher.stats["detail_fetched"] > before):
            time.sleep(REQUEST_DELAY / 2)

    tmdb_items, seen = [], set()
    for page in range(1, 4):
        if len(tmdb_items) >= HOTDOC_CAP:
            break
        data = matcher._tmdb_get("discover/tv", {
            "with_genres": "99", "sort_by": "popularity.desc",
            "air_date.gte": cutoff, "air_date.lte": today,
            "vote_count.gte": 10, "include_adult": "false",
            "page": page})
        for raw in data.get("results") or []:
            if len(tmdb_items) >= HOTDOC_CAP:
                break
            tmdb_id = int(raw.get("id") or 0)
            if not tmdb_id or tmdb_id in seen or not raw.get("poster_path"):
                continue
            seen.add(tmdb_id)
            before = matcher.stats["detail_fetched"]
            detail = matcher.tv_detail(tmdb_id)
            if (detail and 99 in (detail.get("genreIds") or [])
                    and _hotdoc_recent(detail, cutoff, today)):
                item = base_item(rank=len(tmdb_items) + 1,
                                 title=raw.get("name") or "", media_type="tv")
                item.update({"tmdbId": tmdb_id, "id": tmdb_id,
                             "source": "tmdb", "genreIds": [99],
                             "origin": [str(c).upper() for c in
                                        (raw.get("origin_country") or [])
                                        if c]})
                _hotdoc_apply_detail(item, detail)
                tmdb_items.append(item)
            if matcher.stats["detail_fetched"] > before:
                time.sleep(REQUEST_DELAY / 2)

    if len(imdb_items) < HOTDOC_MIN or len(tmdb_items) < HOTDOC_MIN:
        raise FetchError(
            f"热门纪录片近1年源不足：IMDb {len(imdb_items)} / "
            f"TMDB {len(tmdb_items)}，保留上一版")
    return {
        "generated_at": now_iso(),
        "source": ("IMDb advancedTitleSearch Documentary TV popularity + "
                   "TMDB discover/tv genre99 air_date近1年；"
                   "两源均以 TMDB detail 最新季首播近365天过滤"),
        "window_days": HOTDOC_WINDOW_DAYS,
        "weights": HOTDOC_WEIGHTS, "k": 10,
        "counts": {"imdb": len(imdb_items), "tmdb": len(tmdb_items)},
        "sources": {"imdb": imdb_items, "tmdb": tmdb_items},
    }


# ---------------------------------------------------------------- 热门综艺三源 ----
# 豆瓣45/IMDb35/TMDB20（2027-01-03 用户定，与热门纪录片同权重）。
# IMDb advancedTitleSearch（tvSeries/tvMiniSeries + Reality-TV/
# Talk-Show/Game-Show 任一，POPULARITY ASC）取候选 100，TMDB find
# 精确匹配后以 TMDB genre 10764/10767 + detail 最新季日期过滤；
# TMDB discover/tv genre10764|10767 + air_date 近1年窗口 popularity。
# 匹配/detail 增量缓存；任一源不足 5 条整源抛错保留上一版
# hot-variety.json，模块无文件时回退豆瓣国内60/国外40 现行口径。
HOTSHOW_WINDOW_DAYS = 365
HOTSHOW_CAP = 40
HOTSHOW_MIN = 5
HOTSHOW_IMDB_FIRST = 100
HOTSHOW_WEIGHTS = {"douban": 45, "imdb": 35, "tmdb": 20}
HOTSHOW_GENRES = (10764, 10767)
HOTSHOW_QUERY = (
    "query { advancedTitleSearch(first: %d, "
    "sort: {sortBy: POPULARITY, sortOrder: ASC}, constraints: {"
    "titleTypeConstraint: {anyTitleTypeIds: [\"tvSeries\", \"tvMiniSeries\"]}, "
    "genreConstraint: {anyGenreIds: [\"Reality-TV\", \"Talk-Show\", \"Game-Show\"]}}) { total edges { node { "
    "title { id titleText { text } releaseYear { year endYear } "
    "titleType { text } ratingsSummary { aggregateRating voteCount } "
    "genres { genres { text } } } } } } }"
)


def fetch_imdb_variety() -> list[dict]:
    payload = http_post_json(
        IMDB_GRAPHQL_URL, {"query": HOTSHOW_QUERY % HOTSHOW_IMDB_FIRST},
        headers={"x-imdb-client-name": "imdb-web-next"})
    items = parse_imdb_documentary(payload)
    if len(items) < HOTSHOW_MIN:
        raise FetchError(f"IMDb 综艺候选仅 {len(items)} 条，疑似异常")
    return items


def build_hot_variety(matcher: TmdbMatcher,
                      previous: dict | None = None,
                      today: str | None = None) -> dict:
    if not matcher.enabled:
        raise FetchError("热门综艺需 TMDB key 做匹配与最新季筛选")
    today_date = (datetime.strptime(today, "%Y-%m-%d").date()
                  if today else datetime.now(TZ).date())
    today = today_date.isoformat()
    cutoff = (today_date - timedelta(days=HOTSHOW_WINDOW_DAYS)).isoformat()

    def is_show(detail):
        gids = (detail or {}).get("genreIds") or []
        return any(g in gids for g in HOTSHOW_GENRES)

    imdb_items, seen = [], set()
    for raw in fetch_imdb_variety():
        if len(imdb_items) >= HOTSHOW_CAP:
            break
        item = base_item(rank=raw["rank"], title=raw["sourceTitle"],
                         media_type="tv")
        item.update({"imdbId": raw["imdbId"], "year": raw["year"],
                     "imdbRating": raw["imdbRating"],
                     "imdbVotes": raw["imdbVotes"], "genreIds": [],
                     "origin": [], "source": "imdb"})
        before = (matcher.stats["matched"] + matcher.stats["unmatched"]
                  + matcher.stats["detail_fetched"])
        matcher.match_imdb(item)
        tmdb_id = int(item.get("tmdbId") or 0)
        if (item.get("mediaType") == "tv" and tmdb_id
                and tmdb_id not in seen and item.get("posterPath")):
            detail = matcher.tv_detail(tmdb_id)
            if (detail and is_show(detail)
                    and _hotdoc_recent(detail, cutoff, today)):
                seen.add(tmdb_id)
                _hotdoc_apply_detail(item, detail)
                item["rank"] = len(imdb_items) + 1
                imdb_items.append(item)
        if (matcher.stats["matched"] + matcher.stats["unmatched"]
                + matcher.stats["detail_fetched"] > before):
            time.sleep(REQUEST_DELAY / 2)

    tmdb_items, seen = [], set()
    for page in range(1, 4):
        if len(tmdb_items) >= HOTSHOW_CAP:
            break
        data = matcher._tmdb_get("discover/tv", {
            "with_genres": "10764|10767", "sort_by": "popularity.desc",
            "air_date.gte": cutoff, "air_date.lte": today,
            "vote_count.gte": 10, "include_adult": "false",
            "page": page})
        for raw in data.get("results") or []:
            if len(tmdb_items) >= HOTSHOW_CAP:
                break
            tmdb_id = int(raw.get("id") or 0)
            if not tmdb_id or tmdb_id in seen or not raw.get("poster_path"):
                continue
            seen.add(tmdb_id)
            before = matcher.stats["detail_fetched"]
            detail = matcher.tv_detail(tmdb_id)
            if (detail and is_show(detail)
                    and _hotdoc_recent(detail, cutoff, today)):
                item = base_item(rank=len(tmdb_items) + 1,
                                 title=raw.get("name") or "", media_type="tv")
                item.update({"tmdbId": tmdb_id, "id": tmdb_id,
                             "source": "tmdb",
                             "genreIds": [g for g in (raw.get("genre_ids") or [])
                                          if g in HOTSHOW_GENRES],
                             "origin": [str(c).upper() for c in
                                        (raw.get("origin_country") or [])
                                        if c]})
                _hotdoc_apply_detail(item, detail)
                tmdb_items.append(item)
            if matcher.stats["detail_fetched"] > before:
                time.sleep(REQUEST_DELAY / 2)

    if len(imdb_items) < HOTSHOW_MIN or len(tmdb_items) < HOTSHOW_MIN:
        raise FetchError(
            f"热门综艺近1年源不足：IMDb {len(imdb_items)} / "
            f"TMDB {len(tmdb_items)}，保留上一版")
    return {
        "generated_at": now_iso(),
        "source": ("IMDb advancedTitleSearch Reality-TV/Talk-Show/Game-Show "
                   "TV popularity + TMDB discover/tv genre10764|10767 "
                   "air_date近1年；两源均以 TMDB detail 最新季首播"
                   "近365天过滤"),
        "window_days": HOTSHOW_WINDOW_DAYS,
        "weights": HOTSHOW_WEIGHTS, "k": 10,
        "counts": {"imdb": len(imdb_items), "tmdb": len(tmdb_items)},
        "sources": {"imdb": imdb_items, "tmdb": tmdb_items},
    }


# ---------------------------------------------------------------- 主流程 ----
SOURCES = ("guduo", "bangumi", "anigamer", "imdb", "hotdoc", "hotshow", "top", "anime", "kids")


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(
        description="骨朵/动画疯/Bangumi/IMDb 自建榜单管线")
    ap.add_argument("--only", default=",".join(SOURCES),
                    help="逗号分隔：guduo,bangumi,anigamer,imdb,hotdoc,hotshow,top,anime,kids"
                         "（imdb=IMDb Most Popular，hotdoc=热门纪录片，hotshow=热门综艺，top=高分三榜，anime=最新·动漫，kids=高分少儿）")
    ap.add_argument("--out", default=str(Path(__file__).parent / "data"),
                    help="输出目录（默认脚本同级 data/）")
    ap.add_argument("--bangumi-pages", type=int, default=5,
                    help="Bangumi trends 页数（24 条/页，默认 5 页=120 条）")
    ap.add_argument("--anigamer-pages", type=int, default=5,
                    help="动画疯每榜页数（模块上限 5 页）")
    ap.add_argument("--rematch", action="store_true",
                    help="忽略 TMDB 缓存重新匹配")
    args = ap.parse_args(argv)

    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    only = [s.strip() for s in args.only.split(",") if s.strip() in SOURCES]
    matcher = TmdbMatcher(out / "tmdb-cache.json", rematch=args.rematch)
    print(f"TMDB 匹配：{'已启用' if matcher.enabled else '未配置 key，跳过（tmdbId 为空）'}")

    status: dict = {"generated_at": now_iso(), "sources": {}}
    failures = 0

    def run(name: str, filename: str, builder, count_fn) -> None:
        nonlocal failures
        path = out / filename
        previous = load_previous(path)
        try:
            payload = builder(previous)
            atomic_write_json(path, payload)
            status["sources"][name] = {
                "ok": True, "generated_at": payload["generated_at"],
                "count": count_fn(payload), "file": filename}
            print(f"[{name}] OK {count_fn(payload)} -> {path}")
        except Exception as e:
            failures += 1
            retained = previous is not None
            status["sources"][name] = {
                "ok": False, "reason": str(e),
                "retained_previous": retained,
                "previous_generated_at": (previous or {}).get("generated_at"),
                "file": filename}
            print(f"[{name}] 失败：{e}（{'保留上一版' if retained else '无上一版，未生成文件'}）",
                  file=sys.stderr)
            if name == "anigamer":
                atomic_write_json(out / "anigamer-status.json", {
                    "ok": False, "reason": str(e),
                    "generated_at": now_iso(),
                    "retained_previous": retained,
                    "previous_generated_at": (previous or {}).get("generated_at"),
                })

    if "guduo" in only:
        run("guduo", "guduo-hot.json",
            lambda prev: build_guduo(matcher, prev),
            lambda p: {k: len(v) for k, v in p["categories"].items()})
    if "bangumi" in only:
        run("bangumi", "bangumi-hot.json",
            lambda prev: build_bangumi(matcher, args.bangumi_pages),
            lambda p: len(p["hot_anime"]))
        # 总排行（sort=rank）：影视榜单 Bangumi 总排行行管道优先消费，
        # 免真机逐条刮 bangumi.tv 详情页（2027-01-01 慢行优化）
        run("bangumi-rank", "bangumi-rank.json",
            lambda prev: build_bangumi(matcher, args.bangumi_pages, sort="rank"),
            lambda p: len(p["hot_anime"]))
    if "anigamer" in only:
        def _anigamer(prev):
            payload = build_anigamer(matcher, args.anigamer_pages)
            atomic_write_json(out / "anigamer-status.json", {
                "ok": True, "generated_at": payload["generated_at"],
                "count": {k: sum(len(v) for v in pages.values())
                          for k, pages in payload["lists"].items()},
            })
            return payload
        run("anigamer", "anigamer-hot.json", _anigamer,
            lambda p: {k: sum(len(v) for v in pages.values())
                       for k, pages in p["lists"].items()})

    if "imdb" in only:
        run("imdb", "imdb-popular.json",
            lambda prev: build_imdb(matcher, prev),
            lambda p: {"tv": len(p["tv"]), "movies": len(p["movies"])})

    if "hotdoc" in only:
        run("hotdoc", "hot-documentary.json",
            lambda prev: build_hot_documentary(matcher, prev),
            lambda p: p["counts"])

    if "hotshow" in only:
        run("hotshow", "hot-variety.json",
            lambda prev: build_hot_variety(matcher, prev),
            lambda p: p["counts"])

    if "top" in only:
        # Danf V2 高分三榜预构建（top-tv/top-movies/top-documentary.json）：
        # 失败保留上一版、不拖垮其他源，计入 failures 与 pipeline-status。
        # 无 TMDB key 时整批跳过且不写文件（本地跑不会冲掉线上榜单）。
        try:
            sys.path.insert(0, str(Path(__file__).resolve().parent))
            import build_top_lists
            top_report = build_top_lists.build_all(out)
            status["sources"]["top"] = {
                "ok": top_report["ok"],
                "tmdb_calls": top_report["tmdb_calls"],
                "lists": {name: {k: v for k, v in info.items()
                                 if k != "counts"}
                          for name, info in top_report["lists"].items()},
            }
            failures += top_report["failures"]
        except Exception as e:
            failures += 1
            status["sources"]["top"] = {"ok": False, "reason": str(e)}
            print(f"[top] 失败：{e}（保留上一版三文件）", file=sys.stderr)

    if "anime" in only:
        # Danf「最新·动漫」预构建（anime-latest.json）：Bangumi 日漫新番/
        # 新季 + TMDB 国漫 + 豆瓣动漫频道 + TMDB 剧场版，180 天窗口合并
        # 封顶 120；与 bangumi 源共用 matcher/TMDB 缓存。失败保留上一版、
        # 不拖垮其他源，计入 failures 与 pipeline-status；无 TMDB key
        # 时整批跳过且不写文件（本地跑不会冲掉线上榜单）。
        # workflow 现有 cp data-pipeline/data/*.json 到 data/ 自动带走。
        try:
            sys.path.insert(0, str(Path(__file__).resolve().parent))
            import build_anime_latest
            anime_report = build_anime_latest.build_all(out, matcher=matcher)
            status["sources"]["anime"] = {
                "ok": anime_report["ok"],
                "file": anime_report["file"],
                "count": anime_report["count"],
                "tmdb_calls": anime_report["tmdb_calls"],
            }
            if anime_report.get("error"):
                status["sources"]["anime"]["error"] = anime_report["error"]
                status["sources"]["anime"]["retained_previous"] = \
                    anime_report.get("retained_previous", False)
            failures += anime_report["failures"]
        except Exception as e:
            failures += 1
            status["sources"]["anime"] = {"ok": False, "reason": str(e)}
            print(f"[anime] 失败：{e}（保留上一版 anime-latest.json）",
                  file=sys.stderr)

    if "kids" in only:
        # 高分少儿预构建（top-kids.json）：CSM 年龄门6+前100周更 + 豆瓣/IMDb/TMDB
        # 四源 RRF 豆瓣25/CSM35/IMDb25/TMDB15，科普+10%/英文+5% 公式加成。
        # 失败保留上一版、不拖垮其他源。
        try:
            sys.path.insert(0, str(Path(__file__).resolve().parent))
            import build_top_kids
            kids_report = build_top_kids.build_all(out)
            status["sources"]["kids"] = {
                "ok": kids_report["ok"], "file": kids_report["file"],
                "count": kids_report["count"],
                "tmdb_calls": kids_report["tmdb_calls"]}
            if kids_report.get("error"):
                status["sources"]["kids"]["error"] = kids_report["error"]
                status["sources"]["kids"]["retained_previous"] = \
                    kids_report.get("retained_previous", False)
            if not kids_report["ok"]:
                failures += 1
        except Exception as e:
            failures += 1
            status["sources"]["kids"] = {"ok": False, "reason": str(e)}
            print(f"[kids] 失败：{e}（保留上一版 top-kids.json）",
                  file=sys.stderr)

    matcher.save_cache()
    status["tmdb"] = {"enabled": matcher.enabled, **matcher.stats}
    atomic_write_json(out / "pipeline-status.json", status)
    print(f"TMDB 统计：{matcher.stats}")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
