# Brightwood Builder

<!-- BEGIN:tooltip-agent-rules -->
## Tooltip rules

- Never use the HTML `title` attribute for UI hints. Use the existing Tooltip component instead.
- For disabled controls, wrap the control in a non-disabled element so its Tooltip remains available.
<!-- END:tooltip-agent-rules -->

<!-- BEGIN:component-file-agent-rules -->
## Component file rules

- Define each React component in its own file, including private and single-use components. Do not define multiple React components in one file.
<!-- END:component-file-agent-rules -->

<!-- BEGIN:cross-project-story-contract-rules -->
## Cross-project story contract rules

- For every story engine or story schema change, update and verify both Brightwood Builder and main Brightwood in the same task.
- Effect definitions have at most one optional `conditions` expression string. Combine checks with `&&`; do not use arrays for effect conditions.
- Every effect definition needs at least one non-empty statement.
- Effect invocations in `entryEffects`, `action.effects`, and redirect `link.effects` are non-empty strings. Use call syntax such as `hit(1)` for named effects with arguments.
<!-- END:cross-project-story-contract-rules -->

<!-- BEGIN:tailwind-sizing-agent-rules -->
## Tailwind sizing rules

- When an element has equal width and height, use `size-*` instead of matching `h-*` and `w-*` classes.
<!-- END:tailwind-sizing-agent-rules -->
