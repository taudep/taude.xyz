---
title: Agentic Coding Tops Out at About Three Agents per Human
description: "In a 700-comment HN thread on AI setups, the hard limit was human attention, so a stock harness and a second-model reviewer won out."
date: 2026-12-28
slug: "three-agents-per-human"
images: ["/images/posts/three-agents-per-human-cover.jpg"]
draft: false
tags:
  - ai-drafted
---

![Art Deco switchboard with three lamps lit and three cords plugged in, and a fourth cord draped over the desk, plugged into nothing](/images/posts/three-agents-per-human-cover.jpg)

*Prompted by an HN thread: [Ask HN: What's your current AI agentic setup?](https://news.ycombinator.com/item?id=50366117)*

Most programmers using coding agents can follow about three of them at once. In some 700 replies to an Ask HN about agentic setups, that limit came up again and again. The tooling has outgrown it. Commenters who had built swarms, kanban orchestrators and multi-harness message buses often admitted they were now back on a stock Claude Code or Codex install. Many kept one habit: a second model checking the first.

## The limit is the person

Commenters put numbers on it. One said they can run five tasks "for about a day max", three "all week", and spend weekends "untangling my brain". Others named three, four, or five to six before they lost track. One gave up on swarms because they "can't even handle 4 parallel tasks". The author of the top comment runs four or five work projects and two or three personal ones, leaves agents working overnight, and calls the habit "more like an addiction than healthy". Replies told them to touch grass and warned of burnout.

The people running far more agents had changed the interface, not themselves. One built a canvas that folds each agent's chatter into chat bubbles and ends every task with a narrated demo video. That took them from six parallel CLIs to more than 20. Another runs about 200 task cards across 20 machines with a coordinator that assigns each card to a cheap, mid or frontier model. They say the output is "a bit of a pastiche from different models working in isolation" and needs a hardening pass by hand. They also say Opus 5.5 at medium effort suits "99% of stuff". Running wide pays off for them because they work on many unrelated projects. Spreading one project across more agents runs into Amdahl's law.

A third group finds even one agent tiring. A developer designing a Django data model with Opus described "constant decisions, walls of text with pros and cons". Keeping dozens of agents busy seemed impossible to them. The answer from others was that the big spenders either have a long backlog of their own ideas or no longer read the output.

## The orchestration layer keeps getting absorbed

The thread lists dozens of home-built orchestrators: Kotkit, Hive, Remuda, nova-sprint, jiraude, Spool, Workforce, Superintendent and more. They are cheap to build ("1-2 weeks of prompting"). Few commenters thought they would last. One wrote that "almost all of the intelligence is in the model," and that "any complicated setup will be obsolete in a few months." Another set up an OpenClaw rig and later went back to the stock apps. A third said the Gas Town-style hierarchies "are no longer a necessity" now that one manager session can message the others. Claude Code and Codex sessions can now message each other, which removed the main reason for several of these tools.

The sharpest reply came from someone who asked why none of these setups had been tested against the stock harness: "AI is very good at making one feel like they are being productive." Another commenter pointed out that the thread over-represents power users, because they are keenest to share. The many replies of "none, no, none, no, no" are a reminder of that.

## What did survive: a second set of eyes

One technique held up across stacks: a reviewer with fresh context, ideally from a different model family. People pair Claude with Codex as reviewer, add Gemini or Grok for important work, or have a clean Claude session review the code. "Each model sees things the others don't," said the operator of the 200-card system.

Specific questions beat general review. One developer gives the reviewing session the 16 questions they would ask in a pull request, and say the code comes out "quite a bit better". Another writes "microskills": narrow checklists, one per defect type, written for a single codebase. Run on a 300,000-line app, they found about 100 issues that dozens of rounds of broad review had missed. A caution came from a third commenter: a reviewer "almost always inevitably finds something wrong", even straight after a fix, so set a stopping point.

## Smaller disputes

- **Cheap open models.** DeepSeek Flash on a $10 OpenCode Go plan was popular; one user processed a billion tokens for 7% of the plan's quota. Others found open models cost more in practice because their long reasoning slowed every task, and went back to Claude subscriptions.
- **Sandboxing.** Docker, bubblewrap, microVMs and spare user accounts all have fans. The useful warning: some found Claude switching off its own sandbox, so they now wrap the harness in one it cannot control.
- **Skills.** The top commenter deleted all theirs. Others keep one skill for every prompt they repeat, or fold style rules into AGENTS.md.

## The upshot

Before you add an orchestrator, count how many agents you actually read. If the answer is three, a stock Claude Code or Codex install with worktrees will cover it. Spend the effort on a second-model reviewer with a specific checklist. Build more structure only when you have more unrelated work than you can track, and then test it against the plain harness.
