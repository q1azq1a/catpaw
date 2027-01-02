#!/usr/bin/env python3
"""Danf「最新·动漫」管道预构建：anime-latest.json。

四源合并（窗口统一过去 180 天含今天，未来日期不进；按首播/上映日期
统一降序，同日 popularity（热度）、voteCount（票数）降序；去重
(mediaType, tmdbId) + 归一化标题（剥季号）；封顶 120）：
  - bangumi：bgm.tv/anime/browser?sort=trends 拉深 10 页（复用
    build_lists.parse_bangumi_trends 同款解析；airtime 路径实测 403
    不可用，trends 是现行 bangumi-hot 同源）。只留开始日期精确到
    年月日、窗口内、Bangumi 票数 >=50 的条目（新番/新季的季开始日
    即 releaseDate，TMDB 匹配不覆盖）；预匹配 TMDB 复用 build_lists
    TmdbMatcher（与 bangumi-hot 共用 data/tmdb-cache.json 缓存，
    标题/原名变体 + 年份打分）。匹配后按 TMDB origin 判日漫：
    origin 含 JP 或取不到 origin 保留（region=riman），origin 已知
    且不含 JP 的丢弃（国漫由下面两源覆盖）；匹配成 movie 的改
    region=juchang（剧场版/特别篇混入 trends 时不误标日漫剧集）。
    TMDB genre 不含动画（16）的丢弃防同名真人串。未匹配上 TMDB
    的丢弃（无 tmdbId 模块无法进详情，与高分榜同口径）。
  - tmdb_guoman：TMDB discover/tv with_genres=16 +
    with_origin_country=CN + first_air_date 窗口，首播日降序扫描
    最多 12 页；须有海报、popularity >= 2。门槛选值：现行「最新·
    电影」LATEST_MOVIE_MIN_POPULARITY=2（platform-patched.js，
    过去窗口新片滤噪声的保守低门槛）；fetch_douban 新片 TMDB
    补充源门槛 10 是未来 90 天全球电影/剧集口径，国漫在 TMDB
    的 popularity 系统性偏低，套 10 会把国漫池掏空，故取 2。
  - douban：豆瓣动漫频道 tv_animation（fetch_douban 已抓的同一
    subject_collection，limit=50，本脚本同款 fetch_channel 拉取，
    不另开豆瓣口径）。条目只有季年份、无精确日期：先按年份预筛，
    TMDB 匹配复用 build_top_lists.match_douban_entry（标题剥季号
    精确 + 动画决定性类型防串 + 年份防错配，缓存共用
    .top-douban-cache.json）；releaseDate 取 TMDB 首播日，第 2 季
    起的条目再查 TMDB season air_date 取该季精确首播日（与
    fetch_douban match_upcoming 同款校验：季年份与豆瓣年份差
    >1 视为季号对不上、不用），再按 180 天窗口过滤。region 按
    TMDB origin / 豆瓣地区文案判 guoman（CN/HK/TW）/ riman
    （JP），其它地区丢弃（本行口径国漫+日漫+剧场版）。
  - tmdb_juchang：TMDB discover/movie with_genres=16 +
    with_origin_country=JP|CN + primary_release_date 窗口，上映日
    降序扫描最多 8 页；须有海报。规格未给 popularity 门槛，故不
    设（与国漫源区别在此，同日排序靠 popularity 把冷门压后）。

产出 data/anime-latest.json，schema 与 top-*.json 对齐：
  {generated_at, total, counts:{window, cap, bangumi/tmdb_guoman/
   douban/tmdb_juchang:{raw, filtered, matched, kept, ...}, pool,
   overlap, deduped, merged, retained_by_source, region, coverage},
   sources:{bangumi:[], tmdb_guoman:[], douban:[], tmdb_juchang:[]},
   items:[]}
  item 字段：top 同款 {tmdbId, id, title, mediaType, releaseDate
  （精确年月日）, genreTitle, rating, posterPath, backdropPath,
  description, voteCount, origin[]} + {source: bangumi/tmdb/douban,
  region: guoman/riman/juchang, popularity（TMDB 热度）, heat
  （源热度：Bangumi 票数 / 豆瓣评分人数 / TMDB popularity）,
  ended, airing, lastAirDate（剧集）, sourceTitle/season/
  bgmRating/doubanRating/episodeText（有才写）}。
  rating 为 TMDB 分，TMDB 无分时回退 Bangumi/豆瓣分。
  sources 各源按日期降序全量（过滤/匹配后），items 为合并封顶。
  workflow 现有 cp data-pipeline/data/*.json 到 data/ 自动带走
  本文件（已核 workflow-data-pipeline.yml 的 cp 行），无需改
  workflow。缓存点文件（cp *.json 不带走、git add data-pipeline
  提交，与 top 缓存同款）：.anime-detail-cache.json（origin/
  ended/popularity，已完结/电影 180 天、在播 14 天、失败 3 天）、
  .anime-season-cache.json（豆瓣季 air_date，7 天）。

失败保留上一版：无 TMDB key 时整批跳过、不写文件（本地无 key 跑
build_lists 不冲线上榜单，与 top 同款）；单源失败/为空时该源沿用
上一版 sources 对应源并在 counts.stale_sources 标注；合并 <30 条
判整榜失败、保留上一版文件。单源降级（无上一版可沿用）仍落盘但
计入 failures 告警。

用法：
  TMDB_API_KEY=xxxx python3 build_anime_latest.py   # 单跑本榜
  python3 build_anime_latest.py --check             # 无 key 实拉
      Bangumi/豆瓣原始源并打印过滤条数（不写文件）
  python3 build_lists.py --only anime               # 经主流程跑
  python3 build_lists.py                            # 全跑自动带上
仅用标准库，Python 3.10+。礼貌限速：Bangumi 页间 0.8s（同
build_lists），豆瓣 0.6s（同 fetch_douban），TMDB 0.15s（同 top）。
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import time
from collections import Counter
from datetime import date, datetime, timedelta
from pathlib import Path

import build_lists as bl
import build_top_lists as top
import fetch_douban as fd

HERE = Path(__file__).resolve().parent
FILENAME = "anime-latest.json"
WINDOW_DAYS = 180
CAP = 120
MIN_MERGED = 30
BGM_PAGES = 10
BGM_MIN_VOTES = 50
# 国漫 popularity 门槛：取现行最新电影的 2，不取新片补充源的 10
# （理由见文件头）。剧场版源规格未设门槛，保持无门槛。
TMDB_GUOMAN_MIN_POPULARITY = 2
GUOMAN_MAX_PAGES = 12
GUOMAN_KEPT_CAP = 100
JUCHANG_MAX_PAGES = 8
JUCHANG_KEPT_CAP = 80
DOUBAN_LIMIT = 50
SOURCE_KEYS = ("bangumi", "tmdb_guoman", "douban", "tmdb_juchang")
_DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def today_cst() -> date:
    return datetime.now(bl.TZ).date()


def window_of(today: date) -> tuple[str, str]:
    return (today - timedelta(days=WINDOW_DAYS)).isoformat(), today.isoformat()


def in_window(date_str: str, start: str, end: str) -> bool:
    return bool(_DATE_RE.match(str(date_str or ""))) and start <= date_str <= end


def sort_items(items: list[dict]) -> list[dict]:
    """日期降序；同日 popularity（热度）、voteCount（票数）降序。

    heat 是各源自己的热度（Bangumi 票数/豆瓣人数/TMDB popularity），
    跨源量纲不可比，不进排序键；稳定排序使池序即源优先级
    bangumi > douban > tmdb_guoman > tmdb_juchang（同作去重保留
    季日期最准的 Bangumi 版）。"""
    return sorted(
        items,
        key=lambda i: (str(i.get("releaseDate") or ""),
                       float(i.get("popularity") or 0),
                       int(i.get("voteCount") or 0)),
        reverse=True)


def region_from_origin(origin: list[str]) -> str:
    codes = {str(c).upper() for c in origin or []}
    if codes & {"CN", "HK", "TW"}:
        return "guoman"
    if "JP" in codes:
        return "riman"
    return ""


# ------------------------------------------------------------ Bangumi ----
def fetch_bangumi_raw(pages: int = BGM_PAGES) -> tuple[list[dict], int]:
    """trends 浏览拉深 pages 页，sourceId 去重；返回 (unique, raw_total)。"""
    seen: dict[int, dict] = {}
    raw_total = 0
    for page in range(1, pages + 1):
        url = f"{bl.BGM_BASE}/anime/browser?sort=trends&page={page}"
        parsed = bl.parse_bangumi_trends(bl.http_get_text(url))
        if page == 1 and len(parsed) < 10:
            raise bl.FetchError(
                f"Bangumi trends 首页仅解析到 {len(parsed)} 条，页面结构可能已变")
        raw_total += len(parsed)
        for it in parsed:
            seen.setdefault(it["sourceId"], it)
        if page < pages:
            time.sleep(bl.REQUEST_DELAY)
    return list(seen.values()), raw_total


def filter_bangumi_raw(raws: list[dict], start: str, end: str
                       ) -> tuple[list[dict], Counter]:
    kept, filtered = [], Counter()
    for raw in raws:
        d = raw.get("releaseDate") or ""
        if not _DATE_RE.match(d):
            filtered["no_date"] += 1
        elif d > end:
            filtered["future"] += 1
        elif d < start:
            filtered["old"] += 1
        elif (raw.get("bgmVotes") or 0) < BGM_MIN_VOTES:
            filtered["low_votes"] += 1
        else:
            kept.append(raw)
    return kept, filtered


def build_bangumi_source(matcher, today: date,
                         pages: int = BGM_PAGES) -> tuple[list[dict], dict]:
    start, end = window_of(today)
    raws, raw_total = fetch_bangumi_raw(pages)
    candidates, filtered = filter_bangumi_raw(raws, start, end)
    items, unmatched, genre_filtered = [], 0, 0
    for raw in candidates:
        media_type = "movie" if re.search(
            r"剧场版|劇場版|映画", raw["title"]) else "tv"
        item = bl.base_item(rank=0, title=raw["title"], media_type=media_type)
        item.update({
            "originalTitle": raw["originalTitle"],
            "releaseDate": raw["releaseDate"],  # 季开始日，匹配不覆盖
            "genreTitle": "动画",
            "rating": raw["bgmRating"] or 0,
            "voteCount": 0,
            "popularity": 0,  # detail 富集补 TMDB popularity
            "heat": raw["bgmVotes"] or 0,
            "bgmRating": raw["bgmRating"],
            "episodeText": raw["episodeText"],
            "sourceId": raw["sourceId"],
            "sourceCover": raw["sourceCover"],
            "source": "bangumi",
            "region": "riman",  # 富集后按 origin 复核/改 juchang
            "origin": [],
            "_sourceKey": "bangumi",
            "_genreIds": [16],
        })
        season = fd.extract_season(raw["title"])
        if season:
            item["season"] = season
        matcher.match(item)
        time.sleep(bl.REQUEST_DELAY / 2)
        if not item.get("tmdbId"):
            unmatched += 1
            continue
        if item.get("genreTitle") and "动画" not in item["genreTitle"]:
            genre_filtered += 1
            continue
        if not item.get("posterPath") and item.get("sourceCover"):
            item["posterPath"] = item["sourceCover"]
        items.append(item)
    counts = {
        "raw": raw_total, "unique": len(raws), "pages": pages,
        "filtered": dict(filtered), "attempted": len(candidates),
        "matched": len(candidates) - unmatched, "unmatched": unmatched,
        "genre_filtered": genre_filtered, "kept": len(items),
        "min_votes": BGM_MIN_VOTES,
    }
    return sort_items(items), counts


# --------------------------------------------------------- TMDB discover ----
def _discover_scan(tmdb, media_type: str, params: dict, max_pages: int,
                   kept_cap: int, classify) -> tuple[list[dict], dict]:
    """discover 日期降序扫描；classify(r) -> item 或过滤原因字符串。"""
    items, filtered, raw_total, pages_scanned = [], Counter(), 0, 0
    for page in range(1, max_pages + 1):
        data = tmdb.get(f"discover/{media_type}",
                        {**params, "language": "zh-CN", "page": page})
        results = data.get("results") or []
        pages_scanned = page
        if not results:
            break
        for r in results:
            raw_total += 1
            out = classify(r)
            if isinstance(out, str):
                filtered[out] += 1
            else:
                items.append(out)
        if len(items) >= kept_cap:
            break
        if page >= int(data.get("total_pages") or page):
            break
    # 同源内 (mediaType, tmdbId) 去重保首现（日期降序即最新）
    seen, deduped = set(), []
    for it in items:
        key = (it["mediaType"], it["tmdbId"])
        if key not in seen:
            seen.add(key)
            deduped.append(it)
    counts = {"raw": raw_total, "pages": pages_scanned,
              "filtered": dict(filtered), "attempted": raw_total,
              "matched": len(deduped), "kept": len(deduped)}
    return sort_items(deduped), counts


def build_tmdb_guoman_source(tmdb, today: date) -> tuple[list[dict], dict]:
    start, end = window_of(today)

    def classify(r: dict):
        date_str = str(r.get("first_air_date") or "")
        if not in_window(date_str, start, end):
            return "date"
        if 16 not in (r.get("genre_ids") or []):
            return "genre"
        if "CN" not in [str(c).upper()
                         for c in (r.get("origin_country") or [])]:
            return "origin"
        if not r.get("poster_path"):
            return "no_poster"
        popularity = float(r.get("popularity") or 0)
        if popularity < TMDB_GUOMAN_MIN_POPULARITY:
            return "low_popularity"
        item = top.tmdb_item(r, "tv")
        if not item["tmdbId"] or not item["title"]:
            return "invalid"
        item.update({"popularity": popularity, "heat": popularity,
                     "source": "tmdb", "region": "guoman",
                     "_sourceKey": "tmdb_guoman"})
        return item

    items, counts = _discover_scan(
        tmdb, "tv",
        {"with_genres": "16", "with_origin_country": "CN",
         "first_air_date.gte": start, "first_air_date.lte": end,
         "sort_by": "first_air_date.desc", "include_adult": "false",
         "include_null_first_air_dates": "false"},
        GUOMAN_MAX_PAGES, GUOMAN_KEPT_CAP, classify)
    counts["min_popularity"] = TMDB_GUOMAN_MIN_POPULARITY
    return items, counts


def build_tmdb_juchang_source(tmdb, today: date) -> tuple[list[dict], dict]:
    start, end = window_of(today)

    def classify(r: dict):
        date_str = str(r.get("release_date") or "")
        if not in_window(date_str, start, end):
            return "date"
        if 16 not in (r.get("genre_ids") or []):
            return "genre"
        if not r.get("poster_path"):
            return "no_poster"
        item = top.tmdb_item(r, "movie")
        if not item["tmdbId"] or not item["title"]:
            return "invalid"
        popularity = float(r.get("popularity") or 0)
        item.update({"popularity": popularity, "heat": popularity,
                     "source": "tmdb", "region": "juchang",
                     "_sourceKey": "tmdb_juchang"})
        return item

    return _discover_scan(
        tmdb, "movie",
        {"with_genres": "16", "with_origin_country": "JP|CN",
         "primary_release_date.gte": start, "primary_release_date.lte": end,
         "sort_by": "primary_release_date.desc", "include_adult": "false",
         "include_video": "false"},
        JUCHANG_MAX_PAGES, JUCHANG_KEPT_CAP, classify)


# ---------------------------------------------------------------- 豆瓣 ----
def fetch_douban_raw(limit: int = DOUBAN_LIMIT) -> list[dict]:
    """tv_animation 频道同款拉取（fetch_douban.fetch_channel）。"""
    return fd.fetch_channel(fd.Fetcher(delay=0.6), "tv_animation", limit)


def douban_candidates(raws: list[dict], today: date
                      ) -> tuple[list[tuple[dict, dict]], Counter]:
    """原始条目 -> (entry, raw) 候选；按季年份预筛、动画类型核对。"""
    start_year = (today - timedelta(days=WINDOW_DAYS)).year
    out, filtered = [], Counter()
    for raw in raws:
        title = str(raw.get("title") or "").strip()
        if not title or not raw.get("id"):
            filtered["invalid"] += 1
            continue
        year, region_text, genres = top.parse_card_subtitle(
            raw.get("card_subtitle"))
        year = str(raw.get("year") or year or "")
        if not year.isdigit() or not (start_year <= int(year) <= today.year):
            filtered["year"] += 1
            continue
        if genres and not ({"动画", "动漫"} & set(genres)):
            filtered["genre"] += 1
            continue
        entry = {
            "title": top.strip_season(title), "year": year,
            "region": region_text, "genres": genres or ["动画"],
            "doubanRating": top.douban_rating_of(raw),
            "doubanRatingCount": top.douban_rating_count_of(raw),
            "doubanId": str(raw.get("id") or ""),
            "hadSeason": top.has_season(title),
            "seasonCount": 1,
        }
        out.append((entry, raw))
    return out, filtered


def season_air_date(tmdb, cache: top.JsonCache, tmdb_id: int,
                    season: int) -> str:
    """TMDB season air_date（缓存 7 天、失败 3 天）；取不到返回空串。"""
    key = f"{tmdb_id}:{season}"
    cached = cache.data.get(key)
    ttl = 3 if isinstance(cached, dict) and cached.get("error") else 7
    rec = cache.get_fresh(key, ttl_days=ttl)
    if rec is not None:
        return str(rec.get("airDate") or "")
    try:
        air = str(tmdb.get(f"tv/{tmdb_id}/season/{season}",
                           {"language": "zh-CN"}).get("air_date") or "")
        cache.put(key, {"airDate": air})
        return air
    except Exception as e:  # noqa: BLE001 - 单条失败回退首播日过滤
        print(f"  ! season air_date 失败 tv/{tmdb_id}/season/{season}: {e}",
              file=sys.stderr)
        cache.put(key, {"error": True, "airDate": ""})
        return ""


def build_douban_source(tmdb, douban_cache: top.JsonCache,
                        season_cache: top.JsonCache, today: date
                        ) -> tuple[list[dict], dict]:
    start, end = window_of(today)
    raws = fetch_douban_raw()
    candidates, filtered = douban_candidates(raws, today)
    items, unmatched, date_filtered, season_date_used = [], 0, 0, 0
    for entry, raw in candidates:
        try:
            item = top.match_douban_entry(tmdb, douban_cache, entry, "tv")
        except Exception as e:  # noqa: BLE001 - 单条失败计未匹配
            print(f"  ! 豆瓣动漫匹配失败 {entry['title']}: {e}",
                  file=sys.stderr)
            item = None
        if item is None or 16 not in (item.get("_genreIds") or []):
            unmatched += 1
            continue
        raw_title = str(raw.get("title") or "").strip()
        season = fd.extract_season(raw_title)
        if season and season >= 2:
            air = season_air_date(tmdb, season_cache,
                                  item["tmdbId"], season)
            # 季年份与豆瓣季年份差 >1 视为 TMDB 季号对不上，不用该日期
            if _DATE_RE.match(air) and abs(
                    int(air[:4]) - int(entry["year"])) <= 1:
                item["releaseDate"] = air
                season_date_used += 1
        if not in_window(str(item.get("releaseDate") or ""), start, end):
            date_filtered += 1
            continue
        item.update({
            "popularity": 0,  # detail 富集补
            "heat": entry["doubanRatingCount"],
            "source": "douban",
            "region": region_from_origin(item.get("origin") or [])
                      or region_from_origin(
                          top.region_codes(entry["region"])),
            "sourceTitle": raw_title,
            "_sourceKey": "douban",
            "_doubanRegion": entry["region"],
        })
        if season:
            item["season"] = season
        episode = fd.normalize_episode_text(raw.get("episodes_info"), "tv")
        if episode:
            item["episodeText"] = episode
        items.append(item)
    counts = {
        "raw": len(raws), "filtered": dict(filtered),
        "attempted": len(candidates),
        "matched": len(candidates) - unmatched, "unmatched": unmatched,
        "date_filtered": date_filtered,
        "season_date_used": season_date_used, "kept": len(items),
    }
    return sort_items(items), counts


# ------------------------------------------------- detail 富集（同 top 口径） ----
def fetch_detail_full(tmdb, media_type: str, tmdb_id: int) -> dict:
    """detail -> {origin, popularity, ended?, lastAirDate?}。

    同 build_top_lists.fetch_detail，另带 popularity（top 版丢弃，
    本榜同日排序与字段需要）。"""
    d = tmdb.get(f"{media_type}/{tmdb_id}", {"language": "zh-CN"})
    origin = [str(c).upper() for c in (d.get("origin_country") or []) if c]
    if not origin:
        origin = [str(c.get("iso_3166_1") or "").upper()
                  for c in (d.get("production_countries") or [])
                  if c.get("iso_3166_1")]
    rec: dict = {"origin": origin,
                 "popularity": float(d.get("popularity") or 0)}
    if media_type == "tv":
        status = str(d.get("status") or "")
        rec["ended"] = status in ("Ended", "Canceled") if status else None
        rec["lastAirDate"] = str(d.get("last_air_date") or "")
    return rec


def enrich_details(tmdb, cache: top.JsonCache,
                   all_items: list[dict]) -> dict:
    """按 (mediaType, tmdbId) 去重补 origin/popularity/ended。

    缓存 TTL 同 top：已完结剧集/电影 180 天、在播 14 天、失败 3 天；
    字段已齐全的条目（如沿用上一版源）不查 detail。"""
    by_key: dict[tuple, list[dict]] = {}
    for it in all_items:
        if it.get("tmdbId"):
            by_key.setdefault((it["mediaType"], it["tmdbId"]), []).append(it)
    stats = {"calls": 0, "cache_hits": 0, "failed": 0}
    for (media_type, tmdb_id), refs in by_key.items():
        need = any(not r.get("origin") or not r.get("popularity")
                   or (media_type == "tv" and r.get("ended") is None)
                   for r in refs)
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
            stats["cache_hits"] += 1
        else:
            try:
                rec = fetch_detail_full(tmdb, media_type, tmdb_id)
                cache.put(cache_key, rec)
                stats["calls"] += 1
            except Exception as e:  # noqa: BLE001 - 单条失败保留原值
                print(f"  ! detail 失败 {media_type}/{tmdb_id}: {e}",
                      file=sys.stderr)
                cache.put(cache_key, {"error": True})
                stats["failed"] += 1
                continue
        if rec.get("error"):
            continue
        for ref in refs:
            if rec.get("origin") and not ref.get("origin"):
                ref["origin"] = list(rec["origin"])
            if rec.get("popularity"):
                ref["popularity"] = rec["popularity"]
                if ref.get("_sourceKey") in ("tmdb_guoman", "tmdb_juchang"):
                    ref["heat"] = rec["popularity"]
            if media_type == "tv":
                if rec.get("ended") is not None:
                    ref["ended"] = rec["ended"]
                if rec.get("lastAirDate"):
                    ref["lastAirDate"] = rec["lastAirDate"]
    for it in all_items:
        it.setdefault("origin", [])
        if it.get("mediaType") == "tv":
            it.setdefault("ended", None)
            it.setdefault("lastAirDate", "")
    return stats


def finalize_regions(sources: dict[str, list[dict]],
                     counts: dict[str, dict]) -> None:
    """富集后按 origin 复核 region 并过滤（沿用上一版的源跳过）。

    bangumi：movie -> juchang；tv origin 已知且不含 JP 丢弃。
    douban：region 仍为空（非国/日）丢弃。
    tmdb_juchang：origin 已知且不含 JP/CN 丢弃。"""
    for key, items in sources.items():
        if counts.get(key, {}).get("stale"):
            continue
        kept, dropped = [], 0
        for it in items:
            origin = {str(c).upper() for c in it.get("origin") or []}
            if key == "bangumi":
                if it.get("mediaType") == "movie":
                    it["region"] = "juchang"
                elif origin and "JP" not in origin:
                    dropped += 1
                    continue
                else:
                    it["region"] = "riman"
            elif key == "douban":
                region = region_from_origin(sorted(origin)) \
                    or it.get("region") or ""
                if not region:
                    dropped += 1
                    continue
                it["region"] = region
            elif key == "tmdb_juchang":
                if origin and not (origin & {"JP", "CN"}):
                    dropped += 1
                    continue
            kept.append(it)
        if dropped:
            counts[key]["region_filtered"] = dropped
            counts[key]["kept"] = len(kept)
        sources[key] = sort_items(kept)


# ---------------------------------------------------------------- 合并 ----
def merge_keys(it: dict) -> list[tuple]:
    keys = []
    if it.get("tmdbId"):
        keys.append(("tmdb", it.get("mediaType"), it["tmdbId"]))
    for title in (it.get("title"), it.get("sourceTitle")):
        norm = top._norm(top.strip_season(str(title or "")))
        if norm:
            keys.append(("title", norm))
    return keys


def merge_pool(sources: dict[str, list[dict]], cap: int = CAP
               ) -> tuple[list[dict], dict]:
    """四源统一排序去重封顶；重复条目把源评分/季信息补给保留条目。"""
    pool: list[dict] = []
    for key in ("bangumi", "douban", "tmdb_guoman", "tmdb_juchang"):
        pool.extend(sources.get(key) or [])
    ordered = sort_items(pool)
    seen: dict[tuple, dict] = {}
    merged: list[dict] = []
    duplicates_by_source: Counter = Counter()
    for src in ordered:
        kept = None
        for k in merge_keys(src):
            if k in seen:
                kept = seen[k]
                break
        if kept is not None:
            duplicates_by_source[src.get("_sourceKey") or src.get("source")] += 1
            for field in ("doubanRating", "bgmRating", "episodeText",
                          "season", "posterPath", "backdropPath",
                          "description", "genreTitle", "origin",
                          "ended", "lastAirDate"):
                if not kept.get(field) and src.get(field):
                    kept[field] = src[field]
            # 季标题优先：保留条目无季信息而重复条目有，带上 sourceTitle
            if src.get("season") and not kept.get("sourceTitle"):
                kept["sourceTitle"] = src.get("sourceTitle") or src.get("title")
            if (src.get("voteCount") or 0) > (kept.get("voteCount") or 0):
                kept["voteCount"] = src["voteCount"]
            continue
        item = dict(src)
        for k in merge_keys(item):
            seen[k] = item
        merged.append(item)
    capped = merged[:cap]
    stats = {
        "pool": len(pool),
        "overlap": len(pool) - len(merged),
        "deduped": len(merged),
        "merged": len(capped),
        "capped_out": len(merged) - len(capped),
        "retained_by_source": dict(Counter(
            i.get("_sourceKey") or i.get("source") for i in capped)),
        "duplicates_by_source": dict(duplicates_by_source),
    }
    return capped, stats


# ---------------------------------------------------------------- 落盘 ----
def emit_item(it: dict) -> dict:
    rating = float(it.get("rating") or 0) \
        or float(it.get("bgmRating") or 0) \
        or float(it.get("doubanRating") or 0)
    ended = it.get("ended")
    if it.get("mediaType") == "movie":
        ended, airing = True, False
    else:
        airing = (not ended) if ended is not None else None
    out = {
        "tmdbId": int(it.get("tmdbId") or 0),
        "id": int(it.get("tmdbId") or 0),
        "title": it.get("title") or "",
        "mediaType": it.get("mediaType") or "tv",
        "releaseDate": it.get("releaseDate") or "",
        "genreTitle": it.get("genreTitle") or "动画",
        "rating": round(rating, 1),
        "posterPath": it.get("posterPath") or "",
        "backdropPath": it.get("backdropPath") or "",
        "description": str(it.get("description") or "")[:300],
        "voteCount": int(it.get("voteCount") or 0),
        "origin": list(it.get("origin") or []),
        "source": it.get("source") or "",
        "region": it.get("region") or "",
        "popularity": round(float(it.get("popularity") or 0), 3),
        "heat": it.get("heat") or 0,
        "ended": ended,
        "airing": airing,
    }
    if it.get("mediaType") == "tv":
        out["lastAirDate"] = it.get("lastAirDate") or ""
    if it.get("sourceTitle") and it["sourceTitle"] != out["title"]:
        out["sourceTitle"] = it["sourceTitle"]
    if it.get("season"):
        out["season"] = it["season"]
    if it.get("bgmRating"):
        out["bgmRating"] = it["bgmRating"]
    if it.get("doubanRating"):
        out["doubanRating"] = it["doubanRating"]
    if it.get("episodeText"):
        out["episodeText"] = it["episodeText"]
    return out


def _stale_items(previous: dict | None, key: str) -> list[dict]:
    items = []
    for raw in ((previous or {}).get("sources") or {}).get(key) or []:
        it = dict(raw)
        it["_sourceKey"] = key
        it["_genreIds"] = [16]
        it.setdefault("origin", [])
        items.append(it)
    return items


def build_all(out_dir: Path, matcher=None, today: date | None = None,
              log=print, _tmdb=None) -> dict:
    """构建入口（build_lists 钩入与 CLI 共用）。

    返回 {ok, failures, file, count, counts, tmdb_calls, error?,
    retained_previous?}。无 TMDB key 时不写文件、failures=1。"""
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    today = today or today_cst()
    start, end = window_of(today)
    previous = top.load_json(out_dir / FILENAME)
    http = top.Http()
    tmdb = _tmdb or top.Tmdb(http)
    if matcher is None:
        matcher = bl.TmdbMatcher(out_dir / "tmdb-cache.json")
    report: dict = {"ok": False, "failures": 0, "file": FILENAME,
                    "count": 0, "counts": {}, "tmdb_calls": 0}
    if not tmdb.enabled or not matcher.enabled:
        report.update({
            "failures": 1,
            "error": "未配置 TMDB_API_KEY/TMDB_ACCESS_TOKEN，跳过最新动漫管道",
            "retained_previous": previous is not None})
        log("[anime] 未配置 TMDB key，跳过（保留上一版 anime-latest.json 不动）")
        return report

    douban_cache = top.JsonCache(out_dir / ".top-douban-cache.json")
    detail_cache = top.JsonCache(out_dir / ".anime-detail-cache.json")
    season_cache = top.JsonCache(out_dir / ".anime-season-cache.json")
    builders = {
        "bangumi": lambda: build_bangumi_source(matcher, today),
        "tmdb_guoman": lambda: build_tmdb_guoman_source(tmdb, today),
        "douban": lambda: build_douban_source(
            tmdb, douban_cache, season_cache, today),
        "tmdb_juchang": lambda: build_tmdb_juchang_source(tmdb, today),
    }
    sources: dict[str, list[dict]] = {}
    counts: dict[str, dict] = {}
    errors: dict[str, str] = {}
    try:
        for key in SOURCE_KEYS:
            try:
                items, c = builders[key]()
                if not items:
                    raise top.FetchError(f"{key} 源为空")
                sources[key], counts[key] = items, c
            except Exception as e:  # noqa: BLE001 - 单源失败沿用上一版该源
                stale = _stale_items(previous, key)
                prev_counts = (previous or {}).get("counts") or {}
                if stale:
                    sources[key] = stale
                    counts[key] = {**dict(prev_counts.get(key) or {}),
                                   "stale": 1, "kept": len(stale)}
                    log(f"[anime] {key} 源失败沿用上一版 {len(stale)} 条: {e}")
                else:
                    sources[key] = []
                    counts[key] = {"raw": 0, "kept": 0}
                    errors[key] = str(e)
                    log(f"[anime] {key} 源失败且无上一版: {e}")
            c = counts[key]
            log(f"[anime] {key}: raw={c.get('raw')} "
                f"filtered={c.get('filtered')} "
                f"attempted={c.get('attempted')} "
                f"matched={c.get('matched')} kept={c.get('kept')}"
                + (" (stale)" if c.get("stale") else ""))

        all_items = [it for lst in sources.values() for it in lst]
        detail_stats = enrich_details(tmdb, detail_cache, all_items)
        log(f"[anime] detail 富集: {detail_stats}")
        finalize_regions(sources, counts)
        for key in SOURCE_KEYS:
            if counts[key].get("region_filtered"):
                log(f"[anime] {key}: region 过滤 "
                    f"{counts[key]['region_filtered']}，"
                    f"kept={counts[key]['kept']}")

        merged, merge_stats = merge_pool(sources)
        log(f"[anime] 合并: pool={merge_stats['pool']} "
            f"overlap={merge_stats['overlap']} "
            f"deduped={merge_stats['deduped']} "
            f"merged={merge_stats['merged']} (cap {CAP}) "
            f"retained={merge_stats['retained_by_source']} "
            f"duplicates={merge_stats['duplicates_by_source']}")

        emitted = [emit_item(i) for i in merged]
        full_counts: dict = {
            "window": {"start": start, "end": end, "days": WINDOW_DAYS},
            "cap": CAP,
            **{k: counts[k] for k in SOURCE_KEYS},
            "detail": detail_stats,
            **merge_stats,
            "region": top.region_distribution(emitted),
            "region_counts": dict(Counter(i["region"] for i in emitted)),
            "coverage": top.coverage_of(emitted),
        }
        stale_sources = [k for k in SOURCE_KEYS if counts[k].get("stale")]
        if stale_sources:
            full_counts["stale_sources"] = stale_sources
        if errors:
            full_counts["errors"] = errors
        report["counts"] = full_counts
        report["count"] = len(emitted)

        if len(emitted) < MIN_MERGED:
            report.update({
                "failures": 1,
                "error": f"合并仅 {len(emitted)} 条 < {MIN_MERGED}，保留上一版",
                "retained_previous": previous is not None})
            log(f"[anime] 失败：合并仅 {len(emitted)} 条，保留上一版")
            return report

        payload = {
            "generated_at": top.now_iso(),
            "total": len(emitted),
            "counts": full_counts,
            "sources": {k: [emit_item(i) for i in sources[k]]
                        for k in SOURCE_KEYS},
            "items": emitted,
        }
        top.atomic_write_json(out_dir / FILENAME, payload)
        degraded = bool(errors)
        report.update({"ok": not degraded,
                       "failures": 1 if degraded else 0,
                       "degraded": degraded})
        log(f"[anime] OK merged={len(emitted)} "
            f"bangumi={len(sources['bangumi'])} "
            f"tmdb_guoman={len(sources['tmdb_guoman'])} "
            f"douban={len(sources['douban'])} "
            f"tmdb_juchang={len(sources['tmdb_juchang'])} "
            f"-> {out_dir / FILENAME}")
        return report
    finally:
        douban_cache.save()
        detail_cache.save()
        season_cache.save()
        matcher.save_cache()
        report["tmdb_calls"] = getattr(tmdb, "calls", 0)


# ---------------------------------------------------------------- 自检 ----
def check_sources(today: date | None = None, log=print) -> int:
    """无 key 实拉 Bangumi/豆瓣原始源，打印过滤条数（不写文件）。"""
    today = today or today_cst()
    start, end = window_of(today)
    log(f"窗口 {start} ~ {end}（{WINDOW_DAYS} 天）")
    raws, raw_total = fetch_bangumi_raw()
    kept, filtered = filter_bangumi_raw(raws, start, end)
    log(f"Bangumi trends {BGM_PAGES} 页: raw={raw_total} unique={len(raws)} "
        f"filtered={dict(filtered)} 票数>={BGM_MIN_VOTES} 窗口内={len(kept)}")
    for it in sort_items([{"releaseDate": k["releaseDate"],
                           "popularity": k["bgmVotes"] or 0,
                           "voteCount": 0, "heat": k["bgmVotes"] or 0,
                           "title": k["title"]} for k in kept])[:10]:
        log(f"  {it['releaseDate']} votes={it['heat']} {it['title']}")
    douban_raws = fetch_douban_raw()
    candidates, d_filtered = douban_candidates(douban_raws, today)
    log(f"豆瓣 tv_animation: raw={len(douban_raws)} "
        f"filtered={dict(d_filtered)} 候选={len(candidates)}")
    for entry, raw in candidates[:10]:
        log(f"  {entry['year']} {raw.get('title')} [{entry['region']}] "
            f"豆瓣{entry['doubanRating']}({entry['doubanRatingCount']})")
    log("TMDB 国漫/剧场版 discover 需 key，本机无 key 跳过（mock 单测覆盖）")
    return 0


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(description="Danf 最新·动漫管道预构建")
    ap.add_argument("--out", default=str(HERE / "data"),
                    help="输出目录（默认脚本同级 data/）")
    ap.add_argument("--check", action="store_true",
                    help="只实拉 Bangumi/豆瓣原始源打印条数（无需 TMDB key）")
    args = ap.parse_args(argv)
    if args.check:
        return check_sources()
    report = build_all(Path(args.out))
    print(f"TMDB 请求数: {report['tmdb_calls']}")
    return 0 if report["ok"] else 1


if __name__ == "__main__":
    sys.exit(main())
