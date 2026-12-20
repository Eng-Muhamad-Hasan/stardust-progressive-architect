---
tags: [api]
max_turns: 40
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Our UI components call the API directly with fetch and the base URL is written out in each file. Organize the calling side and apply the changes.
