# Clinical Module Prototyping Template

Build an interactive HTML prototype of a clinical module from a spec,
using VS Code and GitHub Copilot.

**Target time: 30 minutes of your time, ~1.5 hours of Copilot working.**

> **Want full automation?** Switch Copilot Chat to **Agent mode** and
> enable **Autopilot**. Then just tell Copilot what you need in plain
> language — for example:
>
> *"Fetch the Patient Risk Information spec from Confluence, build an
> interactive prototype, and when it's done build a Spine Angular
> component from it."*
>
> Copilot will run `/setup-environment`, `/build-prototype`, and
> `/build-spine-component` in sequence, make decisions autonomously,
> and only pause when it genuinely needs your input. You review the
> result at the end, not every step along the way.

## Setup (once)

**Step 1 — Create your module repo from this template**

Go to the template repo on GitHub Enterprise and click
**"Use this template" → "Create a new repository"**:
https://github.com/Copilot-Care-Enterprise/lop-clinical-module-prototyping-template

Name it after the module (e.g. `lop-patient-risks-prototype`).
**One repo per module.**

**Step 2 — Set up your local environment**

First, create a local folder for your repo, e.g. `C:\Prototypes\<your-repo-name>`.

**Quickstart:** clone your new repo into that folder, open the cloned folder in
VS Code (**File → Open Folder**), then run `/setup-environment` in
Copilot Chat — it will check your prerequisites
and guide you through any missing steps.

<details>
<summary>Or follow the remaining steps manually</summary>

**Prerequisites**
- Git installed (`git --version` to check; download from git-scm.com if not)
- VS Code installed
- GitHub Copilot extension installed and signed in

**Clone your repo locally**

```bash
mkdir C:\Prototypes\<your-repo-name>
cd C:\Prototypes\<your-repo-name>
git clone https://github.com/Copilot-Care-Enterprise/<your-repo-name>.git .
```

Or in VS Code: **Ctrl+Shift+P** → `Git: Clone` → paste the repo URL →
choose your local folder.

**Open the folder in VS Code**

```bash
code .
```

**Verify Copilot is working**

Open Copilot Chat (**Ctrl+Alt+I**). If it prompts you to sign in, do so.

**Sign in to Confluence in Edge**

Copilot uses your SSO session when fetching Confluence pages.
Open Edge and make sure you are signed in to Confluence before running
`/build-prototype` with a spec URL.

That's it. Copilot will install anything else it needs on first run.

</details>

## Choose your track

| Goal | Skill | When to use |
|---|---|---|
| Explore a concept cheaply | `/build-prototype` | Spec is early, you need stakeholder sign-off before building |
| Go straight to production Angular | `/build-spine-component` | Spec is solid, skip the prototype detour |
| Approved prototype → production Angular | `/build-spine-component` | Prototype has been reviewed; use it as the UI spec |

Both skills read from `raw-documents/` and accept an optional Confluence
URL. `/build-spine-component` also accepts an optional Figma URL and ADO
work item link.

## Build a prototype

**Option A — spec is in Confluence:**

In Copilot Chat:

```
/build-prototype
Spec URL: https://confluence.server.com/pages/<your-page>
```

**Option B — spec is local files:**

1. Drop your spec files into `raw-documents/` (any format: `.docx`,
   `.pdf`, `.md`, exported Confluence pages, screenshots).
2. In Copilot Chat: `/build-prototype`

**Option C — both:** drop reference materials in `raw-documents/`
*and* provide a Confluence URL. Copilot uses both.

In all cases: if you have a UI reference image, drop it in
`raw-documents/` too. One screenshot is enough — it will be used for
visual styling.

## Build a Spine Angular component (Use Care Design System)

**What is the Care Design System / Spine?**
The Care Design System is Tieto Caretech's shared visual language —
colours, typography, spacing, and UI patterns that make all Lifecare
modules look and behave consistently. **Spine Web Theme** is the
Angular implementation of that design system: a package that applies
Care styling to standard UI components (buttons, tables, dialogs,
date pickers, etc.) so developers don't build them from scratch.
When you run `/build-spine-component`, Copilot generates real Angular
code using Spine — the output is closer to production-ready than an
HTML prototype and matches the look of the rest of the Lifecare suite.

Run `/build-spine-component` in Copilot Chat. Provide at least one spec
source (files in `raw-documents/`, a Confluence URL, a Figma URL, or an
ADO work item link). If `prototype/index.html` already exists, the skill
will use it as the primary UI specification.

> **Before running:** enable Figma MCP, Azure DevOps MCP, Chrome
> DevTools MCP, and Built-in > vscode > toolSearch in Copilot tool
> settings. Use **Plan mode**.

## Run the prototype

Open `prototype/index.html` in a browser. That's the whole "local
environment." No server, no build step.

## Iterate

To change something specific:

```
/iterate
Change: make the risk table sortable by date
```

To restyle:

```
/restyle
```

(See `.github/prompts/restyle.prompt.md` for notes on when this is
worth doing — the short version is: usually not, unless you have a
design system to ground it in.)

## Folder layout

```
.
├── README.md                   ← you are here
├── raw-documents/              ← drop specs and reference images here
├── prototype/                  ← Copilot generates the HTML prototype here
├── .github/prompts/            ← reusable prompts (the "skills")
│   ├── setup-environment       ← check prerequisites and guide setup
│   ├── build-prototype         ← build an HTML one-pager from spec
│   ├── build-spine-component   ← build a Spine/Angular component
│   ├── iterate                 ← refine a specific part of the prototype
│   └── restyle                 ← restyle the prototype
└── docs/
    ├── WALKTHROUGH.md          ← how this method actually works
    └── TROUBLESHOOTING.md      ← when things go wrong
```

## When this method works well — and when it doesn't

Works well: a Confluence spec that's reasonably complete, a clinical
module that's mostly UI and workflow, a prototype meant to communicate
the concept to colleagues or stakeholders.

Doesn't work well: half-written specs (the prototype will be
half-right), modules that are mostly backend logic (there's nothing to
prototype visually), prototypes intended as production-quality demos
(you'll need a real design system and probably a real framework — see
`docs/WALKTHROUGH.md`).

## More context

Read `docs/WALKTHROUGH.md` for the story of how this was first done
and why the conventions are what they are. Read it once, then come
back to this README for the operational steps.
