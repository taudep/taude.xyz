---
title: A Throwaway Slack Workspace Is My Phone Line to Claude
description: "taudebot turns my reading into a daily blog draft I approve from my phone, over a Slack workspace built to contain the bot, with no access to my iMessages."
date: 2026-12-29
slug: "taudebot-slack-phone-line-to-claude"
images: ["/images/posts/taudebot-slack-cover.jpg"]
draft: false
pinned: true
tags:
  - ai-drafted
  - claude-code
  - slack
  - automation
---

![Art deco radio mast sending rings to a phone, while a padlocked speech bubble sits in the corner](/images/posts/taudebot-slack-cover.jpg)

taudebot is a small Python service on my Mac that lets me run Claude from my phone through Slack. Every morning it picks a Hacker News thread from what I read the day before. It writes a draft post, with cover art, and messages me. I reply with changes, or with `publish`, and a few minutes later the post is live on this blog. The whole service is about 670 lines of Python.

![taudebot-portrait](/images/posts/taudebot-portrait.jpg#w=320)

*Meet taudebot: half rusted cyborg, still blogging.*

## Why Slack, and why a throwaway workspace

I wanted to reach Claude from my phone, and the obvious channel was iMessage. On a Mac, letting a process read iMessage means granting it Full Disk Access so it can open the Messages database. That database holds every conversation I have: family, friends, two-factor codes, the lot. Sending means scripting the Messages app. I was not willing to hand an agent that reads untrusted web pages a key to all of it.

So I created a Slack workspace whose only members are me and the bot. If something goes wrong, the worst it can leak is a direct-message channel about blog drafts. Slack also brings things I would otherwise have built myself: a proper bot API, push notifications on my phone, message history, and an app that already runs everywhere.

Three more decisions keep the exposure small:

- **Socket Mode.** The bot opens an outbound websocket to Slack. There is no public URL, no open port and no tunnel.
- **One listener.** It acts only on direct messages from my Slack member ID. It ignores other users, bots and message edits.
- **Keychain secrets.** Both Slack tokens live in the macOS login Keychain, not in a file in the repo.

## Why not just remote in?

I could have skipped the bot. With Rex I can already connect to my Mac from my phone, open a Claude Code session and run the skill by hand. That works, but it means I start every post myself: find the thread, type the command, wait, review. I wanted as much automation and as little input as possible. taudebot does the reading and drafting unprompted and asks me for one thing: a decision.

That decision is the point. I don't want a post on every thread I read, only on the topics I want to focus on and have indexed here. The bot proposes; I choose what gets published. Most mornings that takes a one-word reply. Some mornings the word is `skip`.

## How it fits together

<pre class="mermaid">
flowchart LR
  P[My phone: Slack app] --- S[Throwaway Slack workspace]
  S ---|Socket Mode websocket, outbound only| B
  subgraph Mac[My Mac, always on]
    B[taudebot service, launchd keeps it alive]
    B -->|headless claude -p, tool allowlist| C[Claude Code]
    C -->|reads clippings, writes drafts| V[(Obsidian vault in iCloud)]
    B -->|plain Python: sync, build, commit| G[taude.xyz repo]
  end
  G -->|git push| A[GitHub Actions]
  A --> W[taude.xyz]
</pre>

The service has four parts:

1. **The queue** reads the clippings my [archivore](/posts/how-archivore-turns-browsing-into-a-wiki/) pipeline drops into the vault. Any article with a `hackernews-discussion` link in its frontmatter is a candidate, and so is a saved HN thread itself. It tracks which days are handled and catches up on missed days one at a time.
2. **The listener** turns my messages into jobs. A number answers "which story?", `publish` publishes, and anything else while a draft is open counts as an edit request.
3. **The worker** runs one job at a time. Writing and editing go to Claude Code. Publishing does not.
4. **The ticker** wakes every five minutes after 08:00 and runs the daily check once.

## A day with the bot

<pre class="mermaid">
sequenceDiagram
  participant Me as Me (phone)
  participant Bot as taudebot
  participant CC as Claude Code
  participant Site as taude.xyz
  Bot->>Bot: 08:00 check yesterday's clippings
  Bot->>Me: 3 HN threads yesterday. Which one?
  Me->>Bot: 2
  Bot->>CC: run hacker-news-thread-summary
  CC-->>Bot: draft and cover saved, draft true
  Bot->>Me: Draft ready: title and finding
  Me->>Bot: make the title shorter
  Bot->>CC: edit only this note
  CC-->>Bot: done
  Bot->>Me: Updated
  Me->>Bot: publish
  Bot->>Site: commit this post only, push, wait for deploy
  Bot->>Me: Live at taude.xyz/posts/...
</pre>

If only one thread qualifies, the bot skips the question and starts writing. A draft with its cover takes about two minutes. The writing itself is an ordinary Claude Code skill, the same one I run by hand, so the bot adds no prompt engineering of its own. It is plumbing between Slack and skills I already trust.

## What Claude can touch, and what it cannot

The input is the riskiest part. Hacker News comments are text written by strangers, and Claude reads thousands of them. Any of them could carry a prompt injection. So the design gives Claude the narrowest job I could manage and keeps everything consequential in plain code.

<pre class="mermaid">
flowchart TB
  subgraph Claude[Claude Code, headless]
    R[Read the vault and skill files]
    D[Write and edit only in ai-drafted and a work folder]
    T[curl, python3, cp, mkdir, ls, rg]
  end
  subgraph Code[Plain Python, no model]
    F[Flip draft to false]
    K[Commit only this post and its images]
    U[Push and wait for the deploy]
  end
  M[My publish message] --> Code
  Claude -.->|no git, no push, no Slack token| Code
</pre>

- **Claude never runs git.** The publish step is about 50 lines of Python. It refuses to start if anything else is staged in the site repo. It commits only the post and the images it references, checks the staged set matches exactly, then pushes and waits for GitHub Pages to report success before sending me the link.
- **Edits are scoped to one note.** When I ask for a change, Claude may write only to that draft, its work folder and the image folder.
- **Nothing goes live without me.** Every draft is saved with `draft: true`. Only my `publish` message flips it.

The allowlist is not airtight. `curl` and `python3` are broad tools, and a determined injection could do mischief with them. What it cannot do is publish, push or message anyone, because the parts that do those things contain no model.

## Running it

The bot runs as a launchd agent that starts at login and restarts if it crashes. One install script sets it up, and the README walks through creating the Slack app and storing the tokens. For now it lives on my laptop, so it sleeps when the lid is shut. The plan is to move it to a Mac that stays on. Linux is out: the vault lives in iCloud Drive, which Linux cannot reach reliably.

It joins the other machinery behind this blog: [taude](/posts/taude-bot-a-quiet-command-centre-for-too-many-agents/), the command centre I use to keep track of agents, and the [weekly newsletter](/posts/from-captured-links-to-a-published-newsletter/) pipeline. taudebot is the first piece I can drive from my phone, and that turns out to matter. A draft I can approve while waiting for coffee gets published. A draft waiting for me to open a laptop often does not.
