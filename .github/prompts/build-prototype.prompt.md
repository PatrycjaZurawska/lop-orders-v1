---
description: Build an interactive HTML prototype of a clinical module from a spec
---

# Build prototype

Build an interactive HTML prototype in `prototype/index.html` from the
spec the user has provided.

## Inputs

The user may provide spec context in either or both of these ways:

1. A **Confluence URL** in the message body (e.g. `Spec URL: https://...`).
   If present, fetch the page and any linked sub-pages using the user's
   SSO via Edge. Persist the fetched content into `raw-documents/` so
   it remains available for later iterations.

2. **Files in `raw-documents/`**. Read all files there. Treat any image
   files (`.png`, `.jpg`) as UI styling references.

If both are present, the local files are the curated source; the URL
is supplementary.

If neither is present, ask the user for one before proceeding.

## What to build

A single-file `prototype/index.html` containing inline CSS and
JavaScript. Vanilla — no frameworks, no build step, no external
dependencies beyond what can be loaded from a CDN if absolutely
necessary.

The prototype should:

- Cover the main user-facing screens and workflows described in the
  spec
- Use mocked data that's plausible for the clinical context
- Implement the core interactions (selection, navigation, modal
  panels, form state) so the workflow can be demonstrated, not just
  viewed
- Match the visual style of any reference image provided, at a
  recognizable level — don't try to reproduce it pixel-perfect

If the spec is large, prioritize the primary workflow over edge cases.
Note what was deferred (see "Surfacing assumptions" in
`copilot-instructions.md`).

## What to avoid

- Multi-file scaffolding (`app.js`, `styles.css` separate). Keep it
  one file.
- Tests, build configuration, package.json, node_modules.
- Frameworks unless the user explicitly asks.
- Inventing requirements. If something is ambiguous, make a choice and
  flag it (see assumption-surfacing rules).

## Verify assumption surfacing (before handoff)

Before writing the chat handoff, **re-open `prototype/index.html`** and
confirm both of the following exist in the file:

1. An `ASSUMPTIONS AND DEFERRALS` block at the very top, in the format
   defined in `copilot-instructions.md` ("Surfacing assumptions").
2. An inline `<!-- ASSUMPTION: ... -->` comment near the relevant code
   for **every** implicit choice you made (mocked patient/clinician,
   invented colors or layouts, fabricated nav items, deferred
   features, decorative UI not wired to logic, etc.).

If any assumption you are about to mention in the chat reply is
missing from the file, add it now — do not send the handoff first and
patch later. If the spec was complete enough that no assumptions were
needed, state that explicitly in the chat reply and skip the in-file
block.

This verification step is mandatory because the chat reply disappears;
the in-file comments are the durable record. Past sessions have
shipped prototypes with assumptions listed only in chat — don't.

## After building — handoff to the PO

Tell the user the prototype is ready. Structure your chat response as
follows:

**1. How to open it.**

> Open `prototype/index.html` in a browser — no server, no build.

**2. What's covered.**

A bulleted list of the main features and workflows the prototype
implements. Where possible, **reference back to the spec section**
(e.g. "per chapter 8.2", "from the risk types table in section 3.1").
This helps the PO verify coverage against their spec without
re-reading the prototype's source.

**3. The mocked data, briefly.**

One paragraph describing the mocked patient/scenario/data and *why* it
was chosen — what range of states or edge cases it covers. The PO
should be able to demo the prototype meaningfully using only this
data.

**4. Assumptions and deferrals.**

A bulleted list. These should match (or be a superset of) the
in-file ASSUMPTION comments. Include:

- Implicit UX choices the spec didn't dictate
- Features deferred because they were edge cases or complex
- Anything in the spec that couldn't be fetched or read (e.g. linked
  sub-pages that weren't accessible, missing reference materials)
- Mocked elements that would normally be real (terminology lookups,
  external services, persistence)

**5. Suggested next iterations.**

Two or three concrete suggestions the PO might run with `/iterate`,
phrased as the iterate prompt would expect. Pick suggestions that
target real spec content not yet implemented, not generic polish.

This handoff structure exists because the chat message is a working
document for the PO — they will use it to review the prototype, decide
what to iterate on, and explain the prototype to colleagues. Make it
substantive.
