---
title: Own Your Harness and the Model Becomes a Dropdown
description: "Developers leaving Claude Code found the model was the easy part to replace; a portable harness and a stack of cheap subscriptions did the rest."
date: 2026-12-22
slug: own-your-harness-model-becomes-a-dropdown
draft: false
tags:
  - ai-drafted
---

*Prompted by an HN thread: [Ask HN: Where did you move to from Claude Code](https://news.ycombinator.com/item?id=51002896)*

Replacing Claude Code is mostly a harness problem, and developers who kept their workflow outside any one vendor's tool switched in an afternoon. Of roughly 300 replies to a developer asking where to go after Anthropic's guardrail changes, the ones describing a painless move shared a single trait: their prompts, skills and review steps lived in something they could point at any model. One commenter moved from the Claude Code TUI to the Codex TUI and "just had to rename all my CLAUDE.md to AGENTS.md". Another, using T3 Code, called it "same interface, same workflow, just a different value in a dropdown".

## Where people went

No single destination won. The answers clustered into four setups:

| Setup | Typical stack | Why people chose it |
|---|---|---|
| Another frontier vendor | Codex with Astra 6.3; Antigravity with Gemini Neon | Closest to Claude in capability; fewer refusals; bundled perks (YouTube Premium, Drive storage) |
| Open harness, mixed models | OpenCode, pi, oh-my-pi or Orca over OpenRouter | Switch providers without changing workflow |
| Cheap open weights by the token | DeepSeek V4.1 Flash, GLM 5.3, Mistral 5 Flash | "Task per task 10X to 50X cheaper"; a pull request for about ten cents |
| Local | Qwen4 35B-A3B, DeepSeek Flash quantised on Strix Halo or a 4090 | Privacy; no vendor at all |

Gemini Neon drew the most enthusiasm. Several users preferred its plain prose to Opus's "pidgin LLM English", and one said it builds a requested button in two or three minutes while Opus spends an hour writing tests and documentation nobody asked for. Astra 6.3 was the usual pick for hard correctness work, and one heavy user said it cost a tenth of their previous Anthropic bill of two $200 subscriptions plus about $5,000 a month in overage.

## The case for portability

The most cost-conscious setup came from a commenter running OpenCode with OpenChamber, which routes each request through a small local model that picks a model class. They dropped from Opus-class to Sonnet-class models for most work, sometimes lowering effort rather than model, assigned code review to a model from a different provider, and put more of their own effort into planning. Their token bill fell, and they felt they could "switch providers in a heartbeat".

Two other tactics recurred. Rather than jumping from a $20 plan to a $100 one, several people bought $20 plans from two or three vendors: "the next tier is typically 5x usage at ~5x the cost," one noted, so adding one subscription at a time is cheaper and buys model variety. And open weights change the privacy question. DeepSeek is sold by hundreds of hosts, one commenter noted, including EU providers with zero data retention and confidential-compute services such as Tinfoil and Privatemode, which encrypt requests to the inference hardware itself.

## The case against

The thread's sceptics had evidence too. One commenter who reviews model performance weekly on cost, speed and rework concluded that "Opus is still the best but Neon is close", and that cheaper models are not cheaper per unit of finished work. Another found OpenCode with OpenRouter more expensive than a Claude Pro plan, even on GLM 5.3 Flash; their usage happened to fit Anthropic's quota system. Model-hopping mid-session also breaks the provider's prompt cache, so automatic routing can cost more than it saves. And as one blunt reply to the routing setup put it: "This is not a replacement. You're just using lower tier models."

Subscriptions still pull users towards vendor tools. One heavy Codex user estimated their usage at $5,000–10,000 a month at API prices, which makes the subscription, and the harness it comes with, hard to leave; another noted that OpenAI now officially allows subscription tokens in custom harnesses. Several users still fear bans for connecting a Google subscription to a third-party harness, though Google has softened that policy.

## What to do

Keep your instructions, skills and review policy in a format any harness can read, and treat the model as configuration. Then let the work decide: a frontier model where correctness matters, a cheap open-weight one for routine changes, and a second vendor's model to review the first. Whether or not you leave Anthropic, the next guardrail change, price rise or account ban then costs you one dropdown change.
