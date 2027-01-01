#!/usr/bin/env python3
"""生成 danf-tv.json：Danf 站七类（最新动漫/最新电视剧/最新电影/热门电视剧/热门电影/高分电视剧/高分电影）电视分类数据。

结构（2027-01-01 用户精简定版）：顶层 groups 七组，电视剧与电影分开，新片来袭归最新电视剧。每组含 rows（子行标题+来源+条目，子行即原 Danf 首页
对应行，每子行 40 条）与 items（组内子行合并去重列表，条目额外带
from=来源子行名，供只认分类的客户端直接用）。
条目字段 {name, pic, remarks, year}：
  name    标题（TMDB 富集时为中文名）
  pic     海报完整 URL，TMDB 优先（image.tmdb.org 稳定无防盗链），
          豆瓣/Bangumi/IMDb 图只兜底（豆瓣图床裸 URL 418，宿主带 Referer）
  remarks 评分/集数，如 "★8.3 · 更新至10集"；新片来袭为 "2027-01-05 上线"
  year    年份字符串（查不到为空，不编造）

分组与子行（共 26 子行）：
  最新动漫（3）：最新·国漫/日漫/剧场版
  最新（7）：最新·国产剧/欧美剧/电影/日剧/韩剧/国产综艺 + 新片来袭
  热门（9）：热门·全球剧集/豆瓣剧集/TMDB剧集/电影/豆瓣电影/TMDB电影/
    国漫/Bangumi动漫/纪录片
  高分（7）：高分·TMDB剧集、IMDb Top250剧集、高分·TMDB电影、豆瓣Top250、
    IMDb Top250电影、Bangumi动漫总排行、高分·纪录片

数据源（优先复用管道产物，不重复抓榜单）：
  - 本地/线上 data/*.json 与 output/*.json：douban-hot（各频道）、
    douban-upcoming、bangumi-hot、bangumi-rank、guduo-hot、mgtv-hot、
    qq-teaser、theater-data。本地与线上（catpaw 仓 data/）都读，
    按 generated_at 取较新的一份（Actions 里本地刚生成的最鲜，
    本机本地过期时自动用线上）。
  - TMDB discover/trending/top_rated：key 从环境变量 TMDB_API_KEY 读
    （Actions Secret；v3 api_key 或 JWT Bearer 均可，可选 TMDB_BASE_URL
    反代）。无 key 时 TMDB 行用豆瓣对应频道兜底，行 source 标注 fallback。
  - 国漫/日漫拆分：有 key 走 TMDB 动画类型+出品国家筛选；无 key 直抓
    豆瓣 tv_animation 集合按 card_subtitle 地区拆（中国大陆/香港/台湾
    vs 日本），再用骨朵动漫/qq-teaser 动漫/Bangumi 热榜补齐 40。
  - 豆瓣Top250：豆瓣 movie_top250 集合直抓（与影视榜单同源）。
  - IMDb Top250 剧集/电影：解析影视榜单 yingshi-patched.js 内嵌名单
    （IMDB_TOP250_TV/MOVIES，IMDb 官方数据集加权口径）；有 key 时逐条
    TMDB find/{imdb_id} 富集中文名/海报（结果缓存
    output/.danf-tv-imdb-cache.json），无 key 时保留英文名+IMDb 评分、
    pic 为空，source 标注 no-tmdb-key。
  - 日剧/韩剧豆瓣频道不足 40 时，用豆瓣标签搜索（日剧/韩剧，sort=R
    最新）补齐；补齐条目无年份字段，year 留空。

可靠性：单子行构建失败/为空时沿用上一版 output/danf-tv.json 该子行；
七组 26 子行齐全才原子替换。仅标准库。建议在管道其它脚本之后跑
（workflow 已加一步，产物 cp 到 data/danf-tv.json）。

用法：
  TMDB_API_KEY=<redacted>
  python3 build_danf_tv.py              # 无 key 也能跑（豆瓣兜底）
  python3 build_danf_tv.py --offline    # 不拉线上 data/、不直抓豆瓣
  python3 build_danf_tv.py --strict     # 任一行 <40 条以非零退出
"""
import argparse
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

CST = timezone(timedelta(hours=8))
HERE = os.path.dirname(os.path.abspath(__file__))
ONLINE_BASE = "https://raw.githubusercontent.com/q1azq1a/catpaw/main"
TMDB_IMG = "https://image.tmdb.org/t/p/w500"
TARGET = 40

MOBILE_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
             "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
DESKTOP_UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
              "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36")

ROW_NAMES = [
    "最新·国漫", "最新·日漫", "最新·国产剧", "最新·欧美剧", "最新·电影",
    "最新·剧场版", "最新·日剧", "最新·韩剧", "最新·国产综艺",
    "热门·全球剧集", "热门·豆瓣剧集", "热门·TMDB剧集", "热门·电影",
    "热门·豆瓣电影", "热门·TMDB电影", "热门·国漫", "热门·Bangumi动漫",
    "热门·纪录片", "高分·TMDB剧集", "IMDb Top250剧集", "高分·TMDB电影",
    "豆瓣Top250", "IMDb Top250电影", "Bangumi动漫总排行", "高分·纪录片",
    "新片来袭",
]

# 四类分组（最新动漫独立组，新片来袭归最新）；子行顺序即组内顺序
GROUPS = [
    ("最新动漫", ["最新·国漫", "最新·日漫", "最新·剧场版"]),
    ("最新电视剧", ["最新·国产剧", "最新·欧美剧",
              "最新·日剧", "最新·韩剧", "最新·国产综艺", "新片来袭"]),
    ("最新电影", ["最新·电影"]),
    ("热门电视剧", ["热门·全球剧集", "热门·豆瓣剧集", "热门·TMDB剧集",
              "热门·国漫", "热门·Bangumi动漫", "热门·纪录片"]),
    ("热门电影", ["热门·电影", "热门·豆瓣电影", "热门·TMDB电影"]),
    ("高分电视剧", ["IMDb Top250剧集"]),
    ("高分电影", ["高分·TMDB电影", "豆瓣Top250"]),
]


def group_rows(rows):
    """26 子行 -> 7 组；每组 rows 保子行，items 为组内合并去重（带 from）。"""
    by_name = {r["name"]: r for r in rows}
    groups = []
    for gname, names in GROUPS:
        grows = [by_name[n] for n in names]
        seen, merged = set(), []
        for r in grows:
            for item in r["items"]:
                k = dedupe_key(item)
                if k in seen:
                    continue
                seen.add(k)
                merged.append({**item, "from": r["name"]})
        groups.append({"name": gname, "rows": grows, "items": merged})
    return groups


def now_iso():
    return datetime.now(CST).isoformat(timespec="seconds")


def today_cst():
    return datetime.now(CST).date()


class Http:
    def __init__(self, delay=0.6):
        self.delay = delay
        self.last = 0.0

    def _throttle(self):
        wait = self.delay - (time.time() - self.last)
        if wait > 0:
            time.sleep(wait)
        self.last = time.time()

    def get(self, url, params=None, headers=None, retries=3, timeout=25):
        if params:
            url = url + "?" + urllib.parse.urlencode(params)
        last_err = None
        for attempt in range(retries):
            self._throttle()
            req = urllib.request.Request(url, headers=headers or {})
            try:
                with urllib.request.urlopen(req, timeout=timeout) as resp:
                    return resp.read().decode("utf-8", "replace")
            except Exception as e:  # noqa: BLE001 - 退避重试后上抛
                last_err = e
                time.sleep(1.5 * (attempt + 1))
        raise last_err

    def get_json(self, url, **kw):
        return json.loads(self.get(url, **kw))


# ---------- 管道产物加载（本地/线上取较新） ----------

# 文件名 -> 本地候选相对路径（data-pipeline 目录下）
PIPELINE_FILES = {
    "douban-hot.json": ["output/douban-hot.json", "data/douban-hot.json"],
    "douban-upcoming.json": ["output/douban-upcoming.json", "data/douban-upcoming.json"],
    "bangumi-hot.json": ["data/bangumi-hot.json"],
    "bangumi-rank.json": ["data/bangumi-rank.json"],
    "guduo-hot.json": ["data/guduo-hot.json"],
    "mgtv-hot.json": ["data/mgtv-hot.json"],
    "qq-teaser.json": ["data/qq-teaser.json"],
    "theater-data.json": ["data/theater-data.json"],
}


def load_pipeline(http, online=True):
    """返回 ({文件名: 数据}, {文件名: 来源说明})。"""
    data, meta = {}, {}
    for fname, rels in PIPELINE_FILES.items():
        best, best_origin, best_ts = None, "", ""
        for rel in rels:
            path = os.path.join(HERE, rel)
            try:
                with open(path, encoding="utf-8") as f:
                    payload = json.load(f)
            except Exception:
                continue
            ts = str(payload.get("generated_at") or "")
            if best is None or ts > best_ts:
                best, best_origin, best_ts = payload, f"local:{rel}", ts
        if online:
            try:
                payload = http.get_json(
                    f"{ONLINE_BASE}/data/{fname}",
                    headers={"User-Agent": DESKTOP_UA}, retries=2)
                ts = str(payload.get("generated_at") or "")
                if best is None or ts > best_ts:
                    best, best_origin, best_ts = payload, "online:data/", ts
            except Exception as e:
                print(f"  ! 线上 {fname} 拉取失败（用本地）: {e}", file=sys.stderr)
        if best is not None:
            data[fname] = best
            meta[fname] = f"{best_origin}@{best_ts or '?'}"
        else:
            meta[fname] = "missing"
    return data, meta


# ---------- 条目规范化 ----------

def pic_url(raw):
    pic = str(raw or "").strip()
    if not pic:
        return ""
    if pic.startswith("http://") or pic.startswith("https://"):
        return pic
    if pic.startswith("/"):
        return TMDB_IMG + pic
    return pic


def year_of(raw):
    m = re.search(r"(19|20)\d{2}", str(raw or ""))
    return m.group(0) if m else ""


def remarks_of(rating, episode_text="", extra=""):
    parts = []
    try:
        r = float(rating or 0)
    except (TypeError, ValueError):
        r = 0
    if r > 0:
        parts.append(f"★{r:.1f}")
    ep = str(episode_text or "").strip()
    if ep:
        parts.append(ep)
    if extra:
        parts.append(extra)
    return " · ".join(parts)


def norm_item(item, rating_key=None):
    """管道条目 -> {name,pic,remarks,year}；无标题返回 None。"""
    name = str(item.get("title") or item.get("name") or "").strip()
    if not name:
        return None
    rating = item.get(rating_key) if rating_key else None
    if not rating:
        rating = item.get("rating") or item.get("doubanRating") or item.get("bgmRating")
    return {
        "name": name,
        "pic": pic_url(item.get("posterPath") or item.get("sourceCover")
                       or item.get("pic") or item.get("cover")),
        "remarks": remarks_of(rating, item.get("episodeText")),
        "year": year_of(item.get("releaseDate") or item.get("year")),
        "_tmdb": item.get("tmdbId") or item.get("id") or 0,
    }


def dedupe_key(entry):
    return re.sub(r"[\s·:：\-—_《》「」『』()（）\[\]]+", "", entry["name"]).lower()


def take(entries, limit=TARGET):
    """去重（标题归一 + tmdbId）后取前 limit 条，去掉内部字段。"""
    seen, seen_tmdb, out = set(), set(), []
    for e in entries:
        if not e:
            continue
        k = dedupe_key(e)
        tmdb = e.get("_tmdb") or 0
        if k in seen or (tmdb and tmdb in seen_tmdb):
            continue
        seen.add(k)
        if tmdb:
            seen_tmdb.add(tmdb)
        out.append({**{kk: e[kk] for kk in ("name", "pic", "remarks", "year")},
                    "_tmdb": tmdb})
        if len(out) >= limit:
            break
    return out


def norm_list(items, rating_key=None):
    return [norm_item(i, rating_key) for i in (items or []) if isinstance(i, dict)]


# ---------- TMDB ----------

class Tmdb:
    def __init__(self, http):
        self.http = http
        self.key = os.environ.get("TMDB_API_KEY", "").strip()
        self.base = os.environ.get("TMDB_BASE_URL", "https://api.themoviedb.org/3").rstrip("/")

    @property
    def enabled(self):
        return bool(self.key)

    def get(self, path, params=None):
        params = dict(params or {})
        headers = {"User-Agent": DESKTOP_UA, "Accept": "application/json"}
        if self.key.count(".") == 2:  # JWT 形态按 Bearer 用（同 fetch_douban 口径）
            headers["Authorization"] = f"Bearer {self.key}"
        else:
            params["api_key"] = self.key
        return self.http.get_json(f"{self.base}/{path}", params=params, headers=headers)

    def list_rows(self, path, params=None, media_type="tv"):
        """discover/trending/top_rated 分页凑 40（过滤无海报/无名）。"""
        entries, page = [], 1
        while len(entries) < TARGET and page <= 4:
            data = self.get(path, {**(params or {}), "language": "zh-CN", "page": page})
            results = data.get("results") or []
            if not results:
                break
            for r in results:
                name = str(r.get("name") or r.get("title") or "").strip()
                if not name or not r.get("poster_path"):
                    continue
                entries.append({
                    "name": name,
                    "pic": pic_url(r.get("poster_path")),
                    "remarks": remarks_of(r.get("vote_average")),
                    "year": year_of(r.get("first_air_date") or r.get("release_date")),
                    "_tmdb": r.get("id") or 0,
                })
            page += 1
        return take(entries)

    def discover(self, media_type, sort_by, extra=None):
        params = {"sort_by": sort_by, "include_adult": "false",
                  "include_video": "false"}
        # 与平台补丁全球影剧类别同口径：时间/热度排序票数>=10，高分>=200
        params["vote_count.gte"] = 200 if sort_by == "vote_average.desc" else 10
        params.update(extra or {})
        return self.list_rows(f"discover/{media_type}", params, media_type)


# ---------- 豆瓣直抓（tv_animation 地区拆分 / movie_top250 / 标签搜索补齐） ----------

def douban_collection(http, collection, limit):
    items, start = [], 0
    while len(items) < limit:
        count = min(50, limit - len(items))
        data = http.get_json(
            f"https://m.douban.com/rexxar/api/v2/subject_collection/{collection}/items",
            params={"start": start, "count": count, "items_only": 1},
            headers={"User-Agent": MOBILE_UA, "Referer": "https://m.douban.com/"})
        batch = data.get("subject_collection_items") or []
        if not batch:
            break
        items.extend(batch)
        start += len(batch)
        if start >= int(data.get("total") or 0):
            break
    return items[:limit]


def parse_card_subtitle(s):
    """'2026 / 中国大陆 / 剧情 动画 / 导演 / 主演' -> (year, region, genres)。"""
    parts = [p.strip() for p in str(s or "").split("/")]
    year = year_of(parts[0]) if parts else ""
    region = parts[1] if len(parts) > 1 else ""
    genres = parts[2].split() if len(parts) > 2 else []
    return year, region, genres


def douban_raw_norm(raw):
    title = str(raw.get("title") or "").strip()
    if not title:
        return None
    year, region, _ = parse_card_subtitle(raw.get("card_subtitle") or raw.get("info"))
    pic = raw.get("pic") or {}
    cover = raw.get("cover") or {}
    rating = raw.get("rating")
    rating = float(rating.get("value") or 0) if isinstance(rating, dict) else 0
    ep = ""
    info = raw.get("episodes_info")
    if isinstance(info, str):
        ep = info.strip()
    return {"name": title,
            "pic": pic_url(pic.get("large") or pic.get("normal") or cover.get("url")),
            "remarks": remarks_of(rating, ep),
            "year": year or year_of(raw.get("year")),
            "_region": region, "_tmdb": 0}


def douban_tag_search(http, tag, limit=40):
    """豆瓣标签搜索 sort=R（最新）补齐；条目无年份，year 留空。"""
    out, start = [], 0
    while len(out) < limit and start < 60:
        data = http.get_json(
            "https://movie.douban.com/j/new_search_subjects",
            params={"sort": "R", "range": "0,10", "tags": tag, "start": start},
            headers={"User-Agent": DESKTOP_UA, "Referer": "https://movie.douban.com/explore"})
        rows = data.get("data") or []
        if not rows:
            break
        for r in rows:
            title = str(r.get("title") or "").strip()
            if not title:
                continue
            try:
                rating = float(r.get("rate") or 0)
            except ValueError:
                rating = 0
            out.append({"name": title, "pic": pic_url(r.get("cover")),
                        "remarks": remarks_of(rating), "year": "", "_tmdb": 0})
        start += len(rows)
    return out


# ---------- IMDb 内嵌名单（影视榜单 yingshi-patched.js） ----------

IMDB_RE = re.compile(
    r'\["(tt\d+)",\s*([\d.]+),\s*"(\d{4})",\s*"((?:[^"\\]|\\.)*)"')


def load_imdb_embedded(http, online=True):
    """返回 (movies, tv)，每条 (imdb_id, rating, year, en_title)。"""
    candidates = [
        os.path.join(HERE, "..", "yingshi-patched.js"),
        os.path.join(HERE, "..", "push-stage-final", "yingshi-patched.js"),
        os.path.join(HERE, "..", "push-stage", "yingshi-patched.js"),
    ]
    text = ""
    for path in candidates:
        try:
            with open(path, encoding="utf-8") as f:
                text = f.read()
            if "IMDB_TOP250_MOVIES" in text:
                break
            text = ""
        except Exception:
            continue
    if not text and online:
        try:
            text = http.get(f"{ONLINE_BASE}/yingshi-patched.js",
                            headers={"User-Agent": DESKTOP_UA}, retries=2)
        except Exception as e:
            print(f"  ! 线上 yingshi-patched.js 拉取失败: {e}", file=sys.stderr)
    out = {}
    for key, marker in (("movies", "IMDB_TOP250_MOVIES"), ("tv", "IMDB_TOP250_TV")):
        seg = text.split(marker, 1)[1] if marker in text else ""
        seg = seg.split("];", 1)[0]
        out[key] = [(m.group(1), float(m.group(2)), m.group(3),
                     m.group(4).replace('\\"', '"'))
                    for m in IMDB_RE.finditer(seg)]
    return out["movies"], out["tv"]


# 复用荐豆瓣 Imdb250 现成中文名/海报（jar内嵌，Wikidata+TVmaze）
IMDB_TV_CN = {'tt0903747': ['绝命毒师', 'https://static.tvmaze.com/uploads/images/original_untouched/501/1253519.jpg'], 'tt0185906': ['兄弟连', 'https://static.tvmaze.com/uploads/images/original_untouched/80/201679.jpg'], 'tt0795176': ['地球脉动', 'https://static.tvmaze.com/uploads/images/original_untouched/6/15320.jpg'], 'tt5491994': ['地球脉动2', 'https://static.tvmaze.com/uploads/images/original_untouched/87/219457.jpg'], 'tt7366338': ['切尔诺贝利', 'https://static.tvmaze.com/uploads/images/original_untouched/193/482599.jpg'], 'tt0417299': ['降世神通：最后的气宗', 'https://static.tvmaze.com/uploads/images/original_untouched/79/199224.jpg'], 'tt0306414': ['火线', 'https://static.tvmaze.com/uploads/images/original_untouched/504/1260189.jpg'], 'tt0944947': ['权力的游戏', 'https://static.tvmaze.com/uploads/images/original_untouched/498/1245274.jpg'], 'tt0141842': ['黑道家族', 'https://static.tvmaze.com/uploads/images/original_untouched/4/11341.jpg'], 'tt12392504': ['Scam 1992: The Harshad Mehta Story', 'https://static.tvmaze.com/uploads/images/original_untouched/521/1304758.jpg'], 'tt2395695': ['宇宙：时空之旅', 'https://static.tvmaze.com/uploads/images/original_untouched/402/1006408.jpg'], 'tt6769208': ['蓝色星球2', 'https://static.tvmaze.com/uploads/images/original_untouched/133/332926.jpg'], 'tt0081846': ['宇宙：个人游记', ''], 'tt2560140': ['进击的巨人', 'https://static.tvmaze.com/uploads/images/original_untouched/632/1582290.jpg'], 'tt30263074': ['Sapne Vs Everyone', 'https://static.tvmaze.com/uploads/images/original_untouched/623/1558934.jpg'], 'tt14392248': ['Aspirants', 'https://static.tvmaze.com/uploads/images/original_untouched/632/1582225.jpg'], 'tt1355642': ['钢之炼金术师FA', 'https://static.tvmaze.com/uploads/images/original_untouched/485/1214095.jpg'], 'tt9253866': ['我们的星球', 'https://static.tvmaze.com/uploads/images/original_untouched/606/1516540.jpg'], 'tt7678620': ['布鲁伊', 'https://static.tvmaze.com/uploads/images/original_untouched/512/1281879.jpg'], 'tt38268282': ['JoJo的奇妙冒险 飙马野郎', 'https://static.tvmaze.com/uploads/images/original_untouched/617/1544931.jpg'], 'tt1475582': ['神探夏洛克', 'https://static.tvmaze.com/uploads/images/original_untouched/171/428042.jpg'], 'tt3032476': ['风骚律师', 'https://static.tvmaze.com/uploads/images/original_untouched/501/1253515.jpg'], 'tt0386676': ['办公室', 'https://static.tvmaze.com/uploads/images/original_untouched/481/1204342.jpg'], 'tt2861424': ['瑞克和莫蒂', 'https://static.tvmaze.com/uploads/images/original_untouched/626/1566363.jpg'], 'tt11126994': ['英雄联盟：双城之战', 'https://static.tvmaze.com/uploads/images/original_untouched/536/1340287.jpg'], 'tt0388629': ['海贼王', 'https://static.tvmaze.com/uploads/images/original_untouched/504/1262497.jpg'], 'tt5622316': ['The Chosen', 'https://static.tvmaze.com/uploads/images/original_untouched/646/1615872.jpg'], 'tt2098220': ['全职猎人', 'https://static.tvmaze.com/uploads/images/original_untouched/223/559165.jpg'], 'tt8420184': ['最后一舞', 'https://static.tvmaze.com/uploads/images/original_untouched/252/632118.jpg'], 'tt0071075': ['战争的世界', 'https://static.tvmaze.com/uploads/images/original_untouched/17/43921.jpg'], 'tt33043892': ['嗜血法医：复活', 'https://static.tvmaze.com/uploads/images/original_untouched/649/1623432.jpg'], 'tt0103359': ['蝙蝠侠动画系列', 'https://static.tvmaze.com/uploads/images/original_untouched/80/202273.jpg'], 'tt12004706': ['Panchayat', 'https://static.tvmaze.com/uploads/images/original_untouched/517/1293627.jpg'], 'tt14986406': ['死神 千年血战篇', 'https://static.tvmaze.com/uploads/images/original_untouched/630/1575962.jpg'], 'tt0052520': ['阴阳魔界', 'https://static.tvmaze.com/uploads/images/original_untouched/398/996733.jpg'], 'tt1533395': ['生命', 'https://static.tvmaze.com/uploads/images/original_untouched/7/18380.jpg'], 'tt1831164': ['Leyla and Mecnun', 'https://static.tvmaze.com/uploads/images/original_untouched/383/959368.jpg'], 'tt9432978': ['Kota Factory', 'https://static.tvmaze.com/uploads/images/original_untouched/521/1304802.jpg'], 'tt10541088': ['克拉克森的农场', 'https://static.tvmaze.com/uploads/images/original_untouched/628/1571785.jpg'], 'tt4742876': ['TVF Pitchers', 'https://static.tvmaze.com/uploads/images/original_untouched/27/67766.jpg']}


def imdb_row(embedded, tmdb, cache, media_type):
    """内嵌名单前 40；有 key 时 TMDB find 富集中文名/海报（带缓存）。"""
    entries = []
    for imdb_id, rating, year, en_title in embedded[:TARGET]:
        name, pic, yr = en_title, "", year
        if media_type == "tv" and imdb_id in IMDB_TV_CN:
            name, pic = IMDB_TV_CN[imdb_id][0], IMDB_TV_CN[imdb_id][1]
        if tmdb.enabled:
            hit = cache.get(imdb_id)
            if hit is None:
                hit = {}
                try:
                    data = tmdb.get(f"find/{imdb_id}",
                                    {"external_source": "imdb_id", "language": "zh-CN"})
                    results = (data.get("tv_results") if media_type == "tv"
                               else data.get("movie_results")) or []
                    if results:
                        r = results[0]
                        hit = {"name": r.get("name") or r.get("title") or "",
                               "pic": pic_url(r.get("poster_path")),
                               "year": year_of(r.get("first_air_date")
                                               or r.get("release_date"))}
                except Exception as e:
                    print(f"  ! TMDB find {imdb_id} 失败: {e}", file=sys.stderr)
                cache[imdb_id] = hit
            if hit.get("name"):
                name, pic, yr = hit["name"], hit.get("pic", ""), hit.get("year") or year
        if not pic:
            # 无 TMDB key/未匹配时用 IMDb suggestion 接口补海报（免 key），避免整行无图
            hit = cache.get(imdb_id) or {}
            if not hit.get("pic"):
                try:
                    data = tmdb.http.get_json(
                        f"https://v3.sg.media-imdb.com/suggestion/x/{imdb_id}.json",
                        headers={"User-Agent": DESKTOP_UA}, retries=2)
                    for d in data.get("d") or []:
                        if d.get("id") == imdb_id and (d.get("i") or {}).get("imageUrl"):
                            hit = {**hit, "pic": d["i"]["imageUrl"]}
                            break
                    cache[imdb_id] = hit
                except Exception as e:
                    print(f"  ! IMDb suggestion {imdb_id} 失败: {e}", file=sys.stderr)
            pic = hit.get("pic", "")
        entries.append({"name": name, "pic": pic,
                        "remarks": remarks_of(rating), "year": yr, "_tmdb": 0})
    return take(entries)


# ---------- 行构建 ----------

def build_rows(http, tmdb, pipe, online=True):
    douban = pipe.get("douban-hot.json") or {}
    upcoming = pipe.get("douban-upcoming.json") or {}
    bangumi_hot = (pipe.get("bangumi-hot.json") or {}).get("hot_anime") or []
    bangumi_rank = (pipe.get("bangumi-rank.json") or {}).get("hot_anime") or []
    guduo = (pipe.get("guduo-hot.json") or {}).get("categories") or {}
    mgtv = pipe.get("mgtv-hot.json") or {}
    qq = (pipe.get("qq-teaser.json") or {}).get("channels") or {}
    theater = pipe.get("theater-data.json") or {}
    today = today_cst().isoformat()

    def ch(name):
        return norm_list(douban.get(name))

    def by_date_desc(items):
        return sorted(items or [], key=lambda i: str(i.get("releaseDate") or ""),
                      reverse=True)

    def not_future(items):
        return [i for i in (items or [])
                if str(i.get("releaseDate") or "")[:10] <= today]

    def pic_first(items):
        # qq-teaser 部分条目无海报（未 TMDB 匹配）：补齐时有海报的排前面
        return sorted(items or [],
                      key=lambda i: 0 if (i.get("posterPath")
                                          or i.get("sourceCover")) else 1)

    # 纪录片池：豆瓣各频道+mgtv 中类型含纪录的条目（tv_documentary 优先序）
    doc_pool_raw, doc_seen = [], set()
    for src in ([douban.get("tv_documentary")] +
                [v for k, v in douban.items() if isinstance(v, list)] +
                [mgtv.get("show"), mgtv.get("tv")]):
        for i in src or []:
            if "纪录" in str(i.get("genreTitle") or "") and i.get("title") \
                    and i["title"] not in doc_seen:
                doc_seen.add(i["title"])
                doc_pool_raw.append(i)

    # 豆瓣 tv_animation 地区拆分（无 key 时国漫/日漫兜底；直抓失败用管道频道不分地区）
    anim_cn, anim_jp, anim_src = [], [], ""
    if online:
        try:
            raw_anim = [douban_raw_norm(r)
                        for r in douban_collection(http, "tv_animation", 50)]
            raw_anim = [r for r in raw_anim if r]
            anim_cn = [r for r in raw_anim
                       if any(k in r["_region"] for k in ("中国", "香港", "台湾"))]
            anim_jp = [r for r in raw_anim if "日本" in r["_region"]]
            anim_src = "douban:tv_animation按地区拆"
        except Exception as e:
            print(f"  ! 豆瓣 tv_animation 直抓失败: {e}", file=sys.stderr)
    if not anim_cn and not anim_jp:
        anim_src = "douban-hot.tv_animation(未分地区)"

    theater_aired = []
    for k, v in theater.items():
        if isinstance(v, dict):
            theater_aired.extend(v.get("aired") or [])

    rows = {}

    def put(name, items, source):
        rows[name] = {"name": name, "source": source, "items": items}

    def tmdb_or(name, tmdb_fn, tmdb_source, fallback_entries, fallback_source):
        if tmdb.enabled:
            try:
                items = tmdb_fn()
                if len(items) >= 20:
                    put(name, items, tmdb_source)
                    return
                print(f"  ! {name} TMDB 仅 {len(items)} 条，改用兜底", file=sys.stderr)
            except Exception as e:
                print(f"  ! {name} TMDB 失败，改用兜底: {e}", file=sys.stderr)
        put(name, take(fallback_entries), f"fallback:{fallback_source}")

    no_anim_show = {"without_genres": "16,10764,10767,99"}
    date_tv = {"first_air_date.lte": today}
    date_movie = {"primary_release_date.lte": today}

    # ---- 最新 ----
    tmdb_or("最新·国漫",
            lambda: tmdb.discover("tv", "first_air_date.desc",
                                  {"with_genres": "16",
                                   "with_origin_country": "CN|HK|TW", **date_tv}),
            "tmdb:discover/tv 动画+CN/HK/TW+首播日降序",
            anim_cn + norm_list(guduo.get("动漫")) +
            norm_list(pic_first(by_date_desc(not_future(qq.get("anime"))))),
            f"{anim_src}+guduo.动漫+qq-teaser.anime")
    tmdb_or("最新·日漫",
            lambda: tmdb.discover("tv", "first_air_date.desc",
                                  {"with_genres": "16",
                                   "with_origin_country": "JP", **date_tv}),
            "tmdb:discover/tv 动画+JP+首播日降序",
            anim_jp + norm_list(by_date_desc(not_future(bangumi_hot))),
            f"{anim_src}+bangumi-hot按首播日降序")
    tmdb_or("最新·国产剧",
            lambda: tmdb.discover("tv", "first_air_date.desc",
                                  {"with_origin_country": "CN",
                                   **no_anim_show, **date_tv}),
            "tmdb:discover/tv CN+首播日降序",
            ch("tv_domestic") + norm_list(guduo.get("剧集")) +
            norm_list(mgtv.get("tv")) + norm_list(theater_aired),
            "douban-hot.tv_domestic+guduo.剧集+mgtv.tv+theater")
    tmdb_or("最新·欧美剧",
            lambda: tmdb.discover("tv", "first_air_date.desc",
                                  {"with_origin_country": "US|GB|DE|FR|ES|IT|CA|AU",
                                   **no_anim_show, **date_tv}),
            "tmdb:discover/tv 欧美+首播日降序",
            ch("tv_american"),
            "douban-hot.tv_american")
    tmdb_or("最新·电影",
            lambda: tmdb.discover("movie", "primary_release_date.desc", date_movie),
            "tmdb:discover/movie 上映日降序",
            ch("movie_showing") + ch("movie") + norm_list(qq.get("movie")),
            "douban-hot.movie_showing+movie+qq-teaser.movie")
    # 剧场版兜底：Bangumi 榜单中的电影条目 + 豆瓣电影频道动画类，按日期降序
    theater_movies = [i for i in bangumi_rank + bangumi_hot
                      if i.get("mediaType") == "movie"]
    douban_anim_movies = [i for c in ("movie_showing", "movie")
                          for i in (douban.get(c) or [])
                          if "动画" in str(i.get("genreTitle") or "")]
    tmdb_or("最新·剧场版",
            lambda: tmdb.discover("movie", "primary_release_date.desc",
                                  {"with_genres": "16",
                                   "with_origin_country": "JP", **date_movie}),
            "tmdb:discover/movie 动画+JP+上映日降序",
            norm_list(by_date_desc(not_future(theater_movies + douban_anim_movies))),
            "bangumi-rank/hot电影条目+douban电影动画类按日期降序")
    for row_name, origin, channel, tag in (
            ("最新·日剧", "JP", "tv_japanese", "日剧"),
            ("最新·韩剧", "KR", "tv_korean", "韩剧")):
        fallback = ch(channel)
        fb_src = f"douban-hot.{channel}"
        if not tmdb.enabled and online and len(take(fallback)) < TARGET:
            try:
                fallback = fallback + douban_tag_search(http, tag)
                fb_src += f"+douban标签搜索[{tag}]补齐"
            except Exception as e:
                print(f"  ! 豆瓣标签搜索 {tag} 失败: {e}", file=sys.stderr)
        tmdb_or(row_name,
                lambda o=origin: tmdb.discover(
                    "tv", "first_air_date.desc",
                    {"with_origin_country": o, **no_anim_show, **date_tv}),
                f"tmdb:discover/tv {origin}+首播日降序",
                fallback, fb_src)
    tmdb_or("最新·国产综艺",
            lambda: tmdb.discover("tv", "first_air_date.desc",
                                  {"with_origin_country": "CN",
                                   "with_genres": "10764|10767", **date_tv}),
            "tmdb:discover/tv CN综艺+首播日降序",
            ch("show_domestic") + norm_list(guduo.get("综艺")) +
            norm_list(mgtv.get("show")) + norm_list(pic_first(qq.get("variety"))),
            "douban-hot.show_domestic+guduo.综艺+mgtv.show+qq-teaser.variety")

    # ---- 热门 ----
    tmdb_or("热门·全球剧集",
            lambda: tmdb.list_rows("trending/tv/week"),
            "tmdb:trending/tv/week",
            ch("tv"), "douban-hot.tv")
    put("热门·豆瓣剧集",
        take(ch("tv") + norm_list(guduo.get("剧集"))),
        "douban-hot.tv+guduo.剧集")
    tmdb_or("热门·TMDB剧集",
            lambda: tmdb.discover("tv", "popularity.desc"),
            "tmdb:discover/tv 热度降序",
            ch("tv"), "douban-hot.tv")
    tmdb_or("热门·电影",
            lambda: tmdb.list_rows("trending/movie/week", media_type="movie"),
            "tmdb:trending/movie/week",
            ch("movie_showing") + ch("movie"),
            "douban-hot.movie_showing+movie")
    put("热门·豆瓣电影",
        take(ch("movie_showing") + ch("movie")),
        "douban-hot.movie_showing+movie")
    tmdb_or("热门·TMDB电影",
            lambda: tmdb.discover("movie", "popularity.desc"),
            "tmdb:discover/movie 热度降序",
            ch("movie") + ch("movie_showing"),
            "douban-hot.movie+movie_showing")
    tmdb_or("热门·国漫",
            lambda: tmdb.discover("tv", "popularity.desc",
                                  {"with_genres": "16",
                                   "with_origin_country": "CN|HK|TW"}),
            "tmdb:discover/tv 动画+CN/HK/TW+热度降序",
            norm_list(guduo.get("动漫")) + anim_cn +
            norm_list(pic_first(qq.get("anime"))),
            f"guduo.动漫+{anim_src}+qq-teaser.anime")
    put("热门·Bangumi动漫", take(norm_list(bangumi_hot)), "bangumi-hot.hot_anime")
    tmdb_or("热门·纪录片",
            lambda: tmdb.discover("tv", "popularity.desc", {"with_genres": "99"}),
            "tmdb:discover/tv 纪录片+热度降序",
            norm_list(doc_pool_raw),
            "douban纪录片池(tv_documentary优先)")

    # ---- 高分 / 榜单 ----
    def by_rating(items):
        return sorted(items or [],
                      key=lambda i: float(i.get("doubanRating") or i.get("rating") or 0),
                      reverse=True)

    tmdb_or("高分·TMDB剧集",
            lambda: tmdb.list_rows("tv/top_rated"),
            "tmdb:tv/top_rated",
            norm_list(by_rating(douban.get("tv"))),
            "douban-hot.tv按评分降序")
    tmdb_or("高分·TMDB电影",
            lambda: tmdb.list_rows("movie/top_rated", media_type="movie"),
            "tmdb:movie/top_rated",
            [], "无TMDB key不造榜，等Actions top_rated原序")

    # 豆瓣Top250 直抓（与影视榜单同源集合）
    top250_items, top250_src = [], "douban:movie_top250"
    if online:
        try:
            top250_items = take([douban_raw_norm(r) for r in
                                 douban_collection(http, "movie_top250", TARGET)])
        except Exception as e:
            print(f"  ! 豆瓣 movie_top250 直抓失败: {e}", file=sys.stderr)
    put("豆瓣Top250", top250_items, top250_src)

    # IMDb Top250（影视榜单内嵌名单 + TMDB find 富集）
    movies_emb, tv_emb = load_imdb_embedded(http, online=online)
    cache_path = os.path.join(HERE, "output", ".danf-tv-imdb-cache.json")
    cache = {}
    try:
        with open(cache_path, encoding="utf-8") as f:
            cache = json.load(f)
    except Exception:
        pass
    imdb_src = ("imdb-embedded(yingshi)+tmdb-find" if tmdb.enabled
                else "imdb-embedded(yingshi,no-tmdb-key:英文名无海报)")
    put("IMDb Top250剧集", imdb_row(tv_emb, tmdb, cache, "tv"), imdb_src)
    put("IMDb Top250电影", imdb_row(movies_emb, tmdb, cache, "movie"), imdb_src)
    if True:
        os.makedirs(os.path.dirname(cache_path), exist_ok=True)
        with open(cache_path, "w", encoding="utf-8") as f:
            json.dump(cache, f, ensure_ascii=False)

    put("Bangumi动漫总排行", take(norm_list(bangumi_rank)), "bangumi-rank.hot_anime")
    tmdb_or("高分·纪录片",
            lambda: tmdb.discover("tv", "vote_average.desc", {"with_genres": "99"}),
            "tmdb:discover/tv 纪录片+评分降序(票数>=200)",
            norm_list(by_rating(doc_pool_raw)),
            "douban纪录片池按评分降序")

    # ---- 新片来袭 ----
    up_entries = []
    for i in upcoming.get("items") or []:
        e = norm_item(i)
        if not e:
            continue
        date = str(i.get("releaseDate") or "")[:10]
        rating = i.get("rating") or i.get("doubanRating")
        e["remarks"] = remarks_of(rating, "", f"{date} 上线" if len(date) == 10 else "")
        up_entries.append(e)
    put("新片来袭", take(up_entries), "douban-upcoming.items")

    return [rows[name] for name in ROW_NAMES]


# ---------- 海报 TMDB 优先富集 ----------
# norm_item 已优先 posterPath；落到豆瓣/Bangumi/IMDb 图的是 TMDB 未匹配条目。
# 富集两层：①已有匹配图（管道产物+本轮各行+上一版 danf-tv，按片名归一，
# 上一版即跨轮缓存，Actions 无持久缓存也逐轮累积）；②有 key 时 TMDB
# search 按片名（去季后缀）+年份匹配。匹配不上保留原图兜底，不编造。

MOVIE_ROWS = {"最新·电影", "最新·剧场版", "热门·电影", "热门·豆瓣电影",
              "热门·TMDB电影", "高分·TMDB电影", "豆瓣Top250", "IMDb Top250电影"}

SEASON_RE = re.compile(
    r"\s*(第[一二三四五六七八九十\d]+季|Season\s*\d+|S\d+|Part\s*\d+|第[一二三四五六七八九十\d]+部分)\s*$",
    re.I)


def title_key(name):
    return dedupe_key({"name": SEASON_RE.sub("", str(name or "")).strip()})


def is_tmdb_pic(pic):
    return "image.tmdb.org" in str(pic or "")


def collect_tmdb_pics(obj, out):
    """递归收集 {片名归一: TMDB海报}，同名不同图只留先出现的。"""
    if isinstance(obj, dict):
        name = str(obj.get("title") or obj.get("name") or "").strip()
        pic = pic_url(obj.get("posterPath") or obj.get("poster_path")
                      or obj.get("pic"))
        if name and is_tmdb_pic(pic):
            out.setdefault(title_key(name), pic)
            out.setdefault(dedupe_key({"name": name}), pic)
        for v in obj.values():
            collect_tmdb_pics(v, out)
    elif isinstance(obj, list):
        for v in obj:
            collect_tmdb_pics(v, out)


def tmdb_search_poster(tmdb, name, year, media_type):
    query = SEASON_RE.sub("", name).strip() or name
    params = {"query": query, "language": "zh-CN", "include_adult": "false"}
    if year:
        params["first_air_date_year" if media_type == "tv" else "year"] = year
    data = tmdb.get(f"search/{media_type}", params)
    want = title_key(name)
    for r in data.get("results") or []:
        rname = str(r.get("name") or r.get("title") or "")
        rorig = str(r.get("original_name") or r.get("original_title") or "")
        if not r.get("poster_path"):
            continue
        if title_key(rname) == want or title_key(rorig) == want:
            return (pic_url(r["poster_path"]),
                    float(r.get("vote_average") or 0), r.get("id") or 0)
    return ("", 0, 0)


def imdb_search_poster(http, name, year):
    """IMDb suggestion 按片名补图（免 key，Amazon CDN 稳定）。

    匹配护栏：片名精确命中，或只有一个候选，或年份对上；对不上宁可
    留豆瓣图，不拿错海报。"""
    query = SEASON_RE.sub("", name).strip() or name
    data = http.get_json(
        "https://v3.sg.media-imdb.com/suggestion/x/"
        + urllib.parse.quote(query) + ".json",
        headers={"User-Agent": DESKTOP_UA}, retries=2)
    cands = [d for d in data.get("d") or []
             if (d.get("i") or {}).get("imageUrl")]
    if not cands:
        return ""
    want = title_key(name)
    for d in cands:
        if title_key(d.get("l") or "") == want:
            return d["i"]["imageUrl"]
    if year:
        for d in cands:
            if str(d.get("y") or "") == str(year):
                return d["i"]["imageUrl"]
    if len(cands) == 1:
        return cands[0]["i"]["imageUrl"]
    return ""


def collect_episode_totals(obj, out):
    """递归收集 {片名归一: 总集数}：episodeText/remarks 的全N、cur/total。"""
    if isinstance(obj, dict):
        name = str(obj.get("title") or obj.get("name") or "").strip()
        ep = str(obj.get("episodeText") or obj.get("remarks") or "")
        m = re.search(r"\d+\s*/\s*(\d+)", ep) or re.search(r"全\s*(\d+)\s*[集话]", ep)
        if name and m:
            out.setdefault(title_key(name), int(m.group(1)))
            out.setdefault(dedupe_key({"name": name}), int(m.group(1)))
        for v in obj.values():
            collect_episode_totals(v, out)
    elif isinstance(obj, list):
        for v in obj:
            collect_episode_totals(v, out)


def collect_known_fields(obj, ratings, curs):
    if isinstance(obj, dict):
        name = str(obj.get("title") or obj.get("name") or "").strip()
        ep = str(obj.get("episodeText") or obj.get("remarks") or "")
        if name:
            m = re.search(r"★\s*([0-9.]+)", ep)
            if m: ratings.setdefault(title_key(name), m.group(1))
            m = re.search(r"更新至\s*(\d+)(?:\s*/\s*\d+)?\s*集", ep)
            if m: curs.setdefault(title_key(name), int(m.group(1)))
        for v in obj.values(): collect_known_fields(v, ratings, curs)
    elif isinstance(obj, list):
        for v in obj: collect_known_fields(v, ratings, curs)


def douban_episode(http, name, year):
    try:
        url = "https://movie.douban.com/j/subject_suggest?" + urllib.parse.urlencode({"q": SEASON_RE.sub("", name).strip()})
        req = urllib.request.Request(url, headers={"User-Agent": MOBILE_UA, "Referer": "https://movie.douban.com/"})
        with urllib.request.urlopen(req, timeout=6) as resp:
            data = json.loads(resp.read().decode("utf-8", "replace"))
    except Exception:
        return 0
    for d in data or []:
        if title_key(d.get("title") or "") == title_key(name) and (not year or str(d.get("year") or "") == str(year)):
            try: return int(d.get("episode") or 0)
            except Exception: return 0
    return 0


def enrich_posters(rows, pipe, prev_rows, tmdb):
    """海报兜底顺序 TMDB -> IMDb -> 豆瓣/原图；集数补总集数写 cur/total。

    返回 (换图数, 来源统计)。"""
    known = {}
    collect_tmdb_pics(pipe, known)
    collect_tmdb_pics(prev_rows, known)
    collect_tmdb_pics(rows, known)
    known_imdb = {}

    def collect_imdb(obj):
        if isinstance(obj, dict):
            name = str(obj.get("title") or obj.get("name") or "").strip()
            pic = str(obj.get("pic") or "")
            if name and "media-amazon" in pic:
                known_imdb.setdefault(title_key(name), pic)
                known_imdb.setdefault(dedupe_key({"name": name}), pic)
            for v in obj.values():
                collect_imdb(v)
        elif isinstance(obj, list):
            for v in obj:
                collect_imdb(v)

    collect_imdb(prev_rows)
    totals = {}
    collect_episode_totals(pipe, totals)
    collect_episode_totals(prev_rows, totals)
    tmdb_total_cache = {}
    swapped, searched, imdb_searched = 0, {}, {}
    for r in rows:
        media_type = "movie" if r["name"] in MOVIE_ROWS else "tv"
        for item in r["items"]:
            if is_tmdb_pic(item.get("pic")):
                continue
            hit = known.get(dedupe_key(item)) or known.get(title_key(item["name"]))
            if not hit and tmdb.enabled:
                ck = f"{media_type}|{title_key(item['name'])}|{item.get('year') or ''}"
                if ck not in searched:
                    try:
                        searched[ck] = tmdb_search_poster(
                            tmdb, item["name"], item.get("year") or "", media_type)
                    except Exception as e:
                        print(f"  ! TMDB 海报搜索 {item['name']} 失败: {e}",
                              file=sys.stderr)
                        searched[ck] = ("", 0, 0)
                hit, hit_rating, hit_id = searched[ck]
                if hit_id and not item.get("_tmdb"):
                    item["_tmdb"] = hit_id
                if hit_rating > 0 and "★" not in (item.get("remarks") or ""):
                    item["remarks"] = remarks_of(hit_rating) + (
                        " · " + item["remarks"] if item.get("remarks") else "")
            if not hit and "media-amazon" not in str(item.get("pic") or ""):
                # 第二层 IMDb（豆瓣图防盗链只作最后兜底）；上一版已换的
                # IMDb 图按片名复用，免每轮重搜
                hit = known_imdb.get(dedupe_key(item)) or \
                    known_imdb.get(title_key(item["name"])) or ""
            if not hit and "media-amazon" not in str(item.get("pic") or ""):
                ck = f"imdb|{title_key(item['name'])}|{item.get('year') or ''}"
                if ck not in imdb_searched:
                    try:
                        imdb_searched[ck] = imdb_search_poster(
                            tmdb.http, item["name"], item.get("year") or "")
                    except Exception as e:
                        print(f"  ! IMDb 海报搜索 {item['name']} 失败: {e}",
                              file=sys.stderr)
                        imdb_searched[ck] = ""
                hit = imdb_searched[ck]
            if hit:
                item["pic"] = hit
                swapped += 1
        # 集数补总：remarks「更新至N集」->「更新至N/T集」（宿主左下显示 2/12）
        for item in r["items"]:
            m = re.search(r"更新至\s*(\d+)\s*集", item.get("remarks") or "")
            if not m or "/" in item["remarks"]:
                continue
            cur = int(m.group(1))
            total = totals.get(dedupe_key(item)) or totals.get(title_key(item["name"]))
            ended = False
            if not total and tmdb.enabled and media_type == "tv" \
                    and not item.get("_tmdb"):
                # 无 tmdbId（豆瓣直抓行）：按片名搜索匹配拿 id
                ck = f"searchid|{title_key(item['name'])}|{item.get('year') or ''}"
                if ck not in searched:
                    try:
                        params = {"query": SEASON_RE.sub("", item["name"]).strip(),
                                  "language": "zh-CN", "include_adult": "false"}
                        if item.get("year"):
                            params["first_air_date_year"] = item["year"]
                        data = tmdb.get("search/tv", params)
                        found = 0
                        for r in data.get("results") or []:
                            if title_key(r.get("name") or "") == title_key(item["name"]) \
                                    or title_key(r.get("original_name") or "") == title_key(item["name"]):
                                found = r.get("id") or 0
                                break
                        searched[ck] = found
                    except Exception as e:
                        print(f"  ! TMDB 搜索 id {item['name']} 失败: {e}",
                              file=sys.stderr)
                        searched[ck] = 0
                item["_tmdb"] = searched[ck]
            if not total and tmdb.enabled and media_type == "tv" and item.get("_tmdb"):
                tid = item["_tmdb"]
                if tid not in tmdb_total_cache:
                    try:
                        d = tmdb.get(f"tv/{tid}", {"language": "zh-CN"})
                        tmdb_total_cache[tid] = (
                            int(d.get("number_of_episodes") or 0),
                            str(d.get("status") or "") in ("Ended", "Canceled"))
                    except Exception as e:
                        print(f"  ! TMDB 总集数 {item['name']} 失败: {e}",
                              file=sys.stderr)
                        tmdb_total_cache[tid] = (0, False)
                total, ended = tmdb_total_cache[tid]
            if total and total > cur:
                item["remarks"] = item["remarks"].replace(
                    m.group(0), f"更新至{cur}/{total}集")
            elif total and total == cur and ended:
                item["remarks"] = item["remarks"].replace(
                    m.group(0), f"全{total}集")
    for r in rows:
        for item in r["items"]:
            item.pop("_tmdb", None)
    # 全面补齐：评分/集数先跨行复用，集数再豆瓣 suggest（免key），TMDB行同理
    ratings, curs = {}, {}
    collect_known_fields(pipe, ratings, curs)
    collect_known_fields(prev_rows, ratings, curs)
    collect_known_fields(rows, ratings, curs)
    ep_cache = {}
    for r in rows:
        if r["name"] in MOVIE_ROWS: continue
        for item in r["items"]:
            rem = item.get("remarks") or ""
            if "上线" in rem: continue
            cur = curs.get(title_key(item["name"]), 0)
            if not re.search(r"集|期", rem):
                if not cur:
                    ck = title_key(item["name"])
                    if ck not in ep_cache:
                        ep_cache[ck] = douban_episode(tmdb.http, item["name"], item.get("year") or "")
                    cur = ep_cache[ck]
                if cur:
                    total = totals.get(title_key(item["name"]), 0)
                    ep = f"更新至{cur}/{total}集" if total and total > cur else (f"全{total}集" if total == cur else f"更新至{cur}集")
                    item["remarks"] = ep + (" · " + rem if rem else "")
                    rem = item["remarks"]
    for r in rows:
        for item in r["items"]:
            rem = item.get("remarks") or ""
            if "★" not in rem:
                rating = ratings.get(title_key(item["name"]))
                if rating:
                    item["remarks"] = (rem + " · " if rem else "") + f"★{rating}"
    stats = {}
    for r in rows:
        for item in r["items"]:
            pic = str(item.get("pic") or "")
            src = ("tmdb" if is_tmdb_pic(pic) else
                   "douban" if "doubanio" in pic else
                   "imdb" if "media-amazon" in pic else
                   "bangumi" if ("bgm" in pic or "bangumi" in pic) else
                   "empty" if not pic else "other")
            stats[src] = stats.get(src, 0) + 1
    # 防回归：热门国漫头部条目必须有非豆瓣海报（2027-01-02 完美世界等灰块）
    for r in rows:
        if "国漫" in str(r.get("name") or ""):
            for item in r["items"][:10]:
                pic = str(item.get("pic") or "")
                assert pic and "doubanio" not in pic, f"国漫头部海报异常 {item.get('name')} {pic}"
    return swapped, stats


def main(argv=None):
    ap = argparse.ArgumentParser(
        description="生成 danf-tv.json（7 组，26 子行 × 40 条）")
    ap.add_argument("--out", default=os.path.join(HERE, "output", "danf-tv.json"))
    ap.add_argument("--offline", action="store_true",
                    help="不拉线上 data/、不直抓豆瓣（只用本地管道产物）")
    ap.add_argument("--strict", action="store_true",
                    help="任一行不足 40 条时以非零退出")
    args = ap.parse_args(argv)

    http = Http()
    tmdb = Tmdb(http)
    print(f"TMDB: {'开' if tmdb.enabled else '关（无 TMDB_API_KEY，TMDB 行走豆瓣兜底）'}")
    pipe, meta = load_pipeline(http, online=not args.offline)
    for fname, origin in meta.items():
        print(f"  输入 {fname}: {origin}")

    rows = build_rows(http, tmdb, pipe, online=not args.offline)

    # 单子行失败/为空沿用上一版该子行（兼容旧版顶层 rows 结构）
    prev = {}
    try:
        with open(args.out, encoding="utf-8") as f:
            old = json.load(f)
        old_rows = list(old.get("rows") or [])
        for g in old.get("groups") or []:
            old_rows.extend(g.get("rows") or [])
        for r in old_rows:
            prev[r.get("name")] = r
    except Exception:
        pass
    for r in rows:
        if not r["items"] and prev.get(r["name"], {}).get("items") and not (
                r["name"].startswith("高分") and str(prev[r["name"]].get("source","")).startswith("fallback")):
            print(f"  ! {r['name']} 本轮为空，沿用上一版", file=sys.stderr)
            r["items"] = prev[r["name"]]["items"]
            r["source"] += "+retained-previous"

    swapped, poster_stats = enrich_posters(rows, pipe, list(prev.values()), tmdb)
    print(f"海报富集：换图 {swapped} 条（TMDB>IMDb>豆瓣）；来源 {poster_stats}")

    groups = group_rows(rows)
    payload = {
        "generated_at": now_iso(),
        "source": "danf-tv pipeline (build_danf_tv.py)",
        "tmdb": tmdb.enabled,
        "inputs": meta,
        "groups": groups,
    }
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    tmp = args.out + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=1)
    os.replace(tmp, args.out)

    short = []
    for g in groups:
        print(f"\n[{g['name']}] {len(g['rows'])} 子行，合并去重 {len(g['items'])} 条")
        for r in g["rows"]:
            flag = "" if len(r["items"]) >= TARGET else "  <-- 不足40"
            if flag:
                short.append(r["name"])
            print(f"  {r['name']:<16}{len(r['items']):>5}  {r['source']}{flag}")
    total = sum(len(r["items"]) for r in rows)
    print(f"\n共 {len(groups)} 组 {len(rows)} 子行 {total} 条 -> {args.out}")
    if len(groups) != 7 or len(rows) != 26 or any(not r["items"] for r in rows):
        print("校验失败：组数!=7/子行数!=26 或有空子行", file=sys.stderr)
        return 1
    if short and args.strict:
        print(f"校验失败（--strict）：不足40的行 {short}", file=sys.stderr)
        return 1
    if short:
        print(f"注意：不足40的行 {short}（无 TMDB key 本地兜底所致，Actions 有 key 时应补满）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
