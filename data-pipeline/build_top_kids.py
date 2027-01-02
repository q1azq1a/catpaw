#!/usr/bin/env python3
"""高分少儿管道预构建 data/top-kids.json（2027-01-03 用户定）。

口径：CSM（Common Sense Media 学龄前/卡通/教育榜）年龄门 6+：
CSM 标龄 >6 的条目从合并榜排除；未被 CSM 收录的条目须 TMDB
genre 10762（儿童）才进合并池。权重 豆瓣25/CSM35/IMDb25/TMDB15，
RRF k=10，score=Σ权重/(10+名次)；公式加成：科普标签 +10%、
英文原声 +5%（乘法，score*=(1+0.10*science+0.05*english)），
不主观降权。sources 各源原序落盘供来源筛选，items 为合并序。
匹配/detail 走增量缓存（.top-kids-cache.json / .top-kids-detail-cache.json，
与高分三榜同 TTL 口径）。任一源失败沿用上一版该源；合并 <20 条
保留上一版整文件。参数集中 config/ranking.json 的 top_kids。
"""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_top_lists as top  # noqa: E402
from build_top_lists import (  # noqa: E402
    DESKTOP_UA, FetchError, Http, JsonCache, MOBILE_UA, Tmdb,
    atomic_write_json, dedupe_source, douban_entries_tv,
    douban_rating_count_of, emit_item, enrich_details, find_imdb,
    load_json, match_douban_entry, merge_keys, now_iso, tmdb_item,
    _norm, strip_season,
)

HERE = Path(__file__).resolve().parent
CSM_URLS = [
    "https://www.commonsensemedia.org/lists/best-preschool-tv-shows",
    "https://www.commonsensemedia.org/lists/best-cartoons-for-kids",
    "https://www.commonsensemedia.org/lists/educational-tv-shows-for-kids",
]
AGE_GATE = 6
CAP = 100
UPDATE_DAYS = 7
MIN_MERGED = 20
SCIENCE_RE = re.compile(
    r"科普|科学|自然|动物|数学|启蒙|纪录|地理|海洋|太空|宇宙|"
    r"science|nature|animal|math|educational|learning|phonics|"
    r"wildlife|ocean|space|discover", re.I)
EN_ORIGIN = {"US", "GB", "AU", "CA", "IE", "NZ"}


def _config() -> dict:
    cfg = {"weights": {"douban": 25, "csm": 35, "imdb": 25, "tmdb": 15},
           "k": 10, "age_gate": AGE_GATE, "cap": CAP,
           "update_days": UPDATE_DAYS,
           "science_bonus": 0.10, "english_bonus": 0.05}
    try:
        raw = json.loads((HERE / "config" / "ranking.json")
                         .read_text(encoding="utf-8"))
        for key, val in (raw.get("top_kids") or {}).items():
            if val is not None:
                cfg[key] = val
    except Exception:
        pass
    return cfg


CFG = _config()
WEIGHTS = {k: float(v) for k, v in CFG["weights"].items()}
RRF_K = float(CFG["k"])
AGE_GATE = int(CFG["age_gate"])


# ---------------------------------------------------------------- CSM ----
def parse_csm(html: str) -> list[dict]:
    """CSM 学龄前榜 HTML -> [{title, age, blurb}]（页面原序，去重）。

    页面结构：标题在 <h3><a ...>Title</a></h3>，其后 age N+ 与一句话
    简介。只取标题/年龄/简介三事实，不复制测评正文。"""
    items, seen = [], set()
    # 切块：每个 h3 标题到下一个 h3
    parts = re.split(r"<h3[^>]*>", html)
    for part in parts[1:]:
        m = re.search(r"<a[^>]*>(.*?)</a>", part, re.S)
        if not m:
            continue
        title = re.sub(r"<[^>]+>", "", m.group(1)).strip()
        title = (title.replace("&amp;", "&").replace("&#39;", "'")
                 .replace("&quot;", '"'))
        age_m = re.search(r"age\s*(\d+)\s*\+", part, re.I)
        if not title or not age_m or _norm(title) in seen:
            continue
        seen.add(_norm(title))
        text = re.sub(r"<[^>]+>", " ", part)
        text = re.sub(r"\s+", " ", text).strip()
        blurb = text.split(f"age {age_m.group(1)}+", 1)[-1].strip()[:200]
        items.append({"title": title, "age": int(age_m.group(1)),
                      "blurb": blurb})
    return items


def _match_title(tmdb: Tmdb, cache: JsonCache, title: str) -> dict | None:
    """英文标题 -> TMDB tv 精确匹配（name/original_name 归一相等）。"""
    key = f"kids|{_norm(title)}"
    rec = cache.get_fresh(key, ttl_days=30)
    if rec is not None and rec.get("miss"):
        rec = cache.get_fresh(key, ttl_days=7)
    if rec is not None:
        if rec.get("miss"):
            return None
        return top.item_from_cache(rec)
    results = tmdb.get("search/tv", {"query": title, "language": "zh-CN",
                                     "include_adult": "false",
                                     "page": 1}).get("results") or []
    want = _norm(strip_season(title))
    best = None
    for r in results[:20]:
        names = [r.get("name"), r.get("original_name")]
        if any(n and _norm(strip_season(str(n))) == want for n in names):
            if best is None or (r.get("vote_count") or 0) > \
                    (best.get("vote_count") or 0):
                best = r
    if best is None:
        cache.put(key, {"miss": True})
        return None
    item = tmdb_item(best, "tv")
    cache.put(key, top.cache_record(item))
    return item


def build_csm_source(http: Http, tmdb: Tmdb, cache: JsonCache):
    """CSM 源：年龄门内（age<=6）按年龄降序（6+ 最贴合）+ 页面原序；
    同时返回年龄门外 tmdbId 集合供合并排除。三榜合并去重。"""
    raw, seen_titles = [], set()
    for url in CSM_URLS:
        try:
            html = http.get_text(url, headers={"User-Agent": DESKTOP_UA},
                                 retries=2)
        except Exception as e:
            print(f"  ! CSM 榜拉取失败 {url}: {e}", file=sys.stderr)
            continue
        for entry in parse_csm(html):
            key = _norm(entry["title"])
            if key in seen_titles:
                continue
            seen_titles.add(key)
            raw.append(entry)
    if len(raw) < 20:
        raise FetchError(f"CSM 解析仅 {len(raw)} 条，疑似页面结构变化")
    kept, excluded_ids, unmatched = [], set(), 0
    for idx, entry in enumerate(raw):
        try:
            item = _match_title(tmdb, cache, entry["title"])
        except Exception as e:  # noqa: BLE001
            print(f"  ! CSM 匹配失败 {entry['title']}: {e}", file=sys.stderr)
            item = None
        if item is None or not item.get("posterPath"):
            unmatched += 1
            continue
        item = dict(item)
        item["csmAge"] = entry["age"]
        item["_csmBlurb"] = entry["blurb"]
        item["_csmOrd"] = idx
        if entry["age"] > AGE_GATE:
            excluded_ids.add(item["tmdbId"])
            continue
        kept.append(item)
    kept.sort(key=lambda it: (-it["csmAge"], it["_csmOrd"]))
    kept = dedupe_source(kept)[:150]
    counts = {"csm_raw": len(raw), "csm": len(kept),
              "csm_unmatched": unmatched,
              "csm_age_excluded": len(excluded_ids)}
    return kept, excluded_ids, counts


# ---------------------------------------------------------------- 豆瓣 ----
def fetch_douban_kids_raw(http: Http, limit: int = 240) -> list[dict]:
    """豆瓣剧集 recommend tags=儿童&sort=S（高分优先）拉深。"""
    items, start = [], 0
    while len(items) < limit:
        count = min(50, limit - len(items))
        data = http.get_json(
            "https://m.douban.com/rexxar/api/v2/tv/recommend",
            params={"refresh": 0, "start": start, "count": count,
                    "selected_categories": "{}", "uncollect": "false",
                    "score_range": "0,10", "sort": "S", "tags": "儿童"},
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


def build_douban_kids_source(http: Http, tmdb: Tmdb, cache: JsonCache):
    raws = fetch_douban_kids_raw(http, 240)
    entries = douban_entries_tv(raws)
    kept = [e for e in entries
            if e.get("doubanRatingCount", 0) >= 500
            and ({"儿童", "动画", "家庭"} & set(e.get("genres") or []))]
    items, unmatched = [], 0
    for entry in kept:
        try:
            item = match_douban_entry(tmdb, cache, entry, "tv")
        except Exception as e:  # noqa: BLE001
            print(f"  ! 豆瓣少儿匹配失败 {entry['title']}: {e}",
                  file=sys.stderr)
            item = None
        if item is None or 10762 not in (item.get("_genreIds") or []):
            unmatched += 1
            continue
        items.append(item)
    items = dedupe_source(items)[:100]
    return items, {"douban_raw": len(raws), "douban_kept": len(kept),
                   "douban": len(items), "douban_unmatched": unmatched}


# ---------------------------------------------------------------- IMDb ----
IMDB_KIDS_QUERY = (
    "query { advancedTitleSearch(first: %d, "
    "sort: {sortBy: POPULARITY, sortOrder: ASC}, constraints: {"
    "titleTypeConstraint: {anyTitleTypeIds: [\"tvSeries\", \"tvMiniSeries\"]}, "
    "genreConstraint: {anyGenreIds: [\"Children\"]}}) { total edges { node { "
    "title { id titleText { text } releaseYear { year } "
    "ratingsSummary { aggregateRating voteCount } } } } } }"
)


def build_imdb_kids_source(http: Http, tmdb: Tmdb, cache: JsonCache):
    """IMDb Children 热度候选 100 -> 票数>=1000 贝叶斯重排 -> TMDB
    find 精确匹配 + genre10762 过滤，封顶 100。"""
    import build_lists
    payload = build_lists.http_post_json(
        build_lists.IMDB_GRAPHQL_URL,
        {"query": IMDB_KIDS_QUERY % 100},
        headers={"x-imdb-client-name": "imdb-web-next"})
    raw = build_lists.parse_imdb_documentary(payload)
    pool = [r for r in raw if (r.get("imdbVotes") or 0) >= 1000
            and (r.get("imdbRating") or 0) > 0]
    if len(pool) < 5:
        raise FetchError(f"IMDb 少儿候选过滤后仅 {len(pool)} 条")
    mean_c = sum(r["imdbRating"] for r in pool) / len(pool)
    for r in pool:
        v, rating = r["imdbVotes"], r["imdbRating"]
        r["_weighted"] = (v / (v + 3000)) * rating + \
            (3000 / (v + 3000)) * mean_c
    pool.sort(key=lambda r: -r["_weighted"])
    items, unmatched = [], 0
    for cand in pool:
        if len(items) >= 100:
            break
        try:
            item = find_imdb(tmdb, cache, cand["imdbId"], "tv")
        except Exception as e:  # noqa: BLE001
            print(f"  ! IMDb 少儿 find 失败 {cand['imdbId']}: {e}",
                  file=sys.stderr)
            item = None
        if item is None or item.get("mediaType") != "tv" \
                or 10762 not in (item.get("_genreIds") or []) \
                or not item.get("posterPath"):
            unmatched += 1
            continue
        item = dict(item)
        item["imdbRating"] = cand["imdbRating"]
        items.append(item)
    items = dedupe_source(items)
    return items, {"imdb_raw": len(raw), "imdb_pool": len(pool),
                   "imdb": len(items), "imdb_unmatched": unmatched}


# ---------------------------------------------------------------- TMDB ----
def build_tmdb_kids_source(tmdb: Tmdb):
    raws = tmdb.paged("discover/tv", 200, {
        "with_genres": "10762", "sort_by": "vote_average.desc",
        "vote_count.gte": 50, "include_adult": "false"})
    items = [tmdb_item(r, "tv") for r in raws if r.get("poster_path")]
    rated = [it["rating"] for it in items if it["rating"] > 0]
    mean_c = sum(rated) / len(rated) if rated else 0.0
    for it in items:  # 贝叶斯修正后为源序（小样本高分不冲榜）
        v, rating = it["voteCount"], it["rating"]
        it["_bayes"] = (v * rating + 300 * mean_c) / (v + 300) \
            if mean_c else rating
    items.sort(key=lambda it: -it["_bayes"])
    items = dedupe_source(items)[:100]
    return items, {"tmdb_raw": len(raws), "tmdb": len(items)}


# ---------------------------------------------------------------- 合并 ----
def _is_science(item: dict) -> bool:
    if 99 in (item.get("_genreIds") or []):
        return True
    text = " ".join(str(item.get(k) or "") for k in
                    ("genreTitle", "description", "_csmBlurb", "title"))
    return bool(SCIENCE_RE.search(text))


def _is_english(item: dict) -> bool:
    if str(item.get("_originalLanguage") or "").lower() == "en":
        return True
    origin = {str(c).upper() for c in (item.get("origin") or [])}
    return bool(origin & EN_ORIGIN) and "CN" not in origin


def merge_kids(sources: dict, excluded_ids: set) -> tuple[list, dict]:
    """四源 RRF + 科普/英文公式加成；CSM 年龄门外排除；未收录条目
    须 genre10762。返回 (items, stats)。"""
    records, by_key = [], {}

    def absorb(rec, src):
        kept = rec["item"]
        for field in ("doubanRating", "imdbRating", "csmAge", "posterPath",
                      "backdropPath", "description", "genreTitle",
                      "releaseDate", "origin", "ended", "lastAirDate",
                      "_csmBlurb", "_genreIds", "_originalLanguage"):
            if not kept.get(field) and src.get(field):
                kept[field] = src[field]
        if (src.get("voteCount") or 0) > (kept.get("voteCount") or 0):
            kept["voteCount"] = src["voteCount"]

    for name in ("douban", "csm", "imdb", "tmdb"):
        for idx, src in enumerate(sources.get(name) or [], 1):
            if src.get("tmdbId") in excluded_ids:
                continue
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
                for other in matched[1:]:
                    absorb(rec, other["item"])
                    for s, r in other["ranks"].items():
                        if s not in rec["ranks"] or r < rec["ranks"][s]:
                            rec["ranks"][s] = r
                    records.remove(other)
                    for k, v in list(by_key.items()):
                        if v is other:
                            by_key[k] = rec
                absorb(rec, src)
            if name not in rec["ranks"] or idx < rec["ranks"][name]:
                rec["ranks"][name] = idx
            for k in merge_keys(src):
                by_key[k] = rec

    kept_records = []
    for rec in records:
        item = rec["item"]
        if "csm" not in rec["ranks"] and \
                10762 not in (item.get("_genreIds") or []):
            continue  # 未被 CSM 收录且非儿童类型，不进合并池
        base = sum(WEIGHTS[s] / (RRF_K + r)
                   for s, r in rec["ranks"].items())
        science, english = _is_science(item), _is_english(item)
        bonus = 1 + (float(CFG["science_bonus"]) if science else 0) \
            + (float(CFG["english_bonus"]) if english else 0)
        rec["score"] = base * bonus
        rec["science"], rec["english"] = science, english
        kept_records.append(rec)
    kept_records.sort(key=lambda r: (-r["score"], -len(r["ranks"]),
                                     min(r["ranks"].values()),
                                     r["item"].get("title") or ""))
    out = []
    cap = int(CFG.get("cap") or CAP)
    for rec in kept_records[:cap]:
        item = rec["item"]
        item["rrfScore"] = round(rec["score"], 4)
        item["sourceRanks"] = dict(rec["ranks"])
        item["scienceBonus"] = bool(rec["science"])
        item["englishBonus"] = bool(rec["english"])
        out.append(item)
    stats = {"rrf_weights": dict(WEIGHTS), "rrf_k": RRF_K,
             "age_gate": AGE_GATE, "rrf_union": len(kept_records),
             "science_bonus_count": sum(1 for r in kept_records[:cap]
                                        if r["science"]),
             "english_bonus_count": sum(1 for r in kept_records[:cap]
                                        if r["english"])}
    return out, stats


def _emit(it: dict) -> dict:
    out = emit_item(it)
    for field in ("csmAge", "scienceBonus", "englishBonus"):
        if it.get(field) is not None:
            out[field] = it[field]
    return out


def build_all(out_dir: Path, log=print) -> dict:
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    http, tmdb = Http(), Tmdb(Http())
    tmdb.http = http
    report = {"ok": False, "file": "top-kids.json", "count": 0,
              "tmdb_calls": 0}
    previous = load_json(out_dir / "top-kids.json")
    # 每周更新一次：上一版未满 update_days 且条数达标则跳过重抓
    if previous and previous.get("generated_at") and \
            int(previous.get("total") or 0) >= int(CFG.get("cap") or CAP):
        try:
            from datetime import datetime, timezone
            gen = datetime.fromisoformat(
                str(previous["generated_at"]).replace("Z", "+00:00"))
            age_days = (datetime.now(timezone.utc) - gen).days
            if age_days < int(CFG.get("update_days") or UPDATE_DAYS):
                log(f"[top-kids] 上一版 {age_days} 天前，周更未到期，跳过")
                return {"ok": True, "file": "top-kids.json",
                        "count": int(previous.get("total") or 0),
                        "tmdb_calls": 0, "skipped_weekly": True}
        except Exception:
            pass
    if not tmdb.enabled:
        report["error"] = "未配置 TMDB key，跳过高分少儿管道"
        report["retained_previous"] = previous is not None
        log("[top-kids] 未配置 TMDB key，跳过（保留上一版）")
        return report
    cache = JsonCache(out_dir / ".top-kids-cache.json")
    detail_cache = JsonCache(out_dir / ".top-kids-detail-cache.json")
    sources, counts, excluded_ids = {}, {}, set()

    def run_source(name, builder):
        try:
            result = builder()
            items = result[0]
            if not items:
                raise FetchError(f"{name} 源为空")
            return result
        except Exception as e:  # noqa: BLE001
            prev = ((previous or {}).get("sources") or {}).get(name) or []
            log(f"[top-kids] {name} 源失败{'沿用上一版' if prev else ''}: {e}")
            counts[f"{name}_error"] = str(e)
            if prev:
                counts[f"{name}_stale"] = 1
                return ([dict(i) for i in prev], set(),
                        {name: len(prev)}) if name == "csm" else \
                    ([dict(i) for i in prev], {name: len(prev)})
            return ([], set(), {}) if name == "csm" else ([], {})

    try:
        sources["csm"], excluded_ids, c = run_source(
            "csm", lambda: build_csm_source(http, tmdb, cache))
        counts.update(c)
        sources["douban"], c = run_source(
            "douban", lambda: build_douban_kids_source(http, tmdb, cache))
        counts.update(c)
        sources["imdb"], c = run_source(
            "imdb", lambda: build_imdb_kids_source(http, tmdb, cache))
        counts.update(c)
        sources["tmdb"], c = run_source(
            "tmdb", lambda: build_tmdb_kids_source(tmdb))
        counts.update(c)

        all_items = [it for lst in sources.values() for it in lst]
        enrich_details(tmdb, detail_cache, all_items)
        # 英文加成需 original_language：detail 增量缓存补（仅合并池候选）
        for it in all_items:
            if it.get("_originalLanguage") or not it.get("tmdbId"):
                continue
            key = f"lang:{it['tmdbId']}"
            rec = detail_cache.get_fresh(key, ttl_days=180)
            if rec is None:
                try:
                    d = tmdb.get(f"tv/{it['tmdbId']}",
                                 {"language": "zh-CN"})
                    rec = {"lang": d.get("original_language") or "",
                           "genreIds": [g.get("id") for g in
                                        (d.get("genres") or [])]}
                except Exception:  # noqa: BLE001
                    rec = {"lang": "", "genreIds": []}
                detail_cache.put(key, rec)
            it["_originalLanguage"] = rec.get("lang") or ""
            if not it.get("_genreIds") and rec.get("genreIds"):
                it["_genreIds"] = rec["genreIds"]

        merged, stats = merge_kids(sources, excluded_ids)
        counts.update(stats)
        counts["merged"] = len(merged)
        if len(merged) < MIN_MERGED:
            report["error"] = f"合并仅 {len(merged)} 条 < {MIN_MERGED}"
            report["retained_previous"] = previous is not None
            log(f"[top-kids] 失败：{report['error']}，保留上一版")
            return report
        payload = {
            "generated_at": now_iso(), "total": len(merged),
            "counts": counts,
            "sources": {s: [_emit(i) for i in sources[s]]
                        for s in ("douban", "csm", "imdb", "tmdb")},
            "items": [_emit(i) for i in merged],
        }
        atomic_write_json(out_dir / "top-kids.json", payload)
        degraded = any(k.endswith("_error") for k in counts)
        report.update({"ok": not degraded, "degraded": degraded,
                       "count": len(merged), "counts": counts})
        log(f"[top-kids] OK merged={len(merged)} "
            f"douban={len(sources['douban'])} csm={len(sources['csm'])} "
            f"imdb={len(sources['imdb'])} tmdb={len(sources['tmdb'])} "
            f"前5: {'、'.join(i.get('title','') for i in merged[:5])}")
    finally:
        cache.save()
        detail_cache.save()
    report["tmdb_calls"] = tmdb.calls
    return report


if __name__ == "__main__":
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "data"
    sys.exit(0 if build_all(out)["ok"] else 1)
