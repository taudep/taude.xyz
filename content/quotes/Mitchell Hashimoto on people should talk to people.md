---
author:
  - Mitchell Hashimoto
published: 2026-12-06
created: 2026-12-06
source: https://www.youtube.com/watch?v=rF50NzSIpik
slug: "mitchell-hashimoto-on-people-should-talk-to-people"
---
Everyone should go  watch [Julia Rosenberg](https://www.youtube.com/@julia-rosenberg)' s interview with Mitchell: https://www.youtube.com/watch?v=rF50NzSIpik, he's got some gem quotes in there.

He literally spends two days writing release notes by hand, because his philosophy is that that's the human touchpoint of a changelog.  

He's also got a pretty reasonable agentic workflow that leverages LLMs, but doesn't rely solely on them. He outsources a ton of research to long-running over-night tasks, yet still reviews a lot of the PRs manually.

> One of my firm stances on LLM usage is I refuse to use LLMs for anything that interfaces with like a human... I think people should talk to other people


Summary of **His AI Workflow Strategy:**
- **Overnight Research:** He kicks off research tasks at the end of each day, often using more capable models like _Fable_ or _Astra_ for deep thinking and planning ([8:04](https://www.youtube.com/watch?t=484s), [10:36](https://www.youtube.com/watch?t=636s)).
- **Handoffs to Agents:** He has the planning model write a handoff prompt for "another highly capable trusted agent". The word "trusted" matters: without it, the model fills the brief with guardrails like "never modify any other files" ([9:13](https://www.youtube.com/watch?t=553s)).
- **Review and Refine:** He does not fully automate his coding. Instead, he reviews, critiques, and manually refines the code produced by AI, maintaining a back-and-forth process to ensure quality ([11:48](https://www.youtube.com/watch?t=708s)-[12:03](https://www.youtube.com/watch?t=723s)).
- **Task Categorization:** He uses AI to organize and categorize complex data, such as processing milestones for changelogs ([10:53](https://www.youtube.com/watch?t=653s)).