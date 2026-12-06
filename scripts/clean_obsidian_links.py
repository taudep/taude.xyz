#!/usr/bin/env -S uv run --no-config --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow>=10", "pillow-heif>=0.16"]
# ///
"""Normalize Obsidian-flavored markdown into plain Hugo-friendly markdown.

Run over freshly-synced .md files: resolves [[wikilinks]] that point at
known published pages (see KNOWN_PAGES) into real links and flattens
everything else to plain text (cross-linking to other private vault
notes doesn't make sense once published), turns ![[embeds]] into
standard image syntax, fixes the quoted draft: "true" / "false" strings
Obsidian Templater emits into real YAML booleans so Hugo's buildDrafts
setting actually takes effect, injects an explicit `slug` derived from
the filename so Hugo's default urlize can't leak stray punctuation
(observed: a trailing "." in an Obsidian title produced a URL ending in
a literal period) into a URL, when `original_date` is set for backfilled
content that predates this blog overwrites `date` with it so the post
sorts and displays with its true historical date rather than whenever
it happened to be synced, and warns (without modifying anything) about
any leftover `<% ... %>` Templater syntax - a sign the note bypassed
Templater entirely (e.g. typed/pasted by hand instead of created via
"Create new note from template"), which showed up for real as a
literal, unparsed `date: <% tp.file.creation_date(...) %>` that broke
the whole `hugo` build, and separately as a `<% tp.file.move(...) %>`
line that would otherwise have silently published as garbage text in
the post body.

Images: with `--vault <vault root> --images-dir <dir>`, every image a note
embeds - `![[shot.png]]`, `![[shot.png|320]]` (Obsidian's resize syntax)
or a local `![alt](shot.png)` - is looked up anywhere in the vault,
copied into <dir> (static/images/posts/) under a web-safe name, shrunk
with Pillow (max 1400px wide; images with no actually-transparent pixels
become JPEG, which cuts a phone screenshot from ~1.5 MB to ~150 KB; HEIC
is converted too), and the embed is rewritten to `![alt](/images/posts/<name>)`.
A `|320` width rides along as a `#w=320` fragment that
layouts/_markup/render-image.html turns into a width attribute. Absolute
(`/...`) and http(s) image links are left alone.
"""
from __future__ import annotations

import argparse
import os
import re
import shutil
import sys
from datetime import datetime
from pathlib import Path
from urllib.parse import unquote

# Wikilink targets (case-insensitive) that map to a real page on the site.
# Add an entry here whenever a note that's actually published gets linked
# to by name - everything else just gets flattened to plain text.
KNOWN_PAGES = {
    "about": "/about/",
}

TEMPLATER_TAG = re.compile(r"<%.*?%>", re.DOTALL)
WIKILINK_EMBED = re.compile(r"!\[\[([^\]|]+)(?:\|([^\]]+))?\]\]")
WIKILINK = re.compile(r"\[\[([^\]|]+)(?:\|([^\]]+))?\]\]")
DRAFT_STRING = re.compile(r'^(draft:\s*)"(true|false)"\s*$', re.MULTILINE)
FRONTMATTER = re.compile(r"\A---\n(.*?)\n---\n", re.DOTALL)
HAS_SLUG = re.compile(r"^slug:\s*\S", re.MULTILINE)
ORIGINAL_DATE = re.compile(r"^original_date:\s*(.*)$", re.MULTILINE)
DATE_LINE = re.compile(r"^date:\s*.*$", re.MULTILINE)


def resolve_wikilink(match: re.Match) -> str:
    target = match.group(1).strip()
    label = (match.group(2) or target).strip()
    url = KNOWN_PAGES.get(target.lower())
    return f"[{label}]({url})" if url else label


IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".heic"}
# Formats Pillow re-encodes; gif (may be animated), webp and svg are copied as-is.
REENCODE_EXTS = {".png", ".jpg", ".jpeg", ".heic"}
MAX_WIDTH = 1400
JPEG_QUALITY = 85
IMAGES_URL = "/images/posts"
# A local markdown image: ![alt](target) or ![alt](<target with spaces>)
MD_IMAGE = re.compile(r"!\[([^\]]*)\]\((<[^>]+>|[^)\s]+(?: [^)\s\"]+)*)(?:\s+\"[^\"]*\")?\)")
# An embed on its own line, indented with a tab or 4+ spaces: markdown
# would render it as a code block (seen for real in a TIL), so dedent it.
INDENTED_EMBED_LINE = re.compile(r"^(?:\t+| {4,})(!\[\[[^\]]+\]\])[ \t]*$", re.MULTILINE)
CODE_FENCE = re.compile(r"^(```|~~~).*?^\1[ \t]*$", re.MULTILINE | re.DOTALL)
INLINE_CODE = re.compile(r"(`+)[^\n]+?\1")


def map_prose(text: str, fn) -> str:
    """Apply fn to the prose parts of text only: fenced code blocks and
    `inline code` are passed through untouched, so a post can show
    Obsidian syntax like `![[embeds]]` as an example without it being
    rewritten (this happened for real in "The tool stack behind this blog")."""
    out, last = [], 0
    for m in CODE_FENCE.finditer(text):
        out.append(_map_inline(text[last:m.start()], fn))
        out.append(m.group(0))
        last = m.end()
    out.append(_map_inline(text[last:], fn))
    return "".join(out)


def _map_inline(text: str, fn) -> str:
    out, last = [], 0
    for m in INLINE_CODE.finditer(text):
        out.append(fn(text[last:m.start()]))
        out.append(m.group(0))
        last = m.end()
    out.append(fn(text[last:]))
    return "".join(out)


class ImagePublisher:
    """Finds embedded images in the vault and publishes web-safe copies."""

    def __init__(self, vault: Path, out_dir: Path):
        self.vault = vault
        self.out_dir = out_dir
        self._index: dict[str, Path] | None = None

    def _build_index(self) -> dict[str, Path]:
        index: dict[str, Path] = {}
        for root, dirs, files in os.walk(self.vault):
            dirs[:] = [d for d in dirs if not d.startswith(".")]
            for name in files:
                if Path(name).suffix.lower() in IMAGE_EXTS:
                    # First hit wins, like Obsidian's lookup for a bare
                    # filename; a full vault-relative path is tried first.
                    index.setdefault(name.lower(), Path(root) / name)
        return index

    def find(self, target: str) -> Path | None:
        direct = self.vault / target
        if direct.is_file():
            return direct
        if self._index is None:
            self._index = self._build_index()
        return self._index.get(Path(target).name.lower())

    def publish(self, src: Path) -> str:
        """Copy/shrink src into out_dir (only if new or changed); return its URL."""
        ext = src.suffix.lower()
        stem = slugify(src.stem) or "image"
        if ext not in REENCODE_EXTS:
            dest = self.out_dir / f"{stem}{ext}"
            if _stale(dest, src):
                self.out_dir.mkdir(parents=True, exist_ok=True)
                shutil.copy2(src, dest)
                print(f"  image: {src.name} -> {dest}")
            return f"{IMAGES_URL}/{dest.name}"

        im = _open_image(src)
        transparent = _has_transparency(im)
        dest = self.out_dir / f"{stem}{'.png' if transparent else '.jpg'}"
        if _stale(dest, src):
            self.out_dir.mkdir(parents=True, exist_ok=True)
            from PIL import Image
            if im.width > MAX_WIDTH:
                im = im.resize((MAX_WIDTH, round(im.height * MAX_WIDTH / im.width)),
                               Image.LANCZOS)
            if transparent:
                im.save(dest, optimize=True)
            else:
                im.convert("RGB").save(dest, quality=JPEG_QUALITY, optimize=True,
                                       progressive=True)
            print(f"  image: {src.name} -> {dest} ({dest.stat().st_size // 1024} KB)")
        return f"{IMAGES_URL}/{dest.name}"


def _stale(dest: Path, src: Path) -> bool:
    return not dest.exists() or dest.stat().st_mtime < src.stat().st_mtime


def _open_image(src: Path):
    try:
        from PIL import Image, ImageOps
    except ImportError:
        sys.exit("error: image publishing needs Pillow - run this script via "
                 "`uv run --script` (see its header), as publish.sh does")
    if src.suffix.lower() == ".heic":
        from pillow_heif import register_heif_opener
        register_heif_opener()
    im = Image.open(src)
    return ImageOps.exif_transpose(im)  # honour phone-camera rotation


def _has_transparency(im) -> bool:
    """True only if some pixel is actually see-through - an alpha channel
    that's fully opaque (common in screenshots) doesn't count."""
    if im.mode in ("RGBA", "LA"):
        return im.getchannel("A").getextrema()[0] < 255
    if im.mode == "P" and "transparency" in im.info:
        return _has_transparency(im.convert("RGBA"))
    return False


def _width_option(option: str | None) -> str | None:
    """Obsidian's `|320` or `|320x200` resize option -> "320"."""
    if not option:
        return None
    m = re.fullmatch(r"\s*(\d+)(?:x\d+)?\s*", option)
    return m.group(1) if m else None


def publish_images(text: str, path: Path, images: ImagePublisher) -> str:
    """Rewrite image embeds/links to published /images/posts/ URLs."""
    def embed(m: re.Match) -> str:
        target, option = m.group(1).strip(), m.group(2)
        if Path(target).suffix.lower() not in IMAGE_EXTS:
            return m.group(0)  # a note embed; clean_text flattens it
        src = images.find(target)
        if src is None:
            print(f"warning: {path}: image not found in vault: {target}", file=sys.stderr)
            return m.group(0)
        url = images.publish(src)
        width = _width_option(option)
        alt = option if option and not width else Path(target).stem
        return f"![{alt}]({url}{'#w=' + width if width else ''})"

    def md_image(m: re.Match) -> str:
        alt, target = m.group(1), m.group(2).strip("<>")
        if re.match(r"(?:[a-z]+:)?/", target, re.IGNORECASE):
            return m.group(0)  # http(s)://, //, or a site-absolute path
        target = unquote(target)
        if Path(target).suffix.lower() not in IMAGE_EXTS:
            return m.group(0)
        src = images.find(target)
        if src is None:
            print(f"warning: {path}: image not found in vault: {target}", file=sys.stderr)
            return m.group(0)
        return f"![{alt}]({images.publish(src)})"

    def prose(chunk: str) -> str:
        chunk = INDENTED_EMBED_LINE.sub(r"\1", chunk)
        chunk = WIKILINK_EMBED.sub(embed, chunk)
        return MD_IMAGE.sub(md_image, chunk)

    return map_prose(text, prose)


def clean_text(text: str) -> str:
    text = map_prose(text, lambda t: WIKILINK.sub(resolve_wikilink,
                                                  WIKILINK_EMBED.sub(_leftover_embed, t)))
    text = DRAFT_STRING.sub(lambda m: f"{m.group(1)}{m.group(2)}", text)
    return text


def _leftover_embed(m: re.Match) -> str:
    """An embed publish_images didn't handle: an image (no --vault given, or
    not found) keeps plain image syntax; a note embed flattens to its name."""
    target = m.group(1).strip()
    label = (m.group(2) or target).strip()
    if Path(target).suffix.lower() in IMAGE_EXTS:
        return f"![{label}](<{target}>)"
    return label


def _is_blank(raw: str) -> bool:
    v = raw.strip()
    return v in ("", '""', "''")


# Unambiguous formats only - deliberately no bare "%m/%d/%Y" / "%d/%m/%Y",
# since which is which can't be inferred and a silent misread (e.g. day 3
# read as March) is worse than requiring an unambiguous format.
DATE_INPUT_FORMATS = (
    "%Y-%m-%dT%H:%M:%S%z",
    "%Y-%m-%d %H:%M:%S%z",
    "%Y-%m-%d",
    "%Y/%m/%d",
)


def normalize_date(raw: str) -> str | None:
    for fmt in DATE_INPUT_FORMATS:
        try:
            return datetime.strptime(raw, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None


def apply_original_date(text: str, path: Path) -> str:
    m = FRONTMATTER.match(text)
    if not m:
        return text
    fm = m.group(1)
    od = ORIGINAL_DATE.search(fm)
    if not od or _is_blank(od.group(1)):
        return text
    raw = od.group(1).strip()
    value = normalize_date(raw)
    if value is None:
        # A quoted-but-unparsable date would break the whole `hugo` build,
        # not just this page - leave `date` alone and flag it instead of
        # guessing.
        print(f"warning: {path}: original_date {raw!r} isn't in a recognized "
              f"format (try YYYY-MM-DD), leaving date unchanged", file=sys.stderr)
        return text
    new_fm, n = DATE_LINE.subn(f"date: {value}", fm, count=1)
    if n == 0:
        # No existing `date:` line (e.g. a clipper template that only sets
        # `published`/`created`) - add one rather than silently doing
        # nothing, since Hugo's fallback to those fields would ignore
        # original_date entirely if it ever disagreed with them.
        new_fm = fm + f"\ndate: {value}"
    fm_start, fm_end = m.start(1), m.end(1)
    return text[:fm_start] + new_fm + text[fm_end:]


def warn_stray_templater_tags(text: str, path: Path) -> None:
    matches = TEMPLATER_TAG.findall(text)
    if not matches:
        return
    print(f"warning: {path}: found leftover Templater syntax not evaluated by "
          f"Templater - this note likely bypassed \"Create new note from "
          f"template\": {matches}", file=sys.stderr)


def slugify(stem: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", stem.lower())
    return slug.strip("-")


def ensure_slug(text: str, stem: str) -> str:
    m = FRONTMATTER.match(text)
    if not m or HAS_SLUG.search(m.group(1)):
        return text
    slug = slugify(stem)
    if not slug:
        return text
    fm_end = m.end(1)
    return f'{text[:fm_end]}\nslug: "{slug}"{text[fm_end:]}'


def main(argv: list[str]) -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("paths", nargs="+", help=".md files or folders to clean")
    parser.add_argument("--vault", type=Path, help="Obsidian vault root, to find embedded images")
    parser.add_argument("--images-dir", type=Path, default=Path("static/images/posts"),
                        help="where published images go (default: static/images/posts)")
    args = parser.parse_args(argv)
    images = ImagePublisher(args.vault, args.images_dir) if args.vault else None

    files = []
    for arg in args.paths:
        p = Path(arg)
        if p.suffix == ".md" and p.is_file():
            files.append(p)
        elif p.is_dir():
            files.extend(p.rglob("*.md"))

    for path in files:
        if path.name == "_index.md":
            continue
        original = path.read_text(encoding="utf-8")
        cleaned = publish_images(original, path, images) if images else original
        cleaned = clean_text(cleaned)
        cleaned = apply_original_date(cleaned, path)
        cleaned = ensure_slug(cleaned, path.stem)
        warn_stray_templater_tags(cleaned, path)
        if cleaned != original:
            path.write_text(cleaned, encoding="utf-8")
            print(f"cleaned: {path}")


if __name__ == "__main__":
    main(sys.argv[1:])
