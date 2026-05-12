# Prompt Template — Fix UI to Match Figma Design (Spine WebFx Patient Blade)

> **Usage**: Copy this template, fill in the `<PROBLEM STATEMENT>` section, and paste into GitHub Copilot CLI (or any AI coding assistant with Chrome DevTools MCP + Figma MCP).

---

## Prompt

```
Please help me troubleshoot and fix the given UI problem using Chrome DevTools MCP
and Figma MCP tools.

---

## Setup

Follow these steps to connect my local dev server to the live WebFx host application:

1. Launch the application in Chrome browser at the URL provided below.
2. Log in with the credentials provided.
3. Open a patient context (e.g., click a patient from the patient list).
4. Find the iframe whose `src` contains:
   `https://open-platform-beta.service.tietoevry.com/patient-blade/#/`
5. Replace `https://open-platform-beta.service.tietoevry.com` with `http://localhost:4202`
   in that iframe's URL. **Preserve the hash fragment** (it contains `blade-oid`,
   `context-id`, and `hostmeta` parameters required for the app to function).
6. Once the local dev server is loaded inside the host shell, you can start analysing
   the problem statement and provide a fix.

### iframe Replacement Script (run via `evaluate_script`)

const iframes = document.querySelectorAll('iframe');
for (const iframe of iframes) {
  if (iframe.src && iframe.src.includes('patient-blade')) {
    const url = new URL(iframe.src);
    const hash = url.hash;
    iframe.src = 'http://localhost:4202/' + hash;
    break;
  }
}

### Reloading After Code Changes

const iframes = document.querySelectorAll('iframe');
for (const iframe of iframes) {
  if (iframe.src && iframe.src.includes('localhost:4202')) {
    iframe.src = iframe.src; // triggers reload
    break;
  }
}

---

## Application Details

- **URL**: https://open-platform-beta.service.tietoevry.com/webfx/
- **Username**: catalonia
- **Password**: abc123
- **Local Dev Server**: http://localhost:4202
- **Source Code**: C:\SourceCode\Spine-Demographics-Blade-Patient

---

## Problem Statement

<PROBLEM STATEMENT>

Describe the UI issue here. Be specific about:
- Which component/view has the problem
- What is wrong (layout, styling, behavior, positioning, etc.)
- Provide the Figma link with the correct node-id for the target design

Example:
  "The process selector view is not exactly same as the Figma UX provided.
   Connect to Figma using Figma MCP and fix the UI.
   Figma link: https://www.figma.com/design/<FILE_KEY>/<FILE_NAME>?node-id=<NODE_ID>&m=dev"

If you have a portal/page-level Figma view (showing the component in context),
include that too:
  "For portal-level context, see:
   https://www.figma.com/design/<FILE_KEY>/<FILE_NAME>?node-id=<NODE_ID>&m=dev"

</PROBLEM STATEMENT>

---

## Approach Guidelines

1. **Fetch Figma design context first** — Use `get_design_context` on the provided
   Figma node to get reference code, CSS values, spacing, and design tokens.
   Use `get_variable_defs` for exact font/color/spacing token definitions.
   Use `get_metadata` to confirm component dimensions.

2. **Take a screenshot of the current state** — Use Chrome DevTools MCP to capture
   what the UI looks like now for comparison.

3. **Identify gaps** — Compare Figma reference with current implementation.
   Create a structured gap list before making changes.

4. **Make code changes** — Fix components to match Figma. Use Spine design tokens
   (e.g., `var(--fontsize_SM)`, `var(--color-secondary)`) over hardcoded values.

5. **Verify iteratively** — After each round of changes:
   - Wait for dev server hot-reload
   - Reload the iframe using the reload script above
   - Take a screenshot and compare with Figma
   - Fix any remaining discrepancies

6. **Build verification** — Run `npx ng build` to ensure no compilation errors.

---

## Technical Context (Spine WebFx)

- **Architecture**: WebFx micro-frontend — Shell → Blade → App (iframe isolation)
- **UI Library**: `@spine/web-theme` (Bootstrap 5.3+ based, provides design tokens)
- **Icons**: Use `<em class="icon icon-{name} icon-size-{n}">` with `btn btn-icon`
  button class. Known working icons: `icon-cancel-large` (close), `icon-trash` (delete).
  Do NOT use `btn-link` for icon buttons.
- **Design Tokens**: Font sizes (`--fontsize_SM`, `--fontsize_SSM`, `--fontsize_S`),
  weights (`--fontweight_bold`, `--fontweight_semibold`), line-heights (`--lineheight_l`,
  `--lineheight_m`), colors (`--color-secondary`, `--color-primary`),
  border-radius (`--borderradius_two` = 16px).
- **i18n**: Uses `@ngx-translate/core`. Translation files in `src/assets/i18n/`.
- **Angular version**: 21 (standalone components, signals)
```

---

## How to Use This Template

### Step 1 — Prerequisites

Ensure the following are running/configured before using the prompt:

| Prerequisite | How to Verify |
|---|---|
| Local Angular dev server | `cd C:\SourceCode\Spine-Demographics-Blade-Patient && npm start` → should be running on `http://localhost:4202` |
| Chrome DevTools MCP | Chrome browser connected to the AI assistant's MCP server |
| Figma MCP | Figma integration configured with access to the design file |
| Figma design link | Have the correct node-id for the component/view to match |

### Step 2 — Fill in the Problem Statement

Replace `<PROBLEM STATEMENT>` with a clear description. Good examples:

> **Simple styling fix:**
> "The patient header background color doesn't match the Figma design. It should be white with a subtle shadow. Figma: https://www.figma.com/design/FILE_KEY/...?node-id=XXXX-YYYY&m=dev"

> **Layout/positioning fix:**
> "The notification panel should appear as a floating popover below the bell icon, but it currently renders inline. Check the Figma for exact dimensions and positioning. Figma: https://www.figma.com/design/FILE_KEY/...?node-id=XXXX-YYYY&m=dev"

> **Multi-component fix:**
> "The entire process module UI doesn't match Figma — header, tabs, content area, and task items all need restyling. Component-level Figma: ...?node-id=XXXX-YYYY. Portal-level Figma: ...?node-id=AAAA-BBBB"

### Step 3 — Iterate

The AI will follow the approach guidelines to:
1. Fetch Figma design tokens and reference code
2. Screenshot current state
3. Identify gaps
4. Make code changes
5. Verify via screenshot comparison

If results aren't perfect after the first round, provide feedback with:
- Screenshots highlighting remaining issues
- Additional Figma links (portal-level views for context)
- Specific refinements ("font weight is wrong", "spacing is off by 8px", etc.)

---

## Lessons Learned (from prior sessions)

These tips improve results and avoid common pitfalls:

1. **Always provide the Figma node-id** — Generic file links don't work. The AI needs a specific node to fetch design context via `get_design_context`.

2. **Provide both component-level AND portal-level Figma views** when available — Component nodes give exact styling; portal nodes reveal positioning, dimensions, and how the component sits in the page.

3. **Mention if the component should be a popover/overlay** — The AI may default to inline rendering. Explicitly state "this should appear as a floating popover/overlay" if that's the design intent.

4. **Attach annotated screenshots for subtle issues** — For pixel-level problems (gaps, shadows, font weight), an annotated screenshot is worth more than a paragraph of description.

5. **iframe architecture matters** — Cross-origin restrictions mean the AI cannot access iframe `contentDocument` directly. The `evaluate_script` approach on the parent page (to replace iframe `src`) is the reliable method.

6. **Spine icon gotcha** — `icon-close` exists in the CSS but renders as a colored square. Use `icon-cancel-large` for close buttons. Always pair with `btn btn-icon` (not `btn-link` or `btn-close`).

7. **Use design tokens over hardcoded values** — Spine `@spine/web-theme` provides CSS custom properties. Use `var(--fontsize_SM)` not `20px`, `var(--color-secondary)` not `#ddddde`. This ensures dark mode and theme changes work correctly.
