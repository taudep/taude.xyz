---
title: 5 Tools for Managing Your Agent Harnesses
date: 2026-12-04
draft: false
tags:
  - ai-drafted
  - ai-coding-tools
slug: "5-tools-for-managing-agent-harnesses"
---
*Picked from the agentic coding tools I've saved to my reading wiki this year.*

The harness you run a model in matters more than I expected. FrontierHarness Eval ran 22 coding-agent harnesses against 5 models: with the model held fixed, the most expensive harness cost 1.8–5× the cheapest per task, and the best-value harness changed whenever the model did ([Runta](https://runta.com/blog/introducing-frontierharness-eval-v1-1/)). So the honest answer to "Claude Code, Codex, OpenCode or Pi?" is: more than one, and you switch.

That leaves a new problem: several agents, in several CLIs, across several projects, all wanting your attention, your machine and your credentials. These five tools each handle one part of that. Four of them work with whatever CLIs you already have installed.

## 1. Agent-Manager: every CLI in one list

[Agent-Manager](https://github.com/YoanWai/agent-manager) is a Go TUI over tmux. It runs Claude Code, Codex, OpenCode, Gemini CLI, Grok and Pi as they are installed, with your own login, config and MCP servers, so it adds a view rather than replacing anything.

- Every session shows in one project tree with live status.
- `space` sends a prompt into a session without attaching to it.
- `ctrl+r` opens a full-file diff of what the agent changed. Comment on lines, press `C`, and the comments go back to the agent as one review prompt.
- Sessions live on a private tmux server (`agentmgr`), so they survive the manager quitting and never mix with your own tmux.

**Use it for:** running several harnesses side by side and reviewing their diffs in one place.

*Found via: [Hacker News](https://news.ycombinator.com/item?id=49107749), Jul 30.*

## 2. Saggar: a terminal that knows which agent needs you

[Saggar](https://saggar.marginalutility.dev/) is a native Mac terminal built for the moment when one agent is editing, one is running tests, one is stuck at a permission prompt, and one finished ten minutes ago. Each session is tied to its project, branch and worktree and labels itself *needs you*, *working*, *idle*, *finished* or *failed*. Prompts and finished work collect into one queue; ⌘J steps through it by priority. A phone companion can answer or interrupt a session through a relay, without opening a port on your network.

**Use it for:** attention. Once you run more than three agents, your attention runs out before compute does.

*Found via: [saggar.marginalutility.dev](https://saggar.marginalutility.dev/), clipped Aug 17.*

## 3. Shipyard (Berthd): agents that keep working when you close the laptop

[Shipyard](https://berthd.app/) runs Claude Code, Codex and other agents on your own dev boxes, with a Mac app to drive them. Press ⌘N, describe the job, and it makes a worktree on the box you choose and starts the agent there, with the dev server in its own tab. Close the laptop and the agents keep going; open it in the morning and the work is there. It's open source; Linux is in alpha.

**Use it for:** long runs that shouldn't depend on your laptop staying awake.

*Found via: [Hacker News](https://news.ycombinator.com/item?id=49982735), Oct 6.*

## 4. Docker Sandboxes: a wall instead of a permission prompt

Approval prompts aren't a security boundary. In 40,000 runs of a game where players approved or blocked a simulated agent's commands, they missed one threat in three, and missed a credential-stealing `npm run analyze` 65% of the time ([ScaleX](https://scalex.dev/blog/ai-agent-permissions-stats/)). Git worktrees aren't one either: an agent in a worktree can install a hook that runs in your main repo ([fletch.sh](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/)).

[Docker Sandboxes](https://www.docker.com/products/docker-sandboxes/) (`sbx`) give each agent its own microVM with only the project folder mounted in. Inside it, the agent can install packages and run its own containers, and skipping permissions is the default, because the VM boundary is what keeps you safe. You set network, filesystem and credential rules per sandbox. It names Claude Code, Codex, Copilot CLI, OpenCode and Kiro.

**Use it for:** letting an agent run unattended without trusting it with your whole machine.

*Found via: [Hacker News](https://news.ycombinator.com/item?id=49239751), Aug 10.*

## 5. OneCLI: credentials the agent never sees

[OneCLI](https://github.com/onecli/onecli) (YC S26, mostly Apache-2.0) handles the secrets problem. Each agent runs in its own sandbox, and its only way out is a Rust gateway that intercepts outbound HTTPS and injects the credentials you granted. The agent never holds the keys, so it can't leak them. You can also have keys fetched from 1Password or Bitwarden as needed. Approvals for actions you want full control over, like sending an email or emptying a bucket, are built into the chat. It's built for teams (one agent per employee, provisioned from your identity provider), but the gateway idea is worth copying even if you work alone.

**Use it for:** giving agents access to real services without pasting API keys into their context.

*Found via: [Launch HN](https://news.ycombinator.com/item?id=49363710), Aug 20.*

## How they fit together

| Job | Tool |
|---|---|
| See and review many CLIs at once | Agent-Manager |
| Know which session needs you | Saggar |
| Keep agents running off the laptop | Shipyard |
| Contain what an agent can touch | Docker Sandboxes |
| Keep secrets out of the agent | OneCLI |

The first four don't tie you to one harness, which is the point: when the model changes, switch the harness and keep everything else.
