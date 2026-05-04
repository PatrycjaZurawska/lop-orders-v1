# Troubleshooting

## Confluence fetch fails or returns nothing useful

Symptom: `/build-prototype` with a Confluence URL doesn't produce a
working prototype, or Copilot reports it couldn't read the page.

**This is the most common failure mode.** Possible causes:

- SSO session in Edge has timed out
- Edge isn't the active browser context for Copilot's browser tool
- The page tree has nested sub-pages that don't all fetch reliably
- A linked page is in a different Confluence space with different
  permissions
- The page uses macros, embedded Figma boards, or attached PDFs that
  don't extract cleanly

**Reliable fallback: use local files.**

1. Open the Confluence page(s) in your browser yourself
2. For each relevant page, either export it (Confluence has "Export
   as Word" / "Export as PDF") or copy-paste the content into a `.md`
   file
3. Drop the resulting files into `raw-documents/`
4. Run `/build-prototype` again — no URL needed this time

For complex spec trees with many sub-pages, **local files are the
recommended path**, not a fallback. Curating which pages the
prototype is built from often produces a better result than letting
Copilot crawl whatever it finds.

## Confluence fetch worked but a sub-page is missing from the prototype

Symptom: the post-build summary mentions a sub-page that "wasn't
fetchable" or that design defaults were applied because a linked page
couldn't be read.

Cause: linked sub-pages don't all come through the SSO browser fetch,
even when the main page does.

Fix: fetch the missing page yourself, save it into `raw-documents/`,
then run `/iterate` with something like "the prototype was built
without page <X>; now use it to refine the <relevant feature>."

## Assumptions aren't appearing in the HTML

Symptom: you ran `/build-prototype` and it gave you a chat summary
listing assumptions, but the HTML file has no `<!-- ASSUMPTION: ... -->`
comments.

Cause: Copilot followed half the instruction (chat summary) but not
the other half (in-file comments).

Fix: tell Copilot directly: "Add the assumptions you listed in the
chat as `<!-- ASSUMPTION: ... -->` comments in `index.html`, near the
relevant code. Add a top-of-file summary block too." It will do this.
You can also report this in the template's feedback channel — if it
keeps happening, `copilot-instructions.md` needs further strengthening.

## The prototype looks generic / not like the reference

Cause: no reference image was provided, or the image is in an
unexpected location.

Fix: drop a `.png` or `.jpg` UI reference into `raw-documents/`. One
image is enough. Run `/restyle` (or just `/iterate` with "match the
style of the reference image in raw-documents/").

## The prototype is missing a feature from the spec

Cause: the spec is large and Copilot prioritized the primary workflow.
Check the post-build summary's deferrals list, or the `ASSUMPTIONS AND
DEFERRALS` block at the top of `prototype/index.html`.

Fix: run `/iterate` and ask specifically for the missing feature.

## I want to start over

Delete `prototype/index.html`. Run `/build-prototype` again. The
spec context in `raw-documents/` will be reused.

## The Copilot output is in a different folder than expected

Cause: Copilot scaffolded a multi-file app instead of a single HTML
file. This happens occasionally despite the standing instructions.

Fix: ask Copilot to consolidate into a single `prototype/index.html`.
If it persists, delete what it created and run `/build-prototype`
again — the prompt explicitly forbids multi-file scaffolding.

## The prototype won't open in a browser

Cause: probably none. Single-file HTML opens in any browser.

If you see a blank page: open the browser developer tools, check the
Console for errors. Most commonly this is a JavaScript syntax error
that snuck in. Run `/iterate` with "fix the JavaScript error in
index.html — the page is blank."
