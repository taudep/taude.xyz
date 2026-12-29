---
title: "Effective Local Coding on Laptop Models Takes More Loops and Better Agent Harnesses"
description: "Laptop-sized open models trail the frontier by about 16 months overall, but only five to seven at coding, thanks to tuning for long agentic loops and better local harnesses."
date: 2026-12-29
slug: "laptop-models-gap"
images: ["/images/posts/laptop-models-gap-cover.jpg"]
draft: false
tags:
  - ai-drafted
---

![Art Deco cover: a tall amber staircase beside a lower teal one topped by a laptop, with a short orange tape marked 11 failing to span a gap marked 16](/images/posts/laptop-models-gap-cover.jpg)

*Prompted by an HN thread: [Frontier AI arrives in laptop-sized open models approximately 11 months later](https://news.ycombinator.com/item?id=51062875)*

Open-weight models that fit on a 48GB laptop now trail the frontier by about 16 months, and the gap is widening. Epoch AI's [headline figure](https://epoch.ai/data-insights/laptop-open-models-eci-gap) of 11.2 months is an average since January 2024. Its own methodology notes put the lag at 6.3 months then and 16.2 months in December 2026, because frontier models gain about 17.2 points a year on its capability index and under-40-billion-parameter models only about 13.5. One commenter, entrope, did the sums from the current scores: a 21-point gap at 13.5 points a year is nearly 19 months of catching up. Yet the 470-odd comments also show where the small models really have arrived: agentic coding.

## Where the average misleads

The index blends benchmarks, and the blend hides a split that Epoch itself reports. On coding and STEM benchmarks such as Terminal-Bench and FrontierCode, small models are five to seven months behind. On offline factual recall they are 28 months behind, and recall tracks parameter count, not release date. Commenters who tried the models on hard, knowledge-heavy work found exactly that. One spent 57 minutes watching Qwen fail to decode a hex counter that a cloud model cracked in ten seconds; another saw Qwen 4 call a real euro coin fake. "Parameter count matters. It's compressed knowledge," wrote gmerc.

Skeptics also distrusted the index itself. Bastawhiz argued that combining benchmarks with different scoring rules magnifies their flaws, and that Qwen 3.8 27B is nowhere near GPT-5 in practice. A commenter who audited a Bulgarian exam benchmark found 229 wrong answer keys in 1,197 questions; correcting them lifted one model's physics and chemistry score from 37% to 99%. ACCount39 countered that an aggregate is harder to game than any single test.

## Where the claim holds

People doing real coding work locally broadly backed the coding numbers, mostly on Meta's Muse Glimmer 1.5, a 30-billion-parameter dense model. Dofm had it restructure a SwiftPM app for UI testing: a six-stage plan, dependency injection, unit and XCUI tests, finished without help, on a five-year-old M1 Max. Noir_lord found it terser and more accurate than Qwen 4, and faster end to end despite fewer tokens a second. Others called it "a sidekick rather than the main player": it rarely does more than asked and changes direction readily.

Several commenters said the comparison flatters last year's frontier less than people remember. One game-building eval found GPT-5 stopped after seven turns without testing anything, while Qwen 4 ran 388 turns over four hours, testing most of the time. Newer small models are tuned for agentic loops; older frontier models were tuned for single answers. Better local harnesses and inference engines did as much as the weights, several said.

## What actually breaks

| Problem | What commenters found |
|---|---|
| Looping | Mostly at 4-bit quants or near-greedy sampling; rare at 6–8 bits. Some saw it at fp8 on long research tasks anyway |
| Long context | Qwen 4 grew stubborn or rotted past 200,000–600,000 tokens; compacting the context fixed it |
| Hallucinated state | Qwen 4 invented facts about code it had just read and declared unfinished tasks done |
| Prefill speed | Pre-M5 Macs process prompts slowly, so compaction that breaks the prompt cache hurts |
| Parallel agents | Local machines struggle with swarms of subagents, though batching helps |

The hardware bar is also lower than "48GB MacBook" suggests. Mixture-of-experts models stream experts from system RAM, so several people run Qwen 4 35B-A3B on 8GB gaming-laptop GPUs with 32GB of RAM at around 100 tokens a second. A 24GB GPU holds Glimmer 1.5 with a 512,000-token context.

## The upshot

Treat the 11-month figure as a coding figure. For agentic coding broken into checkable steps, a laptop model today does what last winter's frontier did, provided you run a 6-bit or better quant, sensible sampling and a modern engine. For anything that leans on what the model knows, or for long unsupervised runs, the gap is well over a year and growing. The practical setup many commenters converged on is a small local model as the worker, with a bigger model, local or cloud, doing the planning.
