#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""라이브 실조작 검증 — https://changgi.github.io/proclaim/ 에서 직접 눌러 확인한다.

사용법: python3 scripts/live_check.py [URL]
"""
from __future__ import annotations

import os
import pathlib
import re
import sys

for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


def main() -> int:
    url = (sys.argv[1] if len(sys.argv) > 1 else "https://changgi.github.io/proclaim/").rstrip("/") + "/"
    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name, ok, detail=""):
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        b = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = b.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        resp = page.goto(url, wait_until="load")
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)

        check("HTTP 200", resp is not None and resp.status == 200, str(resp.status if resp else "none"))
        check("h1 하나", page.locator("h1").count() == 1)
        check("표본 점수 79.5", page.inner_text("#score") == "79.5", page.inner_text("#score"))
        check("등급 B", page.inner_text("#grade") == "B", page.inner_text("#grade"))
        check("입력 상태", "항목 12개" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        check("발견 23건", page.locator("#findings li").count() == 23, str(page.locator("#findings li").count()))
        check("여덟 신호 막대", page.locator("#axis-bars .axis").count() == 8)
        check("행 막대 12", page.locator("#row-chart .srow").count() == 12)
        check("표 12행", page.locator("#ident-table tbody tr").count() == 12)
        check("주기 지남 2", page.inner_text("#k-a") == "2", page.inner_text("#k-a"))
        check("다음 공표 지남 2", page.inner_text("#k-b") == "2", page.inner_text("#k-b"))
        check("경로 없음 2", page.inner_text("#k-c") == "2", page.inner_text("#k-c"))
        page.click('.seg2[data-code="access"]')
        page.wait_for_timeout(200)
        check("경로·검색 필터 2행", page.locator("#ident-table tbody tr").count() == 2, str(page.locator("#ident-table tbody tr").count()))
        page.click('.seg2[data-code="all"]')
        page.click('.seg[data-sev="high"]')
        check("높음 필터 5건", page.locator("#findings li").count() == 5, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')
        with page.expect_download(timeout=20000) as d1:
            page.click("#export-txt")
        with page.expect_download(timeout=20000) as d2:
            page.click("#export-json")
        with page.expect_download(timeout=20000) as d3:
            page.click("#export-csv")
        check("내보내기 3종", {d1.value.suggested_filename, d2.value.suggested_filename, d3.value.suggested_filename} ==
              {"proclaim-report.txt", "proclaim-ledger.json", "proclaim-ledger.csv"},
              f"{d1.value.suggested_filename} / {d2.value.suggested_filename} / {d3.value.suggested_filename}")

        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '100.0'", timeout=20000)
        check("갖춘 표본 100.0 A+", page.inner_text("#score") == "100.0" and page.inner_text("#grade") == "A+")
        check("갖춘 표본 지적 0", page.locator("#findings .finding--empty").count() == 1)

        page2 = ctx.new_page()
        page2.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page2.on("pageerror", lambda e: errors.append(str(e)))
        page2.goto(url + "?lang=en", wait_until="load")
        page2.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        body = page2.inner_text("body")
        ratio = len(HANGUL.findall(body)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", body)))
        check("영문판 한글 0.0000", ratio < 0.0005, f"{ratio:.4f}")
        check("영문 표본 79.5", page2.inner_text("#score") == "79.5", page2.inner_text("#score"))
        check("영문 보고서", "The verdict is" in page2.inner_text("#report-body"))

        over = page2.evaluate("() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("1920 넘침 0", over <= 0, f"{over}px")
        m = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = m.new_page()
        mp.goto(url, wait_until="load")
        mp.wait_for_timeout(1200)
        over2 = mp.evaluate("() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390px 넘침 0", over2 <= 0, f"{over2}px")
        check("콘솔 오류 0", len(errors) == 0, "; ".join(errors[:3]))
        b.close()

    ok = sum(1 for _, p_, _ in results if p_)
    print(f"\n{ok}/{len(results)} 통과")
    return 0 if ok == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
