#!/usr/bin/env python3
"""Find modules and data files that nothing else references.

WHY THIS EXISTS
  Over three days seven modules were written, reported as done, and never reached a
  screen - yogas, ashtakavarga, jaimini, chart-image, koota, festival-detail,
  forecast-ui. Each had zero callers. Code that computes and is never displayed is
  indistinguishable from code that does not exist.

  This runs the check that should have been run each time: for every module and every
  data file, is there at least one reference from somewhere other than itself?
"""
import os, re, sys

DOCS = "docs"

# Modules that are entry points and legitimately have no caller in another file.
ENTRY = {"loader.js", "sw.js", "sw-v3.js"}


def read(p):
    try:
        return open(p, encoding="utf-8", errors="ignore").read()
    except Exception:
        return ""


def main():
    files = [f for f in os.listdir(DOCS) if f.endswith(".js")]
    html = read(os.path.join(DOCS, "index.html"))
    corpus = html
    for f in files:
        corpus += "\n" + read(os.path.join(DOCS, f))

    print("== modules with no caller ==")
    orphans = []
    for f in sorted(files):
        if f in ENTRY:
            continue
        stem = f[:-3]
        # a caller is any mention of the filename, or of window.<Name> style export
        pat = re.compile(re.escape(stem))
        hits = len(pat.findall(corpus)) - len(pat.findall(read(os.path.join(DOCS, f))))
        if hits <= 0:
            orphans.append(f)
            print(f"  ORPHAN  {f}")
    if not orphans:
        print("  none")

    print()
    print("== data files with no reader ==")
    ddir = os.path.join(DOCS, "data")
    dorph = []
    for f in sorted(os.listdir(ddir)):
        if not f.endswith(".json"):
            continue
        stem = f[:-5]
        if stem not in corpus:
            dorph.append(f)
            print(f"  ORPHAN  data/{f}")
    if not dorph:
        print("  none")

    print()
    print(f"  modules: {len(orphans)} orphan of {len(files)}")
    print(f"  data:    {len(dorph)} orphan")
    return 0


if __name__ == "__main__":
    sys.exit(main())
