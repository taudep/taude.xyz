---
title: 10 Claude Code Tips From a Year of Saved Articles
description: "Ten Claude Code tips backed by numbers or a concrete mechanism: keep context small, tame subagents and usage limits, and make your setup do the work."
date: 2026-12-03
draft: false
tags:
  - ai-drafted
  - claude-code
slug: "10-claude-code-tips"
---
*Distilled from the Claude Code articles I've saved to my reading wiki this year.*

I clip a lot of articles about Claude Code. Most repeat each other. These ten tips are the ones with numbers or a concrete mechanism behind them, and each one links to its source.

## Keep the context small

### 1. Keep CLAUDE.md short, and move the rest into skills

Anthropic deleted over 80% of Claude Code's own system prompt for the Claude 5 models with no measured loss on coding evaluations ([The new rules of context engineering](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models)). The same advice applies to your files: keep `CLAUDE.md` for gotchas Claude can't work out by reading the repo. Put long or situational instructions, such as how to verify or review, in skills, which load only when they're used. `/doctor` checks your files against the same rules.

### 2. Look at what's loaded before you start

One measurement found Claude Code sends about 33k tokens before it reads your prompt, against about 7k for OpenCode ([Systima](https://systima.ai/blog/claude-code-vs-opencode-token-overhead)). Your own setup adds to that: a 72 KB `CLAUDE.md` added about 20k tokens to every request, and five MCP servers added another 5–7k. Run `/context` once in a fresh session and see what you're paying for.

### 3. Don't break the prompt cache

Anthropic's own [guide to efficient sessions](https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions) lists what forces the whole conversation to be re-sent at full price: changing `/model` or `/effort` mid-session, turning on fast mode mid-session instead of at the start, and leaving a session idle past the cache expiry. That expiry is one hour on a subscription and five minutes on an API key. Pick your model and effort at the start, and expect a resumed session to cost more.

### 4. Use /clear, /rewind and @-mentions

From the same guide:

- `/clear` between unrelated tasks, so old context doesn't ride along on every turn.
- `/rewind` instead of `/compact` when only the last few turns went wrong. Rewinding is free; compacting always costs something.
- @-mention a file instead of naming it. That attaches it directly and skips a Read call.
- Add quiet flags to noisy commands. Their output stays in the conversation for the rest of the session.

### 5. Hand off instead of compacting

The top comment in the [Hacker News thread](https://news.ycombinator.com/item?id=49300800) on that guide suggests a `/handoff` skill: write a short file with the key context and a checklist of next steps, then start fresh about every 20 messages. The file also works as project memory, and you can move work between tools with it.

## Subagents and limits

### 6. Use subagents only for jobs that produce a lot of throwaway output

A subagent has its own context and system prompt, so it re-reads things the main session already knows. In the Systima test, a task that cost 121k tokens run directly cost 513k when split across two subagents. Use them when the output is big and you don't need to keep it, like combing through a log. For a noisy job you run often, define the subagent with `model: haiku` or `model: sonnet`, or it inherits your main model.

### 7. Cap fan-out before it uses up your usage window

One max-effort research prompt made 394 subagent calls, 341 of them at once, and used 84M tokens in ten minutes before locking its author out ([What Stops Claude Code Burning Your Usage Window](https://rblab.com/what-stops-claude-code-burning-your-usage-window/)). Claude Code's built-in limits cap concurrent subagents and nesting depth, not the total, and a rule in `CLAUDE.md` is only advice. Only a hook or guard that runs before each agent starts can actually stop it.

## Make the setup do the work

### 8. When Claude gets something wrong, have it update CLAUDE.md

If you only correct it in chat, you'll correct it again next week ([Lessons from the first 20 hours](https://waleedk.medium.com/claude-code-top-tips-lessons-from-the-first-20-hours-246032b943b4)). Keep how *you* work in `~/.claude/CLAUDE.md`, and keep project facts in the repo's file, where the team shares them ([an 8-layer setup](https://blog.stackademic.com/i-dont-trust-ai-coding-agents-by-default-here-s-the-8-layer-claude-code-setup-that-earns-it-%EF%B8%8F-c85223e176f2)). And allow commands to run without approval only if they can't change anything: one near miss was an unattended `git add .` in a folder holding sensitive files.

### 9. Document your pipeline so the agent uses it without being asked

A one-command release script saves effort only if `CLAUDE.md` says to use it; otherwise you explain the process every session ([shipping Mac and iOS apps without opening Xcode](https://scottwillsey.com/building-and-shipping-mac-and-ios-apps-without-ever-opening-xcode/)). The same post gives the agent access to a 1Password vault, so it fetches the credentials it needs instead of you pasting secrets into the prompt.

### 10. Make it tell you when code needs refactoring

A human stops and refactors when they get lost in tangled code. An agent doesn't get lost, so it keeps adding branches ([The Refactoring That Never Happens](https://www.rosenfeld.page/articles/programming/2026_09_02_ai_agents_and_the_refactoring_that_never_happens/)). Tell it to flag when a module gets too complex and to propose refactors, not just extend. Messy code costs the agent too: more files to load, more tokens per edit, more mistakes.
