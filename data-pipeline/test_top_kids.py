import unittest

import build_top_kids as kids


def item(tid, title, **kw):
    base = {"tmdbId": tid, "id": tid, "title": title, "mediaType": "tv",
            "releaseDate": "2020-01-01", "genreTitle": "儿童,动画",
            "rating": 8.0, "posterPath": "/p.jpg", "backdropPath": "",
            "description": "", "voteCount": 100, "origin": ["AU"],
            "_genreIds": [10762, 16]}
    base.update(kw)
    return base


class TestParseCsm(unittest.TestCase):
    def test_parse_age_title(self):
        html = """
        <h3><a href="/tv-reviews/bluey">Bluey</a></h3><div>age 4+</div>
        <p>Charming Aussie pup learns through play.</p>
        <h3><a href="/x">Gravity Falls</a></h3><div>age 8+</div>
        <p>Twins mystery.</p>
        <h3><a href="/y">Bluey</a></h3><div>age 4+</div><p>dup</p>
        """
        out = kids.parse_csm(html)
        self.assertEqual([(o["title"], o["age"]) for o in out],
                         [("Bluey", 4), ("Gravity Falls", 8)])


class TestMergeKids(unittest.TestCase):
    def test_weights_bonus_age_gate(self):
        bluey = item(1, "布鲁伊", csmAge=4, _originalLanguage="en",
                     description="小狗家庭生活")
        science = item(2, "螺丝钉", origin=["RU"],
                       _originalLanguage="ru", description="科学科普")
        old = item(3, "怪诞小镇", _originalLanguage="en")
        adult = item(4, "成人动画", _genreIds=[16], origin=["JP"])
        sources = {
            "douban": [dict(science), dict(bluey)],
            "csm": [dict(bluey)],
            "imdb": [dict(bluey), dict(old)],
            "tmdb": [dict(bluey), dict(science), dict(adult)],
        }
        merged, stats = kids.merge_kids(sources, excluded_ids={3})
        titles = [m["title"] for m in merged]
        self.assertEqual(titles[0], "布鲁伊")       # 三源重合登顶
        self.assertNotIn("怪诞小镇", titles)        # CSM 年龄门外排除
        self.assertNotIn("成人动画", titles)        # 未收录且非10762
        top = merged[0]
        expect = (25 / 12 + 35 / 11 + 25 / 11 + 15 / 11) * 1.05
        self.assertAlmostEqual(top["rrfScore"], round(expect, 4), places=4)
        self.assertTrue(top["englishBonus"])
        self.assertFalse(top["scienceBonus"])
        sci = [m for m in merged if m["title"] == "螺丝钉"][0]
        self.assertTrue(sci["scienceBonus"])
        self.assertFalse(sci["englishBonus"])
        self.assertEqual(stats["rrf_weights"],
                         {"douban": 25.0, "csm": 35.0,
                          "imdb": 25.0, "tmdb": 15.0})
        self.assertEqual(stats["age_gate"], 6)


if __name__ == "__main__":
    unittest.main()
