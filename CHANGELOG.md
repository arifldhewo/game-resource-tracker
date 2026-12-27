# Changelog

All notable changes to PRTS Forecast are documented here. Versions follow semver
and deploys run only from `v*` tags or GitHub Releases, not from `master`
pushes.

## [Unreleased]

## [0.6.8] - 2026-12-27

### Changed

- Resolve design audit findings: accessibility semantics, responsive controls, tokenized type scale, landing matrix preview, outlook anchor, and reset confirmation.

## [0.6.7] - 2026-11-21

### Changed

- Keep the desktop info modal inside the viewport.

## [0.6.6] - 2026-11-17

### Changed

- Point the Ko-fi footer button to ko-fi.com/a_word.

## [0.6.5] - 2026-11-16

### Changed

- Add a Ko-fi support button to the global footer.

## [0.6.4] - 2026-11-16

### Changed

- Give the CROSSOVER banner 2 free 10-pulls (20 pulls) instead of 1.

## [0.6.3] - 2026-11-14

### Changed

- Move the GOLDFISH cap to the $30.98 card + HH breakpoint, removing the $0.99
  cliff and the DOLPHIN dead zone.

## [0.6.2] - 2026-11-14

### Changed

- Make the OUTLOOK OP pack breakdown collapsible.
- Remove the long purchase-list summary from the breakdown footer.

## [0.6.1] - 2026-11-14

### Fixed

- Inline the global stylesheet to remove the render-blocking request and shorten
  the critical path.
- Add a favicon so browsers no longer log a 404 console error.
- Enlarge info buttons to a 24px touch target.
- Include the visible brand text in the home link's accessible name.

## [0.6.0] - 2026-11-14

### Added

- Show per-pack OP purchases under OUTLOOK with monthly quantity, spend, and
  pulls.
- Add the repo-local Tailwind conventions skill and `AGENTS.md` entry point.

### Changed

- Move colors and shadows to `@theme` tokens; remove hardcoded hex/rgba from
  components.
- Canonicalize Tailwind utilities per LSP diagnostics.
- Reformat all markdown to markdownlint defaults with zero warnings.
- Archive design docs, prototypes, and the legacy site under `archive/`.

## [0.5.2] - 2026-11-14

### Changed

- Update GitHub Pages workflow actions to current majors, clearing the Node 20
  deprecation warnings.

## [0.5.1] - 2026-11-14

### Changed

- Debounce forecast number inputs and localStorage writes, and compute the
  forecast engine only on steps 3-4.

## [0.5.0] - 2026-11-14

### Changed

- Migrate landing, forecast, roadmap, and settings to Next.js 15 (App Router),
  TypeScript, and Tailwind CSS v4.
- Extract the forecast engine into pure TS modules with Vitest parity tests.
- Move the product catalog, archetypes, tiers, and EN/ID dictionaries into typed
  JSON files.
- Replace the docs mirror deploy with a GitHub Pages Actions workflow.
- Deploy to Pages only from `v*` tags/releases; `master` pushes no longer
  trigger a release.
- Match legacy typography (heading weights, sizes, and mono label usage) after
  Tailwind preflight.
- Replace the legacy browser QA script with Vitest unit tests for the catalog
  and settings defaults.
- Add `.env.example` and ignore local env files.

## [0.4.5] - 2026-11-14

### Changed

- Cap the mobile info bottom sheet at 70dvh and make its body scrollable.

## [0.4.4] - 2026-11-14

### Changed

- Add .gitignore for .commandcode/ and .qa-tmp/; untrack local Command Code
  artifacts.

## [0.4.3] - 2026-11-14

### Changed

- Use package.json version as the single source of truth; remove version.json.

## [0.4.2] - 2026-11-14

### Changed

- Add `version.json` as the single source of truth for the app version.
- Inject the footer version through `src/version.js` and `[data-app-version]`;
  remove hardcoded version labels.
- Add `scripts/bump-version.mjs`, `scripts/sync-docs.mjs`, and
  `scripts/check-version.mjs`.
- Add `package.json` scripts for `bump`, `sync`, and `check`.

## [0.4.1] - 2026-11-14

### Changed

- Rename Yellow Cert shop terminology from `TIER 0-5` to `PHASE 0-5` in EN and
  ID.
- Update breakdown metadata, certs tooltip, and spec docs to phase terminology.
- Show `v0.4.1` in the footer of all pages.

## [0.4.0] - 2026-11-14

### Added

- Mobile navigation dropdown with `MENU` toggle and 44px touch targets.
- Shared responsive input sizing for touch devices.

### Fixed

- Modal focus trap, background inert state, focus restore, and skip links.
- Missing accessible names, focus rings, live regions, and small hit areas.
- iOS Safari input zoom on narrow screens and safe-area handling.

### Changed

- Responsive pass verified from 320px through 2560px and landscape.
- Shared type layer with balanced headings, pretty paragraphs, and tabular
  numerals.
- Unify body type at 15px/1.55 and raise small labels to 10px.

## [0.3.0] - 2026-11-14

### Added

- Product-level decay for recurring HH packs when Starter HH is selected.
- Starter Monthly replaces a Monthly Card cycle instead of stacking an extra
  month.

## [0.2.1] - 2026-11-14

### Fixed

- Cap Monthly Card coverage to the forecast window when Starter Monthly is
  selected.

## [0.2.0] - 2026-11-14

### Added

- Settings page for pull-relevant pack toggles with localStorage persistence.
- Outlook tier delta highlights.

### Fixed

- PULLS badge now requires a cleared target before reporting guaranteed.

## [0.1.1] - 2026-11-14

### Changed

- 125% desktop scale and wider shell.
- Remove redundant OP conversion notes.

## [0.1.0] - 2026-11-14

### Added

- Inter, Rajdhani, and JetBrains Mono type system.
- Readability scale and 300ms render debounce.
- Crossover 10-pull ticket.
- Pity calculation formula in the info sheet.

### Changed

- Rename shop headhunt terms and hide Current Pity for isolated banners.
- Remove the Outlook `TIERS CLEARING` stat.
