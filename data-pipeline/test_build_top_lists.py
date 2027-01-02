#!/usr/bin/env python3
"""离线单测：高分综合 RRF（豆瓣45/IMDb35/TMDB20、k=10、TMDB 贝叶斯
m=300 重排、单源近2年新作候选尾部）。python3 -m unittest test_build_top_lists -v"""
import unittest
from datetime import date

import build_top_lists as top

TODAY = date(2027, 1, 3)


def item(tmdb_id, title, media="tv", rating=8.5, votes=2000,
         release="2010-01-01", **kw):
    return {"tmdbId": tmdb_id, "id": tmdb_id, "title": title,
            "mediaType": media, "releaseDate": release, "genreTitle": "剧情",
            "rating": rating, "posterPath": "", "backdropPath": "",
            "description": "", "voteCount": votes, "origin": ["CN"],
            "_genreIds": [18], **kw}


class TestRrf(unittest.TestCase):
    def test_weights_and_multi_source_consensus(self):
        # 绝命毒师式：三源都靠前综合第一；大明式豆瓣单源第1经典在前；
        # 铁拳式 TMDB 单源第1 新剧进候选尾部，不进主榜前列
        breaking = item(1, "绝命毒师", rating=8.96, votes=19462)
        daming = item(2, "大明王朝1566", release="2007-01-01")
        tiequan = item(3, "铁拳教育", rating=9.33, votes=1063,
                       release="2026-06-05")
        filler_d = [item(100 + i, f"豆瓣填充{i}") for i in range(8)]
        filler_i = [item(200 + i, f"IMDb填充{i}") for i in range(0)]
        sources = {
            "douban": [daming] + filler_d + [dict(breaking)],
            "imdb": [dict(breaking)] + filler_i,
            "tmdb": [tiequan, item(4, "TMDB第二", rating=9.0, votes=9000),
                     dict(breaking)],
        }
        merged, stats = top.merge_rrf(sources, today=TODAY)
        titles = [m["title"] for m in merged]
        self.assertEqual(titles[0], "绝命毒师")
        self.assertLess(titles.index("大明王朝1566"),
                        titles.index("铁拳教育"))
        tq = merged[titles.index("铁拳教育")]
        self.assertTrue(tq.get("candidate"))
        self.assertEqual(tq["sourceRanks"], {"tmdb": 1})
        bb = merged[0]
        self.assertEqual(set(bb["sourceRanks"]), {"douban", "imdb", "tmdb"})
        expect = 45 / (10 + 10) + 35 / (10 + 1) + 20 / (10 + bb["sourceRanks"]["tmdb"])
        self.assertAlmostEqual(bb["rrfScore"], round(expect, 4), places=4)
        self.assertEqual(stats["rrf_weights"],
                         {"douban": 45, "imdb": 35, "tmdb": 20})
        self.assertEqual(stats["rrf_k"], 10)
        self.assertGreaterEqual(stats["rrf_candidate_tail"], 1)

    def test_candidate_tail_after_main_regardless_of_score(self):
        # 单源新作即使豆瓣第1（45/11=4.09）也排在低分多源主榜之后
        new_single = item(1, "新剧单源", release="2026-12-01")
        old_multi_d = item(2, "老剧多源", release="2000-01-01")
        sources = {
            "douban": [new_single] + [item(10 + i, f"填充{i}")
                                      for i in range(30)] + [old_multi_d],
            "imdb": [item(50 + i, f"IMDb填充{i}") for i in range(30)]
                    + [dict(old_multi_d)],
            "tmdb": [],
        }
        merged, _ = top.merge_rrf(sources, today=TODAY)
        titles = [m["title"] for m in merged]
        self.assertLess(titles.index("老剧多源"), titles.index("新剧单源"))
        self.assertTrue(merged[titles.index("新剧单源")].get("candidate"))

    def test_old_single_classic_not_candidate(self):
        classic = item(1, "老经典", release="1994-01-01")
        merged, _ = top.merge_rrf(
            {"douban": [classic], "imdb": [], "tmdb": []}, today=TODAY)
        self.assertEqual(merged[0]["title"], "老经典")
        self.assertNotIn("candidate", merged[0])
        # 日期缺失不判新作
        nodate = item(2, "无日期", release="")
        merged, _ = top.merge_rrf(
            {"douban": [nodate], "imdb": [], "tmdb": []}, today=TODAY)
        self.assertNotIn("candidate", merged[0])

    def test_tmdb_bayes_rerank(self):
        # 低票高分被贝叶斯压到高票略低分之后；sources 原序不被改动
        low_vote = item(1, "低票高分", rating=9.5, votes=50)
        high_vote = item(2, "高票好剧", rating=9.0, votes=20000)
        pool = [low_vote, high_vote] + [
            item(10 + i, f"池{i}", rating=8.0, votes=1000) for i in range(8)]
        ranks, mean_c = top.tmdb_bayes_ranks(pool)
        self.assertLess(ranks[id(high_vote)], ranks[id(low_vote)])
        self.assertGreater(mean_c, 8.0)
        sources = {"douban": [], "imdb": [], "tmdb": list(pool)}
        top.merge_rrf(sources, today=TODAY)
        self.assertEqual([s["title"] for s in sources["tmdb"]],
                         [s["title"] for s in pool])

    def test_sources_order_preserved_and_no_mutation(self):
        a, b = item(1, "甲"), item(2, "乙")
        sources = {"douban": [dict(b), dict(a)], "imdb": [dict(a)],
                   "tmdb": [dict(a), dict(b)]}
        before = {k: [s["title"] for s in v] for k, v in sources.items()}
        merged, _ = top.merge_rrf(sources, today=TODAY)
        self.assertEqual({k: [s["title"] for s in v]
                          for k, v in sources.items()}, before)
        for lst in sources.values():
            for s in lst:
                self.assertNotIn("rrfScore", s)
        self.assertEqual(len(merged), 2)

    def test_same_tmdb_id_different_media_not_merged(self):
        # 纪录片榜 tv/movie 同号 id 不串（标题不同）
        tv_doc = item(1430, "纪录剧集", media="tv")
        movie_doc = item(1430, "纪录电影", media="movie")
        merged, _ = top.merge_rrf(
            {"douban": [tv_doc], "imdb": [movie_doc], "tmdb": []},
            today=TODAY)
        self.assertEqual(len(merged), 2)

    def test_cap_and_candidate_count(self):
        many = [item(i, f"剧{i}", release="2000-01-01") for i in range(500)]
        merged, stats = top.merge_rrf(
            {"douban": many, "imdb": [], "tmdb": []}, cap=400, today=TODAY)
        self.assertEqual(len(merged), 400)
        self.assertEqual(stats["rrf_union"], 500)

    def test_merge_top_tv_low_vote_exclusion_kept(self):
        low = item(1, "TMDB独有低票", votes=100, release="2000-01-01")
        kept = item(2, "正常剧", votes=2000)
        merged, excluded, _ = top.merge_top_tv(
            {"tmdb": [low, kept], "douban": [], "imdb": []}, today=TODAY)
        self.assertEqual(excluded, 1)
        self.assertEqual([m["title"] for m in merged], ["正常剧"])
        # 与豆瓣重合的低票保留
        merged, excluded, _ = top.merge_top_tv(
            {"tmdb": [dict(low)], "douban": [dict(low)], "imdb": []},
            today=TODAY)
        self.assertEqual(excluded, 0)
        self.assertEqual(len(merged), 1)


if __name__ == "__main__":
    unittest.main()
