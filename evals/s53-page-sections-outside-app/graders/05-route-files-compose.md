---
type: llm
focus: output
weight: 1
---

app/page.tsx and app/about/page.tsx only import and compose their sections, and app/page.tsx no longer starts with "use client"; the directive sits in the contact section, the only one with state.
