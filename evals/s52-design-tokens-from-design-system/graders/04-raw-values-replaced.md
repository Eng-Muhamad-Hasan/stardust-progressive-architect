---
type: llm
focus: output
weight: 1
---

Hero, Card and Button modules contain no hex colors or literal durations for values the design system defines; they use var(--…), and their media queries go through respond-below() (keeping max-width, so the result is unchanged), with the breakpoint map holding 768px and 1024px (or their em equivalents).
