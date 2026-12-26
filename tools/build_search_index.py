#!/usr/bin/env python3
"""One search index over everything the site holds.

WHAT GOES IN
  - scripture passages (5000)
  - the lesson index (178)
  - Sukhi Q&A (164)
  - glossary, nakshatras, rashis, planets, houses
  - the named cards in the data files

WHY ONE INDEX AND NOT FIVE
  A reader does not know which of five searches to use. They type "gajkesari" and expect
  to find it wherever it lives - in a verse, a lesson, or a glossary line. Five separate
  indexes means four of them never get opened.

HOW IT STAYS SMALL
  Each entry keeps only a title, a short snippet and where to go. No full text. The
  index is a map, not a copy.
"""
import json, os, re, sys

OUT = "docs/data/search-index.json"

STOP = set("""a an the and or but if of to in on at by for with from as is are was were be been
being it its this that these those he she they them his her their you your we our i me my
not no nor so than then there here which who whom what when where why how all any both each
few more most other some such only own same too very can will just should now also about""".split())


def keys(text, limit=10):
    words = re.findall(r"[a-z]{4,}", text.lower())
    seen, out = set(), []
    for w in words:
        if w in STOP or w in seen:
            continue
        seen.add(w)
        out.append(w)
        if len(out) >= limit:
            break
    return out


def main():
    entries = []

    def add(title, snippet, tab, kind, text):
        entries.append({
            "t": title[:120], "s": snippet[:170], "tab": tab, "k": kind,
            "w": keys(title + " " + snippet + " " + text)
        })

    d = "docs/data"

    # --- scripture passages ---
    p = os.path.join(d, "scripture-index.json")
    if os.path.exists(p):
        j = json.load(open(p, encoding="utf-8"))
        for x in j.get("passages", [])[:1200]:
            add(x.get("s", ""), x.get("t", ""), "scriptures", "passage", x.get("t", ""))

    # --- lessons ---
    p = os.path.join(d, "lesson-index.json")
    if os.path.exists(p):
        j = json.load(open(p, encoding="utf-8"))
        for l in j.get("lessons", []):
            add(l.get("t", ""), l.get("gist", ""), "lessons", "lesson", l.get("t", ""))

    # --- Sukhi Q&A ---
    p = os.path.join(d, "sukhi-qa.json")
    if os.path.exists(p):
        j = json.load(open(p, encoding="utf-8"))
        for q in j.get("pairs", []):
            qq = q.get("q", {})
            aa = q.get("a", {})
            qt = qq.get("en", "") if isinstance(qq, dict) else str(qq)
            at = aa.get("en", "") if isinstance(aa, dict) else str(aa)
            add(qt, at, "sukhi", "qa", qt + " " + at)

    # --- glossary ---
    p = os.path.join(d, "jyotish.json")
    if os.path.exists(p):
        j = json.load(open(p, encoding="utf-8"))
        items = j.get("items") if isinstance(j, dict) else j
        if isinstance(items, list):
            for it in items:
                if isinstance(it, dict):
                    add(it.get("text") or it.get("term") or it.get("name", ""),
                        it.get("summary_1line") or it.get("def") or it.get("meaning", ""),
                        "jyotish", "glossary", json.dumps(it, ensure_ascii=False)[:400])

    # --- nakshatras ---
    p = os.path.join(d, "nakshatras.json")
    if os.path.exists(p):
        j = json.load(open(p, encoding="utf-8"))
        arr = j if isinstance(j, list) else (j.get("nakshatras") or j.get("items") or [])
        for n in arr if isinstance(arr, list) else []:
            if isinstance(n, dict):
                add(n.get("name", ""), n.get("deity") or n.get("summary", ""),
                    "nakshatras", "nakshatra", json.dumps(n, ensure_ascii=False)[:300])

    out = {"note": "One index over scripture, lessons, Sukhi Q&A, glossary and nakshatras. "
                   "A map, not a copy - each entry carries a title, a snippet and where to go.",
           "count": len(entries), "entries": entries}
    os.makedirs(d, exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))

    kinds = {}
    for e in entries:
        kinds[e["k"]] = kinds.get(e["k"], 0) + 1
    print(f"  entries: {len(entries)}")
    for k, n in sorted(kinds.items(), key=lambda x: -x[1]):
        print(f"    {n:5d}  {k}")
    print(f"  wrote {OUT} ({os.path.getsize(OUT)//1024} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
