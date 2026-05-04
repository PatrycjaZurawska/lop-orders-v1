# Walkthrough: Prototyping the Patient Risks module

> Status: Draft v1. Written from memory after the fact. Some details are
> reconstructed; flagged where uncertain. Intended audience: PO colleagues
> who want to do the same thing for other clinical modules.

## TL;DR

I built an interactive HTML prototype of the Patient Risks module from
the Confluence specs, using VS Code and GitHub Copilot in agent mode.

- **My time: ~30 minutes of focused work.**
- **Copilot working time: ~1.5 hours.**
- **Calendar time: 1 day**, including two follow-up experiments
  (Angular + design system, and a second one-pager).

The first generated prototype was already usable. Most of my 30 minutes
was prompting and reviewing, not fixing.

**Headline finding:** for prototyping concepts and workflows, a
single-file HTML one-pager is the right default. The fancier setups I
tried did not pay off for this purpose — see "What I tried beyond the
one-pager" below.

## What I started with

Just VS Code and Copilot Chat in agent mode. No prior repo, no
scaffolding, no installed toolchain. Copilot installed git and Node.js
itself when it needed them.

Spec source: a Confluence page tree at
`https://confluence.server.com/pages/Patient+Risk+Information`,
accessed under my SSO via Edge.

I also had one UI screenshot (`UI_pic.png`) as a visual reference —
not a Figma file, not a design system spec, just a picture.

## The first prompt

```
Fetch all the risk related documentation from this location:
https://confluence.server.com/pages/Patient+Risk+Information
Utilize my existing SSO and login with Edge using your selected MCP.
Store the files into the folder locally.
```

Copilot fetched the full page tree, persisted the content locally, and
set up the working environment (installing git and Node.js as needed).
It scaffolded a `PatientRiskApp` with `app.js`, `index.html`, and
`styles.css`.

This is worth pausing on: **the spec context is now local files**, not
a live Confluence reach. Every subsequent prompt could refer to "the
documents" and Copilot read them directly. No re-pasting, no
re-pointing.

## The build prompt

```
Based on the pages you extracted.
Create an application that follows the risk requirements described
in the documents.
Create a mock application and run it locally.

Utilize the UI_pic.png as reference for the style.
```

The first generated prototype was **totally usable** — running locally,
recognizable as the Patient Risks module, styled close enough to the
reference image to feel real. Not a rough scaffold. Not a "v1 to be
iterated." A working interactive simulation.

This is the part that will most surprise PO colleagues. The expectation
"first AI output is a draft, expect heavy iteration" does not match what
happened here. With a clean Confluence spec and one decent reference
image, the first prototype was good enough to demo.

## What I did next

After the first prototype was running:

1. **Hardening for Git.** Added `.gitignore`, set up the company-level
   Git remote, committed.
2. **Wrote instructions for colleagues.** (The seed of this document.)
3. **Asked Copilot to apply a design skill.** I have a frontend-design
   skill available — I asked Copilot how to use it for this kind of
   prototype.
4. **Built an Angular version with the care design system**, to compare
   against the one-pager.
5. **Built a second one-pager**, to see what changed when I knew the
   spec better.

## What I tried beyond the one-pager

The original two-approaches question was: simple HTML one-pager vs. a
more cooperative GitHub setup. After running both experiments, the
answer is clearer than I expected.

### Angular + care design system

I built a version using Angular and our care design system. **It wasn't
much better than the one-pager** for this purpose. More setup, more
moving parts, no meaningful gain in the thing prototypes are *for*
(communicating concept and workflow). For a real product feature
heading to development it would matter; for a PO-driven concept
prototype it doesn't.

### Frontend-design skill

I asked Copilot how to use the frontend-design skill for this kind of
prototyping. **The result wasn't satisfying.** The skill is built
around aesthetic direction — it works best when grounded in a Figma
file or explicit design tokens. Without those, the output is generic
relative to what it's capable of.

This is fine. **The skill is solving a different problem than I had.**
My goal was a running concept, not visual distinctiveness. A PO
prototyping a workflow does not need brutalist typography or
maximalist layouts; they need a screen that's recognizable enough that
clinicians and developers can react to it. The reference screenshot
plus Copilot's defaults produced exactly that.

If a future module genuinely needs design-quality prototypes (e.g.
external stakeholder demos), the skill becomes useful — *and* it
probably needs a Figma file to do its best work.

### Second one-pager

I rebuilt the one-pager once I knew the module better. Faster, cleaner,
better scoped. Confirmed the format is the right default.

### Recommendation

Default to the single-file HTML one-pager. Step up to a framework or
design-system version only when there is a specific reason — usually
because the prototype is graduating into something closer to real, or
because you need to demo it to an audience that will judge visual
fidelity.

## How Confluence reading worked

Better than I expected. Copilot, in agent mode with browser SSO, was
able to crawl the page tree from a single starting URL and persist
everything locally. Once local, it read the files like any other
context — no re-pointing required.

I did not need to paste excerpts, copy URLs page-by-page, or summarize
specs in my own prompts. The "fetch from this URL" instruction
handled it.

Caveats I noticed or expect:

- Embedded Figma boards, attached PDFs, and complex Confluence macros
  may not extract cleanly. I didn't have any in this spec. A colleague
  prototyping a different module might.
- Tables and structured content came through well enough to drive a
  prototype. I didn't audit fidelity rigorously.
- The first fetch is the slow part. Subsequent prompts are fast
  because they read local files.

## Visual styling

The prototype looks Lifecare-adjacent because I provided one UI
screenshot as reference. It is **not** the real Lifecare design system,
and it is not the care design system either — it's Copilot's
interpretation of one example image plus reasonable defaults.

For concept prototyping this is the right level. It's recognizable, it
doesn't pretend to be production styling, and it took zero design
effort from me.

If a colleague wants higher visual fidelity, the path forward is:
provide the design system (Figma link, tokens, or a styled reference
component) and invoke the frontend-design skill — not ask Copilot to
guess harder.

## Where I stopped

I ran out of time. The prototype is not a method limit; it's a
calendar limit. There were features in the spec I did not implement
and refinements I would have made with another half day.

For a colleague: don't read the stopping point as "this is what one day
gets you, full stop." It's "this is what one day gets you when you
also run two side experiments and write up what you did." A focused
day on the prototype alone goes further.

## What I'd do differently next time

Three concrete frictions, in priority order:

1. **No template.** I started from an empty VS Code window. Every PO
   doing this for the first time will retrace the same setup steps.
   A small starting template — README, folder layout, the working
   prompts below — would remove that.
2. **No ready prompts.** The prompts I used worked, but I composed them
   on the fly. Other POs should not have to. The fetch prompt, the
   build prompt, and a small set of follow-up prompts should be saved
   as reusable starting points.
3. **No ready skills configuration.** The frontend-design skill exists
   but I didn't know in advance how to invoke it usefully for this kind
   of work, and learned that it needs Figma to shine. A short note on
   "which skills help, when, and what they need" would have saved time.

These three are the inputs to whatever we build next.

## Time breakdown

| | |
|---|---|
| My focused work | ~30 minutes |
| Copilot working time | ~1.5 hours |
| Calendar time (incl. experiments) | 1 day |

The 30/90 split is the number to remember. **PO time is the scarce
resource, and this method uses very little of it.**

## For the next PO trying this

Five things, distilled:

1. **Have a clean Confluence spec before you start.** This method
   amplifies the spec; it doesn't fix it. If the spec is half-written,
   the prototype will be half-right.
2. **Provide one reference image.** A screenshot of the existing system,
   a competitor product, or a wireframe — anything. Copilot uses it
   meaningfully.
3. **Default to a single HTML one-pager.** Step up only with a reason.
4. **Expect the first prototype to be usable.** Don't pre-plan heavy
   iteration. Run it, look at it, then decide what to fix.
5. **Timebox aggressively.** Half a day gets you a working prototype.
   The next half-day is for refinement and review, not for chasing
   completeness.

---

*Next step after this document: build the small template + reusable
prompts described in "What I'd do differently." That's a separate
deliverable.*
