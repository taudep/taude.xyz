---
name: publish-taude-blog
description: Use this skill when the user wants to publish, sync, or push new content for taude.xyz (Todd's Hugo blog) from his Obsidian vault - e.g. "publish my blog", "sync my TILs", "push my new post", "republish my about page". Handles running the sync script, reviewing what changed, committing, pushing to GitHub, and confirming the GitHub Pages deploy succeeded.
---

# Publish taude.xyz from Obsidian

taude.xyz is a Hugo site (theme: PaperMod) in the repo at
`~/dev/taude.xyz`, deployed to GitHub Pages via GitHub Actions on every
push to `master`. Content is written in Obsidian and synced into the repo
by `scripts/publish.sh` — see that repo's `README.md` for the full
architecture writeup if more background is needed than what's here.

## Where content lives

Obsidian vault, under:
```
~/Library/Mobile Documents/com~apple~CloudDocs/Todd's Obsidian Vault/1 Projects/taude.xyz Blog/
├── til/         → content/til/     (Today I Learned, custom topic-pill layout)
├── posts/       → content/posts/   (long-form posts)
├── quotes/      → content/quotes/  (short quotes, custom layout)
├── About.md     → content/about.md (standalone page, not a section)
└── templates/   (Obsidian Templater templates: TIL.md, Blog Post.md, Quote.md)
```

## How to publish

1. `cd ~/dev/taude.xyz`
2. Run `./scripts/publish.sh` (add `--preview` to pause with a local
   `hugo server -D` running on `localhost:1313` before the commit/push
   prompt, so there's a chance to look at the rendered site first — off by
   default). This:
   - rsyncs `.md` files from each vault section folder into the matching
     `content/` folder (one-way, additive only — it never deletes files
     from `content/`, even if a note is removed from the vault)
   - copies the standalone `About.md` into `content/about.md`
   - cleans up Obsidian-specific syntax via `scripts/clean_obsidian_links.py`:
     flattens `[[wikilinks]]`, publishes embedded images (`![[shot.png]]`,
     or `![[shot.png|320]]` for a 320px-wide, centred image) to
     `static/images/posts/` shrunk and web-safe, rewriting the embed to
     point there (new image files show up in the git status and get
     committed with the post), and fixes `draft: "true"/"false"` (a quoted string,
     which is what Obsidian Templater emits) into real YAML booleans so
     Hugo's `buildDrafts = false` actually takes effect
   - builds the site locally with `hugo --minify` to catch broken
     templates or bad frontmatter before anything is pushed
   - prints a `git status --short` of what changed
   - prompts `Commit and push these changes? [y/N]`
3. **Follow the repo's git safety norms even though the script has its own
   prompt**: show the user what changed (the diff/status) and get an
   explicit go-ahead in chat before answering that prompt with `y` — don't
   treat running the script as implicit permission to push. If the user's
   request already was an explicit instruction to publish/push (e.g. "yes
   push it", "republish my about"), that counts as the go-ahead — no need
   to ask a second time.
4. After pushing, confirm the deploy actually succeeded rather than
   assuming the push did the job:
   ```bash
   until [ "$(gh run list --repo taudep/taude.xyz --limit 1 --json headSha -q '.[0].headSha')" = "$(git rev-parse HEAD)" ]; do sleep 3; done
   until [ "$(gh run list --repo taudep/taude.xyz --limit 1 --json status -q '.[0].status')" = "completed" ]; do sleep 5; done
   gh run list --repo taudep/taude.xyz --limit 1
   ```
   Report success/failure, not just "pushed."

## SEO checklist for every post

Search and social previews depend on frontmatter, so check these before publishing:

- **`description:`** (required for published posts): a one-sentence summary for search results and link previews, about 120–155 characters, readable on its own. Never start it with "Prompted by…" or "This one's ai-slop…": those openers are what search engines show when it's missing.
  `publish.sh` warns about any published post missing one.
- **`slug:`**: short, lowercase, keyword-bearing (e.g. `stop-saying-software-factory-start-saying-lint-rule`).
  If you change an already-published slug, add the old path under `aliases:`.
- **`images:`** (optional): a 1200×630 cover such as `images: ["/images/posts/<file>.png"]` gives
  that post its own link preview. Without it, the site default `/images/og-default.png` is used.
- **Where AI-written posts go**: posts Claude drafts go in the vault's `ai-drafted/` folder,
  tagged `ai-drafted`. `posts/` is for Todd's own writing. Both publish to `content/posts/`.
- **Link to related posts** on taude.xyz where they fit (internal links help search engines and readers).
- **Present outside articles as further reading or corroboration**, not as things Todd "saved" or "clipped".
- **After a notable post**, share it where its audience is (the HN thread it came from, or a reply
  to the author on X). Most early traffic comes from that, not search.

Site-level SEO already in place (don't redo it): sitemap and robots.txt, canonical URLs, Open
Graph/Twitter cards (`summary_large_image`), JSON-LD, RSS, a site `description` and default
`images` in `hugo.toml`, and an `https://taude.xyz/` base URL hardcoded in the deploy workflow.
The site sits behind Cloudflare's proxy, so GitHub Pages can't enforce HTTPS itself. Analytics
are Cloudflare Web Analytics, injected by Cloudflare, with no script in the repo.

## Notes and gotchas

- `content/`, not the vault, is what actually ships — if a file needs to
  be pulled *back* out of publication, delete it from `content/` directly
  (the sync is one-way and additive, so removing it from the vault alone
  does nothing).
- Drafts (`draft: true`) never build (`buildDrafts = false` in
  `hugo.toml`) — safe to sync/commit/push a draft, it just won't be live
  until flipped to `false`.
- If `hugo --minify` fails inside the script, stop — don't force a push.
  Diagnose the template/frontmatter error first.
- Fresh clone of the repo needs `git submodule update --init --recursive`
  before `hugo` will find the PaperMod theme.
- Adding a fourth Obsidian-synced section: create the matching vault
  folder, add it to the `for section in til posts quotes` loop in
  `scripts/publish.sh`, add a menu entry in `hugo.toml`, and decide if it
  needs a custom layout under `layouts/<name>/` or can use PaperMod's
  defaults.
