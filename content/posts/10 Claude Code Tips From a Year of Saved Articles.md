---
title: "1̶0̶ 20 Claude Code Tips From a Year of Saved Articles"
description: "Twenty Claude Code tips backed by numbers or a concrete mechanism: keep context small, tame subagents and usage limits, make your setup do the work, and give the agent checks it can run."
date: 2026-12-03
lastmod: 2026-12-29
draft: false
tags:
  - ai-drafted
  - claude-code
slug: "10-claude-code-tips"
---
*Distilled from the Claude Code articles I've saved to my reading wiki this year.*

> **Changelog**
> - **29 December 2026:** added [ten more tips](#ten-more-tips) at the bottom (11–20): cheaper model hand-offs, specs and checks the agent can run, MCP bloat, sandboxing and the one-hour cache.
> - **3 December 2026:** first published with tips 1–10.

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

## Ten more tips

*Added 29 December 2026, from articles in the same wiki that tips 1–10 didn't use.*

### 11. Hand off to a cheaper model after the first edit, not after the plan

Planning on a frontier model and implementing on a cheap one looks like a saving but isn't. On SWE-Bench Pro, Opus planning and Gemini Flash implementing cost $3.18 a task at an 84.6% pass rate; Opus alone cost $2.78 at the same rate ([You only need the frontier model for one single edit](https://stencil.so/blog/prewalk)). Edits were only 9% of the work and the rest was reading, while a 2K-token plan carries little of the 100K tokens of context behind it, so the cheap model reads everything again. Switching to the cheap model once the first edit lands kept 92–97% of the frontier pass rate at about half the cost. Stencil sells the harness that does this.

### 12. Give it a spec it can run

Anthropic's [context-engineering post](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models) recommends specs in the form of code: a test suite to pass, a function to port, an HTML mockup instead of a screenshot or a paragraph of description. For questions of taste, write a rubric, and Claude can start verifier agents that check the work against it.

### 13. Give it a number to beat

Anthropic made claude.ai three times faster in two weeks, mostly through Claude ([Once Claude can measure something, it can make it faster](https://claude.dev/blog/how-we-made-claude-ai-faster/)). As soon as Claude had a number, it worked to improve it, so the most useful thing a person could do was add more measurements. Frame-by-frame profiling found that one em dash froze a long reply for a second, which a twenty-line fix solved. The safeguard: each benchmark had to show it tracked real wall-clock time before Claude was allowed to optimise for it.

### 14. Turn repeated review comments into checks that fail the build

At FurtherAI, each time a bug or review comment exposed a rule only engineers knew, the team wrote a small Python check that runs on every commit, fails the build and prints the fix. With 21 such checks, agents correct themselves, and low-risk changes that pass every check merge without a human ([Building an AI-native engineering org](https://twitter.com/sgondala2/status/2115832070274723875)). Tip 8 puts a correction in `CLAUDE.md`, which Claude can ignore; a failing check is enforced every time.

### 15. Delete dead code so the agent can't copy it

Agents imitate the code around them, including the parts you meant to retire. Lauren Tan's list of [deterministic techniques](https://x.com/poteto/status/2130046873268334977) starts with codebase shape: types that make illegal states unrepresentable, and deleting dead code and legacy APIs "so agents can't copy the wrong pattern." Next come lint rules, import-boundary checks and stronger tests. She leaves rules, skills and prompts until last, for what no tool can decide.

### 16. Replace heavy MCP servers with a CLI

Each MCP tool definition costs roughly 550–1,400 tokens, and GitHub, Slack and Sentry together can reach 55,000 before your first message; one team found three servers taking 143,000 of a 200,000-token window ([Your MCP Server Is Eating Your Context Window](https://www.apideck.com/blog/mcp-server-eating-context-window-cli-alternative)). A CLI needs an 80-token note saying it exists, and Claude finds the rest through `--help`. Apideck sells such a CLI. If you'd rather keep MCP, Atlassian's open-source [mcp-compressor](https://www.atlassian.com/blog/development/mcp-compression-preventing-tool-bloat-in-ai-agents) cuts tool-description overhead by 70–97% by loading each schema only when it's used.

### 17. Sandbox instead of relying on approval prompts

Across 409,000 approve-or-deny decisions in a game about supervising a coding agent, players were right 66.3% of the time ([Humans missed 1 in 3 threats](https://scalex.dev/blog/ai-agent-permissions-stats/)). They caught `rm -rf /` but missed 64.7% of credential theft hidden behind a harmless-looking `npm run analyze`, and they got worse as sessions went on. If you want `--dangerously-skip-permissions`, run it somewhere it can't hurt you: one developer uses a [Vagrant VM](https://blog.emilburzo.com/2026/01/running-claude-code-dangerously-safely/) with only the project folder shared in.

### 18. Give parallel agents clones, not worktrees

A git worktree shares its parent's config, stash and hooks. An agent in a worktree can install a `pre-commit` hook that runs as you in the main repo, or change your `user.email` ([Git worktrees are not an isolation boundary](https://fletch.sh/blog/git-worktrees-vs-clones-for-ai-agents/)). On the full `git/git` repo, `git clone --shared` cost within milliseconds and kilobytes of `git worktree add`, and keeps all of that separate. Use worktrees when you're driving and clones when an agent is.

### 19. Put reference material in the working directory

Use the filesystem as a workspace you share with Claude, not just the chat ([Lessons from the first 20 hours](https://waleedk.medium.com/claude-code-top-tips-lessons-from-the-first-20-hours-246032b943b4)). Clone a third-party library's source into the project so Claude can search it instead of guessing its API, and put samples of the writing style you want in an `examples/` folder.

### 20. On an API key, turn on the one-hour cache

Tip 3's cache expires after five minutes on an API key, so a coffee break means the whole conversation is sent again at full price. Anthropic's [session guide](https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions) gives the fix: set `ENABLE_PROMPT_CACHING_1H=1` to get the hour that subscriptions get by default.
