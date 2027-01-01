#!/usr/bin/env python3
"""自建豆瓣榜单抓取（公开源，不依赖第三方预抓 JSON）。

产出与现 Rex 平台补丁模块兼容的两个文件：
  output/douban-hot.json       {generated_at, tv:[...], tv_domestic:[...], ..., movie:[...],
                                comments: {"tv.<tmdbId>": {text, author}}}
  output/douban-upcoming.json  {generated_at, items:[...]}

数据源（豆瓣公开页面接口，无需登录）：
  - 热榜：m.douban.com/rexxar/api/v2/subject_collection/<collection>/items
  - 即将上线候选：movie.douban.com/j/new_search_subjects?sort=R（按上映日期）
    再逐条取 m.douban.com/rexxar/api/v2/<tv|movie>/<id> 详情核 pubdate，
    只保留首播/上映日期 >= 今天（Asia/Shanghai）的条目。
  - 热评：m.douban.com/rexxar/api/v2/<tv|movie>/<id>/interests?order_by=hot

TMDB 匹配：key 从环境变量 TMDB_API_KEY 读取（v3 api_key；若为 JWT 形态则按
Bearer 用）。无 key 时跳过匹配，只出标题/年份等豆瓣字段，tmdbId/id 置 0
（模块 toVideoItem 会过滤 id<=0 的条目，不会把豆瓣 id 误当 TMDB id）。
匹配结果按豆瓣 id 缓存在 output/.tmdb-cache.json，避免重复查询。

失败保留上一版：先写临时文件并校验非空，再原子替换；单个频道失败时
沿用上一版该频道数据；整份产出为空/校验不过则不覆盖旧文件并以非零退出。

仅用标准库。礼貌限速：请求间隔默认 0.6s，失败指数退避重试 3 次。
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
DEFAULT_OUT = os.path.join(HERE, "output")

# 频道键与现模块 loadDouban 的 channel 枚举一致；movie 为额外频道（模块忽略未知键无碍）
CHANNELS = {
    "tv": "tv_hot",
    "tv_domestic": "tv_domestic",
    "tv_american": "tv_american",
    "tv_japanese": "tv_japanese",
    "tv_korean": "tv_korean",
    "tv_animation": "tv_animation",
    "tv_documentary": "tv_documentary",
    "show_domestic": "show_domestic",
    "show_foreign": "show_foreign",
    "movie": "movie_hot",
    # 热映电影（2027-01-01 用户定：豆瓣热播缓存到 catpaw data/，模块只拉
    # 缓存不直连豆瓣）：movie_hot 总量仅30，热映63条供最热门·豆瓣电影行
    # 取40；管道每日低频抓取（workflow cron 每日02:00），不触发风控。
    "movie_showing": "movie_showing",
}

MOBILE_UA = ("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
             "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1")
DESKTOP_UA = ("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
              "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36")


class Fetcher:
    def __init__(self, delay=0.6):
        self.delay = delay
        self.last = 0.0

    def get_json(self, url, params=None, mobile=True, referer=None, headers=None,
                 retries=3, timeout=25):
        if params:
            url = url + "?" + urllib.parse.urlencode(params)
        last_err = None
        for attempt in range(retries):
            wait = self.delay - (time.time() - self.last)
            if wait > 0:
                time.sleep(wait)
            req = urllib.request.Request(url)
            req.add_header("User-Agent", MOBILE_UA if mobile else DESKTOP_UA)
            req.add_header("Referer", referer or ("https://m.douban.com/movie/" if mobile
                                                  else "https://movie.douban.com/"))
            req.add_header("Accept", "application/json, text/plain, */*")
            for k, v in (headers or {}).items():
                req.add_header(k, v)
            try:
                with urllib.request.urlopen(req, timeout=timeout) as resp:
                    body = resp.read().decode("utf-8", "replace")
                self.last = time.time()
                return json.loads(body)
            except Exception as e:  # 网络抖动/403 反爬都重试退避
                self.last = time.time()
                last_err = e
                time.sleep(2 ** attempt * 1.5)
        raise RuntimeError(f"GET failed {url}: {last_err}")


# ---------- 字段解析 ----------

def parse_card_subtitle(s):
    """'2026 / 中国大陆 / 剧情 动作 / 导演 / 演员' -> (year, genres[])"""
    parts = [p.strip() for p in str(s or "").split("/")]
    year = ""
    genres = []
    if parts and re.fullmatch(r"\d{4}", parts[0]):
        year = parts[0]
        if len(parts) >= 3:
            genres = [g for g in parts[2].split() if g]
    return year, genres


def normalize_episode_text(s, media_type):
    s = str(s or "").strip()
    if not s or media_type == "movie":
        return ""
    if re.fullmatch(r"(更新至|更至)\s*(第\s*)?\d+\s*(集|期|话)", s):
        return s
    if re.fullmatch(r"\d+\s*(集|期|话)全", s) or re.fullmatch(r"全\s*(第\s*)?\d+\s*(集|期|话)", s):
        return s
    return ""


def strip_season(title):
    t = re.sub(r"\s*第[一二三四五六七八九十百\d]+季\s*$", "", str(title or "").strip())
    t = re.sub(r"\s*Season\s*\d+\s*$", "", t, flags=re.I)
    # 综艺季数后缀：喜人奇妙夜3/一饭封神2/披荆斩棘2026 -> 本体名再搜
    # （TMDB 多按本体名建条目；年份打分护栏防错配同名旧作）
    t = re.sub(r"(?<=[\u4e00-\u9fa5])(?:19|20)\d{2}\s*$", "", t)
    t = re.sub(r"(?<=[\u4e00-\u9fa5])\d\s*$", "", t)
    return t.strip() or str(title or "").strip()


def base_item(raw, media_type):
    """豆瓣榜单条目 -> 与模块兼容的字段（TMDB 字段待匹配后覆盖）。"""
    title = str(raw.get("title") or "").strip()
    year, genres = parse_card_subtitle(raw.get("card_subtitle") or raw.get("info"))
    year = str(raw.get("year") or year or "")
    pic = raw.get("pic") or {}
    cover = raw.get("cover") or {}
    poster = pic.get("large") or pic.get("normal") or cover.get("url") or ""
    photos = raw.get("photos") or []
    rating = 0
    r = raw.get("rating")
    if isinstance(r, dict):
        rating = float(r.get("value") or 0)
    elif r:
        try:
            rating = float(r)
        except ValueError:
            rating = 0
    return {
        "title": title,
        "mediaType": media_type,
        "tmdbId": 0,
        "id": 0,
        "doubanId": str(raw.get("id") or ""),
        "releaseDate": year,               # 无 TMDB 时只有年份；匹配后换完整日期
        "genreTitle": ",".join(genres),
        "rating": rating,
        "doubanRating": rating,
        "posterPath": poster,
        "backdropPath": photos[0] if photos else poster,
        "description": str(raw.get("comment") or "")[:500],
        "episodeText": normalize_episode_text(raw.get("episodes_info"), media_type),
    }


# ---------- TMDB 匹配 ----------

class Tmdb:
    def __init__(self, fetcher, cache_path):
        self.key = os.environ.get("TMDB_API_KEY", "").strip()
        self.fetcher = fetcher
        self.cache_path = cache_path
        self.cache = {}
        if os.path.exists(cache_path):
            try:
                with open(cache_path, encoding="utf-8") as f:
                    self.cache = json.load(f)
            except Exception:
                self.cache = {}
        self.dirty = False

    @property
    def enabled(self):
        return bool(self.key)

    def _search(self, media_type, title, year):
        params = {"query": title, "language": "zh-CN", "include_adult": "false", "page": 1}
        if year and re.fullmatch(r"\d{4}", str(year)):
            params["first_air_date_year" if media_type == "tv" else "year"] = year
        headers = {}
        if self.key.count(".") == 2 and len(self.key) > 60:  # JWT 形态按 Bearer
            headers["Authorization"] = f"Bearer {self.key}"
        else:
            params["api_key"] = self.key
        data = self.fetcher.get_json(
            f"https://api.themoviedb.org/3/search/{media_type}",
            params=params, mobile=False, referer="https://www.themoviedb.org/",
            headers=headers)
        return data.get("results") or []

    def match(self, item):
        """就地补 tmdbId/id/releaseDate/genreTitle/rating/poster/backdrop。"""
        if not self.enabled or not item["title"]:
            return False
        cache_key = f'{item["mediaType"]}:{item["doubanId"]}'
        hit = self.cache.get(cache_key)
        if not hit:  # 未匹配不永久缓存：TMDB 后续补条目后下轮可重试（每日低频）
            year = item["releaseDate"][:4]
            try:
                results = self._search(item["mediaType"], strip_season(item["title"]), year)
                if not results and year:  # 年份对不上时放宽再查一次
                    results = self._search(item["mediaType"], strip_season(item["title"]), "")
            except Exception as e:
                print(f"  ! TMDB 查询失败 {item['title']}: {e}", file=sys.stderr)
                return False
            hit = self._pick(results, item, year)
            self.cache[cache_key] = hit
            self.dirty = True
        if not hit:
            return False
        item["tmdbId"] = hit["tmdbId"]
        item["id"] = hit["tmdbId"]
        if hit.get("releaseDate"):
            item["releaseDate"] = hit["releaseDate"]
        if hit.get("genreTitle"):
            item["genreTitle"] = hit["genreTitle"]
        if hit.get("rating"):
            item["rating"] = hit["rating"]
        if hit.get("posterPath"):
            item["posterPath"] = hit["posterPath"]
        if hit.get("backdropPath"):
            item["backdropPath"] = hit["backdropPath"]
        if not item["description"] and hit.get("description"):
            item["description"] = hit["description"]
        return True

    @staticmethod
    def _pick(results, item, year):
        want = strip_season(item["title"]).lower()
        best, best_score = None, -1
        for r in results[:10]:
            names = [r.get("name"), r.get("title"), r.get("original_name"), r.get("original_title")]
            names = [str(n).strip().lower() for n in names if n]
            score = 0
            if want in names:
                score += 4
            elif any(want in n or n in want for n in names):
                score += 2
            date = r.get("first_air_date") or r.get("release_date") or ""
            if year and date[:4] == str(year):
                score += 3
            elif year and date[:4].isdigit() and abs(int(date[:4]) - int(year)) <= 1:
                score += 1
            score += min(float(r.get("popularity") or 0), 50) / 100.0
            if score > best_score:
                best, best_score = r, score
        if not best or best_score < 3:  # 宁缺毋滥：标题或年份至少对上一项
            return {}
        return {
            "tmdbId": int(best["id"]),
            "releaseDate": best.get("first_air_date") or best.get("release_date") or "",
            "genreTitle": "",  # search 接口只有 genre_ids，类型保留豆瓣的
            "rating": round(float(best.get("vote_average") or 0), 1),
            "posterPath": best.get("poster_path") or "",
            "backdropPath": best.get("backdrop_path") or "",
            "description": str(best.get("overview") or "")[:500],
        }

    def save_cache(self):
        if self.dirty:
            tmp = self.cache_path + ".tmp"
            with open(tmp, "w", encoding="utf-8") as f:
                json.dump(self.cache, f, ensure_ascii=False)
            os.replace(tmp, self.cache_path)


# ---------- 抓取 ----------

def fetch_channel(fetcher, collection, limit):
    items, start = [], 0
    while len(items) < limit:
        count = min(50, limit - len(items))
        data = fetcher.get_json(
            f"https://m.douban.com/rexxar/api/v2/subject_collection/{collection}/items",
            params={"start": start, "count": count, "items_only": 1})
        batch = data.get("subject_collection_items") or []
        if not batch:
            break
        items.extend(batch)
        start += len(batch)
        if start >= int(data.get("total") or 0):
            break
    return items[:limit]


def fetch_hot_comment(fetcher, item):
    data = fetcher.get_json(
        f"https://m.douban.com/rexxar/api/v2/{item['mediaType']}/{item['doubanId']}/interests",
        params={"count": 1, "order_by": "hot", "status": "done"},
        referer=f"https://m.douban.com/movie/subject/{item['doubanId']}/")
    interests = data.get("interests") or []
    if not interests:
        return None
    top = interests[0]
    text = str(top.get("comment") or "").strip()
    if not text:
        return None
    return {"text": text[:300], "author": str((top.get("user") or {}).get("name") or "")}


PUBDATE_RE = re.compile(r"(\d{4})-(\d{2})-(\d{2})(?:\(([^)]*)\))?")


def fetch_upcoming(fetcher, tmdb, today, max_items=60, pages=3, prev_items=None,
                   hot_items=None):
    """候选来自按上映日期排序的公开搜索 + 正在/即将上映电影榜，
    逐条核详情 pubdate，只留未来日期；再并入上一版仍未到期的条目防抖动丢失。"""
    candidates = {}  # doubanId -> mediaType
    # 电影候选走 movie_showing 榜即可，不再叠桌面搜索（少一半详情请求）
    jobs = [("电视剧", "tv", page) for page in range(pages)]
    for round_no in range(2):  # 桌面站偶发 403，失败页隔一轮再试
        failed = []
        for tag, media_type, page in jobs:
            try:
                data = fetcher.get_json(
                    "https://movie.douban.com/j/new_search_subjects",
                    params={"sort": "R", "range": "0,10", "tags": tag, "start": page * 20},
                    mobile=False, referer="https://movie.douban.com/explore")
            except Exception as e:
                print(f"  ! 即将上线候选({tag} p{page})失败: {e}", file=sys.stderr)
                failed.append((tag, media_type, page))
                continue
            for row in data.get("data") or []:
                if row.get("id"):
                    candidates.setdefault(str(row["id"]), media_type)
        jobs = failed
        if not jobs:
            break
    # 豆瓣月度定档片单（2027-01-01 用户定：新剧来袭用豆瓣即将播出数据）：
    # 桌面搜索 sort=R 只到今天、未来精确日期进不了候选，致 douban-upcoming
    # 只有今天 11 条。skynet new_playlists 里当月「定档热门新剧/电影推荐」
    # 片单含明天后条目，逐条核 pubdate 后只留 >=今天。
    try:
        now = datetime.now(CST)
        months = {(now.year, now.month)}
        nxt = now.replace(day=28) + timedelta(days=4)
        months.add((nxt.year, nxt.month))
        for subject_type, media_type in (("tv", "tv"), ("movie", "movie")):
            try:
                data = fetcher.get_json(
                    "https://m.douban.com/rexxar/api/v2/skynet/new_playlists",
                    params={"subject_type": subject_type})
            except Exception as e:
                print(f"  ! 月度片单列表失败 {subject_type}: {e}", file=sys.stderr)
                continue
            for group in data.get("data") or []:
                for entry in group.get("items") or []:
                    title = str(entry.get("title") or "")
                    if not any(title.startswith(f"{y}年{m}月") and "定档" in title
                               for y, m in months):
                        continue
                    try:
                        coll = fetcher.get_json(
                            f"https://m.douban.com/rexxar/api/v2/subject_collection/{entry['id']}/items",
                            params={"start": 0, "count": 100})
                    except Exception as e:
                        print(f"  ! 月度片单失败 {title}: {e}", file=sys.stderr)
                        continue
                    for raw in coll.get("subject_collection_items") or []:
                        if raw.get("id"):
                            candidates.setdefault(str(raw["id"]), media_type)
    except Exception as e:
        print(f"  ! 月度定档片单失败: {e}", file=sys.stderr)
    try:  # movie_soon 即将上映电影榜
        for raw in fetch_channel(fetcher, "movie_soon", 50):
            if raw.get("id"):
                candidates.setdefault(str(raw["id"]), "movie")
    except Exception as e:
        print(f"  ! movie_soon 候选失败: {e}", file=sys.stderr)
    try:  # movie_showing 实为即将上映电影榜（移动端接口，较稳）
        for raw in fetch_channel(fetcher, "movie_showing", 60):
            if raw.get("id"):
                candidates.setdefault(str(raw["id"]), "movie")
    except Exception as e:
        print(f"  ! movie_showing 候选失败: {e}", file=sys.stderr)
    # 桌面搜索被反爬时兜底：热榜里无集数信息、无评分的剧集多为未播，逐条核 pubdate
    for item in hot_items or []:
        if (item.get("mediaType") == "tv" and not item.get("episodeText")
                and not item.get("doubanRating") and item.get("doubanId")):
            candidates.setdefault(item["doubanId"], "tv")
    # 上一版仍未到期的条目直接保留（下方合并），不再逐条查详情，省请求防超时
    prev_future_ids = {str(i.get("doubanId")) for i in prev_items or []
                       if i.get("releaseDate", "") >= today}
    items = []
    for douban_id, media_type in candidates.items():
        if douban_id in prev_future_ids:
            continue
        try:
            d = fetcher.get_json(f"https://m.douban.com/rexxar/api/v2/{media_type}/{douban_id}",
                                 retries=2, timeout=15)
        except Exception as e:
            print(f"  ! 详情失败 {media_type}/{douban_id}: {e}", file=sys.stderr)
            continue
        future = []
        for entry in d.get("pubdate") or []:
            m = PUBDATE_RE.search(str(entry))
            if m:
                date = f"{m.group(1)}-{m.group(2)}-{m.group(3)}"
                if date >= today:
                    future.append((date, m.group(4) or ""))
        if not future:
            continue
        future.sort()
        release_date, region = future[0]
        item = base_item(d, media_type)
        item["description"] = str(d.get("intro") or item["description"])[:500]
        if d.get("genres"):
            item["genreTitle"] = ",".join(d["genres"])
        item["releaseDate"] = release_date
        item["region"] = region or (d.get("countries") or [""])[0]
        vendors = d.get("vendors") or []
        if vendors and vendors[0].get("title"):
            item["platform"] = vendors[0]["title"]
        rate_info = d.get("rate_info") if isinstance(d.get("rate_info"), dict) else {}
        wish = d.get("wish_count") or rate_info.get("wish_count")
        if isinstance(wish, (int, float)) and wish > 0:
            item["wishCount"] = int(wish)
        tmdb.match(item)
        item["releaseDate"] = release_date  # 上线日期以豆瓣 pubdate 为准，不被 TMDB 覆盖
        items.append(item)
    seen_ids = {i["doubanId"] for i in items}
    for old in prev_items or []:  # 上一版仍未到期且本轮没抓到的，保留
        if old.get("releaseDate", "") >= today and old.get("doubanId") not in seen_ids:
            items.append(old)
    items.sort(key=lambda x: x["releaseDate"])
    return items[:max_items]


# ---------- 落盘（失败保留上一版） ----------

def load_previous(path):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return None


def write_atomic(path, payload):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=1)
    os.replace(tmp, path)


def main():
    ap = argparse.ArgumentParser(description="自建豆瓣热榜/即将上线抓取")
    ap.add_argument("--out-dir", default=DEFAULT_OUT)
    ap.add_argument("--limit", type=int, default=50, help="每频道条数上限")
    ap.add_argument("--comments-per-channel", type=int, default=20,
                    help="每频道抓热评的条数（0=不抓；无 TMDB key 时热评无键可挂，自动跳过）")
    ap.add_argument("--skip-upcoming", action="store_true")
    ap.add_argument("--delay", type=float, default=0.6, help="请求间隔秒")
    args = ap.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    hot_path = os.path.join(args.out_dir, "douban-hot.json")
    upcoming_path = os.path.join(args.out_dir, "douban-upcoming.json")
    prev_hot = load_previous(hot_path) or {}
    prev_upcoming = load_previous(upcoming_path) or {}

    fetcher = Fetcher(delay=args.delay)
    tmdb = Tmdb(fetcher, os.path.join(args.out_dir, ".tmdb-cache.json"))
    print(f"TMDB 匹配: {'开' if tmdb.enabled else '关（无 TMDB_API_KEY，只出标题/年份）'}")
    generated_at = datetime.now(CST).isoformat(timespec="seconds")
    today = datetime.now(CST).strftime("%Y-%m-%d")

    hot = {"generated_at": generated_at, "source": "douban-public (self-built pipeline)"}
    seen = {}  # doubanId -> item（跨频道去重匹配/热评）
    failed_channels = []
    for channel, collection in CHANNELS.items():
        media_type = "movie" if channel in ("movie", "movie_showing") else "tv"
        try:
            raws = fetch_channel(fetcher, collection, args.limit)
            items = []
            for raw in raws:
                item = base_item(raw, media_type)
                if not item["title"] or not item["doubanId"]:
                    continue
                if item["doubanId"] in seen:
                    items.append(seen[item["doubanId"]])
                    continue
                tmdb.match(item)
                seen[item["doubanId"]] = item
                items.append(item)
            if not items:
                raise RuntimeError("空频道")
            hot[channel] = items
            matched = sum(1 for i in items if i["tmdbId"])
            print(f"{channel}: {len(items)} 条 (TMDB 匹配 {matched})")
        except Exception as e:
            failed_channels.append(channel)
            print(f"! {channel} 抓取失败: {e}", file=sys.stderr)
            if prev_hot.get(channel):
                hot[channel] = prev_hot[channel]
                print(f"  沿用上一版 {channel}: {len(hot[channel])} 条", file=sys.stderr)

    # 热评：键为 "<mediaType>.<tmdbId>"，无 TMDB 匹配的条目挂不上键，跳过
    comments = dict(prev_hot.get("comments") or {}) if failed_channels else {}
    if tmdb.enabled and args.comments_per_channel > 0:
        wanted = {}
        for channel in CHANNELS:
            for item in (hot.get(channel) or [])[:args.comments_per_channel]:
                if item.get("tmdbId"):
                    wanted[f"{item['mediaType']}.{item['tmdbId']}"] = item
        got = 0
        for key, item in wanted.items():
            try:
                c = fetch_hot_comment(fetcher, item)
            except Exception as e:
                print(f"  ! 热评失败 {item['title']}: {e}", file=sys.stderr)
                continue
            if c:
                comments[key] = c
                got += 1
        print(f"comments: {got}/{len(wanted)} 条热评")
    hot["comments"] = comments

    ok_hot = any(hot.get(c) for c in CHANNELS)
    if ok_hot:
        write_atomic(hot_path, hot)
        print(f"已写 {hot_path}")
    else:
        print("! 热榜全部失败，保留上一版不覆盖", file=sys.stderr)

    ok_upcoming = True
    if not args.skip_upcoming:
        try:
            items = fetch_upcoming(fetcher, tmdb, today,
                                   prev_items=prev_upcoming.get("items"),
                                   hot_items=list(seen.values()))
            if not items:
                raise RuntimeError("即将上线为空")
            write_atomic(upcoming_path, {
                "generated_at": generated_at,
                "source": "douban-public (self-built pipeline)",
                "items": items,
            })
            matched = sum(1 for i in items if i["tmdbId"])
            print(f"upcoming: {len(items)} 条 (TMDB 匹配 {matched})，已写 {upcoming_path}")
        except Exception as e:
            ok_upcoming = False
            print(f"! 即将上线失败，保留上一版: {e}", file=sys.stderr)
            if prev_upcoming.get("items"):
                print(f"  上一版 {len(prev_upcoming['items'])} 条仍在", file=sys.stderr)

    tmdb.save_cache()
    return 0 if (ok_hot and ok_upcoming) else 1


if __name__ == "__main__":
    sys.exit(main())
