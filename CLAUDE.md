# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

taude.xyz: a Hugo static site (theme: PaperMod, vendored as a git submodule
at `themes/PaperMod`) deployed to GitHub Pages via GitHub Actions. Content
is written in Obsidian and synced into this repo by `scripts/publish.sh`,
which also builds and pushes. `README.md` has the full architecture
writeup and is the source of truth for the Obsidian/publishing workflow —
read it before making content-pipeline changes; this file only covers
what a coding agent needs that isn't already there or needs emphasis.

## Commands

```bash
./scripts/publish.sh [--preview] [commit message]  # sync Obsidian vault -> content/, build, commit, push
hugo --minify                                      # build only, no sync/commit (use this to verify template/frontmatter changes)
hugo server -D                                     # local preview at localhost:1313, drafts included
uv run --script scripts/clean_obsidian_links.py [--vault <vault root>] <files...>  # run the Obsidian cleanup by hand (--vault also publishes images)
gh run list --repo taudep/taude.xyz --limit 1       # check GitHub Actions deploy status after a push
```

There is no test suite and no linter — "does it build" (`hugo --minify`
exits 0, no `ERROR` lines) is the correctness bar for template/config
changes. Always `rm -rf public resources` before a verification build if
a previous build might be stale; a stray `public/` directory left over
from manual testing can also confuse a running `hugo server` (it serves
from that directory on this Hugo version, not purely from memory).

`.hugo_build.lock` is a leftover lockfile Hugo creates/removes automatically;
don't touch it by hand and don't worry if it appears in `git status` as
untracked (it's gitignored).

## Architecture

**Content sections vs. standalone pages vs. vault-only folders** — three
different sync patterns, don't confuse them:
- `content/{til,posts,quotes}/` are real Hugo sections, each 1:1 with a
  vault folder of the same name, synced via rsync per `SECTION_MAP` in
  `scripts/publish.sh`.
- `content/about.md` and `content/experiments.md` are standalone pages (no
  section, no list view), each synced by a direct file copy from a
  same-named vault root file per `STANDALONE_MAP` in the same script.
- The vault's `ai-drafted/` folder is neither: it's purely an Obsidian-side
  organizational folder whose notes still land in `content/posts/` (see
  `SECTION_MAP`'s `ai-drafted:posts` entry) — there is no
  `content/ai-drafted/` section on the Hugo side.
- The vault's `weekly-roundups/` folder works the same way
  (`weekly-roundups:posts`): weekly roundups ("Weekly Summary: …", written by the
  `last-week-in-review` skill) are ordinary posts tagged `weekly-roundup`
  and `ai-drafted`, collected at `/tags/weekly-roundup/`. The old
  `newsletter` section was retired in Dec 2026; `aliases` on each roundup
  and on `content/tags/weekly-roundup/_index.md` redirect `/newsletter/...`.

**Layout override strategy**: everything under project-level `layouts/`
shadows a same-path theme file and is a deliberate, targeted override, not
a full fork — check `themes/PaperMod/layouts/` for the original before
editing any of these, since the intent is usually "theme's version plus
one change":
- `layouts/baseof.html` — wraps `<main>` and `layouts/_partials/sidebar.html`
  in a `.page-layout` flex container so every page gets the sidebar.
  Otherwise identical to the theme's `baseof.html`.
- `layouts/index.html` — home page only (Hugo prefers this over the
  theme's `list.html` for `.IsHome`). Renders posts as a tight one-line
  list (date + title, with an AI-drafted icon inline) instead of the
  theme's full-summary cards. Only pulls from the `posts` section — til
  and quotes are intentionally excluded from the homepage.
- `layouts/posts/list.html` and `layouts/posts/single.html` — the `/posts/`
  list page and single-post view, each adding the same AI-drafted marker
  (icon in list, full banner in single) wherever a post's tags intersect
  `["ai-slop", "ai-drafted"]`. Keep this tag-check logic (and the
  `--ai-accent` color) in sync across both files and `layouts/index.html`
  if the AI-marking scheme changes.
- `layouts/_partials/post_meta.html` — adds a "Backdated" banner above the
  normal post meta line whenever `original_date` is set in frontmatter.
  Because list pages also call `partial "post_meta.html"`, this banner
  shows in list-entry footers too, not just single-post view.
- `layouts/_partials/extend_head.html` — hooks the theme's empty
  `extend_head.html` extension point (Google font + mermaid loader).
- **Posts vs AI Notes** — split by tag, not folder. Posts tagged `ai-slop`
  or `ai-drafted` (`_partials/is_ai_tagged.html`) stay in `content/posts/`
  but are listed on `/ai-notes/` (`content/ai-notes/_index.md` +
  `layouts/ai-notes/list.html`), not `/posts/`. The homepage shows Todd's
  own posts first, then a "My AI Notes" divider and the AI ones.
  `_partials/split_posts.html` does the split; `_partials/post_list.html`
  renders a list.
- **TAUDE banner** — `_partials/taude_banner.html`, included in
  `baseof.html` under the nav on every page. Text and links live in
  `[params.taudeBanner]` in `hugo.toml`; a link with an empty `url` shows as
  greyed "(soon)" text. Stub pages: `content/taude/_index.md`,
  `content/taude/roadmap.md`.
- `layouts/til/list.html`, `layouts/quotes/{list,single}.html` — custom
  layouts for those sections' non-default presentation (topic-pill row for
  til, blockquote-only rendering for quotes).
- `layouts/_partials/head.html` — a rare full-file fork (194 lines,
  including the theme's entire CSS/JS asset-bundling pipeline) rather than
  a small targeted override, because Hugo has no partial-of-a-partial
  mechanism - overriding one line means owning the whole file. The only
  actual change is the RSS `<link>` line: the theme's default `title`
  there is just the bare output-format name ("RSS"), so it's replaced
  with `"taude.xyz Blog {{ now.Year }}"` for the RSS format specifically
  (JSON and any other output format still gets `.Name` as before). Diff
  against `themes/PaperMod/layouts/_partials/head.html` before any PaperMod
  upgrade to catch upstream changes this fork won't have picked up.

**CSS**: all custom styling lives in `assets/css/extended/custom.css`,
which Hugo auto-concatenates after the theme's core CSS (any
`css/extended/*.css` file gets picked up automatically — see
`themes/PaperMod/layouts/_partials/head.html`). Reuses the theme's CSS
custom properties (`--primary`, `--secondary`, `--border`, `--code-bg`,
`--content-gap`, etc.) rather than hardcoding colors, so it inherits
light/dark theme support for free. `--ai-accent` (`#cc785c`, Anthropic's
Claude terracotta) is the one deliberate custom color, used only for the
AI-drafted icons/banner.

**JS**: no framework, no separate JS files — small inline `<script>` blocks
directly in the relevant partial (`extend_head.html`, `sidebar.html`),
matching the theme's own convention in `_partials/footer.html`
(dark-mode toggle, scroll-to-top, etc. are all inline scripts there too).

**Tags with special meaning** (not just display metadata): a post's tags
are checked against `["ai-slop", "ai-drafted"]` in three layout files (see
above) to decide whether to show the AI-drafted marker; `pinned: true` in
any note's frontmatter adds it to the sidebar's "Pinned" list
(`layouts/_partials/sidebar.html`, which also merges in static
`params.pinnedLinks` from `hugo.toml`); `original_date` in frontmatter
triggers both a `date` overwrite (in `clean_obsidian_links.py`) and the
backdated banner (in `post_meta.html`). A `params.pinnedLinks` entry in
`hugo.toml` can also carry `icon = "ai"`, which makes `sidebar.html` render
the AI sparkle SVG (styled via `.sidebar-pinned-ai-icon` in `custom.css`)
before the link text — currently used for the "Claude Code Quick Tips"
pinned link. There's no homepage feature-card version of this anymore
(removed from `layouts/index.html`); it now lives only in the sidebar.

**Gotcha: renaming or deleting a vault note does not remove it from the
site.** `scripts/publish.sh`'s rsync into `content/` is one-way and
additive only — it adds new/changed files but never deletes from
`content/` when a vault file is renamed or removed. A renamed note
therefore leaves its old filename behind in `content/` as a live orphan
with duplicate content under a different slug (this happened for real:
"Welcome back, Taude." got renamed to "Welcome to taude.xyz.  I'm
back(-ish)." in the vault, and the stale `content/posts/Welcome back,
Taude..md` kept publishing as a second copy of the same post until it was
deleted directly from `content/`). If a post looks duplicated or a deleted
note is still live, check for a stale file in `content/` directly — the
vault side alone won't show the problem.

**`clean_obsidian_links.py` internals worth knowing before editing it**:
- `original_date` → `date` normalization only accepts a small set of
  *unambiguous* formats (`YYYY-MM-DD`, `YYYY/M/D`, with optional
  `THH:MM:SS±HH:MM`) — deliberately no bare `%m/%d/%Y` or `%d/%m/%Y`, since
  which is which can't be inferred from the string alone and a silent
  misread is worse than requiring an unambiguous one. An unparsable value
  prints a warning and leaves `date` untouched rather than writing
  something that would break the whole `hugo` build (this happened for
  real with a clipper-imported quote's `2023/1/24`). If the source
  frontmatter has no `date:` line at all (e.g. a clipper template that
  only sets `published`/`created`), one is inserted rather than skipped —
  Hugo's own fallback to those alternate field names would otherwise
  silently ignore `original_date` if it ever disagreed with them.
- Images: with `--vault`, embedded images are found anywhere in the vault
  (Obsidian keeps attachments in one central folder), re-encoded with
  Pillow into `static/images/posts/<slug>.jpg|png` (JPEG unless pixels are
  actually transparent; screenshots often carry an all-opaque alpha
  channel, so `sips -g hasAlpha` isn't enough), and the embed is rewritten.
  Obsidian's `|320` resize becomes a `#w=320` URL fragment that
  `layouts/_markup/render-image.html` (an override of the theme's hook)
  turns into `width="320"` + class `img-sized`. Re-encoding is skipped when
  the output is newer than the source.
- Every rewrite (wikilinks, embeds, images) goes through `map_prose`, which
  skips fenced code blocks and `inline code`. Before that existed, the
  wikilink regex ate bash `[[ -z "$x" ]]` tests out of code samples in the
  1Password post, and turned the literal `` `![[embeds]]` `` in "The tool
  stack behind this blog" into a broken image.
- `[[wikilinks]]` only resolve to a real link if the target is a key in
  the `KNOWN_PAGES` dict (currently just `about` → `/about/`); anything
  else flattens to plain text. Add an entry there when another actually-
  published page starts getting linked to by name from vault notes.

**Claude Code skills**: `skills/publish-taude-blog/` and
`skills/write-ai-slop-article/` (the latter also ships
`session_usage.py`, which sums token usage from a Claude Code session
transcript — reads `~/.claude/projects/<slug>/<session-id>.jsonl`, and
requires an explicit session id rather than guessing the newest file,
since two transcripts in the same project directory can share an mtime).
Both are symlinked into `~/.claude/skills/`, so keep their `SKILL.md`
instructions in sync with actual script behavior when either changes —
they're a second, easily-forgotten place the same facts (flags, file
paths, section list) get restated.

A third content-generating skill, `hacker-news-thread-summary`, lives
outside this repo in `~/dev/agentfiles/skills/hacker-news-thread-summary/`
(a separate git repo/remote) rather than here, since it's a general
writing tool, not taude.xyz-specific tooling — but it writes directly into
this project's pipeline: it saves a Hacker News thread summary straight
into the vault's `ai-drafted/` folder as `draft: true`, tagged
`ai-drafted`, and runs `economist-style` on the draft before saving. It
bakes in two hard rules worth knowing if you're editing AI-drafted post
content by hand too: never open with meta-commentary about the source
("a thread turned into...", "the real lesson is...") — state the subject
and claim directly in sentence one — and never title or frame something as
antithesis ("Stop X, Start Y" / "It's not X, it's Y") — state the claim
directly instead. Both came from real corrections on published drafts.

**Deploy**: `.github/workflows/hugo.yml` builds with a pinned Hugo version
(`HUGO_VERSION` env var — keep roughly in sync with the locally-installed
`hugo version` so local builds predict CI) and deploys straight to GitHub
Pages on every push to `master`. No `gh-pages` branch, no committed
`public/`.
