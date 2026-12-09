---
title: "Built From Scratch: YC's Playbook for the AI-Native Company"
description: "Two Y Combinator talks on building AI-native companies from the ground up, by Charlie Warren and Diana Hu, summarized together."
date: 2026-12-06
draft: false
tags:
  - ai-drafted
  - startups
  - agents
slug: "yc-ai-native-company-playbook"
---
*A combined summary of two Y Combinator talks: Charlie Warren's [How to Build an AI-Native Services Company](https://www.youtube.com/watch?v=gSNFJbgoaHI) (11 minutes) and Diana Hu's [How To Build A Company With AI From The Ground Up](https://www.youtube.com/watch?v=EN7frwQIbKc) (10 minutes; [YC library page](https://www.ycombinator.com/library/OX-how-to-build-a-company-with-ai-from-the-ground-up)). The arguments are theirs.*

Two short talks from Y Combinator make one argument. AI rewards companies designed around it from the first day and punishes those that bolt it on later. Charlie Warren's talk is about what to sell: the finished work, not software for someone else to do the work with. Diana Hu's is about how to run the company that sells it: as a feedback loop, with few managers and a large bill for AI models. Read together, they amount to a playbook. Both speakers admit it is unproven.

## What to sell

Mr Warren's claim is that "some of the biggest companies of the next decade won't be software businesses at all." They will be insurance carriers, law firms and tax shops rebuilt from scratch, "with AI doing most of the work". The customer buys an outcome rather than a copilot, and the markets (tax, audit, insurance, law, parts of health care) are worth trillions of dollars.

Not every service fits. He looks for four traits:

- **The work is already outsourced.** The startup replaces a vendor and asks no one to change their habits: "You're showing up where the budget already lives."
- **Most steps need little judgment.** If every piece of the job needs human judgment, the firm cannot scale.
- **The whole job is hard.** Each step may be routine, but the finished product must be hard enough that a model alone cannot deliver it.
- **Regulation helps.** Legal accountability raises the bar for entrants. Panacea, a YC company, pairs FDA consultants with its own AI platform to get medical products approved faster.

He adds two tests. As models improve, does your service get stronger, or does the model make you a commodity? (He calls this the "Sam Altman test".) And are your humans there because the work needs judgment, or are they covering for gaps in the product?

## How to run it

Ms Hu starts from a different place. Most talk about AI, she says, is about productivity: copilots that help engineers ship more features. She thinks the bigger change is new capability. One person with AI tools can now build what once took a team. AI "should not be a tool your company just uses. It should be the operating system your company runs on."

She borrows a term from control engineering. An open-loop system acts without measuring the result; a closed-loop system measures its output and corrects itself. Most companies, she argues, run open-loop: a decision is made and carried out, and the outcome is rarely measured and fed back. "Open loops are inherently lossy."

Closing the loop means making the company "queryable". Every important action should leave a record an AI system can read: meetings recorded by an AI note-taker, fewer direct messages and emails, agents in every channel, and dashboards for revenue, sales, engineering, hiring and operations. Her example is sprint planning. An agent with access to the ticket tracker, the engineering chat channels, customer feedback, planning documents and recorded stand-ups can work out what actually shipped last sprint and how well it served customers, then propose the next one. She says she has seen teams that work this way halve their sprint time and get "close to 10x" more done. The principle is to give models "as much context as you would provide an employee".

## Who does the work

The same logic reaches the code. In what Ms Hu calls a "software factory", humans write a specification and the tests that define success, and agents write and revise code until the tests pass. She cites StrongDM's AI team, whose repositories contain specifications and test harnesses but no handwritten code, with agents iterating until the result meets a "probabilistic satisfaction threshold".

If an AI layer can collect and route information, she argues, most middle management is unnecessary: "you should have almost no human middleware." She points to Jack Dorsey's view, from Block, that a company keeping its old org chart has "missed the shift entirely". He proposes three roles: the individual contributor, who builds and runs things (and not only in engineering: "Everyone builds"); the directly responsible individual, who owns one outcome ("one person, one outcome, no hiding"); and a founder who still builds and leads the AI work personally. The scarce resource, she says, becomes tokens rather than headcount, and founders should accept "an uncomfortably high API bill" because it replaces far costlier staff.

Mr Warren's version of this is narrower. In a services firm a human faces the customer, and the software lets that person handle far more work. He wants revenue to grow faster than headcount, and the people in the loop to like the software, because "they are your users."

## The process is the product

The two talks meet on operations. Mr Warren tells founders to treat throughput and cycle time as product metrics, tracked as closely as a consumer app tracks daily users, and calls variance (uneven quality from one job to the next) "the existential problem". Customers, he says, will drop a supplier for inconsistency faster than for being slower or more expensive. Ms Hu's closed loop is the mechanism for catching that variance: measure every output and feed the result back. Mr Warren's closing line could serve for both talks: "the process as the product and the product as the process."

## The arithmetic

Here the two pull in different directions, and the difference is instructive. Ms Hu urges heavy spending on models. Mr Warren counts model costs, hosting and the humans in the loop as cost of goods sold, each needing "a number, a trend line, and someone who owns them". He is wary of pilots run at zero or negative margin. For a software company, a large model bill that replaces salaries is an easy trade. For a services firm it is part of the cost of every job delivered, so it is justified only if the cost per job falls as the product matures. Mr Warren calls that fall "AI operating leverage".

The prize, if it works, is large. Traditional services firms top out at margins of around 30%. Mr Warren's bet is that AI services firms can reach "50% plus" in markets "two to three times bigger than software". He presents this as a bet, and asks only that the trajectory be believable.

On pricing, he advises charging per unit (per tax return, per claim, per loan) or per outcome, and never cost-plus, which "caps your upside permanently". Undercutting incumbents makes the work look cheap. He also warns against the "early demand trap": signing so many pilot customers that the firm can serve them only by adding people, leaving no time to build the product. His answer is to cap the first pilots at "a small handful".

## Retrofitting fails

Both speakers end in the same place. Mr Warren warns founders against buying an existing services firm and adding AI: "You just can't acquire a product market fit." Legacy firms bring legacy expectations about metrics, hiring and performance. The one good reason to buy is to obtain a licence quickly, as in insurance. Ms Hu makes the same point about software incumbents. They must keep a live product running while unwinding years of procedure, and every change risks breaking something that works. Some can manage it with separate internal teams (she cites Mutiny), but startups, with no legacy systems or entrenched org charts, start with the advantage.

Both also give the same advice to founders: learn the tools yourself. Ms Hu: "You cannot outsource your conviction." Mr Warren lists "model fluency", knowing what frontier models can do today, as one of three traits the best founders share, alongside domain knowledge and operational rigour.

## What remains unproven

Both talks are pitches as well as playbooks; Mr Warren's ends with an invitation to apply to YC. The evidence is mostly anecdote. The halved sprints and tenfold output are Ms Hu's observations, not published results, and her closing claim that AI-native startups can "operate thousand times faster than the incumbents" is rhetoric. The 50% margins are a bet. And the Sam Altman test cuts against the whole project: the models that make these companies possible keep improving, and they are available to everyone, including the next startup and the incumbents. The playbook's answer is that the advantage lies in the operation, not the model. That is the part founders will have to prove.
