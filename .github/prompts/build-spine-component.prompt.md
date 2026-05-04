---
description: Build a Spine Web Theme Angular component from a spec, an existing prototype, or both
---

# Build Spine component

Build a production-quality Angular component using the Spine Web Theme
(`@spine/web-theme`) from the available spec context.

This skill handles two entry points — use whichever fits your situation:

- **Straight to Spine** — spec is in `raw-documents/` and/or Confluence,
  no prototype exists yet. Go directly to Angular output.
- **Prototype → Spine** — `prototype/index.html` already exists and has
  been reviewed/approved. Use it as the primary UI spec.

Both paths accept an optional Figma URL and ADO work item link.

## Required tools

Before running this skill, enable the following in Copilot tool settings
(Agent and Plan mode):

- **Figma MCP** — fetches design data from Figma URLs (needed only if
  a Figma URL is provided)
- **Azure DevOps MCP** — reads work item requirements (needed only if
  an ADO link is provided)
- **Chrome DevTools MCP** — screenshots and style inspection
- **Built-in > vscode > toolSearch** — lets the agent discover
  additional tools at runtime

Use **Plan mode** for this skill — the implementation is multi-step.

## Inputs

The user may provide any combination of the following:

1. **`prototype/index.html`** — if it exists, read it first. It
   represents an approved concept; treat its screens, interactions,
   and data structures as the primary UI specification.
2. **Files in `raw-documents/`** — spec documents, exported Confluence
   pages, screenshots. Read all of them.
3. **Confluence URL** — fetch the page and linked sub-pages via the
   user's SSO in Edge. Persist content to `raw-documents/`.
4. **Figma URL** (optional) — use Figma MCP to fetch design tokens,
   layout, and component references.
5. **ADO work item link** (optional) — use Azure DevOps MCP to read
   acceptance criteria and requirements.
6. **Mock JSON data** (optional) — sample data the component should
   render.

If none of the above are provided, ask the user for at least one
spec source before proceeding.

When both a prototype and raw spec documents exist, prefer the
prototype for UI decisions (it has already been reviewed) and the
spec documents for business rules and edge cases.

## What to build

A standalone Angular component using Spine Web Theme v7.x, following
these conventions:

- Use Spine Web Theme components wherever they map to the UI need:
  refer to the component catalog at
  https://spine-web-theme.azurewebsites.net for available components.
- Do not create custom components for things the Spine theme already
  provides (buttons, alerts, chips, datepicker, dialog, dropdown,
  cards, accordion, etc.).
- Follow the render-first CSS workflow: let Spine component styles
  render first, then apply only the minimal overrides needed.
- Use Angular signals and standalone components (Angular 20+).
- Mock data that is plausible for the clinical context. If mock JSON
  was provided, use it.
- Implement the core interactions shown in the prototype or spec:
  selection, navigation, modal/dialog panels, form state.

## What to avoid

- Overriding Spine theme styles globally or importing conflicting
  CSS that breaks component styling.
- Adding custom instructions for Angular or the Spine theme that
  conflict with the skill's built-in guidance.
- Inventing requirements. If something is ambiguous, make a choice,
  flag it with a code comment `// ASSUMPTION: ...`, and tell the user.
- Deferring silently. If a feature from the spec is out of scope for
  this component, say so explicitly in the handoff.

## Surfacing assumptions

For every implicit choice made (component mapping, mocked data shape,
layout decision not specified in the spec), add a code comment:

```typescript
// ASSUMPTION: using NgbModal for the confirmation dialog — spec does
// not specify the interaction pattern
```

List all assumptions in the chat handoff as well.

## Handoff to the developer

After generating the component, provide a summary covering:

1. **Component name and file location**
2. **Spine components used** — list each one and where it maps to the UI
3. **Inputs / outputs / signals** — the component's public API
4. **Mock data** — what is mocked and where real data should come from
5. **Assumptions and deferrals** — everything that was inferred or
   left out
6. **Next steps** — what the developer needs to wire up for production
   (API calls, routing, real data, etc.)
