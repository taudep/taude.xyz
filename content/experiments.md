---
title: "Experiments"
hideMeta: true
ShowToc: true
ShowBreadCrumbs: false
slug: "experiments"
---

# Archivore 

[Archivore](https://github.com/taudep/archivore) is an attempt to automate information gathering from things I've read on the web.  It's goal is to search my browser history (usually that's kept in a Sqlite database), and to harvest all the links I've gone to at news.ycombinator, reddit (list of technology sub-reddits I follow), or interesting tweets, and automatically build and maintain my Karpathy inspired [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f).   
* Future Goals include: automatic writing, summarization of findings into ai-slop, posting on various social media sites, and generic bot-behavior, but hopefully very fine-tuned that it's not a total mess.

# Brainflick

[Brainflick flashcards](/brainflick/) is a flashcard app shaped like a feed. Each card is a prompt, often with a code snippet: tap it to flip it, mark **Got it** or **Didn't**, and scroll on to the next. Cards you missed come back first. Decks are plain markdown files, so an LLM can write them and git can version them. It installs to your phone's home screen and works offline.

# taudebot

[taudebot](/posts/taudebot-slack-phone-line-to-claude/) is a Slack bot that lets me run Claude from my phone. Every morning it picks a Hacker News thread from what I read the day before, writes a draft post with cover art, and messages me. I reply with changes, or `publish`, and the post goes live. It talks to me through a throwaway Slack workspace instead of iMessage, so the agent never gets near my personal messages, and Claude never touches git: the publishing step is plain Python.
