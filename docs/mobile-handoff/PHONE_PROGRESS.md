# Phone autopilot progress

Started 2026-12-27 from `feature/mobile-version` (commit 9c8ca04). Dev server: `npm run dev -- --port 5179 --strictPort`.
Desktop baseline saved once in `phone-review/desktop-before/` (16 screens × 768/1024/1280). Never re-run `baseline`.
At start: `npm run lint` passes, `npm run build` passes (only the existing >500 kB chunk warning).

## Branches

| # | Branch | Last finished step | State |
|---|---|---|---|
| 0 | `mobile/all` | setup | pushed |
| 1 | `mobile/app-shell` | — | next |
| 2 | `mobile/compose` | — | |
| 3 | `mobile/email-popup` | — | |
| 4 | `mobile/drafts` | — | |
| 5 | `mobile/scheduled-sent` | — | |
| 6 | `mobile/dashboard` | — | |
| 7 | `mobile/personalization` | — | |
| 8 | `mobile/followups` | — | |
| 9 | `mobile/contacts` | — | |
| 10 | `mobile/settings` | — | |
| 11 | `mobile/demo-tour` | — | |
| 12 | `mobile/login-signup` | — | |
| 13 | `mobile/public-pages` | — | |
| 14 | `mobile/home-screen-app` | — | |

## Step notes

One short line per finished step, newest last, so the next helper knows what changed.

- setup: `mobile/all` created; PHONE_AUTOPILOT.md committed; `phone-check.mjs` copied to `docs/mobile-handoff/`.
- app-shell A: 3 layouts prototyped in `src/prototypes/app-shell/` (dev-only lazy route `/prototypes/app-shell?v=1|2|3`, not in prod build): 1 Tab bar (5 bottom tabs, Settings via avatar, hidden while typing), 2 Drawer + Compose FAB (Gmail style, Back closes drawer), 3 Home list + push (iOS style, no persistent chrome). Pictures + notes in `phone-review/designs/mobile/app-shell/`. Real shell untouched; desktop check for dashboard/compose passes. For step B: the dev-only `DevDataToggle` (bottom-3) overlaps a bottom bar and must be lifted.

## Choices made for you

- Committed `PHONE_AUTOPILOT.md` on `mobile/all` so every phone branch carries the instructions.
- app-shell A: picker placed at the top (`data-position="top"`) because layouts 1 and 2 put their controls at the bottom; picture shots hide it.

## Needs you

