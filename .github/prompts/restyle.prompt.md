---
description: Apply visual styling to the prototype
---

# Restyle

Apply or refine visual styling on the existing `prototype/index.html`.

## When to use this

**Honestly: usually not.** For most concept prototyping, the default
styling Copilot produces from a reference image is good enough. The
prototype's job is to communicate workflow, not visual distinction.

Use this prompt when:

- A specific stakeholder demo requires higher visual fidelity
- The prototype is graduating toward a more "real" demonstration
- A new reference image or design system has become available

Do not use this prompt when:

- The prototype just looks "a bit AI-generated" — that's normal at
  this stage and not worth fixing
- You haven't validated the workflow yet — style first, then later
  the workflow changes and the styling work was wasted

## Inputs

The user may provide:

- A new or additional UI reference image in `raw-documents/`
- A link to a design system or Figma file
- A free-text description of the desired aesthetic

If a frontend-design skill is available in the environment (e.g.
`/spine-frontend-design`), consider invoking it — but only if there is
a Figma file or explicit design tokens to ground it in. Without those,
the skill produces generic results relative to its capability.

## How to handle the restyle

1. Read `prototype/index.html` first.
2. Update CSS only. Do not change the HTML structure or JavaScript
   behavior unless the user explicitly asks.
3. If a design system is provided, prefer its tokens (colors, spacing,
   typography) over invented values.
4. Keep everything in the single file.

## Verify assumption surfacing (before replying)

Visual choices count as assumptions. If you invented a color, picked
a layout the reference didn't show, recolored an asset, extended a
palette, or added decorative elements, **re-open
`prototype/index.html`** and confirm an inline
`<!-- ASSUMPTION: ... -->` comment exists near the relevant CSS or
markup, and that the top-of-file `ASSUMPTIONS AND DEFERRALS` block
lists the choice if it affects the whole prototype. If anything you
are about to mention in the chat reply is missing from the file, add
it before replying.

## After restyling

Tell the user:

1. What styling principles you applied
2. Any place where the original reference image conflicted with itself
   or with the design system, and how you resolved it
3. Whether you think further visual work is worth it or whether the
   current state is good enough for the prototype's purpose
4. If the prototype is visually stable and the workflow has been
   validated, suggest moving to `/build-spine-component` to convert
   it into a production Angular component using Spine Web Theme.
