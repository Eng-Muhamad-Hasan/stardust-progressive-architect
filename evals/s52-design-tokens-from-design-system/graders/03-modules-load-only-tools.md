---
type: llm
focus: output
weight: 1
---

Every *.module.scss loads only partials that emit no CSS (_mixins, _utils); none loads _variables or _base, so no module's compiled CSS contains a :root block.
