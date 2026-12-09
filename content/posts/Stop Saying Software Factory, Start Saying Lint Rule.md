---
title: "Stop Saying \"Software Factory\", Start Saying \"Lint Rule\""
description: "Lauren Tan (@poteto) on replacing \"software factory\" with concrete techniques: types, lint rules, tests, formal methods and runtime checks for AI agents."
date: 2026-12-08
draft: false
tags:
  - ai-drafted
  - agentic-coding
slug: "stop-saying-software-factory-start-saying-lint-rule"
---
*Lauren Tan wants the phrase "software factory" to die. Her replacement is a checklist, and other teams writing about running agents well have been reaching the same conclusion.*

Lauren Tan ([@poteto](https://x.com/poteto)), who works on the Grok Bot team at SpaceXSI, posted a [short thread on X](https://x.com/poteto/status/2130046873268334977) saying "software factory" has become "so semantically diffused" that it's now "a meaningless weasel word." It was useful a couple of months ago, she says. Now it mostly gets in the way of talking about what actually makes agents produce better code.

So she swapped the label for a list: concrete techniques, pulled from her AI Engineer talk, that you can ask your agent to research, explain and then help you build into your own codebase.

## The list

She orders it roughly from most deterministic to least:

1. **Codebase shape (make the right thing the easy thing).** Type systems that make illegal states unrepresentable, refinement types, deep modules with clear boundaries, codemods that edit the syntax tree rather than find-and-replace, and deleting dead code and legacy APIs "so agents can't copy the wrong pattern."
2. **Static analysis.** Type checking, custom lint rules, formatters, import-boundary and dependency checks, unused-export detection.
3. **Testing.** More integration and end-to-end tests, fewer unit tests. Snapshot and golden tests, property-based testing, fuzzing, differential and contract tests, and mutation testing to check whether your tests would catch a bug at all.
4. **Formal methods.** TLA+ model checking, proof assistants like Lean or Coq, SMT solvers like Z3, design by contract.
5. **Runtime.** Assertions and invariants, deterministic simulation testing (the FoundationDB and Antithesis approach), record and replay, tracing, feature flags, canaries.
6. **The feedback loop.** CI gates, hermetic builds, sandboxes, fast test loops, evals. This is what makes the first five usable by an agent.
7. **Agent judgment.** Rules, skills, prompts and code review, "only for things no tool above can decide."

Her argument for the ordering: most of these push judgment out of the agent and into something deterministic. Results get more predictable, you burn fewer tokens because "your codebase governs itself," and none of it locks you into a vendor, because it's your own code. The small slice that still needs agent judgment (rules, skills) should be eval'd, so you know whether it actually improves anything.

Her closing line is the bit I keep coming back to: "the best 'factories' are the ones you build and design yourself with your own code!"

## Further reading that backs it up

Read on its own, the list looks like a software engineering syllabus. What makes it convincing is that other people keep reaching the same conclusion from different directions. Each of these is worth reading if you want to go deeper or check the idea against someone else's experience.

**It's "progressive hardening" turned into a menu.** The [Harness Engineering](https://Habitat-Thinking.github.io/ai-literacy-superpowers/plugins/ai-literacy-superpowers/explanation/harness-engineering/) write-up describes constraints that start out unchecked, move to being checked by an agent (imperfectly), and end as a deterministic script that blocks the merge. Lauren's list is that end state: everything from item 1 to item 6 is the "deterministic" bucket, and item 7 is what's left over.

**FurtherAI got there independently.** In his account of [making an engineering org AI-native](https://twitter.com/sgondala2/status/2115832070274723875), FurtherAI's CTO Sashank Gondala describes turning every bug or review comment that exposed a rule only engineers knew into a small Python check that fails the build and prints the fix. They had 21 of them, and he credits those checks with making no-human merges safe. He reports reverts under 0.5%. Lauren's talk opens on 11,000 PRs in a month with a revert rate around 0.5%. Two teams, the same answer, and nearly the same number.

**It answers the strongest criticism of factories without giving up on them.** HumanLayer's "[Why Software Factories Fail](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/wsff.md)" argues that models are trained to pass checks, not to keep code changeable, so agent-built codebases go brownfield within months, and tests can't verify design. Their fix is to put humans back on architecture review. Lauren's list accepts the premise (tests alone aren't enough) but answers with *codebase shape*: if the types, module boundaries and lint rules make the bad design hard to write, you're verifying design in code rather than by eyeball. Compare that with [StrongDM's lights-off factory](https://factory.strongdm.ai/), which leans on LLM-judged scenarios, which is item 7 doing item 3's job.

**The human role moves, it doesn't disappear.** Doximity's "[How I Stopped Dreading 9000-Line PRs](https://technology.doximity.com/articles/how-i-stopped-dreading-9000-line-prs-and-remain-the-engineer)" is a nice partner piece. Their `/cr` skill reads the diff, pulls intent from the ticket and design docs, and hands the engineer a 50-line report to make the calls on. That's item 7 done well: judgment where only judgment works, everything else pushed down.

**Small and deterministic beats clever.** A [controlled arXiv study of harness design](https://arxiv.org/abs/2609.20804) found that strong models do fine with bash and a lean harness, and that elaborate machinery mostly adds cost. Same direction: invest in the codebase and its checks, not in a fancier agent wrapper.

And the title, *All Code Is Slop (Except Mine)*, is the right kind of honest. The point isn't that agent code is bad and human code is good. Everyone's code is slop until something checks it. The checks are the job now.

One caution I'd add, in the same spirit as the HumanLayer piece: the 11,000-PR and 0.5% numbers are self-reported, like most numbers in this space. But the techniques don't depend on believing them. Mutation testing and import-boundary checks are worth having whether or not agents write your code.

## Watch the talk

The talk is **[All Code Is Slop (Except Mine), Lauren Tan, SpaceXSI](https://www.youtube.com/watch?v=O_zcc6Xl12g)** from AI Engineer, about 17 minutes. It's worth your time. It's short, it's specific, and it's one of the few "how we run agents at scale" talks that's about engineering practice rather than a product. AI Engineer also has the [full transcript and chapters](https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine).

What it covers, going by the talk's chapters and Lauren's own summary of it:

- **Turning slop into gold.** The premise: agent output is slop by default, and the job is building what turns it into something trustworthy.
- **The trust pyramid and codebase quality.** Why the shape of the codebase is the base layer everything else depends on.
- **Dune and enforceable architecture.** Making architectural rules machine-checked rather than tribal knowledge.
- **Replacing comments with lint rules.** If a comment says "don't do X," make it a lint rule so the agent can't do X.
- **Runtime verification and feature maps.** Checking what actually happens when the code runs.
- **Formal verification and UI testing.** Where TLA+ and Lean fit, and testing the UI.
- **Spending tokens on verification.** Putting the token budget into checking the code, not just writing it.
- **11,000 PRs and a 0.5% revert rate.** The results for the Grok Bot team.
- **Foundations before software factories.** The thesis: build the foundations first, and the "factory" mostly follows.

It also points at [pstack](https://github.com/cursor/plugins/tree/main/pstack), the Cursor plugin the team uses to put this into practice.

You can follow Lauren as [@poteto on X](https://x.com/poteto). The [original thread](https://x.com/poteto/status/2130046873268334977) is worth bookmarking as a checklist.
