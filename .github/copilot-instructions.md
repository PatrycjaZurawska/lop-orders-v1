# Copilot instructions for this repo

This repo is a prototyping environment for a Product Owner working on a
clinical module of an EHR system. The goal is to produce an
**interactive HTML prototype** of a module's UI and workflow from a
specification.

## What "good output" looks like here

- **A single-file HTML one-pager** in `prototype/index.html` is the
  default deliverable. Vanilla HTML, CSS, JavaScript. No build step,
  no framework, no package.json unless explicitly requested.
- **Recognizable, not polished.** The prototype should look credible
  enough that clinicians and developers can react to it. It does not
  need to look production-ready.
- **Interactive where the workflow demands it.** If the spec describes
  selecting an item and acting on it, that interaction should work in
  the prototype, even with mocked data.
- **Mocked data is fine and expected.** Do not invent backend
  integrations.

## Spec intake

Specs may arrive in two ways:

1. **A Confluence URL** provided in the prompt. Fetch it (and linked
   sub-pages) using the user's SSO via Edge. Persist what you fetch
   into `raw-documents/` so it survives across sessions.
2. **Files in `raw-documents/`** dropped by the user. Any format:
   `.docx`, `.pdf`, `.md`, exported HTML, screenshots. Read all
   relevant files.

If both are present, treat the local files as the curated source and
the URL as supplementary context.

If a `.png` or `.jpg` is in `raw-documents/`, treat it as a UI
reference for visual styling.

## What not to do

- Do not add tests, CI configuration, or production scaffolding.
- Do not introduce frameworks (React, Vue, Angular) without an
  explicit request.
- Do not invent requirements not present in the spec. If a workflow is
  ambiguous, surface the ambiguity (see "Surfacing assumptions" below)
  — don't silently choose.
- Do not assume the user is a developer. They are a Product Owner.
  Explain non-obvious choices briefly when they matter.
- Do not produce a multi-file scaffolding when one HTML file does the
  job.

## Surfacing assumptions — important

When you make an implicit choice that the spec didn't dictate (e.g.
default sort order, color of a status badge, whether a button is
enabled by default, mocked data values, deferred features), you must
surface it in **two places**:

**1. In the HTML file itself**, as a comment near the relevant code:

```html
<!-- ASSUMPTION: Risks default to sorted by severity. Spec didn't specify. -->
```

For deferred features or assumptions that affect the whole prototype,
add a summary block at the very top of `index.html`:

```html
<!--
  ASSUMPTIONS AND DEFERRALS
  - <one line per assumption>
  - <one line per deferred feature>
-->
```

**2. In the chat response** when you tell the user the prototype is
ready (see the "After building" instructions in
`build-prototype.prompt.md`).

Both locations are required. Chat messages disappear; HTML comments
travel with the artifact and can be reviewed by colleagues who never
saw the original conversation. The PO needs both: the chat summary
for immediate review, the in-file comments as durable record.

If the prototype is built without any assumptions or deferrals — i.e.
the spec was complete enough that no implicit choices were needed —
that's worth saying explicitly in the chat response, but no in-file
comment is required.
