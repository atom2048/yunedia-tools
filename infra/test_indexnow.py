#!/usr/bin/env python3
"""Unit tests for the IndexNow support in deploy.py.

The feature is opt-in and disabled by default (INDEXNOW_ENABLED +
INDEXNOW_KEY); these tests cover only the local logic — URL
collection from the built sitemap and the request shape of a
submission via a fake opener. No network call is made and no URL
is ever submitted from tests.

Run: python3 -m unittest infra.test_indexnow  (from the repo root)
     python3 infra/test_indexnow.py
"""
import json
import os
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import deploy  # noqa: E402


def make_dist(sitemap_urls, files):
    dist = tempfile.mkdtemp()
    if sitemap_urls is not None:
        body = "".join(f"<url><loc>{u}</loc></url>" for u in sitemap_urls)
        with open(os.path.join(dist, "sitemap.xml"), "w") as f:
            f.write(f'<?xml version="1.0"?><urlset>{body}</urlset>')
    for rel in files:
        full = os.path.join(dist, rel)
        os.makedirs(os.path.dirname(full), exist_ok=True)
        with open(full, "w") as f:
            f.write("<html></html>")
    return dist


class CollectTests(unittest.TestCase):
    def test_only_changed_pages_are_collected(self):
        dist = make_dist(
            [
                "https://calc.yunedia.com/",
                "https://calc.yunedia.com/percentage/",
                "https://calc.yunedia.com/discount/",
            ],
            ["index.html", "percentage/index.html", "discount/index.html"],
        )
        urls = deploy.collect_indexnow_urls(dist, {"/percentage/index.html"})
        self.assertEqual(urls, ["https://calc.yunedia.com/percentage/"])

    def test_root_and_locale_paths(self):
        dist = make_dist(
            [
                "https://calc.yunedia.com/",
                "https://calc.yunedia.com/ja/percentage/",
            ],
            ["index.html", "ja/percentage/index.html"],
        )
        urls = deploy.collect_indexnow_urls(
            dist, {"/index.html", "/ja/percentage/index.html"}
        )
        self.assertEqual(
            urls,
            [
                "https://calc.yunedia.com/",
                "https://calc.yunedia.com/ja/percentage/",
            ],
        )

    def test_assets_and_non_sitemap_files_are_ignored(self):
        dist = make_dist(
            ["https://calc.yunedia.com/percentage/"],
            ["percentage/index.html", "_astro/app.js"],
        )
        urls = deploy.collect_indexnow_urls(dist, {"/_astro/app.js"})
        self.assertEqual(urls, [])

    def test_missing_sitemap_collects_nothing(self):
        dist = make_dist(None, ["index.html"])
        self.assertEqual(deploy.collect_indexnow_urls(dist, {"/index.html"}), [])

    def test_cap_is_respected(self):
        urls_in = [f"https://calc.yunedia.com/p{i}/" for i in range(10)]
        dist = make_dist(urls_in, [f"p{i}/index.html" for i in range(10)])
        changed = {f"/p{i}/index.html" for i in range(10)}
        with mock.patch.object(deploy, "INDEXNOW_MAX_URLS", 3):
            self.assertEqual(len(deploy.collect_indexnow_urls(dist, changed)), 3)


class GateTests(unittest.TestCase):
    def test_disabled_by_default(self):
        with mock.patch.dict(os.environ, {}, clear=True):
            self.assertFalse(deploy.indexnow_enabled())

    def test_flag_without_key_stays_disabled(self):
        with mock.patch.dict(
            os.environ, {"INDEXNOW_ENABLED": "1"}, clear=True
        ):
            self.assertFalse(deploy.indexnow_enabled())

    def test_flag_and_key_enable(self):
        with mock.patch.dict(
            os.environ,
            {"INDEXNOW_ENABLED": "true", "INDEXNOW_KEY": "abc123"},
            clear=True,
        ):
            self.assertTrue(deploy.indexnow_enabled())

    def test_generated_key_shape(self):
        key = deploy.generate_indexnow_key()
        self.assertEqual(len(key), 32)
        self.assertTrue(all(c in "0123456789abcdef" for c in key))
        self.assertEqual(deploy.indexnow_key_filename(key), f"{key}.txt")


class FakeResponse:
    status = 200

    def __enter__(self):
        return self

    def __exit__(self, *args):
        return False


class SubmitTests(unittest.TestCase):
    def test_groups_by_host_and_shapes_payload(self):
        seen = []

        def fake_opener(req, timeout=None):
            seen.append(req)
            return FakeResponse()

        results = deploy.submit_indexnow(
            [
                "https://calc.yunedia.com/percentage/",
                "https://calc.yunedia.com/",
                "https://timer.yunedia.com/",
            ],
            "deadbeef",
            opener=fake_opener,
        )
        self.assertEqual(
            results, {"calc.yunedia.com": 200, "timer.yunedia.com": 200}
        )
        self.assertEqual(len(seen), 2)
        calc_req = next(
            r for r in seen if b"calc.yunedia.com" in r.data
        )
        payload = json.loads(calc_req.data)
        self.assertEqual(payload["host"], "calc.yunedia.com")
        self.assertEqual(payload["key"], "deadbeef")
        self.assertEqual(
            payload["keyLocation"], "https://calc.yunedia.com/deadbeef.txt"
        )
        self.assertEqual(
            sorted(payload["urlList"]),
            ["https://calc.yunedia.com/", "https://calc.yunedia.com/percentage/"],
        )


if __name__ == "__main__":
    unittest.main()
