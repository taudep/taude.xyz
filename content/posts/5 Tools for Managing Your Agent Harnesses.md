---
title: "Herding Coding Agents: 30 Tools, Sorted by the Job They Do"
description: "About 30 tools for running several coding agents at once, sorted by job: dashboards, multiplexers, workspaces, remote access, multi-harness and cost."
date: 2026-12-04
draft: false
tags:
  - ai-drafted
  - ai-coding-tools
slug: "herding-coding-agents-tools-by-use-case"
aliases:
  - /posts/5-tools-for-managing-agent-harnesses/
---
*Every agent-management tool I've saved to my reading wiki and my Obsidian clippings this year, grouped by the job it does.*

The harness you run a model in matters more than I expected. FrontierHarness Eval ran 22 coding-agent harnesses against 5 models. With the model held fixed, the most expensive harness cost 1.8–5× the cheapest per task, and the best-value harness changed whenever the model did ([Runta](https://runta.com/blog/introducing-frontierharness-eval-v1-1/)). So the honest answer to "Claude Code, Codex, OpenCode or Pi?" is: more than one, and you switch.

That creates a management problem. Several agents, in several CLIs, across several projects, each one either working, stuck at a prompt, or finished and waiting for you. The Superset founders put it well: once you have five or ten agents running, "the bottleneck often becomes remembering what each one is doing."

I've been clipping tools for this all year. Here they are, sorted into six jobs. Most are open source and work with whichever CLIs you already have. Each entry links to the tool and, where I found it through a discussion, to that.

## 1. "Which agent needs me?" dashboards

The first problem: four tabs, and no way to tell which one is waiting on you without opening each.

- **[Saggar](https://saggar.marginalutility.dev/)**: a native Mac terminal. Each session is tied to a project, branch and worktree, and labels itself *needs you*, *working*, *idle*, *finished* or *failed*. Prompts and finished work collect into one queue; ⌘J steps through it by priority. A phone companion can answer or interrupt a session through a relay, without opening a port.
- **[captain-miao](https://github.com/hyperlogue/captain-miao)**: a TUI dashboard that runs inside your existing terminal. One row per session: status, working directory, model, context usage, git branch and a live transcript preview. Sessions blocked on a question are flagged, and `s` jumps to the next one.
- **[Agent-Manager](https://github.com/YoanWai/agent-manager)**: a Go TUI over tmux for Claude Code, Codex, OpenCode, Gemini CLI, Grok and Pi. `space` prompts a session without attaching; `ctrl+r` opens a full-file diff where your line comments go back to the agent as one review prompt. Sessions live on a private tmux server, so they survive the manager quitting. *Found via [Hacker News](https://news.ycombinator.com/item?id=49107749).*
- **[agent-shell-dashboard](https://github.com/wandersoncferreira/agent-shell-dashboard)**: the Emacs answer. One buffer for [agent-shell](https://github.com/xenodium/agent-shell) with a "Needs you" queue, where each row carries a ten-word summary of the agent's last reply, plus a list of recent sessions you can reopen.
- **[Harness](https://harness.mikelyons.org/)**: a native app for parallel Claude Code and Codex sessions across git worktrees, with status detection and PR tracking. I only saved the tagline.

## 2. Multiplexers: the terminal layer underneath

If you'd rather keep your terminal and add agent awareness to it, these sit where tmux sits.

- **[cmux](https://cmux.com/)** ([GitHub](https://github.com/manaflow-ai/cmux)): a Ghostty-based Mac terminal built for agents, with a ring around the session that's asking you something and a sidebar showing each one's branch and directory. It's what I use every day.
- **[Herdr](https://herdr.dev/)**: "an agent multiplexer that runs where your agents run." Real panes, agent state at a glance, and sessions that persist when you detach. `herdr --remote workbox` attaches a local client to a remote session, and narrow screens get a touch-sized switcher, so it works from a phone over SSH. Its pitch against desktop apps: they can't leave the machine with the GUI. *Found via [Hacker News](https://news.ycombinator.com/item?id=48756578).*
- **[Rex](https://superlogical.com/rex)** ([docs](https://superlogical.com/rex/docs/)): a terminal and a multiplexer in one, built on libghostty. Sessions run on a Rex server, local or remote, so they survive a disconnect and pick up on your Mac, iPhone or iPad. Agents get a CLI (`rex run`, `rex wait`, `rex capture`, `rex send`) to start, watch and type into each other's panes on any host. Programs can mark a tab as working, waiting on you or done, and declare how to resume after a reboot. Config is one Lua file, and it ships an agent skill for Claude Code and Codex.
- **[workmux](https://github.com/raine/workmux)** ([docs](https://workmux.dev/)): one command makes a git worktree and a matching tmux window with an agent in it. Config copies or symlinks the gitignored files a fresh worktree lacks (`.env`, `node_modules`), runs lifecycle hooks, and shows each agent's status in the window name. It also works with Zellij, kitty and WezTerm.
- **[RMUX](https://rmux.io/)**: a tmux-compatible multiplexer in Rust, pitched as a terminal automation engine: sessions you can script and inspect.
- **[zmx](https://zmx.sh/)**: the minimal option. Attach and detach a shell session, keep your terminal's own scrollback, let several clients connect. From the "[You might not need tmux](https://bower.sh/you-might-not-need-tmux)" camp.

## 3. Agent workspaces: one app for worktrees, diffs and PRs

These go further than a terminal: each agent gets its own workspace, and review and git happen in the same app.

- **[Orca](https://www.onorca.dev/)** ([GitHub](https://github.com/stablyai/orca)): runs any CLI agent in parallel worktrees, in a chat view or the raw terminal, and moves a conversation between the two. Hand a big task to one agent and it starts workers in their own workspaces and collects the results. It also does line notes on diffs, GitHub and Linear issues, a mobile app, and remote or cloud-VM workspaces.
- **[Superset](https://superset.sh/)** ([GitHub](https://github.com/superset-sh/superset)): an open-source agent IDE from YC. It started as a terminal for managing git worktrees and grew into a desktop app, now with remote workspaces in beta. The [Launch HN thread](https://news.ycombinator.com/item?id=48236770) is worth reading for the problem nobody has solved yet: giving each worktree its own ports and services.
- **[Sidecar](https://github.com/marcus/sidecar)** ([site](https://sidecar.haplab.com/)): a terminal app you run beside your agent. Plan tasks in [td](https://td.haplab.com/), review diffs and stage commits, and search past conversations from Claude Code, Codex, Cursor, Gemini, Pi and others, with their token usage.
- **[Munder Difflin](https://munderdiffl.in/)**: runs 12 CLI agents as an "office" of workers on your existing subscriptions' hourly limits. Watch them in a themed office view, which uses no tokens, or a plain fullscreen mode. *Found via [Hacker News](https://news.ycombinator.com/item?id=49398152).*
- **Fletch**: a macOS agent runner whose author tested git worktrees and found they share hooks, config and stash with your main repo. Fletch gives each agent a `git clone --shared` instead, which costs about the same. Read [the post](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/) even if you use something else.

## 4. Agents that run somewhere other than your lap

Long runs shouldn't depend on your laptop staying open, and you shouldn't have to sit at your desk to answer "y".

- **[Aurex](https://github.com/gbarnh/aurex)**: agents keep running in tmux on your machine, and you watch and steer them from any browser. It's a single self-hosted Go binary that renders with libghostty compiled to WebAssembly, gets a real certificate through Tailscale, and sends a web push to your phone when an agent hits a y/n prompt.
- **[Shipyard](https://berthd.app/)** (Berthd): runs Claude Code, Codex and others on your own dev boxes, driven from a Mac app. ⌘N makes a worktree on the box you choose and starts the agent; close the laptop and it keeps going. *Found via [Hacker News](https://news.ycombinator.com/item?id=49982735).*
- **[PI WEB](https://pi-web.dev/)**: a browser front end that keeps Pi sessions running on your machine or a server.
- **[A dedicated Mac for Claude Code](https://ykdojo.github.io/claude-controls-mac/)**: not a tool but a step-by-step guide to giving an agent full control of a spare Mac.

Herdr, Orca, Superset and Saggar, above, also cover this from their own angles.

## 5. Mixing harnesses and models

If the best harness depends on the model, the next step is running several on purpose.

- **[oh-my-pi](https://github.com/can1357/oh-my-pi)** ([omp.sh](https://omp.sh)): a fork of Pi with the IDE wired in: 60+ providers, language-server and debugger operations, subagents that fan out into isolated worktrees and return typed results, an Agent Hub (`Alt+A`) to watch them, and `omp commit` to split changes into atomic commits. It made FrontierHarness's best-value list.
- **[brayness](https://github.com/scott-fryxell/brayness)**: one developer's harness, where skills, prompts and plans live at the repo root and Cursor, Claude Code and Pi all read the same `AGENTS.md`. He says it made switching vendors mid-month painless, and cut his frontier-model use by 75%. The write-up: [The Harness Is the Thing](https://scott-fryxell.github.io/blog/the-harness-is-the-thing/).
- **Quesma's multi-vendor pipeline**: after a Claude Code research run started 111 agents and used up a Max plan in 30 minutes, they made Claude Code the coordinator and had it call Codex and Antigravity as subagents, with each role pinned to a model, a shared memory layer ([claude-mem](https://github.com/thedotmack/claude-mem)), and fallback when a vendor hits its limit. About 10× longer runs. [The post](https://quesma.com/blog/custom-deep-research-pipeline/).
- **[Gas Town](https://github.com/steveyegge/gastown)**: Steve Yegge's "new take on the IDE," for the tedium of running lots of Claude Code (and Codex, and Gemini CLI) instances at once: work getting lost, and not knowing who's doing what. [Welcome to Gas Town](https://steve-yegge.medium.com/welcome-to-gas-town-4f25ee16dd04).
- **Claude Code agent teams**: Claude Code's built-in way to coordinate a team of sessions. The [HN discussion](https://news.ycombinator.com/item?id=46902368) is skeptical of the research behind agent swarms.
- **[Docker Agent](https://github.com/docker/docker-agent)**: agent teams defined in YAML and shared through container registries. The HN reception was cool.
- **[Strands Harness](https://strandsagents.com/blog/introducing-strands-harness/)**: AWS's open-source general-purpose harness. It claims 28% lower token cost than Claude Code and Codex at similar scores, mostly from default context management (large tool results truncated, compaction at 85%).

## 6. Watching the bill

Running several agents multiplies cost, and the vendors don't always show it.

- **[ccusage](https://github.com/ryoppippi/ccusage)**: reads local logs and reports daily, weekly, monthly and per-session token use and cost. It now covers far more than Claude Code: Codex, OpenCode, Amp, Pi, Goose, Kimi and others (`ccusage codex daily`).
- **[agent-usage-guard](https://github.com/rbartoli/agent-usage-guard)**: a Claude Code mod that asks before each subagent starts. Its author built it after one research prompt made 394 subagent calls and used 84M tokens in ten minutes. Claude Code's own limits cap concurrency and depth, not the total. [The post](https://rblab.com/what-stops-claude-code-burning-your-usage-window/).
- **Omnigent and Unity AI Gateway**: Databricks' answer at company scale, for keeping per-user spend within a fixed budget while giving everyone access. It's a vendor post about its own tools, but the [cost framing](https://www.databricks.com/blog/managing-ai-coding-costs-scale) is useful.

## The rest of the field

[Agent MGMT](https://agentmgmt.dev/) is an independent directory comparing coding-agent orchestrators. Beyond the ones above, it lists:

[Acepe](https://acepe.dev/) · [Agent of Empires](https://www.agent-of-empires.com/) · [Amux](https://amux.io/) · [CodeNomad](https://github.com/NeuralNomadsAI/CodeNomad) · [Codex app](https://developers.openai.com/codex/app) · [Conductor](https://www.conductor.build/) · [Cursor](https://cursor.com/) · [Devin](https://devin.ai/) · [Emdash](https://www.emdash.sh/) · [fusion](https://runfusion.ai/) · [Ghostex](https://ghostex.dev/) · [jean](https://jean.build/) · [kandev](https://github.com/kdlbs/kandev) · [Kooky](https://github.com/iAmCorey/kooky) · [maestri](https://www.themaestri.app/) · [Muxy](https://muxy.app/) · [Nimbalyst](https://nimbalyst.com/) · [nyx](https://getnyx.dev/) · [Opcode](https://opcode.sh/) · [OpenChamber](https://openchamber.dev/) · [Paseo](https://paseo.sh/) · [Shep](https://www.shep.tools/) · [Solo](https://soloterm.com/) · [Spruce](https://buildwithspruce.com/) · [stagewise](https://stagewise.io/) · [Supacode](https://supacode.sh/) · [Superconductor](https://super.engineering/) · [Synara](https://www.trysynara.com/) · [T3 Code](https://t3.codes/) · [Warp](https://www.warp.dev/terminal) · [Zed](https://zed.dev/) · [VS Code](https://code.visualstudio.com/) · [Antigravity](https://antigravity.google/)

## Further reading

- [Introducing FrontierHarness Eval v1.1](https://runta.com/blog/introducing-frontierharness-eval-v1-1/): 27,280 runs showing the best harness depends on the model.
- [A Visual Guide to Agent Harnesses](https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-agent-harnesses): Pi, OpenCode, Hermes and OpenClaw, taken apart from source.
- [Git worktrees are not an isolation boundary for coding agents](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/): read before giving every agent a worktree.
