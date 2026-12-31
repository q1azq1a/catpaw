#!/usr/bin/env python3
"""Danf Rex 平台补丁自建数据管线：芒果热榜 / 爱优腾芒哔看点 / 各平台剧场。

产物字段与 platform-patched.js 现行消费口径兼容（loadMangoTV / loadQqTeaserMerged /
loadTheater），可直接把 Utils.fetch 的基址换到自有托管后使用：

  data/mgtv-hot.json     {generated_at, tv: [...], show: [...]}
  data/qq-teaser.json    {generated_at, channels: {tv, movie, variety, anime: [...]}}
  data/theater-data.json {generated_at, <品牌>: {aired: [...], upcoming: [...]}}

数据源（均为公开接口，未复制任何第三方预抓文件）：
  - 芒果TV：pianku.api.mgtv.com 片库列表（channelId 2=电视剧 1=综艺 3=电影 50=动漫）
  - 爱奇艺：pcw-api.iqiyi.com 推荐列表（channel_id 2=电视剧 1=电影 6=综艺 4=动漫）
  - B站国创：api.bilibili.com/pgc/season/rank/web/list?season_type=4（仅动漫频道）
  - 腾讯视频 / 优酷：无稳定公开列表接口（pagesheet 已 404、优酷 acs 需签名），
    暂以 config/teaser_extra.json 手工条目补充，见 README。
  - 剧场品牌：无公开品牌成员接口，以 config/theaters.json 种子片单维护，
    管线负责 TMDB 富集与已播/待播拆分。

TMDB 匹配需要环境变量（二选一）：
  TMDB_API_KEY      v3 api_key
  TMDB_READ_TOKEN   v4 Bearer token
  TMDB_BASE_URL     可选，自有反代基址，默认 https://api.themoviedb.org/3
无 Key 时仍抓取并落盘（tmdbId 为 null，Rex 端会丢弃这类条目），报告中明示。

失败保留上一版：每个产物先写临时文件并校验（条数/匹配率），
校验不过或抓取异常时不覆盖旧文件，run-report.json 记录原因。
仅用标准库，Python 3.10+。
"""
from __future__ import annotations

import argparse
import concurrent.futures
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
TZ = timezone(timedelta(hours=8))
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"

GENRE_NAMES = {
    28: "动作", 12: "冒险", 16: "动画", 35: "喜剧", 80: "犯罪", 99: "纪录片",
    18: "剧情", 10751: "家庭", 14: "奇幻", 36: "历史", 27: "恐怖", 10402: "音乐",
    9648: "悬疑", 10749: "爱情", 878: "科幻", 10770: "电视电影", 53: "惊悚",
    10752: "战争", 37: "西部", 10759: "动作冒险", 10762: "儿童", 10763: "新闻",
    10764: "真人秀", 10765: "科幻奇幻", 10766: "肥皂剧", 10767: "脱口秀",
    10768: "战争政治",
}
CN_REGIONS = {"CN", "HK", "MO", "TW"}


def now_iso() -> str:
    return datetime.now(TZ).isoformat(timespec="seconds")


def log(msg: str) -> None:
    print(f"[{datetime.now(TZ):%H:%M:%S}] {msg}", flush=True)


# ---------------------------------------------------------------- HTTP
def http_json(url: str, referer: str = "", timeout: int = 20, retries: int = 2):
    headers = {"User-Agent": UA, "Accept": "application/json"}
    if referer:
        headers["Referer"] = referer
    last = None
    for attempt in range(retries + 1):
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return json.loads(resp.read().decode("utf-8", "ignore"))
        except Exception as exc:  # noqa: BLE001 - 汇总后由调用方决定保留旧版
            last = exc
            if attempt < retries:
                time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f"GET 失败 {url[:120]}: {last}")


# ---------------------------------------------------------------- 文本处理
_VERSION_WORDS = re.compile(
    r"(普通话版?|国语版?|粤语版?|日语版?|中配版?|原声版?|未删减版?|修复版?|重映版?"
    r"|英语版?|台配版?|港配版?|爽看版|精编版|加更版|会员版|悠享版|抢先版|完整版"
    r"|导演剪辑版|速看版|高能版|纯享版|竖屏版|横屏版|升级版|重逢版|特辑|大结局)")
_SEASON_WORDS = re.compile(r"第\s*[0-9一二三四五六七八九十百]+\s*[季期部篇]")
_SUFFIX_WORDS = re.compile(r"(年番|完结季|完结篇|特别篇|加更篇|衍生篇|番外篇|总篇|精华篇|加更篇)$")


def clean_title(value: str) -> str:
    s = str(value or "")
    s = _VERSION_WORDS.sub("", s)
    s = _SEASON_WORDS.sub("", s)
    s = re.sub(r"[（(][^)）]*[)）]|\[[^\]]*\]|【[^】]*】", "", s)
    s = _SUFFIX_WORDS.sub("", s.strip())
    s = re.sub(r"[\s·・]*(更新中|更新)$", "", s)
    return s.strip(" ·・-")


def pick_teaser(subtitle: str, story: str, prefer_subtitle: bool) -> str:
    """看点短句：综艺/动漫的短 subtitle 优先，否则从简介截一句。"""
    sub = str(subtitle or "").strip()
    if prefer_subtitle and sub and "," not in sub and "，" not in sub and len(sub) <= 20:
        return sub
    text = str(story or "").strip()
    if not text:
        return sub[:20]
    clauses = [c.strip() for c in re.split(r"[，；。！？]", text) if len(c.strip()) >= 4]
    full = [c for c in clauses if len(c) <= 16]
    if full:
        best = max(full, key=len)
        if len(best) < 10 and len(clauses) > 1 and len(clauses[0] + "，" + clauses[1]) <= 16:
            best = clauses[0] + "，" + clauses[1]
        return best + "。"
    if clauses:
        return min(clauses, key=len)[:15] + "…"
    return text[:15] + "…"


def split_tags(value) -> list[str]:
    if isinstance(value, list):
        raw = value
    else:
        raw = re.split(r"[,，、/|]", str(value or ""))
    out, seen = [], set()
    for item in raw:
        t = str(item).strip()
        if t and t not in seen:
            seen.add(t)
            out.append(t)
    return out


def norm_episode_text(text: str) -> str:
    s = str(text or "").strip()
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}期", s):
        return ""  # 芒果综艺 updateInfo 是播出日期+期，不是集数
    m = re.search(r"(更新至|更至)\s*第?\s*(\d+)\s*(集|期|话)", s)
    if m:
        return f"更新至{m.group(2)}{m.group(3)}"
    m = re.search(r"全\s*(\d+)\s*(集|期|话)", s)
    if m:
        return f"全{m.group(1)}{m.group(2)}"
    m = re.search(r"(\d+)\s*(集|期|话)全", s)
    if m:
        return f"全{m.group(1)}{m.group(2)}"
    return s if len(s) <= 12 else ""


# ---------------------------------------------------------------- TMDB
class Tmdb:
    def __init__(self, cache_path: Path):
        self.api_key = os.environ.get("TMDB_API_KEY", "").strip()
        self.token = os.environ.get("TMDB_READ_TOKEN", "").strip()
        self.base = os.environ.get("TMDB_BASE_URL", "https://api.themoviedb.org/3").rstrip("/")
        self.enabled = bool(self.api_key or self.token)
        self.cache_path = cache_path
        self.cache: dict = {}
        if cache_path.exists():
            try:
                self.cache = json.loads(cache_path.read_text("utf-8"))
            except Exception:
                self.cache = {}
        self.stats = {"cache_hit": 0, "searched": 0, "matched": 0, "unmatched": 0}

    def _get(self, path: str, params: dict):
        qs = dict(params)
        headers = {"User-Agent": UA, "Accept": "application/json"}
        if self.token:
            headers["Authorization"] = f"Bearer {self.token}"
        elif self.api_key:
            qs["api_key"] = self.api_key
        url = f"{self.base}/{path}?" + urllib.parse.urlencode(qs)
        req = urllib.request.Request(url, headers=headers)
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8", "ignore"))

    @staticmethod
    def _similarity(a: str, b: str) -> float:
        a = re.sub(r"[^\w\u4e00-\u9fa5]+", "", a)
        b = re.sub(r"[^\w\u4e00-\u9fa5]+", "", b)
        if not a or not b:
            return 0.0
        if a == b:
            return 1.0

        def grams(s: str) -> set:
            return {s[i:i + 2] for i in range(len(s) - 1)} or {s}

        ga, gb = grams(a), grams(b)
        return len(ga & gb) / len(ga | gb)

    def match(self, title: str, kind: str, year: str = "",
              require_china: bool = False) -> dict | None:
        """按标题搜 TMDB 并打分；命中返回富集字段，未命中返回 None。"""
        if not self.enabled or not title:
            return None
        key = f"{kind}|{title}|{year}|{int(require_china)}"
        cached = self.cache.get(key)
        if cached:
            age = time.time() - cached.get("_ts", 0)
            ttl = 30 * 86400 if cached.get("hit") else 7 * 86400
            if age < ttl:
                self.stats["cache_hit"] += 1
                hit = cached.get("hit")
                self.stats["matched" if hit else "unmatched"] += 1
                return hit
        self.stats["searched"] += 1
        try:
            res = self._get(f"search/{kind}", {
                "query": title, "language": "zh-CN", "include_adult": "false"})
        except Exception as exc:  # noqa: BLE001
            log(f"  TMDB 搜索失败「{title}」: {exc}")
            self.stats["unmatched"] += 1
            return None
        best, best_score = None, 0.0
        for item in res.get("results") or []:
            if not item.get("id"):
                continue
            regions = item.get("origin_country") or []
            if require_china and regions and not CN_REGIONS.intersection(regions):
                continue
            titles = [item.get("name"), item.get("title"),
                      item.get("original_name"), item.get("original_title")]
            score = max((self._similarity(title, t) for t in titles if t), default=0.0)
            date = str(item.get("first_air_date") or item.get("release_date") or "")
            if year and date[:4] == str(year):
                score += 0.5
            score += min(0.2, (item.get("popularity") or 0) / 5000)
            if score > best_score:
                best, best_score = item, score
        hit = None
        if best and best_score >= 0.72 and (best.get("poster_path") or best.get("backdrop_path")):
            origin = best.get("origin_country") or []
            if require_china and not origin:
                try:
                    detail = self._get(f"{kind}/{best['id']}", {"language": "zh-CN"})
                    origin = detail.get("origin_country") or []
                except Exception:
                    origin = []
            if not (require_china and origin and not CN_REGIONS.intersection(origin)):
                genre_ids = best.get("genre_ids") or []
                hit = {
                    "tmdbId": best["id"],
                    "mediaType": kind,
                    "tmdbTitle": best.get("name") or best.get("title") or title,
                    "posterPath": best.get("poster_path") or "",
                    "backdropPath": best.get("backdrop_path") or "",
                    "genreIds": genre_ids,
                    "genreTitle": ", ".join(
                        GENRE_NAMES[g] for g in genre_ids if g in GENRE_NAMES),
                    "originCountry": origin,
                    "releaseDate": str(best.get("first_air_date")
                                       or best.get("release_date") or ""),
                    "rating": round(float(best.get("vote_average") or 0), 1),
                    "voteCount": int(best.get("vote_count") or 0),
                    "popularity": float(best.get("popularity") or 0),
                    "overview": best.get("overview") or "",
                }
        self.cache[key] = {"_ts": int(time.time()), "hit": hit}
        self.stats["matched" if hit else "unmatched"] += 1
        return hit

    def save_cache(self) -> None:
        self.cache_path.parent.mkdir(parents=True, exist_ok=True)
        tmp = self.cache_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(self.cache, ensure_ascii=False), "utf-8")
        tmp.replace(self.cache_path)


def enrich_all(tmdb: Tmdb, entries: list[dict], kind_of, require_china_of=None) -> None:
    """并发给条目补 TMDB 字段（原地修改）。kind_of(entry)->'tv'|'movie'。"""
    if not tmdb.enabled:
        for e in entries:
            e.setdefault("tmdbId", None)
        return

    def job(entry):
        kind = kind_of(entry)
        req_cn = bool(require_china_of and require_china_of(entry))
        hit = tmdb.match(entry["_match_title"], kind,
                         str(entry.get("year") or ""), req_cn)
        if hit:
            for field in ("tmdbId", "mediaType", "posterPath", "backdropPath",
                          "genreIds", "originCountry", "releaseDate",
                          "rating", "voteCount", "popularity"):
                if hit.get(field) not in (None, "", []):
                    entry[field] = hit[field]
            if hit.get("genreTitle"):
                entry["genreTitle"] = hit["genreTitle"]
            if not entry.get("description") and hit.get("overview"):
                entry["description"] = hit["overview"]
            entry.setdefault("lastUpdateDate", hit.get("releaseDate") or "")
        else:
            entry.setdefault("tmdbId", None)

    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(job, entries))


# ---------------------------------------------------------------- 数据源
MANGO_CHANNELS = {"tv": 2, "variety": 1, "movie": 3, "anime": 50}
IQIYI_CHANNELS = {"tv": 2, "movie": 1, "variety": 6, "anime": 4}


def fetch_mango(channel: str, limit: int) -> list[dict]:
    cid = MANGO_CHANNELS[channel]
    docs, page = [], 1
    while len(docs) < limit and page <= 3:
        url = ("https://pianku.api.mgtv.com/rider/list/pcweb/v3"
               f"?allowedRC=1&platform=pcweb&channelId={cid}&pn={page}"
               f"&pc={min(40, limit)}&hudong=1&_support=10000000&sort=c1")
        data = http_json(url, referer=f"https://www.mgtv.com/lib/{cid}")
        batch = (data.get("data") or {}).get("hitDocs") or []
        if not batch:
            break
        docs.extend(batch)
        page += 1
    out, seen = [], set()
    for doc in docs[:limit]:
        title = clean_title(doc.get("title"))
        clip = str(doc.get("clipId") or "")
        if not title or clip in seen:
            continue
        seen.add(clip)
        kind = "movie" if channel == "movie" else "tv"
        out.append({
            "source": "mgtv", "cid": f"mg{clip}",
            "title": title, "displayTitle": title, "_match_title": title,
            "mediaType": kind,
            "teaser": pick_teaser(doc.get("subtitle"), doc.get("story"), True),
            "description": str(doc.get("story") or "").strip(),
            "tags": split_tags(doc.get("kind")),
            "genreTitle": ", ".join(split_tags(doc.get("kind"))),
            "episodeText": "" if channel == "movie" else norm_episode_text(doc.get("updateInfo")),
            "year": str(doc.get("year") or ""),
            "releaseDate": "",
            "lastUpdateDate": str(doc.get("se_updateTime") or "")[:10],
            "rating": float(doc.get("zhihuScore") or 0) or 0,
            "posterPath": "", "backdropPath": "",
        })
    return out


def fetch_iqiyi(channel: str, limit: int) -> list[dict]:
    cid = IQIYI_CHANNELS[channel]
    items, page = [], 1
    while len(items) < limit and page <= 3:
        url = ("https://pcw-api.iqiyi.com/search/recommend/list"
               f"?channel_id={cid}&data_type=1&mode=24&page_id={page}"
               f"&ret_num={min(48, limit)}&session=&three_category_id=&without_qipu=1")
        data = http_json(url, referer="https://www.iqiyi.com/")
        batch = (data.get("data") or {}).get("list") or []
        if not batch:
            break
        items.extend(batch)
        page += 1
    out, seen = [], set()
    for item in items[:limit]:
        title = clean_title(item.get("name") or item.get("title"))
        album = str(item.get("albumId") or "")
        if not title or album in seen:
            continue
        seen.add(album)
        latest = int(item.get("latestOrder") or 0)
        total = int(item.get("videoCount") or 0)
        unit = "期" if channel == "variety" else "集"
        episode = ""
        if channel == "movie":
            episode = ""
        elif latest and total and latest >= total:
            episode = f"全{total}{unit}"
        elif latest:
            episode = f"更新至{latest}{unit}"
        period = str(item.get("period") or "")[:10]
        out.append({
            "source": "iq", "cid": f"iq{album}",
            "title": title, "displayTitle": title, "_match_title": title,
            "mediaType": "movie" if channel == "movie" else "tv",
            "teaser": pick_teaser(item.get("focus"), item.get("description"), True),
            "description": str(item.get("description") or "").strip(),
            "tags": split_tags(item.get("categories")),
            "genreTitle": ", ".join(split_tags(item.get("categories"))),
            "episodeText": episode,
            "year": period[:4],
            "releaseDate": period if re.fullmatch(r"\d{4}-\d{2}-\d{2}", period) else "",
            "lastUpdateDate": period if re.fullmatch(r"\d{4}-\d{2}-\d{2}", period) else "",
            "rating": float(item.get("score") or 0) or 0,
            "posterPath": "", "backdropPath": "",
        })
    return out


def fetch_bili_guochuang(limit: int) -> list[dict]:
    url = f"https://api.bilibili.com/pgc/season/rank/web/list?season_type=4&pagesize={limit}"
    data = http_json(url, referer="https://www.bilibili.com/")
    out = []
    for item in ((data.get("data") or {}).get("list") or [])[:limit]:
        title = clean_title(item.get("title"))
        if not title:
            continue
        desc = str((item.get("new_ep") or {}).get("index_show")
                   or item.get("desc") or "")
        rating_m = re.search(r"([\d.]+)", str(item.get("rating") or ""))
        out.append({
            "source": "bili", "cid": f"bili{item.get('season_id') or ''}",
            "title": title, "displayTitle": title, "_match_title": title,
            "mediaType": "tv",
            "teaser": "", "description": "",
            "tags": ["国创", "动画"], "genreTitle": "动画",
            "episodeText": norm_episode_text(desc),
            "year": "", "releaseDate": "", "lastUpdateDate": "",
            "rating": float(rating_m.group(1)) if rating_m else 0,
            "posterPath": "", "backdropPath": "",
        })
    return out


# ---------------------------------------------------------------- 产物构建
def public_item(entry: dict, fields: list[str]) -> dict:
    return {f: entry.get(f) for f in fields if entry.get(f) not in (None, "")}


HOT_FIELDS = ["id", "tmdbId", "mediaType", "title", "description", "genreTitle",
              "releaseDate", "lastUpdateDate", "posterPath", "backdropPath",
              "rating", "voteCount", "popularity", "episodeText"]
TEASER_FIELDS = ["source", "cid", "title", "displayTitle", "teaser", "tags",
                 "genre", "episodeText", "year", "tmdbId", "mediaType",
                 "posterPath", "backdropPath", "genreIds", "originCountry",
                 "releaseDate", "lastUpdateDate", "rating", "voteCount",
                 "popularity", "alsoOn"]


def finalize_hot(entries: list[dict]) -> list[dict]:
    out = []
    for e in entries:
        e = dict(e)
        if e.get("tmdbId"):
            e["id"] = e["tmdbId"]
        item = public_item(e, HOT_FIELDS)
        item.setdefault("mediaType", "tv")
        item.setdefault("title", e.get("title", ""))
        out.append(item)
    return out


def build_mgtv_hot(tmdb: Tmdb, limit: int) -> dict:
    result = {"generated_at": now_iso(), "source": "mgtv pianku pcweb v3"}
    for key, channel in (("tv", "tv"), ("show", "variety")):
        entries = fetch_mango(channel, limit)
        log(f"芒果 {channel}: 抓到 {len(entries)} 条，TMDB 匹配中…")
        enrich_all(tmdb, entries, lambda e: e["mediaType"])
        result[key] = finalize_hot(entries)
    return result


def dedupe_teaser(entries: list[dict]) -> list[dict]:
    """同 TMDB 条目跨平台合并：保留看点更全的一条，标签/alsoOn 并集。"""
    by_key: dict[str, dict] = {}
    order: list[str] = []
    for e in entries:
        key = (f"{e['mediaType']}.{e['tmdbId']}" if e.get("tmdbId")
               else f"title.{e['title']}")
        if key not in by_key:
            by_key[key] = e
            order.append(key)
            continue
        cur = by_key[key]
        primary, extra = (e, cur) if len(e.get("teaser") or "") > len(cur.get("teaser") or "") else (cur, e)
        merged = dict(primary)
        for field, value in extra.items():
            if merged.get(field) in (None, "", []):
                merged[field] = value
        merged["tags"] = sorted(set(primary.get("tags") or []) | set(extra.get("tags") or []))
        merged["alsoOn"] = sorted(set(primary.get("alsoOn") or [])
                                   | set(extra.get("alsoOn") or [])
                                   | {primary.get("source"), extra.get("source")} - {None})
        merged["lastUpdateDate"] = max(primary.get("lastUpdateDate") or "",
                                       extra.get("lastUpdateDate") or "")
        by_key[key] = merged
    return [by_key[k] for k in order]


def build_qq_teaser(tmdb: Tmdb, limit: int, extra_path: Path) -> dict:
    channels: dict[str, list[dict]] = {}
    for channel in ("tv", "movie", "variety", "anime"):
        entries: list[dict] = []
        for name, fn in (("爱奇艺", lambda: fetch_iqiyi(channel, limit)),
                         ("芒果", lambda: fetch_mango(channel, limit))):
            try:
                got = fn()
                log(f"看点 {channel}/{name}: {len(got)} 条")
                entries.extend(got)
            except Exception as exc:  # noqa: BLE001 - 单源失败不拖垮整频道
                log(f"看点 {channel}/{name} 失败（跳过该源）: {exc}")
        if channel == "anime":
            try:
                got = fetch_bili_guochuang(limit)
                log(f"看点 anime/B站国创: {len(got)} 条")
                entries.extend(got)
            except Exception as exc:  # noqa: BLE001
                log(f"看点 anime/B站国创失败（跳过）: {exc}")
        if extra_path.exists():
            extra = json.loads(extra_path.read_text("utf-8"))
            for item in (extra.get("channels") or {}).get(channel) or []:
                title = clean_title(item.get("title"))
                if not title:
                    continue
                entries.append({
                    "source": item.get("source") or "qq",
                    "cid": item.get("cid") or f"manual-{title}",
                    "title": title, "displayTitle": title, "_match_title": title,
                    "mediaType": "movie" if channel == "movie" else "tv",
                    "teaser": item.get("teaser") or "",
                    "description": item.get("description") or "",
                    "tags": split_tags(item.get("tags")),
                    "genreTitle": ", ".join(split_tags(item.get("tags"))),
                    "episodeText": norm_episode_text(item.get("episodeText")),
                    "year": str(item.get("year") or ""),
                    "releaseDate": item.get("releaseDate") or "",
                    "lastUpdateDate": item.get("lastUpdateDate") or "",
                    "rating": 0, "posterPath": "", "backdropPath": "",
                })
        enrich_all(tmdb, entries, lambda e: e["mediaType"],
                   require_china_of=lambda e: e.get("source") == "bili")
        merged = dedupe_teaser(entries)
        channels[channel] = [public_item(e, TEASER_FIELDS) for e in merged]
    return {"generated_at": now_iso(),
            "source": "iqiyi pcw-api + mgtv pianku + bilibili guochuang + manual extra",
            "channels": channels}


def build_theater(tmdb: Tmdb, config_path: Path) -> dict:
    config = json.loads(config_path.read_text("utf-8"))
    brands = config.get("brands") or {}
    today = datetime.now(TZ).date().isoformat()
    result: dict = {"generated_at": now_iso(),
                    "source": "config/theaters.json seeds + TMDB enrich"}
    for brand, seeds in brands.items():
        entries = []
        for seed in seeds or []:
            if isinstance(seed, str):
                seed = {"title": seed}
            title = clean_title(seed.get("title"))
            if not title:
                continue
            entries.append({
                "title": title, "_match_title": title,
                "mediaType": seed.get("mediaType") or "tv",
                "year": str(seed.get("year") or ""),
                "description": seed.get("description") or "",
                "genreTitle": "", "releaseDate": seed.get("releaseDate") or "",
                "lastUpdateDate": "", "rating": 0,
                "posterPath": "", "backdropPath": "",
                "_status": seed.get("status") or "",
                "doubanRating": seed.get("doubanRating"),
            })
        enrich_all(tmdb, entries, lambda e: e["mediaType"])
        aired, upcoming = [], []
        for e in entries:
            status = e.pop("_status", "")
            item = finalize_hot([e])[0]
            if e.get("doubanRating"):
                item["doubanRating"] = e["doubanRating"]
            release = item.get("releaseDate") or ""
            if status == "upcoming" or (release and release > today):
                upcoming.append(item)
            else:
                aired.append(item)
        aired.sort(key=lambda x: x.get("releaseDate") or "", reverse=True)
        upcoming.sort(key=lambda x: x.get("releaseDate") or "9999")
        result[brand] = {"aired": aired, "upcoming": upcoming}
        log(f"剧场 {brand}: 已播 {len(aired)} / 待播 {len(upcoming)}")
    return result


# ---------------------------------------------------------------- 落盘与校验
def matched_ratio(items: list[dict]) -> float:
    if not items:
        return 0.0
    return sum(1 for i in items if i.get("tmdbId")) / len(items)


def validate(name: str, data: dict, tmdb_enabled: bool) -> tuple[bool, str, dict]:
    """返回 (是否可覆盖旧版, 原因, 统计)。无 TMDB Key 时不因匹配率为 0 拦截，
    但报告会明示；有 Key 时匹配率过低视为源/匹配异常，保留上一版。"""
    stats: dict = {}
    if name == "mgtv-hot.json":
        for key in ("tv", "show"):
            items = data.get(key) or []
            stats[key] = {"count": len(items), "matched_ratio": round(matched_ratio(items), 3)}
            if len(items) < 10:
                return False, f"{key} 仅 {len(items)} 条（<10）", stats
    elif name == "qq-teaser.json":
        for channel, items in (data.get("channels") or {}).items():
            stats[channel] = {"count": len(items),
                              "matched_ratio": round(matched_ratio(items), 3)}
            if len(items) < 10:
                return False, f"频道 {channel} 仅 {len(items)} 条（<10）", stats
    elif name == "theater-data.json":
        total = 0
        for brand, groups in data.items():
            if brand in ("generated_at", "source") or not isinstance(groups, dict):
                continue
            count = len(groups.get("aired") or []) + len(groups.get("upcoming") or [])
            stats[brand] = count
            total += count
        if total == 0:
            return False, "剧场种子为空", stats
    if tmdb_enabled:
        ratios = [v["matched_ratio"] for v in stats.values()
                  if isinstance(v, dict) and "matched_ratio" in v]
        if ratios and min(ratios) < 0.3:
            return False, f"TMDB 匹配率过低 min={min(ratios)}（<0.3）", stats
    return True, "ok", stats


def write_product(out_dir: Path, name: str, data: dict,
                  tmdb_enabled: bool, report: dict) -> None:
    ok, reason, stats = validate(name, data, tmdb_enabled)
    target = out_dir / name
    entry = {"stats": stats, "generated_at": data.get("generated_at")}
    if not ok:
        entry.update(status="kept_previous" if target.exists() else "rejected_no_previous",
                     reason=reason)
        log(f"{name}: 校验未过（{reason}），{'保留上一版' if target.exists() else '无上一版可保留，未落盘'}")
        report[name] = entry
        return
    out_dir.mkdir(parents=True, exist_ok=True)
    tmp = target.with_suffix(".tmp.json")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1), "utf-8")
    tmp.replace(target)  # 原子替换，避免半截文件被托管端拉走
    entry.update(status="written", reason=reason,
                 bytes=target.stat().st_size)
    log(f"{name}: 已写入 {entry['bytes']} B，统计 {stats}")
    report[name] = entry


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out-dir", default=str(ROOT / "data"))
    parser.add_argument("--only", choices=["mgtv", "teaser", "theater"],
                        action="append", help="只跑指定产物，可重复")
    parser.add_argument("--limit", type=int, default=40, help="每频道抓取条数上限")
    parser.add_argument("--no-tmdb", action="store_true", help="跳过 TMDB 匹配")
    args = parser.parse_args()

    out_dir = Path(args.out_dir)
    tmdb = Tmdb(ROOT / "cache" / "tmdb_cache.json")
    if args.no_tmdb:
        tmdb.enabled = False
    if not tmdb.enabled:
        log("警告：未设置 TMDB_API_KEY / TMDB_READ_TOKEN，本次不做 TMDB 匹配，"
            "条目 tmdbId 为空，Rex 端会丢弃；配置 Key 后重跑即可。")

    report: dict = {"run_at": now_iso(), "tmdb_enabled": tmdb.enabled, "products": {}}
    jobs = {
        "mgtv": ("mgtv-hot.json", lambda: build_mgtv_hot(tmdb, args.limit)),
        "teaser": ("qq-teaser.json",
                   lambda: build_qq_teaser(tmdb, args.limit,
                                           ROOT / "config" / "teaser_extra.json")),
        "theater": ("theater-data.json",
                    lambda: build_theater(tmdb, ROOT / "config" / "theaters.json")),
    }
    selected = args.only or list(jobs)
    failures = 0
    for key in selected:
        name, builder = jobs[key]
        try:
            data = builder()
            write_product(out_dir, name, data, tmdb.enabled, report["products"])
            if report["products"][name]["status"] != "written":
                failures += 1
        except Exception as exc:  # noqa: BLE001 - 保留上一版并记录
            failures += 1
            target = out_dir / name
            report["products"][name] = {
                "status": "kept_previous" if target.exists() else "failed_no_previous",
                "reason": str(exc),
            }
            log(f"{name}: 构建失败（{exc}），{'保留上一版' if target.exists() else '无上一版'}")
    if tmdb.enabled:
        tmdb.save_cache()
    report["tmdb_stats"] = tmdb.stats
    (ROOT / "run-report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=1), "utf-8")
    log(f"完成：{len(selected) - failures}/{len(selected)} 个产物已更新；"
        f"TMDB 统计 {tmdb.stats}；报告 run-report.json")
    return 0 if failures == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
