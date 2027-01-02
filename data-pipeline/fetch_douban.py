#!/usr/bin/env python3
"""自建豆瓣榜单抓取（公开源，不依赖第三方预抓 JSON）。

产出与现 Rex 平台补丁模块兼容的两个文件：
  output/douban-hot.json       {generated_at, tv:[...], tv_domestic:[...], ..., movie:[...],
                                comments: {"tv.<tmdbId>": {text, author}}}
  output/douban-upcoming.json  {generated_at, items:[...]}

数据源（豆瓣公开页面接口，无需登录）：
  - 热榜：m.douban.com/rexxar/api/v2/subject_collection/<collection>/items
  - 即将上线（新剧来袭）：豆瓣 App「即将播出」同款榜单
    m.douban.com/rexxar/api/v2/<tv|movie>/coming_soon 全量分页（剧+电影），
    只留 pubdate 精确日期、今天起 90 天内（今日上线即使已标已播出也保留，过去日期丢）；TMDB 必须匹配上才保留
    （标题去季数搜索、输出保留第几季，年份/决定性类型/国家防串，类型重合
    打分择优，只要海报不强制横图）；清洗同 TMDB ID 只留最早、国产动画
    想看<50 丢、国产高季数>=10 季且想看<200 丢；按上线日期升序最多 64 条。
    （2027-01-01 用户定版：筛选/匹配按此口径，样式仍用 Danf 自己的。）
    2027-01-02 加 TMDB 补充源：电影 discover 未来 90 天 + 剧集未来首播
    （新季不做），popularity 门槛 + 须有海报，与豆瓣 64 条按 TMDB id
    去重后独立配额最多补 16 条（总上限 80），条目 source="tmdb" 标注、
    日期用 TMDB 首映/首播、地区按出品国家；日志输出候选/重合/独有增量。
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


_CN_NUM = {"一": 1, "二": 2, "三": 3, "四": 4, "五": 5,
           "六": 6, "七": 7, "八": 8, "九": 9}


def extract_season(title):
    """标题里的季数：'第十二季'->12、'Season 3'->3；没有 -> None。"""
    m = re.search(r"第([一二三四五六七八九十百\d]+)季", str(title or ""))
    if m:
        s = m.group(1)
        if s.isdigit():
            return int(s)
        if "百" in s:
            return 100
        if "十" in s:
            a, _, b = s.partition("十")
            return (_CN_NUM.get(a, 1) if a else 1) * 10 + (_CN_NUM.get(b, 0) if b else 0)
        return _CN_NUM.get(s)
    m = re.search(r"Season\s*(\d+)", str(title or ""), flags=re.I)
    return int(m.group(1)) if m else None


# 豆瓣类型名 -> TMDB genre id 集合（剧/电影 id 体系合并，防串与打分用）
DOUBAN_GENRE_TMDB = {
    "剧情": {18}, "喜剧": {35}, "动画": {16}, "动漫": {16}, "纪录片": {99},
    "动作": {28, 10759}, "冒险": {12, 10759}, "科幻": {878, 10765},
    "奇幻": {14, 10765}, "悬疑": {9648, 53}, "惊悚": {53, 9648},
    "犯罪": {80}, "爱情": {10749}, "家庭": {10751}, "战争": {10752, 10768},
    "历史": {36}, "西部": {37}, "恐怖": {27}, "音乐": {10402},
    "真人秀": {10764}, "脱口秀": {10767}, "新闻": {10763}, "儿童": {10762},
    "电视电影": {10770},
}
# 决定性类型：豆瓣带此类型时 TMDB 候选必须带对应 id，否则同名不同版本
DECISIVE_GENRES = {"动画": 16, "动漫": 16, "纪录片": 99}

# 播出地区 -> TMDB origin_country 代码（国家防串）
REGION_COUNTRIES = {
    "中国大陆": {"CN"}, "中国香港": {"HK"}, "中国台湾": {"TW"},
    "中国": {"CN", "HK", "TW"}, "日本": {"JP"}, "美国": {"US"},
    "英国": {"GB"}, "韩国": {"KR"}, "法国": {"FR"}, "德国": {"DE"},
    "加拿大": {"CA"}, "澳大利亚": {"AU"}, "西班牙": {"ES"},
    "意大利": {"IT"}, "俄罗斯": {"RU"}, "印度": {"IN"}, "泰国": {"TH"},
    "新加坡": {"SG"}, "希腊": {"GR"}, "爱尔兰": {"IE"}, "荷兰": {"NL"},
    "瑞典": {"SE"}, "挪威": {"NO"}, "丹麦": {"DK"}, "芬兰": {"FI"},
    "比利时": {"BE"}, "瑞士": {"CH"}, "奥地利": {"AT"}, "葡萄牙": {"PT"},
    "土耳其": {"TR"}, "巴西": {"BR"}, "墨西哥": {"MX"}, "阿根廷": {"AR"},
    "新西兰": {"NZ"}, "南非": {"ZA"}, "以色列": {"IL"}, "波兰": {"PL"},
    "捷克": {"CZ"}, "匈牙利": {"HU"}, "乌克兰": {"UA"}, "越南": {"VN"},
    "菲律宾": {"PH"}, "印度尼西亚": {"ID"}, "马来西亚": {"MY"},
}


def region_country_codes(region):
    """地区 -> 国家代码集合；取最长匹配键（中国大陆优先于中国）；不明 -> None。"""
    text = str(region or "").strip()
    best = None
    for name, codes in REGION_COUNTRIES.items():
        if text.startswith(name) and (best is None or len(name) > len(best[0])):
            best = (name, codes)
    return best[1] if best else None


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

    def _get(self, path, params=None):
        params = dict(params or {})
        headers = {}
        if self.key.count(".") == 2 and len(self.key) > 60:
            headers["Authorization"] = f"Bearer {self.key}"
        else:
            params["api_key"] = self.key
        return self.fetcher.get_json(
            f"https://api.themoviedb.org/3{path}", params=params,
            mobile=False, referer="https://www.themoviedb.org/", headers=headers)

    def match_upcoming(self, item, region, genres):
        """即将上线专用匹配：必须匹配上才保留（调用方据返回值丢弃）。

        标题去季数搜索（不按年份过滤搜索，防新一季搜不到），输出标题不动、
        保留第几季；年份只在校验时用：非季条目首播/上映年与豆瓣 pubdate 年
        差 <=2，季条目该季 air_date 年差 <=1（季日期缺失时不以年份拒绝）；
        动画/纪录片决定性类型防串；国家/地区防串；类型重合打分择优；
        只要海报，不强制横图。releaseDate 不被 TMDB 覆盖（豆瓣 pubdate 为准）。
        """
        if not self.enabled or not item["title"]:
            return False
        cache_key = f'upcoming:{item["mediaType"]}:{item["doubanId"]}'
        hit = self.cache.get(cache_key)
        if not hit:
            season = extract_season(item["title"]) if item["mediaType"] == "tv" else None
            pub_year = int(item["releaseDate"][:4])
            queries = [strip_season(item["title"])]
            if queries[0] != item["title"]:
                queries.append(item["title"])
            results, seen_rid = [], set()
            try:
                for q in queries:
                    for r in self._get(f'/search/{item["mediaType"]}',
                                       {"query": q, "language": "zh-CN",
                                        "include_adult": "false", "page": 1}).get("results") or []:
                        if r.get("id") not in seen_rid:
                            seen_rid.add(r.get("id"))
                            results.append(r)
            except Exception as e:
                print(f"  ! TMDB 查询失败 {item['title']}: {e}", file=sys.stderr)
                return False
            hit = self._pick_upcoming(results, item, region, genres, season, pub_year)
            if hit:  # 未匹配不缓存：TMDB 后续补条目后下轮可重试
                self.cache[cache_key] = hit
                self.dirty = True
        if not hit:
            return False
        item["tmdbId"] = hit["tmdbId"]
        item["id"] = hit["tmdbId"]
        if hit.get("rating"):
            item["rating"] = hit["rating"]
        if hit.get("posterPath"):
            item["posterPath"] = hit["posterPath"]
        if hit.get("backdropPath"):
            item["backdropPath"] = hit["backdropPath"]
        if not item["description"] and hit.get("description"):
            item["description"] = hit["description"]
        return True

    def _pick_upcoming(self, results, item, region, genres, season, pub_year):
        want = strip_season(item["title"]).strip().lower()
        want_codes = region_country_codes(region)
        best, best_score = None, -1
        for r in results[:20]:
            if not r.get("poster_path"):  # 只要海报，不强制横图
                continue
            names = [r.get("name"), r.get("title"),
                     r.get("original_name"), r.get("original_title")]
            names = [strip_season(str(n)).strip().lower() for n in names if n]
            exact = want in names
            partial = any(len(min(want, n, key=len)) >= 4 and (want in n or n in want)
                          for n in names)
            if not exact and not partial:
                continue
            gids = set(r.get("genre_ids") or [])
            if any(g in DECISIVE_GENRES and DECISIVE_GENRES[g] not in gids
                   for g in genres):
                continue  # 决定性类型防串
            origin = set(r.get("origin_country") or [])
            if want_codes and origin and not (want_codes & origin):
                continue  # 国家/地区防串
            date = r.get("first_air_date") or r.get("release_date") or ""
            score = 10 if exact else 5
            score += 2 * sum(1 for g in genres
                             if DOUBAN_GENRE_TMDB.get(g, set()) & gids)
            if want_codes and origin:
                score += 2
            if season:
                air = ""
                try:
                    air = self._get(f'/tv/{r["id"]}/season/{season}',
                                    {"language": "zh-CN"}).get("air_date") or ""
                except Exception:
                    air = ""
                if air[:4].isdigit():
                    if abs(int(air[:4]) - pub_year) > 1:
                        continue
                    score += 3 - abs(int(air[:4]) - pub_year)
            else:
                if not date[:4].isdigit() or abs(int(date[:4]) - pub_year) > 2:
                    continue
                score += 3 - abs(int(date[:4]) - pub_year)
            score += min(float(r.get("vote_count") or 0), 500) / 500.0
            score += min(float(r.get("popularity") or 0), 50) / 100.0
            if score > best_score:
                best, best_score = r, score
        if not best:
            return {}
        return {
            "tmdbId": int(best["id"]),
            "rating": round(float(best.get("vote_average") or 0), 1),
            "posterPath": best.get("poster_path") or "",
            "backdropPath": best.get("backdrop_path") or "",
            "description": str(best.get("overview") or "")[:500],
        }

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


def fetch_coming_soon(fetcher, media_type):
    """豆瓣 App「即将播出」榜单全量分页（剧 tv/coming_soon、电影 movie/coming_soon）。"""
    items, start = [], 0
    while True:
        data = fetcher.get_json(
            f"https://m.douban.com/rexxar/api/v2/{media_type}/coming_soon",
            params={"start": start, "count": 50})
        batch = data.get("subjects") or []
        if not batch:
            break
        items.extend(batch)
        start += len(batch)
        if start >= int(data.get("total") or 0):
            break
    return items


_VENDOR_NAMES = {
    "iqiyi": "爱奇艺", "tencent": "腾讯视频", "youku": "优酷",
    "mango": "芒果TV", "bilibili": "哔哩哔哩", "migu": "咪咕视频",
    "sohu": "搜狐视频", "letv": "乐视视频", "pptv": "PPTV",
}


def platform_from_vendor_icons(raw):
    for url in raw.get("vendor_icons") or []:
        stem = os.path.basename(str(url)).rsplit(".", 1)[0]
        if stem:
            return _VENDOR_NAMES.get(stem.lower(), stem)
    return ""


# TMDB genre id -> 中文名（与模块 GENRE_RANK_NAMES 同口径，类型筛选值对齐）
TMDB_GENRE_NAMES = {
    28: "动作", 12: "冒险", 16: "动画", 35: "喜剧", 80: "犯罪", 99: "纪录片",
    18: "剧情", 10751: "家庭", 14: "奇幻", 36: "历史", 27: "恐怖",
    10402: "音乐", 9648: "悬疑", 10749: "爱情", 878: "科幻",
    10770: "电视电影", 53: "惊悚", 10752: "战争", 37: "西部",
    10759: "动作冒险", 10762: "儿童", 10763: "新闻", 10764: "真人秀",
    10765: "科幻奇幻", 10766: "肥皂剧", 10767: "脱口秀", 10768: "战争政治",
}
# 国家代码 -> 中文地区名（REGION_COUNTRIES 反查，取首个；模块按地区名归组）
COUNTRY_REGION_NAMES = {}
for _name, _codes in REGION_COUNTRIES.items():
    for _code in _codes:
        COUNTRY_REGION_NAMES.setdefault(_code, _name)

TMDB_UPCOMING_MIN_POPULARITY = 10
TMDB_UPCOMING_QUOTA = 16
# 豆瓣新片质量门槛（2027-01-02 干跑：剧集 90 天池 336 条，想看>=100
# 剩 114 条够填满且日期覆盖到 1 月中；电影池仅 10 条，门槛 50 保
# 池子不被掏空。大片/新季想看普遍数百至上万，不误杀。）
DOUBAN_UPCOMING_MIN_WISH = {"tv": 100, "movie": 50}

# 新片口径（2027-01-02 用户修正）：即将播出/即将上映保留纪录片与
# 动漫新片，不排除；只过滤乱七八糟的——综艺/真人秀/脱口秀/新闻、
# 演唱会（音乐/歌舞）、成人、短片。豆瓣 genres 中文名与 TMDB
# genre id 两套口径同步过滤。分类页靠类型筛选分剧集/电影/纪录片/动漫。
UPCOMING_EXCLUDED_GENRES = {
    "tv": {"综艺", "真人秀", "脱口秀", "成人", "短片"},
    "movie": {"音乐", "歌舞", "成人", "短片"},
}
UPCOMING_EXCLUDED_TMDB_GENRE_IDS = {
    "tv": {10764, 10767, 10763},   # 真人秀/脱口秀/新闻（纪录99/动画16保留）
    "movie": {10402},              # 音乐含演唱会（纪录99保留）
}


def upcoming_excluded_reason(media_type, genres):
    """genres 为豆瓣中文类型列表，命中排除口径返回类型名，否则空串。"""
    excluded = UPCOMING_EXCLUDED_GENRES.get(media_type) or set()
    for g in genres or []:
        if str(g) in excluded:
            return str(g)
    return ""


def fetch_tmdb_upcoming_supplement(tmdb, today, existing_items, quota=TMDB_UPCOMING_QUOTA):
    """TMDB 补充源：未来 90 天电影首映 + 剧集首播（新季不做）。

    discover 按 popularity 降序各拉 5 页，门槛 popularity>=10、须有海报、
    日期在窗口内；与豆瓣条目按 (mediaType, tmdbId) 去重，独有候选按
    popularity 降序取 quota 条。地区按出品国家（剧集 origin_country，
    电影逐条查详情 production_countries，仅入选条目）。日志输出
    候选/重合/独有/补入数供干跑评估增量。失败抛错由调用方兜底。
    """
    if not tmdb.enabled or quota <= 0:
        print("  TMDB 补充源: 跳过（无 key 或配额 0）")
        return []
    today_d = datetime.strptime(today, "%Y-%m-%d").date()
    deadline = (today_d + timedelta(days=90)).isoformat()
    have = {(i.get("mediaType"), i.get("tmdbId")) for i in existing_items}
    candidates, overlap = [], 0
    for media_type, date_key in (("movie", "primary_release_date"),
                                 ("tv", "first_air_date")):
        raw_count = 0
        for page in range(1, 6):
            data = tmdb._get(f"/discover/{media_type}", {
                "language": "zh-CN", "include_adult": "false",
                "sort_by": "popularity.desc", "page": page,
                f"{date_key}.gte": today, f"{date_key}.lte": deadline,
            })
            results = data.get("results") or []
            if not results:
                break
            for r in results:
                date = r.get("release_date") or r.get("first_air_date") or ""
                if not (today <= date <= deadline):
                    continue
                if not r.get("poster_path"):
                    continue
                if float(r.get("popularity") or 0) < TMDB_UPCOMING_MIN_POPULARITY:
                    continue
                if UPCOMING_EXCLUDED_TMDB_GENRE_IDS[media_type] & \
                        set(r.get("genre_ids") or []):
                    continue  # 保留纪录/动漫；剧排综艺类，影排音乐演唱会
                raw_count += 1
                key = (media_type, int(r["id"]))
                if key in have:
                    overlap += 1
                    continue
                have.add(key)  # 同源内部去重
                candidates.append((media_type, r, date))
        print(f"  TMDB 补充源 {media_type}: 门槛后候选 {raw_count}")
    candidates.sort(key=lambda x: -float(x[1].get("popularity") or 0))
    print(f"  TMDB 补充源: 候选 {len(candidates) + overlap}，与豆瓣重合 "
          f"{overlap}，独有增量 {len(candidates)}，配额 {quota}")
    items = []
    for media_type, r, date in candidates[:quota]:
        codes = [str(c) for c in (r.get("origin_country") or [])]
        if not codes and media_type == "movie":
            try:
                detail = tmdb._get(f"/movie/{r['id']}", {"language": "zh-CN"})
                codes = [str(c.get("iso_3166_1") or "")
                         for c in detail.get("production_countries") or []]
            except Exception as e:
                print(f"  ! TMDB 补充源详情失败 {r.get('title')}: {e}",
                      file=sys.stderr)
        region = next((COUNTRY_REGION_NAMES[c] for c in codes
                       if c in COUNTRY_REGION_NAMES), "")
        items.append({
            "title": str(r.get("title") or r.get("name") or "").strip(),
            "mediaType": media_type,
            "tmdbId": int(r["id"]),
            "id": int(r["id"]),
            "doubanId": "",
            "releaseDate": date,
            "genreTitle": ",".join(
                TMDB_GENRE_NAMES[g] for g in (r.get("genre_ids") or [])
                if g in TMDB_GENRE_NAMES),
            "rating": round(float(r.get("vote_average") or 0), 1),
            "doubanRating": 0,
            "posterPath": r.get("poster_path") or "",
            "backdropPath": r.get("backdrop_path") or r.get("poster_path") or "",
            "description": str(r.get("overview") or "")[:500],
            "episodeText": "",
            "region": region,
            "origin": codes,
            "popularity": round(float(r.get("popularity") or 0), 1),
            "source": "tmdb",
        })
    items = [i for i in items if i["title"]]
    print(f"  TMDB 补充源: 实际补入 {len(items)} 条 "
          f"（电影 {sum(1 for i in items if i['mediaType'] == 'movie')} / "
          f"剧集 {sum(1 for i in items if i['mediaType'] == 'tv')}）")
    return items


def fetch_upcoming(fetcher, tmdb, today, max_items=64, prev_items=None,
                   hot_items=None):
    """新剧来袭：豆瓣即将播出榜单（剧+电影）全量 -> 筛选/清洗 -> TMDB 匹配。

    筛选：pubdate 精确日期、今天起 90 天内，今日上线即使 is_released 也保留；清洗：国产动画想看<50、
    国产高季数>=10 季且想看<200 先丢（省 TMDB 请求），同 TMDB ID 只留最早；
    TMDB 必须匹配上才保留；按上线日期升序、最多 max_items 条。候选已按
    日期升序处理，集满即停与全量筛完再截断等价。今日条目上线后会从 coming_soon 榜单下架，靠上一版保留（releaseDate==今天
    且已 TMDB 匹配）+ 桌面搜索 sort=R 今日补齐；hot 参数保留兼容旧调用。
    """
    today_d = datetime.strptime(today, "%Y-%m-%d").date()
    deadline = today_d + timedelta(days=90)
    pool = []  # (release_date, media_type, raw, region, wish)
    for media_type in ("tv", "movie"):
        subjects = fetch_coming_soon(fetcher, media_type)
        kept = 0
        for raw in subjects:
            if raw.get("type") != media_type:
                continue
            dated = []
            for entry in raw.get("pubdate") or []:
                m = re.match(r"(\d{4})-(\d{2})-(\d{2})(?:\(([^)]*)\))?",
                             str(entry).strip())
                if m:
                    dated.append((f"{m.group(1)}-{m.group(2)}-{m.group(3)}",
                                  m.group(4) or ""))
            dated = [d for d in dated
                     if today_d.isoformat() <= d[0] <= deadline.isoformat()]
            if not dated:
                continue
            dated.sort()
            release_date, region = dated[0]
            # 今日上线到下午会被豆瓣标 is_released，仍算新片保留；
            # 已播出且日期不是今天的丢弃（过去日期已由 dated 过滤）
            if raw.get("is_released") and release_date != today_d.isoformat():
                continue
            wish = raw.get("wish_count")
            wish = int(wish) if isinstance(wish, (int, float)) else 0
            pool.append((release_date, media_type, raw, region, wish))
            kept += 1
        print(f"  coming_soon {media_type}: 全量 {len(subjects)}，90天内入池 {kept}")
    # 今日补齐：上线当天的条目会从 coming_soon 下架（实测 2027-01-01
    # 榜单里 1 月 1 日 0 条）。常态靠上一版保留（见文末），仅当上一版
    # 没有今日已匹配条目时才用桌面搜索 sort=R 首屏补齐，逐条核详情
    # pubdate==今天，按想看人数取前 12，清洗/TMDB 口径一致。
    today_s = today_d.isoformat()
    prev_today = [i for i in prev_items or []
                  if i.get("releaseDate") == today_s and i.get("tmdbId")
                  and not upcoming_excluded_reason(
                      i.get("mediaType"),
                      str(i.get("genreTitle") or "").split(","))]
    if not prev_today:
        known = {str(x[2].get("id")) for x in pool}
        supplement = []
        for tag, media_type in (("电视剧", "tv"), ("电影", "movie")):
            try:
                data = fetcher.get_json(
                    "https://movie.douban.com/j/new_search_subjects",
                    params={"sort": "R", "range": "0,10", "tags": tag, "start": 0},
                    mobile=False, referer="https://movie.douban.com/explore")
            except Exception as e:
                print(f"  ! 今日补齐搜索失败 {tag}: {e}", file=sys.stderr)
                continue
            for row in data.get("data") or []:
                douban_id = str(row.get("id") or "")
                if not douban_id or douban_id in known:
                    continue
                try:
                    d = fetcher.get_json(
                        f"https://m.douban.com/rexxar/api/v2/{media_type}/{douban_id}",
                        retries=2, timeout=15)
                except Exception:
                    continue
                regions = [m.group(4) or "" for m in
                           (PUBDATE_RE.search(str(e)) for e in d.get("pubdate") or [])
                           if m and f"{m.group(1)}-{m.group(2)}-{m.group(3)}" == today_s]
                if not regions:
                    continue
                wish = d.get("wish_count")
                wish = int(wish) if isinstance(wish, (int, float)) else 0
                supplement.append((today_s, media_type, d, regions[0], wish))
                known.add(douban_id)
        supplement.sort(key=lambda x: -x[4])
        pool.extend(supplement[:12])
        print(f"  今日补齐: 候选 {len(supplement)}，入池 {min(len(supplement), 12)}")
    # 日期升序；同日按想看人数降序（电影同日不被剧集挤掉）
    pool.sort(key=lambda x: (x[0], -x[4]))

    items, seen_tmdb, pre_dropped, unmatched, deduped = [], set(), 0, 0, 0
    genre_dropped = {}   # (media_type, 类型) -> [条数, 样本标题...]
    wish_dropped = {}    # media_type -> [条数, 样本(标题,想看)...]
    for release_date, media_type, raw, region, wish in pool:
        if len(items) >= max_items:
            break
        genres = [str(g) for g in raw.get("genres") or []]
        season = extract_season(raw.get("title")) if media_type == "tv" else None
        reason = upcoming_excluded_reason(media_type, genres)
        if reason:
            pre_dropped += 1
            slot = genre_dropped.setdefault((media_type, reason), [0, []])
            slot[0] += 1
            if len(slot[1]) < 3:
                slot[1].append(str(raw.get("title") or ""))
            continue
        if region == "中国大陆" and season and season >= 10 and wish < 200:
            pre_dropped += 1
            continue
        if wish < DOUBAN_UPCOMING_MIN_WISH[media_type]:
            pre_dropped += 1
            slot = wish_dropped.setdefault(media_type, [0, []])
            slot[0] += 1
            if len(slot[1]) < 5:
                slot[1].append(f"{raw.get('title')}({wish})")
            continue
        item = base_item(raw, media_type)
        if not item["title"] or not item["doubanId"]:
            continue
        item["releaseDate"] = release_date
        item["region"] = region
        if genres:
            item["genreTitle"] = ",".join(genres)
        if raw.get("intro"):
            item["description"] = str(raw["intro"])[:500]
        if not item["posterPath"] and raw.get("cover_url"):
            item["posterPath"] = item["backdropPath"] = str(raw["cover_url"])
        platform = platform_from_vendor_icons(raw)
        if not platform and raw.get("vendors"):
            platform = str((raw["vendors"][0] or {}).get("title") or "")
        if platform:
            item["platform"] = platform
        if wish > 0:
            item["wishCount"] = wish
        if not tmdb.match_upcoming(item, region, genres):
            unmatched += 1
            continue
        if not item.get("posterPath"):
            pre_dropped += 1  # 无海报过滤（乱七八糟条目）
            continue
        key = (media_type, item["tmdbId"])
        if key in seen_tmdb:  # 日期升序处理，先到即最早
            deduped += 1
            continue
        seen_tmdb.add(key)
        item["source"] = "douban"
        items.append(item)
    # 上一版今日条目保留：昨天还是「明天」入选的，今天上线后榜单下架，
    # 已 TMDB 匹配的直接保留排最前（今日徽标靠它），未匹配的不带回。
    if prev_today:
        have = {(i.get("mediaType"), i.get("tmdbId")) for i in items}
        have_db = {i.get("doubanId") for i in items}
        keep = [i for i in prev_today
                if (i.get("mediaType"), i.get("tmdbId")) not in have
                and i.get("doubanId") not in have_db]
        items = (keep + items)[:max_items]
        print(f"  上一版今日保留 {len(keep)} 条")
    for (mt, reason), (n, samples) in sorted(genre_dropped.items()):
        print(f"  upcoming 类型过滤 {mt}/{reason}: {n} 条，样本 {'、'.join(samples)}")
    for mt, (n, samples) in sorted(wish_dropped.items()):
        print(f"  upcoming 想看门槛 {mt}>={DOUBAN_UPCOMING_MIN_WISH[mt]}: "
              f"过滤 {n} 条，样本 {'、'.join(samples)}")
    print(f"  upcoming 池 {len(pool)}，清洗丢 {pre_dropped}，TMDB 未匹配丢 "
          f"{unmatched}，同 TMDB 去重 {deduped}，豆瓣保留 {len(items)}")
    for i in items:  # 上一版今日保留条目补来源标注
        i.setdefault("source", "douban")
    # TMDB 补充源独立配额：豆瓣 64 条口径不变，总上限 80；失败不拖垮主源
    try:
        quota = min(TMDB_UPCOMING_QUOTA, 80 - len(items))
        items = items + fetch_tmdb_upcoming_supplement(tmdb, today, items, quota)
    except Exception as e:
        print(f"  ! TMDB 补充源失败，仅豆瓣条目: {e}", file=sys.stderr)
    items.sort(key=lambda i: (str(i.get("releaseDate") or ""),
                              -int(i.get("wishCount") or 0)))
    print(f"  upcoming 合计 {len(items)} 条")
    return items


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
    # 增量：热评复用上一版，只抓新增条目（热评变化慢，旧条目不重抓）
    comments = dict(prev_hot.get("comments") or {})
    if tmdb.enabled and args.comments_per_channel > 0:
        wanted = {}
        for channel in CHANNELS:
            for item in (hot.get(channel) or [])[:args.comments_per_channel]:
                if item.get("tmdbId"):
                    wanted[f"{item['mediaType']}.{item['tmdbId']}"] = item
        got = 0
        for key, item in wanted.items():
            if key in comments:
                continue  # 已有热评复用，不重复请求
            try:
                c = fetch_hot_comment(fetcher, item)
            except Exception as e:
                print(f"  ! 热评失败 {item['title']}: {e}", file=sys.stderr)
                continue
            if c:
                comments[key] = c
                got += 1
        comments = {k: v for k, v in comments.items() if k in wanted}
        print(f"comments: 新抓 {got}，复用 {len(comments)-got}/{len(wanted)} 条热评")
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
