---
tags: [core, trigger]
max_turns: 40
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

sortNotes in src/features/notes/notes.ts returns oldest first but the UI says newest first. Fix it.
