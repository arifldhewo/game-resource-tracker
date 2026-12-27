# Comparison Report — v0.6.7 (production) vs master

**Date:** 2026-12-27
**Production / latest tag:** `v0.6.7` (`9baa18b`), live at <https://forecast.arifldhewo.my.id/>
**After:** `master` working tree, unreleased (still `0.6.7` in `package.json`; no tag or GitHub Release created)
**Comparison method:** `v0.6.7` was built from its tag in an isolated worktree with `npm ci` and `npm run build`. The updated `master` was built in the working tree. Both static exports were served locally, then the same Chrome headless viewport and same-origin wrapper captured the matching states. Interactive states were reached by clicking the real step/button controls; no mock markup was used.

> Production is still serving `v0.6.7`. The "After" column shows the local `master` build; it will not be live until a release is cut.

---

## Highlights

### Accessibility and semantics
- Info buttons now have field-specific names such as “Explain banner archetype”; step 1–2 no longer expose ten controls named only “Detail”. `InfoButton` was moved out of `<label>`, so labels no longer contain a second labelable button.
- Completed steps show a check mark and an accessible “completed” label; tier cards and Outlook inspect buttons expose `aria-pressed` and a visible check on the selected tier.
- Form controls use a 2px accent focus-visible ring instead of suppressing the native outline with only a 1px border tint.
- The date error is associated through `aria-invalid` / `aria-describedby` and is announced with `role="status"` / `aria-live="polite"`.
- Touch targets were enlarged on touch: info buttons, language switch, range input, Continue/Back, reset, Ko-fi link, and OP packs disclosure.

### Layout and composition
- Forecast steps 1–2 use a narrower `max-w-230` working column on desktop; steps 3–4 keep the wide `max-w-295` matrix canvas.
- The landing page no longer uses a 2×2 feature tile grid. It now shows a real server-computed tier-matrix preview from the product engine, plus a prioritized LIVE vs ON THE ROADMAP list. The decorative “WHAT IT DOES” eyebrow was removed.
- Step 4 gets a stronger result anchor: an active-tier strip with status, total pulls, delta vs benchmark, and P(target).
- The 320px stepper switches to a 2×2 grid, and the sticky footer keeps `STEP 01 / 04` on one line.

### Type system and copy
- Added shared `@theme` tokens for `--text-*`, `--leading-*`, and `--tracking-*`; replaced all 124 raw `text-[Npx]` occurrences (26 unique sizes) with the token scale.
- Raised functional micro-labels from 7.5–8.5px to the 9.5–10px caption floor.
- Step names, pane kickers, info-dialog section headings, info-dialog footnote, and the date error now route through the EN/ID dictionaries.
- Replaced user-facing em dashes in the notes, modal footnote, and one accessible name; updated the dictionaries as well. `issues/006-i18n-step-labels.md` is resolved and removed from the index.
- Added `--text-field` (16px) for mobile controls; selects and inputs are 16px below `sm`.

### Interaction
- `RESET TO DEFAULTS` is now a two-step inline confirmation (`CANCEL` / `CONFIRM RESET`) and confirms with `DEFAULTS RESTORED` in the polite live region instead of `SETTINGS SAVED · LOCAL`.
- Mobile safe areas use `viewport-fit=cover` and logical left/right insets on the topbar.

---

## Before / After

### 1. Landing — desktop (1440)

| Before — v0.6.7 | After — master |
|---|---|
| ![Landing before](comparison/screenshots/landing-desktop-before.png) | ![Landing after](comparison/screenshots/landing-desktop-after.png) |

**What changed:** the equal 2×2 “WHAT IT DOES” feature cards were replaced by a real tier-matrix preview computed from the forecast engine (six tiers, monthly spend, pulls, status), followed by a prioritized `LIVE NOW` vs `ON THE ROADMAP` list. The four equal cards and the decorative eyebrow are gone; the hero and primary CTA remain. The after capture is taller (1800px) because the preview and lists are real content.

### 2. Forecast step 1 — desktop (1440)

| Before — v0.6.7 | After — master |
|---|---|
| ![Forecast step 1 before](comparison/screenshots/forecast-step1-desktop-before.png) | ![Forecast step 1 after](comparison/screenshots/forecast-step1-desktop-after.png) |

**What changed:** the configure step is constrained to `max-w-230`; the select fields and segmented control no longer stretch across the matrix canvas. The stepper, form card, and sticky action share the narrower column. Focus rings and the type scale are applied across the controls.

### 3. Forecast step 1 — mobile (390)

| Before — v0.6.7 | After — master |
|---|---|
| ![Forecast step 1 mobile before](comparison/screenshots/forecast-step1-mobile-before.png) | ![Forecast step 1 mobile after](comparison/screenshots/forecast-step1-mobile-after.png) |

**What changed:** selects and text/number inputs now compute to 16px on mobile (iOS Safari no longer auto-zooms on focus). Info controls and the language switch are 44px touch targets; the sticky footer and stepper fit without wrapping.

### 4. Forecast step 3 — desktop (1440)

| Before — v0.6.7 | After — master |
|---|---|
| ![Forecast step 3 before](comparison/screenshots/forecast-step3-desktop-before.png) | ![Forecast step 3 after](comparison/screenshots/forecast-step3-desktop-after.png) |

**What changed:** completed steps 01 and 02 now show a check mark and carry an accessible “completed” text; the selected WHALE tier shows a check in addition to its border/background and exposes `aria-pressed="true"`. The stepper labels and type scale are tokenized.

### 5. Forecast step 4 — desktop (1440)

| Before — v0.6.7 | After — master |
|---|---|
| ![Forecast step 4 before](comparison/screenshots/forecast-step4-desktop-before.png) | ![Forecast step 4 after](comparison/screenshots/forecast-step4-desktop-after.png) |

**What changed:** the Outlook now opens with an active-tier summary strip: tier key, status badge, total pulls, delta vs benchmark, and P(target). The selected tier in the inspect row also gets a check and `aria-pressed`. The result surface has an anchor instead of starting immediately with three equal stat tiles.

### 6. Info dialog — desktop (1440)

| Before — v0.6.7 | After — master |
|---|---|
| ![Info dialog before](comparison/screenshots/info-dialog-desktop-before.png) | ![Info dialog after](comparison/screenshots/info-dialog-desktop-after.png) |

**What changed:** section headings and the footnote now follow the explanation language. The default English explanation shows `ANALOGY`, `HOW IT WORKS`, `NUMBER EXAMPLE`, `IMPACT ON`, and the English footnote; the Indonesian em dash in the footnote is gone. The dialog still moves focus inside and hides background siblings from assistive tech via Radix Dialog.

### 7. Settings reset — desktop (1440)

| Before — v0.6.7 (immediate reset) | After — master (confirm step) | After — master (confirmed) |
|---|---|---|
| ![Settings reset before](comparison/screenshots/settings-reset-before.png) | ![Settings reset confirm](comparison/screenshots/settings-reset-after-confirm.png) | ![Settings reset toast](comparison/screenshots/settings-reset-after-toast.png) |

**What changed:** the before pass resets every toggle on the first click and announces `SETTINGS SAVED · LOCAL`. The after pass changes the action to `CANCEL` / `CONFIRM RESET`; only the confirmation resets, and the live region reads `DEFAULTS RESTORED`. The back link and switches are 44px touch targets on mobile.

### 8. Stepper — 320px

| Before — v0.6.7 | After — master |
|---|---|
| ![Stepper 320 before](comparison/screenshots/stepper-320-before.png) | ![Stepper 320 after](comparison/screenshots/stepper-320-after.png) |

**What changed:** the 4-column stepper collided at 320px (`RESOURCES` overflowed into the next column). The after layout uses a 2×2 grid below 360px, so every label fits; `STEP 01 / 04` stays on one line in the sticky footer. The 16px mobile control font is applied above.

---

## Verification

| Check | Result |
|---|---|
| `npm run lint` | Pass |
| `npm test` | 39/39 pass |
| `npm run build` | Pass; forecast route 26.4 kB, first load 157 kB |
| `check.mjs` | 0 FAIL / 0 WARN across 1 file; 18 TSX files not read, so token contrast measured manually |
| Token contrast | `muted-2/card` 5.09, `muted/card` 5.68, `accent/card` 9.11, `success/card` 7.63, `danger/card` 5.12, `amber/card` 7.41, focus accent/60 3.94 |
| 320px forecast | `scrollWidth` 305 vs `innerWidth` 320; only the hidden skip link is off-viewport |
| 390px settings | `scrollWidth` 375 vs `innerWidth` 390; only the hidden skip link is off-viewport |
| Mobile controls | selects and text/number inputs compute to 16px at 320/390; range height 44px |
| Info labels | 7 step-1 buttons have field-specific names; `labelsWithButtons` = 0 |
| Focus | select/date input computed outline is `2px solid rgb(228, 169, 60)` |
| Modal | dialog present; active element inside dialog; 9 background siblings `aria-hidden`; headings now English |
| Step / tier state | completed steps include check + “completed”; tier buttons expose `aria-pressed`; selected WHALE is `true` |
| Reset flow | first click shows `CANCEL` / `CONFIRM RESET`; confirm announces `DEFAULTS RESTORED` with `aria-live="polite"` |
| Raw text sizes | 0 remaining `text-[Npx]` occurrences in TSX |
| i18n issue | `issues/006-i18n-step-labels.md` removed and README index updated |

### Not verified
- Real screen-reader pass (NVDA/VoiceOver), real iOS Safari auto-zoom behavior, and a full keyboard Tab/Shift+Tab trap/restore session were not run; the DOM measurements and Radix behavior were inspected instead.
- 200% browser zoom / large-text reflow, color-blind simulation, and throttled-network profiling were not run in this pass.
- The comparison screenshots show step 1 visually and steps 2–4 through the same wrapper; step 2's resource controls were checked by DOM measurement, not a separate screenshot.

---

## Changed files (high level)

- `src/app/globals.css` — type/tracking/leading tokens, global `:focus-visible` ring.
- `src/app/layout.tsx` — `viewport` with `viewportFit: "cover"`.
- `src/app/page.tsx` — landing artifact preview + prioritized lists; no feature tile grid.
- `src/app/forecast/components/forecast-wizard.tsx` — step/tier semantics, widths, date error, 320 stepper, active-tier anchor, i18n, touch targets.
- `src/app/forecast/components/form-fields.tsx` — valid label/info-button structure, field focus/size, segmented hit areas.
- `src/app/forecast/components/info.tsx` — required specific labels, 44px mobile target.
- `src/app/forecast/components/info-sheet.tsx` — translated section headings/footnote, mobile targets.
- `src/app/forecast/components/*`, `src/app/settings/page.tsx`, `src/app/roadmap/page.tsx`, `src/components/layout/*`, `src/components/ui/*` — type tokens, touch targets, safe area, reset flow.
- `src/lib/utils/cn.ts` — tailwind-merge knows the custom type tokens.
- `data/i18n/en.json`, `data/i18n/id.json` — new keys, em dash cleanup.
- `issues/README.md`, `issues/006-i18n-step-labels.md` — issue 006 resolved/removed.
- `.commandcode/design/design-system.md` and `.html` — token documentation/preview (local, gitignored).
- `comparison/screenshots/*` — before/after assets.
- `comparison-report.md` and `comparison-report.html` — this document.

No new dependency was added. No tag or GitHub Release was created.
