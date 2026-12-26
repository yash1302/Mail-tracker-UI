# Phone autopilot progress

Started 2026-12-27 from `feature/mobile-version` (commit 9c8ca04). Dev server: `npm run dev -- --port 5179 --strictPort`.
Desktop baseline saved once in `phone-review/desktop-before/` (16 screens × 768/1024/1280). Never re-run `baseline`.
At start: `npm run lint` passes, `npm run build` passes (only the existing >500 kB chunk warning).

## Branches

| # | Branch | Last finished step | State |
|---|---|---|---|
| 0 | `mobile/all` | setup | pushed |
| 1 | `mobile/app-shell` | F | pushed, merged into `mobile/all` |
| 2 | `mobile/compose` | F | pushed, merged into `mobile/all` |
| 3 | `mobile/email-popup` | — | next |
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
- app-shell B: built layout 1 (tab bar). Below md: `Sidebar` hidden (drawer, hamburger and close button removed), new `src/components/sidebar/TabBar.jsx` is the last row of `MainLayout`'s h-dvh column (5 tabs from `sidebar/menu.js`, 56px, hidden while a text field has focus via `src/hooks/useTyping.js`), `Navbar` shows the 17px title alone plus an avatar link to /settings, and Settings gets a phone-only "Account" panel with Exit demo / Log out (`src/hooks/useLogout.js`, shared with `UserProfile`). Demo tour, conversion toast, `DevDataToggle` and react-toastify toasts are lifted above the bar on phones. Prototype and its route deleted. phone-check: all desktop ok; only the known `email-reply` cut-off. Headless Chrome needs `Emulation.setFocusEmulationEnabled` to test the hide-while-typing (focus events don't fire otherwise).
- app-shell C: reviewed shell against `mobile-native`, `emil-design-eng` and Native feel; basics (tap highlight, dvh, 16px inputs, :active feedback, overscroll, gated hover) were already in place. Added `src/hooks/useTabScroll.js` (used by `MainLayout`/`TabBar`): below md each section keeps its own scroll position, and tapping the open tab scrolls to the top (smooth unless reduced motion). Desktop bails out of the hook (matchMedia), unchanged. phone-check all screens: desktop ok, only the known `email-reply` cut-off; lint and build pass.
- app-shell D: `/break-ui` on the shell. Dev-only fixtures `src/dev/shellFixtures.js` + `ShellDataToggle.jsx` (open any page with `?shell=worst|long|short|none|nogmail`; kept per browser tab, × closes it; overrides `userContext` values, demo mode stays on). Fixed in the phone Account panel (Settings): an email used as the name is cut in the middle (`EmailText`, now shared in `src/components/common/EmailText.jsx`, compose imports it), a long name wraps to 2 lines, the Demo badge moved below the name; no name shows a person icon instead of "?" (new `fallback` prop on `Avatar`, used by Navbar and the panel only). Held up: tab labels fit at 320px (widest 60/64px), titles, one-letter name, the "Connect a Gmail" gate. phone-check all screens: desktop ok, only the known `email-reply` cut-off; lint and build pass. Left for `mobile/settings`: the Gmail account row there still cuts its email at the end.
- app-shell E (independent tester): phone-check all 16 screens: every desktop picture matches, phone fits except the known `email-reply` "Send follow-up" cut-off; lint and build pass. Tapped through with real touch events at 320 and 375 (pictures in `phone-review/test/app-shell/`): all 5 tabs navigate and mark the active one (64–75 × 56px targets, no label cut), scroll memory returns Dashboard to 400px, re-tapping the open tab scrolls to 0, avatar opens Settings and Back returns, the bar hides while a field has focus (also field to field) and returns on blur, the compose form's end sits above the bar, and a popup's overlay covers the bar. No code changes needed. Seen but belongs to later branches: Dashboard panels scroll inside the page (fix 5), Follow-ups rows cut emails at the end (branch 8), compose scrolls in its own box under the sticky header (branch 2).
- app-shell F: added 3 rules to `DESIGN.md` (marked autopilot, not yet reviewed): pages scroll only in `MainLayout`'s `<main>` below md (scroll memory needs it); anything fixed to the bottom sits above the tab bar with `bottom-[calc(<offset>+3.5rem+env(safe-area-inset-bottom))] md:bottom-<offset>`, no second bottom bar; a missing name shows a person icon, own name wraps to 2 lines, `EmailText` now lives in `src/components/common/`. Approved rules untouched.
- compose C: below md the compose form no longer scrolls in its own box: `SendEmails`, `ComposeEmail` and `EmailFormCard` keep their fixed height and overflow behind `md:`, so `<main>` scrolls (tab scroll memory and tap-to-top now work on Send). The sticky header is `-top-5` (cancels `<main>`'s py-5, which sticky counts from); fields get `scroll-mt-16` instead of the card's `scroll-pt-16`; "Use a draft" scrolls `<main>` to 0 (scrollIntoView let scroll anchoring push the list under the header); the draft list grows instead of `max-h-64` scrolling; `SendEmails` has `pb-5 md:pb-0` because content overflowing `MainLayout`'s `h-full` wrapper loses `<main>`'s bottom padding (other pages that overflow have the same 0px gap above the tab bar: for the end pass). Phone tap targets: Send `size md` (36px), `Menu` trigger 36px and items 44px below md (`components/common/Menu.jsx`, also used by `FollowUpRow`), Bold/Italic 36px, CC/BCC toggle 34px hit area, "+N more" 32px. Scheduled/Conversations cards now take their natural height on phones (their header overlap "RECSUBSENTSTATUS" predates this, branch 5). phone-check all screens: desktop ok, only the known `email-reply` cut-off; lint and build pass.
- compose D: `/break-ui` on compose inside the new shell at 320/375 with the existing `?data=worst|empty|one|huge` fixtures (plus `&shell=worst`), draft list and schedule panel open. Fixed: with 1,000+ recipients the phone header Send drops its icon and the header gap is `gap-2 md:gap-3`, so "New email" no longer wraps beside "Send to 1,284" at 320px (title is `whitespace-nowrap`); draft titles in the picker wrap to 2 lines on phones instead of cutting at the end (desktop keeps `truncate`, checked at 1280); the hint says "Tap an address" on phones ("Click" from md); "1 char" instead of "1 chars". Held up: chip collapse (+1,274 more), middle-cut emails and file names, long URL and RTL text in the body, empty/one states, Send disabled when empty, no sideways scroll. Left for `mobile/personalization` (fix 6): the Personalize panel's header, "New column" row, table and "1 / 52" pager are cramped at 320. phone-check compose: ok; lint and build pass.
- compose E (independent tester): phone-check all 16 screens (shared `Menu.jsx` changed): every desktop picture matches, phone fits except the known `email-reply` cut-off; lint and build pass. Tapped through compose with touch events at 320/375 (pictures in `phone-review/test/compose/`): tab bar hides while typing and returns on blur, two recipients + subject + body give "Send to 2" (36px), header sticks at the top of `<main>` while scrolling, card ends 20px above the tab bar, ••• is 36px with 44px items and closes on scroll, "Use a draft" goes to the top with the list under the header, focused fields land below the header, Scheduled/Compose switch keeps the form, Send scroll memory and tap-to-top work. Desktop 1280: Follow-ups ••• stays 28px with 32px items, draft titles stay one line. Fixed: attachment box says "Tap to attach files" on phones ("Click" from md), as step D did for the address hint.
- compose F: added 3 rules to `DESIGN.md` (marked autopilot, not yet reviewed): pages taller than the screen get `pb-5 md:pb-0`, a sticky header inside a page is `sticky -top-5 md:static` with `scroll-mt-16` on its fields; pick-list titles wrap to 2 lines on phones instead of `truncate`; "Tap" on phones, "Click" from md. Approved rules untouched (the compose header rule's `scroll-pt-16` detail is superseded on phones by the new sticky rule; left as approved).

## Choices made for you

- Committed `PHONE_AUTOPILOT.md` on `mobile/all` so every phone branch carries the instructions.
- app-shell A: picker placed at the top (`data-position="top"`) because layouts 1 and 2 put their controls at the bottom; picture shots hide it.
- app-shell B: chose layout 1, the tab bar. It is the native pattern for 3 to 5 top-level sections (Material bottom navigation, iOS tab bar), so it fits the DESIGN.md principle best, and switching section is one tap where the drawer (2) and home list (3) take two. Its costs (56px of height, Settings behind the avatar) are smaller than a drawer's hidden "where am I".
- app-shell B: tab labels match the sidebar except "Send" for "Send emails" (fits 64px at 320px); each tab keeps the full label as its `aria-label`.
- app-shell B: since the sidebar's account row and Log out are hidden on phones, Settings got a phone-only "Account" panel at the bottom with "Exit demo" / "Log out". The Gmail address is not repeated there.
- app-shell B: fixed bottom popups (demo tour, conversion toast, toasts, dev data toggle) move up above the tab bar below md only; their layout on desktop is unchanged.
- app-shell C: scroll memory is per section path and phone-only; desktop keeps carrying scroll across pages as before, since desktop must not change. Safe-area padding stays off (no `viewport-fit=cover`) until branch 14 (home-screen app), where standalone mode needs it; the tab bar already pads `env(safe-area-inset-bottom)` for then.
- app-shell D: in the phone Account panel a long name wraps (2 lines) rather than truncating, since touch has no tooltip and it is the user's own identity; the Demo badge moved under the name so the name gets the full width. An email-as-name still loses part of a very long domain (the shared `EmailText` rule).
- compose C: the approved header rule in DESIGN.md says the scroll container gets `scroll-pt-16 md:scroll-pt-0`; now that `<main>` (shared by every page) is the phone scroller, the compose card gives its fields `scroll-mt-16 md:scroll-mt-0` instead. Same effect; the rule text was left as approved.
- compose C: chip remove × buttons (20px) were left small: a larger hit area would overlap the next chip; tapping a chip opens it for editing, which covers most needs.
- compose D: the phone header Send loses its icon only from 1,000 recipients (where it no longer fits at 320px), so the usual look is kept; no recipient limit exists, and past 99,999 the header would be tight again, which Gmail's daily send limits make unrealistic.
- compose D: very long domains are still cut at the end inside chips (`EmailText` keeps at least 4 characters of the name); tapping a chip shows the full address for editing.
- compose E: a half-written email is lost when you leave Send for another tab and come back (the page unmounts); desktop's sidebar behaves the same, so it was left as is. Worth a look in the end pass (keep the form in a context, or save it as a draft on leave).

## Needs you

