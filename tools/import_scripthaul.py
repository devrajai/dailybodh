#!/usr/bin/env python3
"""Import ScriptHaul playlists into the Daily Bodh Lal Kitab lesson index.

ScriptHaul exports a YouTube playlist as a ZIP (or folder) containing
``manifest.json`` plus ``transcripts/*.txt``. This tool reads **only**
``manifest.json`` metadata — title, published date and video id — from the ZIP
in memory or from a folder on disk. Transcript files are never opened,
extracted, copied or indexed. Copyright in the teacher's explanations and the
words of any transcript stays with the teacher; the app only links to the
public video.

What it writes
--------------
* ``docs/data/lalkitab-lessons.json`` (default ``--out``) — the legacy index
  used by the static site and by ``astro/scripts/prepare-data.mjs``:
  lessons contain only ``n, d, t, u`` (no ``gist``), and ``keys``/``titles``
  are rebuilt from lesson titles so the legacy Sukhi search keeps working.
* optional ``--astro-out PATH`` — the Astro public lesson library with the
  same series / planet / house / Kaalsarp classification that
  ``astro/scripts/prepare-data.mjs`` produces.

Existing lessons in ``--out`` are merged by default (new videos are appended,
old lessons are kept and their metadata refreshed), so importing a single new
playlist does not drop the rest of the library. Pass ``--replace`` to rebuild
strictly from the given archives.

Unrelated ScriptHaul exports (for example algo-trading or Python courses) are
skipped by default; pass ``--include-unrelated`` only if you really mean it.
Original ZIPs/folders are opened read-only and never modified.

Examples
--------
    python3 tools/import_scripthaul.py ~/Downloads/scripthaul-export.zip
    python3 tools/import_scripthaul.py exports/*.zip \\
        --astro-out astro/public/data/lalkitab-lessons.json
    python3 tools/import_scripthaul.py /path/to/folder --replace --dry-run
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
import zipfile
from pathlib import Path, PurePosixPath

REPO_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_OUT = REPO_ROOT / "docs" / "data" / "lalkitab-lessons.json"
DEFAULT_ASTRO_OUT = REPO_ROOT / "astro" / "public" / "data" / "lalkitab-lessons.json"

# ---------------------------------------------------------------------------
# Classification — Python port of astro/scripts/prepare-data.mjs (keep in sync)
# ---------------------------------------------------------------------------
_FLAGS = re.IGNORECASE | re.ASCII

PLANET_RULES = [
    ("sun", re.compile(r"(?:^|[^a-z])sun(?:[^a-z]|$)|सूर्य(?!वंश)|सुर्य|surya(?!vanshi)", _FLAGS)),
    ("moon", re.compile(r"\bmoon\b|चंद्र|चन्द्र|चांद|chandra", _FLAGS)),
    ("mars", re.compile(r"\bmars\b|मंगल|mangal", _FLAGS)),
    ("mercury", re.compile(r"\bmercury\b|बुध|budh", _FLAGS)),
    ("jupiter", re.compile(r"\bjupiter\b|बृहस्पत|गुरु|गुरू|brihaspati", _FLAGS)),
    ("venus", re.compile(r"\bvenus\b|शुक्र|shukra", _FLAGS)),
    ("saturn", re.compile(r"\bsaturn\b|शनि|शनी|shani", _FLAGS)),
    ("rahu", re.compile(r"\brahu\b|राहु", _FLAGS)),
    ("ketu", re.compile(r"\bketu\b|केतु", _FLAGS)),
]

EN_ORDINAL_HOUSE = {
    "first": 1, "second": 2, "third": 3, "fourth": 4, "fifth": 5, "sixth": 6,
    "seventh": 7, "eighth": 8, "ninth": 9, "tenth": 10, "eleventh": 11, "twelfth": 12,
}

HI_ORDINAL_HOUSE = [
    (re.compile(r"पहले|प्रथम"), 1),
    (re.compile(r"दूसरे|दुसरे|द्वितीय"), 2),
    (re.compile(r"तीसरे|तिसरे|तृतीय"), 3),
    (re.compile(r"चौथे|चतुर्थ"), 4),
    (re.compile(r"पांचवे|पाँचवे|पंचम"), 5),
    (re.compile(r"छठे|षष्ठ"), 6),
    (re.compile(r"सातवें|सातवे|सप्तम"), 7),
    (re.compile(r"आठवें|आठवे|अष्टम"), 8),
    (re.compile(r"नौवें|नौवे|नवम"), 9),
    (re.compile(r"दसवें|दसवे|दशम"), 10),
    (re.compile(r"ग्यारहवें|ग्यारहवे|एकादश"), 11),
    (re.compile(r"बारहवें|बारहवे|द्वादश"), 12),
]

KAALSARP_NAMES = [
    ("anant", re.compile(r"anant(?!\s*pad)|अनंत", _FLAGS), 1),
    ("kulik", re.compile(r"kulik|कुलिक", _FLAGS), 2),
    ("vasuki", re.compile(r"vasuki|वासुकि", _FLAGS), 3),
    ("shankhpal", re.compile(r"shankh\s*pal|शंखपाल", _FLAGS), 4),
    ("mahapadam", re.compile(r"mahapadam|महापदम", _FLAGS), 6),
    ("padam", re.compile(r"पदम(?!\s*म)|\bpadam\b", _FLAGS), 5),
    ("takshak", re.compile(r"takshak|तक्षक", _FLAGS), 7),
    ("karkotak", re.compile(r"karkotak|कर्कोटक", _FLAGS), 8),
    ("shankhchood", re.compile(r"shankh\s*choo?d|शंखचूड़|शंखचूड", _FLAGS), 9),
    ("ghatak", re.compile(r"ghatak|घातक", _FLAGS), 10),
    ("vishdhar", re.compile(r"vishdhar|विषधर", _FLAGS), 11),
    ("sheshnaag", re.compile(r"shesh\s*naag|शेषनाग", _FLAGS), 12),
]

ALL_HOUSES_RE = re.compile(
    r"\ball\s+(?:the\s+)?(?:12\s+)?houses?\b"
    r"|सभी\s*(?:12\s*)?(?:घरों|भावों|घर)"
    r"|(?:^|\s)12\s*(?:घरों|भावों|houses?\b)",
    _FLAGS,
)

RE_HOUSE_NUM_EN = re.compile(r"\b(1st|2nd|3rd|4th|5th|6th|7th|8th|9th|10th|11th|12th)\s*(?:house|bhav|bhava|ghar)", _FLAGS)
RE_HOUSE_ORD_EN = re.compile(r"\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)\s+house\b", _FLAGS)
RE_HOUSE_WORD_EN = re.compile(r"\bhouse\s*(?:no\.?|number|#)?\s*[-:.]?\s*(\d{1,2})\b", _FLAGS)
RE_HOUSE_HI_WORD = re.compile(r"(?:खाना|खाने|घर|भाव)\s*(?:नंबर|नम्बर|संख्या)?\s*[-:.]?\s*(\d{1,2})\b", _FLAGS)
RE_HOUSE_HI_NUM = re.compile(r"(\d{1,2})\s*(?:वें|वे|नंबर|नम्बर)?\s*(?:भाव|घर|खाना)(?!ों)", _FLAGS)
RE_DHAN_BHAV = re.compile(r"धन\s*भाव|धनभाव")
RE_LAGNA = re.compile(r"\bin\s+lagna\b|लग्न\s*(?:भाव\s*)?में|लग्न\s*भाव|प्रथम\s*\/\s*लग्न|लग्न\s*\/\s*वर्षफल", _FLAGS)

RE_KAALSARP = re.compile(r"kaal\s*sarp|कालसर्प|काल सर्प", _FLAGS)
RE_YUTI_WORD = re.compile(r"yuti|युति|युतिय|conjunction|combination|combin|\btogether\b|एक साथ", _FLAGS)
RE_REMEDY = re.compile(r"remed|upay|उपाय|ilaj|ईलाज|इलाज|उपचार", _FLAGS)
RE_CLASS = re.compile(r"\bclass\s*[-–]?\s*(\d+)", _FLAGS)
RE_COURSE = re.compile(
    r"learn lal|red book grammar|unique concept|planetary aspects|musnui|kismat ka grah|sacrifice of planets|ग्रहो की",
    _FLAGS,
)

LK_SERIES = [
    {"id": "course", "en": "Basics & Course", "hi": "मूल बातें व कोर्स"},
    {"id": "sun", "en": "Sun", "hi": "सूर्य"},
    {"id": "moon", "en": "Moon", "hi": "चंद्र"},
    {"id": "mars", "en": "Mars", "hi": "मंगल"},
    {"id": "mercury", "en": "Mercury", "hi": "बुध"},
    {"id": "jupiter", "en": "Jupiter", "hi": "बृहस्पति"},
    {"id": "venus", "en": "Venus", "hi": "शुक्र"},
    {"id": "saturn", "en": "Saturn", "hi": "शनि"},
    {"id": "rahu", "en": "Rahu", "hi": "राहु"},
    {"id": "ketu", "en": "Ketu", "hi": "केतु"},
    {"id": "yuti", "en": "Planet Yuti (Combinations)", "hi": "ग्रह युतियाँ"},
    {"id": "kaalsarp", "en": "Kaalsarp Yoga", "hi": "कालसर्प योग"},
    {"id": "upay", "en": "Remedies (Upay)", "hi": "उपाय"},
    {"id": "special", "en": "Special Rules & Guides", "hi": "विशेष नियम व मार्गदर्शन"},
]

LEGACY_NOTE = (
    "Index of Lal Kitab lessons (Red book astrology, free course). Lesson titles, "
    "dates, YouTube links and title keywords only — no transcripts or transcript "
    "excerpts. Sukhi points a reader at the lesson; it does not speak in the "
    "teacher's words."
)
ASTRO_NOTE = (
    "Offline index of the free Lal Kitab (Red Book) video course — lesson titles, "
    "dates, YouTube links and topic tags only; no transcripts."
)
ASTRO_SOURCE = "Red Book Astrology (Lal Kitab) free course — Rahul Bhatnagar (YouTube)"


def normalize_space(text: object) -> str:
    return re.sub(r"\s+", " ", str(text or ""), flags=re.UNICODE).strip()


def detect_planets(title: str) -> list[str]:
    found = []
    for planet_id, pattern in PLANET_RULES:
        m = pattern.search(title)
        if m:
            found.append((m.start(), planet_id))
    found.sort(key=lambda item: item[0])
    return [pid for _, pid in found]


def detect_house(title: str):
    if ALL_HOUSES_RE.search(title):
        return None
    m = RE_HOUSE_NUM_EN.search(title)
    if m:
        return int(re.sub(r"\D", "", m.group(1)))
    m = RE_HOUSE_ORD_EN.search(title)
    if m:
        return EN_ORDINAL_HOUSE[m.group(1).lower()]
    m = RE_HOUSE_WORD_EN.search(title)
    if m:
        n = int(m.group(1))
        if 1 <= n <= 12:
            return n
    m = RE_HOUSE_HI_WORD.search(title)
    if m:
        n = int(m.group(1))
        if 1 <= n <= 12:
            return n
    m = RE_HOUSE_HI_NUM.search(title)
    if m:
        n = int(m.group(1))
        if 1 <= n <= 12:
            return n
    for pattern, house in HI_ORDINAL_HOUSE:
        src = pattern.pattern
        if (
            re.search(rf"(?:{src})\s*(?:\/\s*)?(?:भाव|घर|खाना|लग्न)", title)
            or re.search(rf"(?:भाव|घर|खाना)\s*(?:में\s*)?(?:{src})", title)
        ):
            return house
    if RE_DHAN_BHAV.search(title):
        return 2
    if RE_LAGNA.search(title):
        return 1
    return None


def classify_lesson(title: str) -> dict:
    """Mirror classifyLesson() in astro/scripts/prepare-data.mjs."""
    t = normalize_space(title)
    planets = detect_planets(t)
    house = detect_house(t)

    if RE_KAALSARP.search(t):
        ks = None
        ks_house = None
        for name, pattern, rahu_house in KAALSARP_NAMES:
            if pattern.search(t):
                ks = name
                ks_house = rahu_house
                break
        h = ks_house if ks_house is not None else house
        out = {"s": "kaalsarp", "pl": []}
        if h:
            out["h"] = h
        if ks:
            out["ks"] = ks
        return out

    yuti_word = bool(RE_YUTI_WORD.search(t))
    if len(planets) >= 2 and (len(planets) == 2 or yuti_word):
        out = {"s": "yuti", "pl": planets}
        if house:
            out["h"] = house
        return out

    if len(planets) >= 1:
        out = {"s": planets[0], "pl": [planets[0]]}
        if house:
            out["h"] = house
        return out

    if yuti_word:
        out = {"s": "yuti", "pl": []}
        if house:
            out["h"] = house
        return out

    if RE_REMEDY.search(t):
        out = {"s": "upay", "pl": []}
        if house:
            out["h"] = house
        return out

    m = RE_CLASS.search(t)
    if (m and int(m.group(1)) <= 8) or RE_COURSE.search(t):
        out = {"s": "course", "pl": []}
        if house:
            out["h"] = house
        return out

    out = {"s": "special", "pl": []}
    if house:
        out["h"] = house
    return out


# ---------------------------------------------------------------------------
# Playlist relevance — keep astrology, skip unrelated exports
# ---------------------------------------------------------------------------
UNRELATED_PLAYLIST_RE = re.compile(
    r"algo(?:rithmic)?\s*trading|python|crypto(?:currency)?|automation|forex|"
    r"stock\s*(?:market|trading)|share\s*market|\btrading\b",
    re.IGNORECASE,
)
ASTROLOGY_PLAYLIST_RE = re.compile(
    r"lal\s*kitab|red\s*book|jyotish|astrolog|horoscope|kundli|"
    r"किताब|ज्योतिष|कुंडली|ग्रह|भाव|राशि|युति|उपाय|कालसर्प|remed(?:y|ies)|upay|"
    r"planet|sun|moon|mars|mercury|jupiter|venus|saturn|rahu|ketu|"
    r"सूर्य|चंद्र|चन्द्र|मंगल|बुध|बृहस्पत|गुरु|शुक्र|शनि|राहु|केतु",
    re.IGNORECASE,
)


def is_astrology_playlist(title: str) -> bool:
    t = normalize_space(title)
    if UNRELATED_PLAYLIST_RE.search(t):
        return False
    return bool(ASTROLOGY_PLAYLIST_RE.search(t))


def playlist_title(manifest: dict) -> str:
    job = manifest.get("job") if isinstance(manifest, dict) else None
    title = ""
    if isinstance(job, dict):
        title = job.get("source_title") or ""
    if not title and isinstance(manifest, dict):
        title = manifest.get("archive_root") or ""
    return normalize_space(title)


# ---------------------------------------------------------------------------
# Reading manifests only (never transcript files)
# ---------------------------------------------------------------------------
def load_manifest_from_json(raw: bytes, source: str, warnings: list[str]):
    try:
        data = json.loads(raw.decode("utf-8-sig"))
    except Exception as exc:  # noqa: BLE001 - report and continue
        warnings.append(f"{source}: could not parse manifest.json ({exc})")
        return None
    if not isinstance(data, dict) or not isinstance(data.get("videos"), list):
        warnings.append(f"{source}: manifest.json has no videos list")
        return None
    return data


def iter_manifests(archive_path: Path, warnings: list[str]):
    """Yield (source_label, manifest_dict) for every manifest under a path.

    ZIP archives are read in memory; transcript members are never opened and
    nothing is extracted to disk. Folders are searched for manifest.json files
    only.
    """
    if archive_path.is_dir():
        for manifest_path in sorted(archive_path.rglob("manifest.json")):
            if not manifest_path.is_file():
                continue
            try:
                raw = manifest_path.read_bytes()
            except OSError as exc:
                warnings.append(f"{manifest_path}: {exc}")
                continue
            data = load_manifest_from_json(raw, str(manifest_path), warnings)
            if data is not None:
                yield str(manifest_path), data
        return

    if archive_path.is_file() and zipfile.is_zipfile(archive_path):
        try:
            with zipfile.ZipFile(archive_path) as zf:
                names = sorted(
                    name
                    for name in zf.namelist()
                    if not name.endswith("/") and PurePosixPath(name).name == "manifest.json"
                )
                for name in names:
                    try:
                        with zf.open(name, "r") as fh:
                            raw = fh.read()
                    except (OSError, zipfile.BadZipFile) as exc:
                        warnings.append(f"{archive_path}:{name}: {exc}")
                        continue
                    data = load_manifest_from_json(raw, f"{archive_path}:{name}", warnings)
                    if data is not None:
                        yield f"{archive_path}:{name}", data
        except zipfile.BadZipFile as exc:
            warnings.append(f"{archive_path}: not a readable ZIP ({exc})")
        return

    warnings.append(f"{archive_path}: not a folder or ZIP file — skipped")


def video_from_manifest_entry(entry: object, source: str, warnings: list[str]):
    if not isinstance(entry, dict):
        return None
    video_id = str(entry.get("video_id") or "").strip()
    if not re.fullmatch(r"[A-Za-z0-9_-]{11}", video_id):
        warnings.append(f"{source}: skipped video with invalid id {video_id!r}")
        return None
    title = normalize_space(entry.get("title") or "")
    if not title:
        warnings.append(f"{source}: skipped video {video_id} with empty title")
        return None
    published = str(entry.get("published_at") or "")
    m = re.match(r"^(\d{4}-\d{2}-\d{2})", published)
    date = m.group(1) if m else ""
    return {"video_id": video_id, "title": title, "date": date}


# ---------------------------------------------------------------------------
# Existing library + merge
# ---------------------------------------------------------------------------
def video_id_from_url(url: object) -> str:
    u = str(url or "").strip()
    if re.fullmatch(r"[A-Za-z0-9_-]{11}", u):
        return u
    m = re.search(r"(?:[?&]v=|youtu\.be/|/embed/|/shorts/|/live/)([A-Za-z0-9_-]{11})", u)
    return m.group(1) if m else ""


def load_existing_lessons(path: Path) -> list[dict]:
    if not path.is_file():
        return []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception:  # noqa: BLE001
        return []
    lessons = data.get("lessons") if isinstance(data, dict) else None
    if not isinstance(lessons, list):
        return []
    out = []
    seen = set()
    for item in lessons:
        if not isinstance(item, dict):
            continue
        vid = video_id_from_url(item.get("u"))
        if not vid or vid in seen:
            continue
        title = normalize_space(item.get("t") or "")
        if not title:
            continue
        seen.add(vid)
        date = item.get("d") or ""
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(date)):
            date = ""
        out.append({"video_id": vid, "title": title, "date": str(date)})
    return out


def merge_lessons(existing: list[dict], archive_videos: list[dict]):
    """Keep existing order, refresh its metadata, append unseen videos by date."""
    merged = [dict(item) for item in existing]
    index = {item["video_id"]: i for i, item in enumerate(merged)}
    added = 0
    refreshed = 0
    new_items = []
    for video in archive_videos:
        vid = video["video_id"]
        if vid in index:
            current = merged[index[vid]]
            new_title = video["title"] or current["title"]
            new_date = video["date"] or current["date"]
            if new_title != current["title"] or new_date != current["date"]:
                current["title"] = new_title
                current["date"] = new_date
                refreshed += 1
        else:
            index[vid] = -1  # mark within this batch as scheduled
            new_items.append(video)

    # Deduplicate within new_items (archive_videos already unique, but be safe).
    seen_new = set()
    unique_new = []
    for video in new_items:
        if video["video_id"] in seen_new:
            continue
        seen_new.add(video["video_id"])
        unique_new.append(video)
    unique_new.sort(key=lambda v: (v["date"] or "9999-99-99", v["video_id"]))
    added = len(unique_new)
    merged.extend(unique_new)
    return merged, added, refreshed


# ---------------------------------------------------------------------------
# Output builders
# ---------------------------------------------------------------------------
TITLE_WORD_RE = re.compile(r"[a-z]{4,}")


def build_title_index(lessons: list[dict]) -> tuple[dict, dict]:
    """Rebuild legacy ``keys`` / ``titles`` from lesson titles only.

    docs/sukhi.js queries these maps with lowercase [a-z]{4,} words and expects
    each value to be a list of zero-based lesson indices.
    """
    keys: dict[str, list[int]] = {}
    titles: dict[str, list[int]] = {}
    for idx, lesson in enumerate(lessons):
        words = TITLE_WORD_RE.findall(str(lesson.get("t") or "").lower())
        seen = set()
        for word in words:
            if word in seen:
                continue
            seen.add(word)
            titles.setdefault(word, []).append(idx)
            keys.setdefault(word, []).append(idx)
    return keys, titles


def build_legacy_output(merged: list[dict]) -> dict:
    lessons = [
        {
            "n": i,
            "d": item["date"],
            "t": item["title"],
            "u": f"https://www.youtube.com/watch?v={item['video_id']}",
        }
        for i, item in enumerate(merged, 1)
    ]
    keys, titles = build_title_index(lessons)
    return {
        "note": LEGACY_NOTE,
        "count": len(lessons),
        "lessons": lessons,
        "keys": keys,
        "titles": titles,
    }


def build_astro_output(merged: list[dict]) -> dict:
    lessons = []
    for i, item in enumerate(merged, 1):
        c = classify_lesson(item["title"])
        entry = {
            "n": i,
            "d": item["date"],
            "t": item["title"],
            "u": f"https://www.youtube.com/watch?v={item['video_id']}",
            "s": c["s"],
            "pl": c["pl"],
        }
        if c.get("h"):
            entry["h"] = c["h"]
        if c.get("ks"):
            entry["ks"] = c["ks"]
        lessons.append(entry)
    return {
        "note": ASTRO_NOTE,
        "source": ASTRO_SOURCE,
        "count": len(lessons),
        "series": LK_SERIES,
        "lessons": lessons,
    }


def write_json(path: Path, value: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = path.with_name(path.name + ".tmp")
    tmp_path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    os.replace(tmp_path, path)


# ---------------------------------------------------------------------------
# Main import routine
# ---------------------------------------------------------------------------
def import_archives(
    archives: list[str] | list[Path],
    out_path: Path,
    astro_out: Path | None = None,
    replace: bool = False,
    include_unrelated: bool = False,
    dry_run: bool = False,
) -> dict:
    warnings: list[str] = []
    stats = {
        "manifests": 0,
        "playlists_included": 0,
        "playlists_skipped": 0,
        "videos_seen": 0,
        "duplicate_videos": 0,
        "unrelated_videos_skipped": 0,
        "invalid_videos": 0,
    }

    archive_by_id: dict[str, dict] = {}
    fatal = False
    for archive in archives:
        path = Path(archive).expanduser()
        if not path.exists():
            warnings.append(f"{archive}: no such file or folder — skipped")
            fatal = True
            continue
        if not path.is_dir() and not (path.is_file() and zipfile.is_zipfile(path)):
            warnings.append(f"{archive}: not a folder or ZIP file — skipped")
            fatal = True
            continue
        for source, manifest in iter_manifests(path, warnings):
            stats["manifests"] += 1
            title = playlist_title(manifest)
            if not include_unrelated and not is_astrology_playlist(title):
                stats["playlists_skipped"] += 1
                stats["unrelated_videos_skipped"] += len(manifest.get("videos") or [])
                continue
            stats["playlists_included"] += 1
            for raw_video in manifest.get("videos") or []:
                stats["videos_seen"] += 1
                video = video_from_manifest_entry(raw_video, source, warnings)
                if video is None:
                    stats["invalid_videos"] += 1
                    continue
                vid = video["video_id"]
                if vid in archive_by_id:
                    stats["duplicate_videos"] += 1
                    existing = archive_by_id[vid]
                    if not existing["date"] and video["date"]:
                        existing["date"] = video["date"]
                    if not existing["title"] and video["title"]:
                        existing["title"] = video["title"]
                    continue
                archive_by_id[vid] = video

    if fatal:
        # An unreadable or missing input must not overwrite the library with a
        # partial/empty result — fail before touching any output file.
        return {
            "stats": {
                **stats,
                "videos_unique_in_archive": len(archive_by_id),
                "existing_retained": 0,
                "new_videos_added": 0,
                "existing_metadata_refreshed": 0,
                "total_lessons": 0,
            },
            "warnings": warnings,
            "out_path": str(out_path),
            "astro_out": str(astro_out) if astro_out else None,
            "dry_run": dry_run,
            "fatal": True,
            "important": True,
        }

    existing = [] if replace else load_existing_lessons(out_path)
    merged, added, refreshed = merge_lessons(existing, list(archive_by_id.values()))

    legacy = build_legacy_output(merged)
    astro = build_astro_output(merged) if astro_out else None

    if not dry_run:
        write_json(out_path, legacy)
        if astro_out and astro is not None:
            write_json(astro_out, astro)

    return {
        "stats": {
            **stats,
            "videos_unique_in_archive": len(archive_by_id),
            "existing_retained": len(existing),
            "new_videos_added": added,
            "existing_metadata_refreshed": refreshed,
            "total_lessons": len(merged),
        },
        "warnings": warnings,
        "out_path": str(out_path),
        "astro_out": str(astro_out) if astro_out else None,
        "dry_run": dry_run,
        "fatal": False,
        "important": any(
            not w.endswith("— skipped") and "skipped video" not in w for w in warnings
        ),
    }


def parse_args(argv=None):
    parser = argparse.ArgumentParser(
        description="Import ScriptHaul manifests (titles, dates, links only — never transcripts) "
        "into the Daily Bodh Lal Kitab lesson index.",
    )
    parser.add_argument("archives", nargs="+", help="ScriptHaul .zip files or folders (read-only)")
    parser.add_argument("--out", default=str(DEFAULT_OUT), help=f"legacy JSON output (default: {DEFAULT_OUT})")
    parser.add_argument(
        "--astro-out",
        default=None,
        help=f"optional Astro library JSON output (e.g. {DEFAULT_ASTRO_OUT})",
    )
    parser.add_argument("--replace", action="store_true", help="ignore existing --out and rebuild from the given archives only")
    parser.add_argument("--include-unrelated", action="store_true", help="also import playlists that do not look like astrology/Lal Kitab")
    parser.add_argument("--dry-run", action="store_true", help="print the summary without writing files")
    parser.add_argument("--quiet", action="store_true", help="only print errors/warnings")
    return parser.parse_args(argv)


def main(argv=None) -> int:
    args = parse_args(argv)
    out_path = Path(args.out).expanduser()
    astro_out = Path(args.astro_out).expanduser() if args.astro_out else None
    result = import_archives(
        archives=args.archives,
        out_path=out_path,
        astro_out=astro_out,
        replace=args.replace,
        include_unrelated=args.include_unrelated,
        dry_run=args.dry_run,
    )
    s = result["stats"]
    if not args.quiet:
        print(f"ScriptHaul import{' (dry run)' if args.dry_run else ''}")
        print(f"  manifests read: {s['manifests']} ({s['playlists_included']} astrology playlists included, {s['playlists_skipped']} unrelated skipped)")
        print(f"  archive videos: {s['videos_seen']} seen, {s['duplicate_videos']} duplicates skipped, {s['invalid_videos']} invalid, {s['videos_unique_in_archive']} unique")
        print(f"  library: {s['existing_retained']} existing retained, {s['new_videos_added']} new added, {s['total_lessons']} total")
        if not args.dry_run:
            print(f"  wrote {result['out_path']}")
            if result["astro_out"]:
                print(f"  wrote {result['astro_out']}")
        else:
            print("  dry run — nothing written")
    for warning in result["warnings"]:
        print(f"  warning: {warning}", file=sys.stderr)
    # Warnings for missing inputs are failures for scripting use; malformed
    # manifests inside otherwise valid archives are only warnings.
    return 2 if result.get("fatal") else 0


if __name__ == "__main__":
    sys.exit(main())
