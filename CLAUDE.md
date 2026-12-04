# events-team-explorer

A showcase only: two static pages (the Agent Explorer and the Agent Lineup) published two ways from `src/`, plus the application form (`src/apply.html`, GitHub copy only). No agent code, no data feed, nothing scheduled. See README.md for the URLs and the change steps.

Where it lives: `~/automations/All in Automations/Events Team Autopilot/events-team-explorer` (since 2026-10-27; the path has
spaces, so quote it). It sits inside the private All in Automations workspace (allinalan/all-in-automations-hq), whose
`.gitignore` leaves this folder out. This folder is still its own PUBLIC repo, so commit and push here, not there. No job
reads it, so editing in place on either Mac is fine.

- **Public repo, public site.** Never add real rep or customer names, phones, emails (only Alan's is allowed), rep-level sales or screenshots with real people in them. The one real-data screen is `docs/img/analyzer.jpg`: Rising Sun's team totals, already public on the event-analyzer site, and labeled real on both pages. Run `node build.js`, which refuses to write `docs/` unless `check-public.js` passes, and never hand-edit `docs/*.html`.
- **One source.** `src/explorer.html` is in artifact form (no doctype; the Artifact tool wraps it). The Lineup is generated from its `AGENTS` catalog by `src/build-lineup.js`. Change an agent in one place, build, push, then republish both Claude artifacts from `build/claude/`. The Claude copies carry their screens inside the page (`inlinePics` in build.js); never publish `img/` files beside them. Republishing the explorer must leave `capabilities` out, or Alan's saved plans (db) are dropped.
- **Agents described only:** `brief: true` on a catalog agent (the two Freshmen agents) hides Watch it run and What it looks like. Give it a `setNote`. Since 2026-11-06 Freshmen Onboarding is "Live at Rising Sun" and described step by step (its screen is the portal example's Freshmen page); Freshmen Training stays in development and vague.
- **The portal example** is `src/portal.html` (sample coordinator Taylor Reese, no phones or e-mails), written by `build.js` as `portal.html` next to every copy and loaded with `<iframe src="portal.html">` (publish it as the page's file `portal.html`; never a `srcdoc`, which claude.ai refuses to share). Safari and the Claude app on iPhone can't load that file (2026-12-04), so the explorer hides the frame after it loads without saying ready and links to the public copy. A coordinator's own claude.ai copy is `node build.js --coordinator <json> --out <page>`, with the JSON and the page kept in the private workspace (`../clients/`, `../pages/`): never put a coordinator's name in this repo. README.md has both.
- **A coordinator's ranking page** (`src/rank.html` + `src/build-rank.js`, 2026-12-03): every catalog agent as a card
  (outcome, picture, status, their own words) rated Must have / Nice to have / Not now, must-haves in order, sent to Alan
  through the page's database. README.md has the build and publish steps. The build fails if a catalog agent isn't on the
  page; the coordinator's JSON and page stay in the private workspace. The build writes the screens into the page as
  data: URIs; never publish them beside it again: Safari blocks the cookie such a file needs, and the pictures came up
  broken for a coordinator on Safari (2026-12-04). The explorer and lineup Claude copies get their screens the same way.
- **Build your own:** the four prompt words live in `OWN_QS` inside the catalog block, and the explorer form and the lineup section both read them. A link to `<explorer>#own` opens the form.
- **Saved plans** live only in the Claude copy's database (`data/users/me` on https://claude.ai/artifact/3UVCingGLjGF3amYnHuso1). The GitHub copy keeps picks in the visitor's browser, and "Email this plan to Alan" is how they reach him.
- **The application form** (`src/apply.html` -> `docs/apply.html`, 2026-10-28) is the first step of the sales funnel in the private workspace (`../sales/FUNNEL.md`, `../sales/intake-questions.md`). It stores nothing anywhere: answers go out by the visitor's own mail app and as a short summary in the Calendly link (`a1`, never a name or e-mail). The explorer and lineup link to it only in the GitHub copy (`APPLY_LINK` / `APPLY_BTN` are empty for Claude), so adding it left the Claude copies byte-identical.
- Registered in `~/ai-system/REGISTRY.yaml` (projects.events-team-explorer, deployments, public_repo_audit). Change those entries if the URL or the repo's contents change.
