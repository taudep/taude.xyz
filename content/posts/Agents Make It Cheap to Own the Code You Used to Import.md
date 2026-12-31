---
title: Agents Make It Cheap to Own the Code You Used to Import
description: "AI agents make it cheap to replace a library with code of your own. The interfaces stay, and so does the job of patching whatever you now own."
date: 2026-12-31
slug: "own-your-imports"
images: ["/images/posts/own-your-imports-cover.jpg"]
draft: false
tags:
  - ai-drafted
---

![Art Deco tower whose missing storey, outlined in dashes, has been replaced by one small orange block that holds up everything above it](/images/posts/own-your-imports-cover.jpg)

*Prompted by an HN thread: [The next wave of software innovation will come from removing layers](https://news.ycombinator.com/item?id=51105149)*

AI agents have cut the price of replacing a third-party library with a small piece of code written for one project. Sergey Tselovalnikov takes this as a sign that software will advance by shedding layers of abstraction. Hacker News commenters mostly disagreed, and the most useful objection was about terms. `Quarrelsome` said the article mistakes ownership for abstraction: teams can now own more code and drop dependencies, yet they still want high-level concepts that fit on a small amount of screen.

Tselovalnikov has since added an update that accepts much of this. In his own Redis example, he writes, agents helped to remove a heavy dependency while the abstraction stayed the same. `jcattle` made a similar point about the article's other examples: moving GitHub's Copilot runtime from Node to Rust, or Bazel from Java to Rust, does not necessarily remove an abstraction.

## What People Are Dropping

The first-hand reports in the thread are mostly about tools and packages:

- **Deployment services.** `roncesvalles` replaced a set of CI/CD tools with one `deploy.sh` that builds and pushes the container image, uploads static assets, runs `terraform apply` and does a final check.
- **Telemetry providers.** `llIIllIIllIIl` used to sample heavily to keep the bill down. Unsampled data from all their businesses now lands on a $10-a-month server, and new dashboards are a prompt away.
- **General-purpose libraries.** `socalgal2` has a model write what each project needs, which avoids bending the app to fit a library's model and ends version conflicts.
- **New packages by default.** `ryx` tells agents in `AGENTS.md` not to add third-party dependencies without explicit permission, mainly for security.
- **Cross-platform frameworks.** `jaxn` now picks native Swift and Kotlin over React Native or Capacitor, because the convenience no longer justifies the trade-off.

`ergodicthought` offered the best explanation. When code was expensive, a library had to serve many applications to repay its cost, so it gathered features that any one user could do without. Cheap code removes the reason for that kind of generality. Small, flexible primitives keep their value.

## Why the Interfaces Stay

Agents have limits too, and abstractions help with several of them.

**Context.** A clear boundary lets an agent change one part without reading the rest. `niltecedu` let an AI run a whole repository until adding features became nearly impossible, then rebuilt it with proper structure and reusable code. The second version worked better.

**Review.** `ashkankiani` noted that layers create stopping points, where a reviewer need only check that a contract holds. Without them, review gets harder faster than the code grows.

**Accuracy.** `demosthanos` argued that a model working in a language suited to the problem is more efficient and makes fewer mistakes than one given a bare programming language.

**Cost.** `williamcotton` is testing when it becomes cheaper for a model to build and reuse an abstraction than to solve the problem afresh each time. Tokens cost money, so reuse still pays.

## The Bill for Ownership

Owning code means owning its bugs. `geraneum` caught a recent Opus model writing faulty custom DNS operations for a home router project that already included a DNS library. The bug would have disrupted web browsing.

Security was the sharpest dispute. A shared HTTP parser gets one upstream patch, `hlin83` pointed out, while every bespoke copy needs its own audit and backport. `t_mahmood` made the same case for cryptography, adding that many owners will not know they are vulnerable because they no longer read the code. The other side had a point as well: general libraries carry unused features that can still be attacked, and a flaw in a popular one hits everybody at once.

`HarHarVeryFunny` raised a slower risk: companies may build systems that only AI can maintain, then have to pay whatever the AI costs.

## Own or Import?

The thread did not settle on a rule, but its examples suggest one:

| Own it when | Import it when |
|---|---|
| The project uses a sliver of a large package | The project needs most of what the package does |
| A failure is visible and cheap | A failure is silent or a security hole |
| The logic is specific to the project | The code implements a shared standard, such as HTTP, DNS or cryptography |
| Someone on the team can review and fix it | Only an agent would understand it |

## The Upshot

Go through the dependency list before the architecture diagram. Deployment scripts, dashboards and libraries used for a single function are good candidates for replacement. Keep the interface when swapping what sits behind it, so that the change stays small, testable and reversible. Leave parsers, protocols and cryptography to the projects that patch them for everyone. Agents have made writing the replacement cheap; the thread offers little evidence that they have done the same for looking after it.
