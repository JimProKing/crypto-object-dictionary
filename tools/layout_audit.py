"""화면 깨짐 검사.  python tools/layout_audit.py   (playwright 필요: pip install playwright && playwright install chromium)

모든 객체·모듈을 실제 브라우저로 그려 보고 아래를 찾는다.
  narrow   글자 몇 개 폭으로 눌려 세로로 줄줄이 꺾인 글 (사진의 '장난/감: 1바/이트')
  hscroll  페이지 전체가 가로로 넘친다
  overflow 상자 밖으로 삐져나와 잘리는 내용 (예시 칸 · 코드 칸 · 그림)
  markup   화면에 그대로 드러난 표기 기호 (`  **  ==  !!)
  tall     촬영 모드에서 한 장이 화면에 안 들어간다
화면 폭: 데스크톱 1440, 노트북 1024, 모바일 390. 마인드맵 오른쪽 칸, 손계산, 촬영 모드까지 본다.
"""
import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = lambda p: ROOT.joinpath(p).as_uri()

PROBE = r"""
(scope) => {
  const out = [];
  const root = document.querySelector(scope) || document.body;
  const name = el => {
    const m = el.closest('.mod, .panel, .sp, .ohead, .papers, .home, .hero');
    return (m && m.id ? m.id : (m ? m.className.split(' ')[0] : '')) + ' ' + el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : '');
  };
  const txt = el => (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50);
  // 1) 글자 몇 개 폭으로 눌린 글
  for (const el of root.querySelectorAll('*')) {
    if (el.closest('svg') || el.offsetParent === null) continue;
    // 글 조각(텍스트 노드)마다 실제로 몇 줄로 꺾였는지 잰다
    const r = el.getBoundingClientRect(), fs = parseFloat(getComputedStyle(el).fontSize);
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || n.textContent.trim().length < 4) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      const tops = new Set([...rg.getClientRects()].filter(q => q.width > 0).map(q => Math.round(q.top)));
      if (tops.size >= 3 && r.width < fs * 6) { out.push(['narrow', name(el), Math.round(r.width) + 'px ' + tops.size + '줄', txt(el)]); break; }
    }
  }
  // 2) 상자 밖으로 넘침
  for (const el of root.querySelectorAll('.ex, .fig, .cg-c, .cg-n, .key, .trap, h1, h2, h3, .sum li, .toc a, .pc, .chip')) {
    if (el.offsetParent === null) continue;
    const ox = getComputedStyle(el).overflowX;
    // 상자 안 가로 스크롤은 깨짐이 아니다. 다만 넓은 화면에서 생기면 'scroll' 로 따로 센다
    if (el.scrollWidth > el.clientWidth + 2 && ox !== 'visible') out.push([ox === 'hidden' ? 'overflow' : 'scroll', name(el), el.scrollWidth + ' > ' + el.clientWidth, txt(el)]);
    if (ox === 'visible') {
      const pr = el.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect();
      const inScroller = (() => { for (let p = el.parentElement; p; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return true; return false; })();
      if (r.right > pr.right + 4 && !inScroller) out.push(['overflow', name(el), 'right ' + Math.round(r.right - pr.right) + 'px', txt(el)]);
    }
  }
  // 3) 드러난 표기 기호
  for (const el of root.querySelectorAll('.key, .trap, h3, h2, .cg-n, .one, .sum li, .toc a, .panel p, .panel li')) {
    if (el.offsetParent === null) continue;
    const c = el.cloneNode(true); c.querySelectorAll('code').forEach(x => x.remove());
    const t = c.textContent;
    if (/`|\*\*|==|!!/.test(t)) out.push(['markup', name(el), '', t.trim().slice(0, 60)]);
  }
  // 4) 떠 있는 조작 상자끼리 겹침 (마인드맵 버튼 · 범례 · 안내, 실습설명서 도구, 연락처)
  const floats = [...document.querySelectorAll('.bar button, .legend, .hint, .tools button, .fbar, .dock, .gnav')].filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed');
  for (let i = 0; i < floats.length; i++) for (let j = i + 1; j < floats.length; j++) {
    const a = floats[i], b = floats[j];
    if (a.contains(b) || b.contains(a)) continue;
    const p = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    if (!p.width || !q.width) continue;
    const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (w > 2 && h > 2) out.push(['overlap', name(a) + ' × ' + name(b), Math.round(w) + 'x' + Math.round(h), txt(a).slice(0, 14) + ' / ' + txt(b).slice(0, 14)]);
  }
  if (document.documentElement.scrollWidth > innerWidth + 2) {
    // 화면 오른쪽 밖으로 나간 요소 중 가장 바깥 것을 범인으로 적는다
    const bad = [...root.querySelectorAll('*')].filter(e => !e.closest('svg') && e.getBoundingClientRect().right > innerWidth + 2 && getComputedStyle(e).position !== 'fixed');
    const top = bad.filter(e => !bad.includes(e.parentElement)).slice(0, 3);
    out.push(['hscroll', location.pathname.split('/').pop() + location.hash, document.documentElement.scrollWidth + ' > ' + innerWidth, top.map(e => name(e) + ' "' + txt(e).slice(0, 20) + '"').join(' | ')]);
  }
  return out;
}
"""


def main():
    found = {}
    def add(where, items):
        for k, el, info, t in items:
            key = (k, where.split('@')[0] + ' ' + el, t)
            found.setdefault(key, set()).add(where.split('@')[-1] + (' ' + info if info else ''))

    with sync_playwright() as pw:
        b = pw.chromium.launch()
        pg = b.new_page()
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL("lab.html"))
        objs = pg.evaluate("LAB.objs.map(o => [o.id, o.mods.map(m => m.id)])")

        # 겹침만 여러 폭에서 빠르게 (마인드맵 · 실습설명서 · 손계산)
        for w in [1920, 1600, 1440, 1366, 1280, 1180, 1100, 1024, 960, 900, 820, 768, 600, 480, 390, 360]:
            pg.set_viewport_size({"width": w, "height": 800})
            for p in ["mindmap.html", "lab.html", "showcase.html", "index.html"]:
                pg.goto(URL(p)); pg.wait_for_timeout(250)
                add(f"{p}@{w}", [x for x in pg.evaluate(PROBE, "body") if x[0] in ("overlap", "narrow", "hscroll")])
            pg.goto(URL("mindmap.html")); pg.wait_for_timeout(250)
            pg.evaluate("document.querySelector('[data-v=flow]').click()"); pg.wait_for_timeout(150)
            add(f"mindmap 흐름@{w}", [x for x in pg.evaluate(PROBE, "body") if x[0] in ("overlap", "narrow")])

        for w, h in [(1440, 900), (1024, 768), (390, 844)]:
            pg.set_viewport_size({"width": w, "height": h})
            # 실습설명서: 객체마다
            for oid, mods in objs:
                pg.goto(URL("lab.html") + "#" + oid)
                pg.wait_for_timeout(60)
                add(f"lab#{oid}@{w}", pg.evaluate(PROBE, "main"))
            # 처음 · 손계산
            for p in ["index.html", "showcase.html"]:
                pg.goto(URL(p)); pg.wait_for_timeout(150)
                add(f"{p}@{w}", pg.evaluate(PROBE, "body"))
            # 마인드맵 오른쪽 칸: 객체, 모듈마다
            pg.goto(URL("mindmap.html")); pg.wait_for_timeout(300)
            for oid, mods in objs:
                pg.evaluate("id => { sel = { o: LAB.byId[id] }; panel(); }", oid)
                add(f"mindmap {oid}@{w}", pg.evaluate(PROBE, "#panel"))
                for mid in mods:
                    pg.evaluate("([o, m]) => { const ob = LAB.byId[o]; sel = { o: ob, m: ob.mods.find(x => x.id === m) }; panel(); }", [oid, mid])
                    add(f"mindmap {oid}--{mid}@{w}", pg.evaluate(PROBE, "#panel"))

        # 촬영 모드: 한 장이 화면에 들어오는가
        for w, h in [(1440, 900), (1280, 720)]:
            pg.set_viewport_size({"width": w, "height": h})
            for oid, mods in objs:
                for mid in mods:
                    pg.goto(URL("lab.html") + "#" + oid + "--" + mid)
                    pg.evaluate("setFocus(true)")
                    pg.wait_for_timeout(30)
                    r = pg.evaluate("""() => { const el = document.querySelector('.mod.cur'); const z = parseFloat(el.style.zoom || 1);
                        const h = el.getBoundingClientRect().height * (CSS.supports('zoom','1') ? 1 : z); return [h, innerHeight - 54, z]; }""")
                    if r[0] > r[1] + 4:
                        found.setdefault(("tall", f"focus {oid}--{mid}", ""), set()).add(f"{w}x{h} {int(r[0])}>{int(r[1])} zoom {r[2]}")
                    add(f"focus {oid}--{mid}@{w}x{h}", pg.evaluate(PROBE, ".mod.cur"))
        b.close()

    rows = sorted(found.items())
    for (k, where, t), ws in rows:
        print(f"{k:8} {where}  [{', '.join(sorted(ws))}]  {t}")
    print(f"\n{len(rows)}건" + (" · 스크립트 오류: " + "; ".join(set(errs)) if errs else ""))
    return 1 if any(k != 'scroll' for (k, _, _), _ in rows) or errs else 0


if __name__ == "__main__":
    sys.exit(main())
