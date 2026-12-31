#!/usr/bin/env python3
"""离线单测：解析器 / 标题清洗 / 失败保留上一版。python3 -m unittest -v"""
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import build_lists as bl

BGM_HTML = """
<ul id="browserItemList"><li id="item_123" class="item odd clearit" >
<a href="/subject/123" class="subjectCover cover ll coverPortrait"><span class="image">
<img src="//lain.bgm.tv/r/400/pic/cover/l/aa/bb/123_x.jpg" class="cover" loading="lazy" />
</span></a><div class="inner"><h3><a href="/subject/123" class="l">测试番剧</a>
<small class="grey">テスト</small></h3>
<span class="rank"><small>Rank </small>42</span>
<p class="info tip"> 12话 / 2026年10月3日 / 某监督 </p>
<p class="rateInfo"><span class="starstop-s"></span> <small class="fade">7.8</small>
<span class="tip_j">(7719人评分)</span></p></div></li></ul>
"""

ANI_HTML = """
<a class="theme-list-main" href="animeRef.php?sn=999">
<div class="theme-img-block"><img class="theme-img" src="https://p2.bahamut.com.tw/x.jpg"></div>
<div class="theme-info-block"><p class="theme-name">測試動畫 第二季</p>
<p class="theme-time">年份：2026</p><p>動作 奇幻</p><p>12.3萬次觀看</p></div></a>
"""


class TestParsers(unittest.TestCase):
    def test_bangumi(self):
        items = bl.parse_bangumi_trends(BGM_HTML)
        self.assertEqual(len(items), 1)
        it = items[0]
        self.assertEqual(it["title"], "测试番剧")
        self.assertEqual(it["originalTitle"], "テスト")
        self.assertEqual(it["releaseDate"], "2026-10-03")
        self.assertEqual(it["bgmRating"], 7.8)
        self.assertEqual(it["bgmVotes"], 7719)
        self.assertTrue(it["sourceCover"].startswith("https://"))

    def test_anigamer(self):
        items = bl.parse_anigamer_list(ANI_HTML)
        self.assertEqual(len(items), 1)
        it = items[0]
        self.assertEqual(it["sourceId"], 999)
        self.assertEqual(it["year"], "2026")
        self.assertEqual(it["views"], 123000)
        self.assertIn("動作", it["labels"])

    def test_clean_title(self):
        self.assertEqual(bl.clean_title("喜人奇妙夜 第3季"), "喜人奇妙夜")
        self.assertEqual(bl.clean_title("凡人修仙传年番"), "凡人修仙传")
        self.assertEqual(bl.clean_title("某番 Season 2"), "某番")


class TestRetainPrevious(unittest.TestCase):
    def test_failure_keeps_previous_and_writes_status(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            prev = {"generated_at": "2026-12-01T00:00:00+08:00",
                    "lists": {"monthly": {"1": [{"title": "旧"}]}}}
            (out / "anigamer-hot.json").write_text(
                json.dumps(prev), encoding="utf-8")
            with mock.patch.object(
                    bl, "http_get_text",
                    side_effect=bl.FetchError("HTTP 403 test")), \
                 mock.patch.dict("os.environ", {}, clear=True):
                rc = bl.main(["--only", "anigamer", "--out", str(out)])
            self.assertEqual(rc, 1)
            kept = json.loads((out / "anigamer-hot.json").read_text())
            self.assertEqual(kept["generated_at"], prev["generated_at"])
            status = json.loads((out / "anigamer-status.json").read_text())
            self.assertFalse(status["ok"])
            self.assertTrue(status["retained_previous"])
            self.assertIn("403", status["reason"])

    def test_no_previous_no_fake_file(self):
        with tempfile.TemporaryDirectory() as td:
            out = Path(td)
            with mock.patch.object(
                    bl, "http_get_text",
                    side_effect=bl.FetchError("HTTP 403 test")), \
                 mock.patch.dict("os.environ", {}, clear=True):
                rc = bl.main(["--only", "anigamer", "--out", str(out)])
            self.assertEqual(rc, 1)
            self.assertFalse((out / "anigamer-hot.json").exists())
            self.assertTrue((out / "anigamer-status.json").exists())


if __name__ == "__main__":
    unittest.main()
