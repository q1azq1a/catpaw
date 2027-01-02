#!/usr/bin/env python3
"""离线单测：IMDb Most Popular 管道源（GraphQL 解析 / TMDB find 精确
匹配与缓存增量 / 失败保留上一版 / hot 权重配置）。
python3 -m unittest test_imdb_popular -v
"""
import json
import tempfile
import unittest
from datetime import datetime, timedelta
from pathlib import Path
from unittest import mock

import build_lists as bl

HERE = Path(__file__).resolve().parent


def chart_payload(rows):
    """rows: [(imdbId, title, year, rating, votes)] -> GraphQL 响应。"""
    return {"data": {"chartTitles": {"edges": [
        {"node": {"id": i, "titleText": {"text": t},
                  "releaseYear": {"year": y} if y else None,
                  "ratingsSummary": {"aggregateRating": r, "voteCount": v}}}
        for i, t, y, r, v in rows]}},
        "extensions": {"disclaimer": "Public, commercial, and/or "
                       "non-private use ... is not allowed."}}


TV_ROWS = [("tt13918446", "Harry Potter", 2026, 8.1, 69898),
           ("tt33043892", "Dexter: Resurrection", 2025, 9.0, 179183),
           ("tt26598805", "Nocturne", 2026, None, None)]
MOVIE_ROWS = [("tt0000001", "Some Movie", 2026, 7.5, 1234)]


def imdb_item(imdb_id="tt13918446", media_type="tv", title="Harry Potter"):
    item = bl.base_item(rank=1, title=title, media_type=media_type)
    item.update({"imdbId": imdb_id, "year": 2026, "imdbRating": 8.1,
                 "imdbVotes": 69898, "genreIds": [], "origin": [],
                 "source": "imdb"})
    return item


class TestParseChart(unittest.TestCase):
    def test_parse_fields_and_order(self):
        items = bl.parse_imdb_chart(chart_payload(TV_ROWS))
        self.assertEqual([i["rank"] for i in items], [1, 2, 3])
        self.assertEqual(items[0], {
            "rank": 1, "imdbId": "tt13918446",
            "sourceTitle": "Harry Potter", "year": 2026,
            "imdbRating": 8.1, "imdbVotes": 69898})
        self.assertIsNone(items[2]["imdbRating"])  # 未上映无评分不编造
        self.assertIsNone(items[2]["imdbVotes"])

    def test_parse_dedupes_and_reranks(self):
        rows = TV_ROWS + [TV_ROWS[0], ("", "无 id", 2026, 1.0, 1),
                          ("tt9999999", "", 2026, 1.0, 1)]
        items = bl.parse_imdb_chart(chart_payload(rows))
        self.assertEqual([i["imdbId"] for i in items],
                         ["tt13918446", "tt33043892", "tt26598805"])
        self.assertEqual([i["rank"] for i in items], [1, 2, 3])

    def test_parse_errors_raise(self):
        with self.assertRaises(bl.FetchError):
            bl.parse_imdb_chart({"errors": [{"message": "bad chartType"}]})
        with self.assertRaises(bl.FetchError):
            bl.parse_imdb_chart({"data": {}})

    def test_fetch_request_shape_and_min_count(self):
        captured = {}

        def fake_post(url, payload, headers=None, **kw):
            captured.update(url=url, payload=payload, headers=headers)
            return chart_payload(TV_ROWS * 20)  # 去重后仅 3 条

        with mock.patch.object(bl, "http_post_json", fake_post):
            with self.assertRaises(bl.FetchError):  # <50 条判异常
                bl.fetch_imdb_chart("MOST_POPULAR_TV_SHOWS")
        self.assertEqual(captured["url"], "https://api.graphql.imdb.com/")
        self.assertEqual(captured["headers"]["x-imdb-client-name"],
                         "imdb-web-next")
        self.assertIn("chartTitles(chart: {chartType: MOST_POPULAR_TV_SHOWS}"
                      ", first: 100)", captured["payload"]["query"])


class TestBuildImdb(unittest.TestCase):
    def test_build_without_tmdb_key_keeps_source_fields(self):
        def fake_fetch(chart_type):
            return bl.parse_imdb_chart(chart_payload(
                TV_ROWS if chart_type == "MOST_POPULAR_TV_SHOWS"
                else MOVIE_ROWS))

        with tempfile.TemporaryDirectory() as td, \
                mock.patch.dict("os.environ", {}, clear=True), \
                mock.patch.object(bl, "fetch_imdb_chart", fake_fetch):
            matcher = bl.TmdbMatcher(Path(td) / "tmdb-cache.json")
            payload = bl.build_imdb(matcher, None)
        self.assertEqual(set(payload), {"generated_at", "source",
                                        "tv", "movies"})
        self.assertEqual(len(payload["tv"]), 3)
        self.assertEqual(len(payload["movies"]), 1)
        tv0, mv0 = payload["tv"][0], payload["movies"][0]
        self.assertEqual(tv0["mediaType"], "tv")
        self.assertEqual(mv0["mediaType"], "movie")
        for it in (tv0, mv0):
            self.assertIsNone(it["tmdbId"])  # 无 key 不编造
            self.assertEqual(it["title"], it["sourceTitle"])
            self.assertEqual(it["source"], "imdb")
            self.assertEqual(it["genreIds"], [])
            self.assertEqual(it["origin"], [])
        self.assertEqual(tv0["imdbRating"], 8.1)


FIND_TV = {"tv_results": [{
    "id": 94997, "name": "哈利·波特", "first_air_date": "2026-12-25",
    "poster_path": "/p.jpg", "backdrop_path": "/b.jpg",
    "vote_average": 8.4, "vote_count": 321, "popularity": 99.5,
    "genre_ids": [18, 10765], "origin_country": ["GB", "US"],
    "overview": "简介"}], "movie_results": []}
FIND_MOVIE = {"tv_results": [], "movie_results": [{
    "id": 123, "title": "某电影", "release_date": "2026-01-02",
    "poster_path": "/mp.jpg", "backdrop_path": "/mb.jpg",
    "vote_average": 7.9, "vote_count": 456, "popularity": 50.0,
    "genre_ids": [28], "overview": "电影简介"}]}  # movie find 无 origin_country
DETAIL_MOVIE = {"origin_country": [],
                "production_countries": [{"iso_3166_1": "US"},
                                         {"iso_3166_1": "GB"}]}


class TestTmdbFindMatch(unittest.TestCase):
    def make_matcher(self, td):
        with mock.patch.dict("os.environ", {"TMDB_API_KEY": "test-key"}):
            return bl.TmdbMatcher(Path(td) / "tmdb-cache.json")

    def test_find_backfills_all_fields_and_caches(self):
        with tempfile.TemporaryDirectory() as td:
            matcher = self.make_matcher(td)
            calls = []

            def fake_get(url, headers=None, **kw):
                calls.append(url)
                self.assertIn("find/tt13918446", url)
                self.assertIn("external_source=imdb_id", url)
                return FIND_TV

            with mock.patch.object(bl, "http_get_json", fake_get):
                item = matcher.match_imdb(imdb_item())
            self.assertEqual(item["tmdbId"], 94997)
            self.assertEqual(item["id"], 94997)
            self.assertEqual(item["title"], "哈利·波特")
            self.assertEqual(item["sourceTitle"], "Harry Potter")
            self.assertEqual(item["releaseDate"], "2026-12-25")
            self.assertEqual(item["posterPath"], "/p.jpg")
            self.assertEqual(item["backdropPath"], "/b.jpg")
            self.assertEqual(item["genreTitle"], "剧情,科幻奇幻")
            self.assertEqual(item["genreIds"], [18, 10765])
            self.assertEqual(item["origin"], ["GB", "US"])
            self.assertEqual(item["rating"], 8.4)       # TMDB 分
            self.assertEqual(item["voteCount"], 321)
            self.assertEqual(item["imdbRating"], 8.1)   # IMDb 分保留
            self.assertEqual(matcher.stats["matched"], 1)

            # 缓存落盘 + 命中不重查（新 matcher 读同一缓存文件）
            matcher.save_cache()
            cache = json.loads(
                (Path(td) / "tmdb-cache.json").read_text(encoding="utf-8"))
            self.assertEqual(cache["imdb|tt13918446"]["tmdbId"], 94997)
            matcher2 = self.make_matcher(td)
            with mock.patch.object(
                    bl, "http_get_json",
                    side_effect=AssertionError("缓存命中不应重查")):
                again = matcher2.match_imdb(imdb_item())
            self.assertEqual(again["tmdbId"], 94997)
            self.assertEqual(again["genreIds"], [18, 10765])
            self.assertEqual(matcher2.stats["cached"], 1)

    def test_movie_origin_filled_from_detail(self):
        with tempfile.TemporaryDirectory() as td:
            matcher = self.make_matcher(td)

            def fake_get(url, headers=None, **kw):
                if "find/tt0000001" in url:
                    return FIND_MOVIE
                self.assertIn("movie/123", url)
                return DETAIL_MOVIE

            with mock.patch.object(bl, "http_get_json", fake_get):
                item = matcher.match_imdb(imdb_item(
                    "tt0000001", "movie", "Some Movie"))
            self.assertEqual(item["tmdbId"], 123)
            self.assertEqual(item["origin"], ["US", "GB"])
            self.assertEqual(
                matcher.cache["imdb|tt0000001"]["origin"], ["US", "GB"])

    def test_miss_cached_7_days_then_rechecked(self):
        with tempfile.TemporaryDirectory() as td:
            matcher = self.make_matcher(td)
            empty = {"tv_results": [], "movie_results": []}
            with mock.patch.object(bl, "http_get_json",
                                   return_value=empty) as get:
                matcher.match_imdb(imdb_item())
                matcher.match_imdb(imdb_item())  # 7 天内不重查
            self.assertEqual(get.call_count, 1)
            self.assertIsNone(matcher.cache["imdb|tt13918446"]["tmdbId"])

            stale = (datetime.now(bl.TZ) - timedelta(days=8)).isoformat(
                timespec="seconds")
            matcher.cache["imdb|tt13918446"]["checked_at"] = stale
            with mock.patch.object(bl, "http_get_json",
                                   return_value=FIND_TV) as get:
                item = matcher.match_imdb(imdb_item())  # 过期重查并命中
            self.assertEqual(get.call_count, 1)
            self.assertEqual(item["tmdbId"], 94997)

    def test_find_failure_not_cached_as_miss(self):
        with tempfile.TemporaryDirectory() as td:
            matcher = self.make_matcher(td)
            with mock.patch.object(bl, "http_get_json",
                                   side_effect=bl.FetchError("HTTP 500")):
                item = matcher.match_imdb(imdb_item())
            self.assertIsNone(item["tmdbId"])
            self.assertNotIn("imdb|tt13918446", matcher.cache)


class TestRetainPreviousAndConfig(unittest.TestCase):
    def test_failure_keeps_previous(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            prev = {"generated_at": "2027-01-01T00:00:00+08:00",
                    "tv": [{"title": "旧"}], "movies": []}
            (out / "imdb-popular.json").write_text(
                json.dumps(prev), encoding="utf-8")
            with mock.patch.object(
                    bl, "http_post_json",
                    side_effect=bl.FetchError("HTTP 403 test")), \
                    mock.patch.dict("os.environ", {}, clear=True):
                rc = bl.main(["--only", "imdb", "--out", str(out)])
            self.assertEqual(rc, 1)
            kept = json.loads((out / "imdb-popular.json").read_text())
            self.assertEqual(kept, prev)
            status = json.loads((out / "pipeline-status.json").read_text())
            self.assertFalse(status["sources"]["imdb"]["ok"])
            self.assertTrue(status["sources"]["imdb"]["retained_previous"])

    def test_no_previous_no_fake_file(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            with mock.patch.object(
                    bl, "http_post_json",
                    side_effect=bl.FetchError("HTTP 403 test")), \
                    mock.patch.dict("os.environ", {}, clear=True):
                rc = bl.main(["--only", "imdb", "--out", str(out)])
            self.assertEqual(rc, 1)
            self.assertFalse((out / "imdb-popular.json").exists())

    def test_main_success_writes_file(self):
        def fake_fetch(chart_type):
            return bl.parse_imdb_chart(chart_payload(
                TV_ROWS if chart_type == "MOST_POPULAR_TV_SHOWS"
                else MOVIE_ROWS))

        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            with mock.patch.object(bl, "fetch_imdb_chart", fake_fetch), \
                    mock.patch.dict("os.environ", {}, clear=True):
                rc = bl.main(["--only", "imdb", "--out", str(out)])
            self.assertEqual(rc, 0)
            payload = json.loads((out / "imdb-popular.json").read_text())
            self.assertEqual(len(payload["tv"]), 3)
            self.assertEqual(len(payload["movies"]), 1)
            status = json.loads((out / "pipeline-status.json").read_text())
            self.assertEqual(status["sources"]["imdb"]["count"],
                             {"tv": 3, "movies": 1})

    def test_hot_weights_config(self):
        cfg = json.loads((HERE / "config" / "ranking.json").read_text(
            encoding="utf-8"))
        self.assertEqual(cfg["hot"]["weights"],
                         {"douban": 45, "imdb": 35, "tmdb": 20})


if __name__ == "__main__":
    unittest.main()
