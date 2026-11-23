#!/usr/bin/env python3
"""Unit tests for the CSP builder in deploy.py.

Regression coverage for the 2026-11-22 zero-event diagnosis: apps
whose CSP profile did not cover the analytics collector origin
served pages whose beacons were blocked by their own CSP, so the
collector stored nothing from real browsers. The fix is scan-driven
— a dist that carries the collector endpoint gets the origin added
to connect-src for that deploy.

Run: python3 -m unittest infra.test_csp  (from the repo root)
     python3 infra/test_csp.py
"""
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import deploy  # noqa: E402


def make_scan(**overrides):
    scan = {
        "hashes": [],
        "needs_inline": False,
        "has_adsense": False,
        "has_analytics": False,
        "html_files": 1,
    }
    scan.update(overrides)
    return scan


def connect_src(csp: str) -> str:
    for part in csp.split(";"):
        part = part.strip()
        if part.startswith("connect-src "):
            return part[len("connect-src "):]
    raise AssertionError(f"no connect-src in {csp}")


class ScanTests(unittest.TestCase):
    def _scan_html(self, html: bytes):
        with tempfile.TemporaryDirectory() as dist:
            with open(os.path.join(dist, "index.html"), "wb") as f:
                f.write(html)
            return deploy.scan_dist_for_csp(dist)

    def test_detects_analytics_endpoint(self):
        scan = self._scan_html(
            b'<script>const analyticsEndpoint = '
            b'"https://collect.yunedia.com/e";</script>'
        )
        self.assertTrue(scan["has_analytics"])

    def test_no_analytics_marker(self):
        scan = self._scan_html(b"<html><body>plain</body></html>")
        self.assertFalse(scan["has_analytics"])


class BuildCspTests(unittest.TestCase):
    def test_calc_with_analytics_gets_collector_origin(self):
        csp = deploy.build_csp("calc", make_scan(has_analytics=True))
        self.assertEqual(
            connect_src(csp), "'self' https://collect.yunedia.com"
        )

    def test_calc_without_analytics_stays_self_only(self):
        csp = deploy.build_csp("calc", make_scan())
        self.assertEqual(connect_src(csp), "'self'")

    def test_time_with_analytics_gets_collector_origin(self):
        csp = deploy.build_csp("time", make_scan(has_analytics=True))
        self.assertEqual(
            connect_src(csp), "'self' https://collect.yunedia.com"
        )

    def test_media_with_analytics_appends_collector_origin(self):
        csp = deploy.build_csp("media", make_scan(has_analytics=True))
        self.assertEqual(
            connect_src(csp),
            "'self' https://cdn.jsdelivr.net https://staticimgly.com "
            "https://collect.yunedia.com",
        )

    def test_broad_https_profile_not_duplicated(self):
        # qr-text / portal already allow https: — nothing is appended.
        csp = deploy.build_csp("qr-text", make_scan(has_analytics=True))
        self.assertEqual(connect_src(csp), "'self' https:")

    def test_uninstrumented_default_app_unchanged(self):
        csp = deploy.build_csp("notes", make_scan())
        self.assertEqual(connect_src(csp), "'self'")


if __name__ == "__main__":
    unittest.main()
