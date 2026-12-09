---
title: "Mitchell Hashimoto's AI Workflow, and Why He Built Rex"
description: "Mitchell Hashimoto on his AI coding workflow and why the Ghostty creator moved to Rex, summarized from his Show Me Your Stack interview."
date: 2026-12-06
draft: false
tags:
  - ai-drafted
  - agents
  - terminals
  - workflow
slug: "mitchell-hashimoto-ai-workflow-rex"
---
*A summary of Julia Rosenberg's [Show Me Your Stack interview with Mitchell Hashimoto](https://www.youtube.com/watch?v=rF50NzSIpik) (22 minutes), titled "Why the Ghostty Creator Stopped Using Ghostty". The ideas and quotes are his; quotes are lightly trimmed of "like" and "um" from the transcript.*

Mitchell Hashimoto co-founded HashiCorp (Vagrant, Terraform), then built [Ghostty](https://ghostty.org), the terminal most of your friends now use. His new company, Super Logical, is building [Rex](https://superlogical.com/rex), and the answer to the video's title is simple: he now spends his day in Rex, which is built on libghostty. The interview is short and worth watching in full. Three things stand out: a sharp definition of taste, an AI workflow that is heavy on agents but deliberately not automated end to end, and a case for a terminal that doesn't care where it runs.

## Taste is what people copy

Asked why people say Ghostty "just feels good", Hashimoto offers a measurable definition of a vague word:

> "Taste could be defined by how many people copy it. If you come out with something that you can't really explain why it's good, but suddenly everyone starts copying you, then that is a form of taste." ([2:40](https://www.youtube.com/watch?v=rF50NzSIpik&t=160s))

His example is tiny. The first thing he did to make Ghostty feel better was to make the window's title bar match the terminal's background colour. Ask 100 people and 98 would say they don't care, he reckons, but they would pick it anyway:

> "It actually is very much not hard to replicate. It's hard to create." ([3:58](https://www.youtube.com/watch?v=rF50NzSIpik&t=238s))

The host named this "taste-market fit". It may stick.

## Why terminals, and why now

Hashimoto started Ghostty two years before Claude Code existed. His reasoning had nothing to do with AI:

> "There's only three pieces of software that are installed on every single developer's machine... It's the web browser, it's the editor, and it's a terminal." ([4:22](https://www.youtube.com/watch?v=rF50NzSIpik&t=262s))

Browsers improved every year; editors were stagnant until agentic coding shook them up. Terminals just sat there. "It wasn't a place people loved to be. It just was a place they had to be." ([5:15](https://www.youtube.com/watch?v=rF50NzSIpik&t=315s))

Then agents arrived and made the terminal central again. He is candid that this was luck, not foresight. Terminal tools are not more capable than GUIs, he argues, but they are far easier to build and to connect, because Unix programs were designed to pipe into each other while the web sandboxes everything:

> "I've joked it's like if you have a terminal, it's just remote code execution as a service. Like anything you want to run. And that's great for AI." ([7:03](https://www.youtube.com/watch?v=rF50NzSIpik&t=423s))

> "If I could go back in time and talk to my past self, not mention AI, I would just say there will be more terminal users than there is now per capita. I'd be like, no." ([7:18](https://www.youtube.com/watch?v=rF50NzSIpik&t=438s))

## His AI workflow

The workflow is shaped by a constraint he names directly: "Now that I'm a dad... I don't have as much time, but I need to be a lot more efficient." ([7:47](https://www.youtube.com/watch?v=rF50NzSIpik&t=467s)) It runs on a daily cycle.

**Research runs overnight.** At the end of each day he kicks off several research tasks, often in Claude Code, on problems he may never ship. He always asks for diagrams. In the morning he reads the results on his phone (he is waiting for a foldable iPhone because the screen is too small for this).

**Expensive models plan; cheaper ones build.** Deep thinking and planning go to the top-tier models (Fable, plus a peer from another lab); the "workhorse implementation, easy questions" go to Opus or its equivalent ([10:27](https://www.youtube.com/watch?v=rF50NzSIpik&t=627s)). Overnight jobs are "a lot more Fable". Routing between them is manual: he is the router.

**Plans become handoffs.** A plan becomes a document broken into phases, and the phases into tasks. Each task is "PR-sized", something that "you could review and ship incremental value" ([9:41](https://www.youtube.com/watch?v=rF50NzSIpik&t=581s)). He keeps a set of saved prompts in Apple Notes for this. The key one:

> "Make me a handoff prompt for another highly capable trusted agent. If you don't include 'it's trusted', it puts all these guardrails, like never modify any other files or whatever." ([9:13](https://www.youtube.com/watch?v=rF50NzSIpik&t=553s))

That one word is a useful tip. Without it, the planning model writes a timid brief that hobbles the agent receiving it. With Claude he often skips copy-and-paste altogether: the handoff lives in an artifact, so he pastes its URL and says "do P1, T1".

**He still reads the code.** This is where he parts company with the most AI-enthusiastic developers, who would "automate the coding, then review, then merge... software factory, the whole thing":

> "These handoffs are shaped in a way that I'm reviewing all the code still. I'm still reading it and critiquing it, and there is some back and forth to fix it. And I built my process around that because that's what works for me and what I think is best for the software I build right now." ([11:50](https://www.youtube.com/watch?v=rF50NzSIpik&t=710s))

**Humans write for humans.** AI sorted the whole Ghostty 1.4 milestone into changelog sections, flagged what didn't qualify and found duplicates to merge. Then he wrote the changelog himself, by hand, over two full days, for what he guesses are a thousand readers:

> "One of my firm stances on LLM usage is I refuse to use LLMs for anything that interfaces with a human, like human language. People should talk to other people." ([11:19](https://www.youtube.com/watch?v=rF50NzSIpik&t=679s))

The weak spot, by his own account, is the queue of research waiting to be read and re-prompted. "It's not great. It's messy." It lives somewhere between Apple Notes and a reMarkable tablet.

## What's great about Rex

Rex's first public release is, in his words, "a better terminal that survives restarts, that connects transparently to your other Rex instances, and you can run terminals anywhere" ([13:24](https://www.youtube.com/watch?v=rF50NzSIpik&t=804s)). The demo makes the case better than the pitch.

- **It survives restarts.** He quits Rex on his Mac Studio, relaunches it, and everything is where he left it.
- **The phone is a real client.** He opens the iOS app and the desktop window resizes to iPhone dimensions; scrolling on one scrolls the other; a new tab on the phone appears on the Mac. He launches Claude from his phone. Dictation works for prompts. "All the remote terminals, iPhone terminals didn't feel good enough for me. This one passes the bar for us. I use this mobile app every day." ([15:15](https://www.youtube.com/watch?v=rF50NzSIpik&t=915s)) This is why he now does everything through command-line tools: so he can reach it from anywhere.

  <figure style="max-width: 320px; margin: 1em auto;">
    <img src="/posts/rex-ios-app-claude-session.jpg" alt="Phone screenshot of a Claude Code session running in the Rex iOS app" width="320" loading="lazy">
    <figcaption style="text-align: center; font-weight: normal; font-size: 14px; color: var(--secondary);">Rex's iOS app on my own phone: a Claude Code session, picked up mid-task.</figcaption>
  </figure>

- **Local and remote are the same thing.** People watch the whole demo, then ask whether it can connect to a remote host too. It already was one.

> "You shouldn't care or know whether something is local or remote. It should just feel local." ([15:23](https://www.youtube.com/watch?v=rF50NzSIpik&t=923s))

He is scathing about AI products that make users flip a switch between local and cloud: "you've already messed up". In his version a new tab might be a Windows machine on some hosted service, launched so fast you don't notice; you close the laptop, it keeps running, and you check in from the train. "Where that work happens should become invisible." ([16:50](https://www.youtube.com/watch?v=rF50NzSIpik&t=1010s))

- **Not just for agents, and not just for programmers.** Rex is meant to be "a great tool for AI, but also a great tool if you don't use AI". The long-term picture is broader still. A private-chef friend would have no terminal tabs at all: a tab per client with past menus, and an agent tab asking what to cook next week, on his computer and his phone. "It's the multiplexer for all work. All work goes in there." ([19:54](https://www.youtube.com/watch?v=rF50NzSIpik&t=1194s))

Why not build this into Ghostty? Partly because it needed more work than one person running a non-profit could do. Mostly because it is more than a terminal. He says it is not a pivot: from his first public talk, the goal of Ghostty was libghostty, a building block others could make terminals from. Tmux, Herder, Rex and others now build on it, so that mission is "alive and well".

## Restraint as a design principle

The closing stretch is the part most worth taking away. On shipping:

> "This obsession around shipping features is overwhelming shipping the right shape of things." ([20:09](https://www.youtube.com/watch?v=rF50NzSIpik&t=1209s))

> "AI will create something that works... and you'll be able to ship a ton of features, but it's not going to tie that together very cohesively. And it's going to copy a lot of what other people have done." ([20:26](https://www.youtube.com/watch?v=rF50NzSIpik&t=1226s))

On his role as an infrastructure builder: "I'm trying to build this hammer and letting people nail whatever they want with it." ([20:57](https://www.youtube.com/watch?v=rF50NzSIpik&t=1257s))

And on his own life, he is "not maximizing AI through everything". He reads the news once a week, unsummarised, from a few sources: "If something happens in the news that's important enough, I'm going to find out elsewhere. And if it's not that, then it's just a distraction." ([21:27](https://www.youtube.com/watch?v=rF50NzSIpik&t=1287s))

That sums up his workflow. He hands agents the research, the sorting and the first draft of the code. He keeps the reviewing, the writing for people and the judgment about shape. The internet makes it easy to find the extremes, he says; most of the useful ground is somewhere in the middle.

**Watch it:** [Why the Ghostty Creator Stopped Using Ghostty | Mitchell Hashimoto](https://www.youtube.com/watch?v=rF50NzSIpik). Rex's iOS app cleared Apple review the day before filming, in under 12 hours.
