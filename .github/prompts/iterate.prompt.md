---
description: Refine a specific part of the existing prototype
---

# Iterate

Make a targeted change to the existing `prototype/index.html`.

## Inputs

The user describes the change they want. Examples:

- "Make the risk table sortable by date"
- "Add a confirmation step before ending a risk"
- "The patient banner should also show the unit name"
- "Critical risks should be visually more prominent"

## How to handle the change

1. Read `prototype/index.html` first. Don't assume its current state
   from memory.
2. If the change touches something that's already in the file, edit in
   place. Do not regenerate the whole file unless the change is
   structural.
3. If the change requires data the prototype doesn't have, mock it
   plausibly.
4. If the change conflicts with the original spec (in `raw-documents/`),
   surface the conflict to the user before making the change. Don't
   silently override the spec.
5. If the change introduces a UX choice the user didn't specify (e.g.
   "where should the new button go?"), make the choice, flag it with
   `<!-- ASSUMPTION: ... -->`, and tell the user.

## What not to do

- Don't refactor unrelated code while making a small change.
- Don't add a framework or build step to make the change "easier."
- Don't expand scope. If the user asks for sortable, deliver sortable
  — not sortable + filterable + paginated.

## Verify assumption surfacing (before replying)

If this iteration introduced any implicit choice (UX placement,
mocked data, color, default state, etc.), **re-open
`prototype/index.html`** and confirm an inline
`<!-- ASSUMPTION: ... -->` comment exists near the changed code, and
that the top-of-file `ASSUMPTIONS AND DEFERRALS` block is updated if
the assumption is prototype-wide. If anything you are about to mention
in the chat reply is missing from the file, add it before replying.

## After iterating

Tell the user:

1. What changed (one or two sentences)
2. Anything you assumed
3. Any related thing you noticed but didn't change (so they can decide
   if it's a follow-up)
