# Make Mail Tracker work on phones without changing desktop

Mail Tracker (React 19 + Vite + Tailwind v4, branch `ui-revamp`) was built for desktop. We're making every screen usable on a phone (about 375px wide, which leaves 343px of content after the page margins). **The desktop layout must stay exactly as it is.** That is the one hard requirement from the user.

The user chooses the order of the fixes and asks for them one at a time ("fix 1", and so on). Don't fix several screens unasked.

## The rule for every change

Tailwind treats classes with no prefix as phone styles. Write the new phone style without a prefix and move today's desktop value behind `md:` (768px), or `lg:` where the existing code already switches at `lg`. For example, `grid-cols-3` becomes `grid-cols-1 md:grid-cols-3`. From 768px up, the page then renders exactly as before.

Several tables already use container queries (`@container` with `@min-[600px]:table-cell`). Follow that pattern where a component sits in panels of different widths.

## Already done (don't redo)

- **Phone basics** ([index.html](../../index.html), [src/index.css](../../src/index.css)):
  - The viewport meta tag has `interactive-widget=resizes-content`; theme color is `#f4f2ec`; `color-scheme: light`.
  - The app frame and sidebar use `h-dvh` ([MainLayout.jsx](../../src/layouts/MainLayout.jsx), [Sidebar.jsx](../../src/components/sidebar/Sidebar.jsx)). Modals cap their height at `100dvh-2rem`. Document pages use `min-h-svh`.
  - On touch screens only (`@media (pointer: coarse)`), fields are 16px to stop iOS zoom. This rule is deliberately outside any Tailwind layer so it beats `text-[13px]`.
  - The tap highlight is off. Touch screens get press feedback (opacity 0.7 on `:active`). Buttons and links use `touch-action: manipulation`, and buttons can't be text-selected.
  - The main scroll area and the sidebar nav use `overscroll-contain`, so pull-to-refresh can't reload the app and lose a half-written email.
  - Keyboard hints: the To/CC/BCC fields use `inputMode="email"` with no auto-capitalize or autocorrect; the search boxes have `enterKeyHint="search"`.
  - Not done on purpose: `viewport-fit=cover` and safe-area padding. The header is the same color as the background, so the edges already look seamless.
- **Already fit phones:** the sidebar drawer and navbar, Login, Signup, Landing, Privacy and Terms, the Dashboard stat cards, Recent outreach ([OutreachTable.jsx](../../src/components/common/OutreachTable.jsx) drops columns), Contacts table, Follow-up rows, Settings, Send emails tabs, and the small dialogs (confirm, disconnect, missing values, reply check).

## Defects to fix (seen at 375px in demo mode unless noted)

Read [DESIGN.md](../../DESIGN.md) first: it holds the rules the user approved while fixing defect 1.

**Defect 1 is done** (2026-12-26). After research and a prototype, the user chose the native mail-app layout for phones: below `md` the compose card header sticks to the top and holds "Send to N" plus a ••• menu ("Use a draft", "Schedule send"), and the bottom footer is hidden. Choosing a menu item scrolls to the panel it opens. Desktop is unchanged (header and footer measured identical at 1280px). `/break-ui` was run on the compose form and its fixes applied: pasted recipient lists are split, addresses are checked the same way when added and when shown, the character count ignores HTML, counts use thousands separators, emails are shortened in the middle, and recipient chips collapse after 10 on phones. The worst-case data toggle is at `/send_mail?data=worst` (dev only, [src/dev/](../../src/dev/)).

Screenshots are in [shots/](shots/).

| # | Where | What breaks | Fix agreed |
|---|---|---|---|
| 1 ✅ | Compose form, [EmailFormCard.jsx](../../src/components/email/compose%20email/EmailFormCard.jsx) | Footer: "Sending to 2 people" wraps onto 3 lines, the **Send button is cut off**, and the card scrolls sideways (383px of content in 341px). Header wraps to "New / email". (`07-compose-footer.png`, `06-compose-top.png`) | On phones, hide the "Sending to N people" text: the Send button already says "Send to N". Schedule becomes icon-only (keep an `aria-label`) and Send takes the rest of the row (`flex-1`). Hide the "Single or mass send" subtitle below `sm`. |
| 2 | Email detail popup in follow-up mode, [EmailDetailModal.jsx](../../src/components/modals/EmailDetailModal.jsx) (it has its own dialog markup, not `Modal.jsx`) | Footer needs 447px but has 341px. **Send is cut off.** It still uses `max-h-[90vh]`. The thread-mode footer fits. (`15-detail-compose2.png`) | Full screen below `md` (`h-dvh`, no rounded corners or outer padding); unchanged from `md` up. On phones, follow the native header rule in [DESIGN.md](../../DESIGN.md) › Interaction, as the compose form does: Send (with its count) at the top right of a sticky header, "Write with AI" and "Use a draft" in a ••• menu, and the bottom footer hidden below `md`. |
| 3 | Drafts table, [Drafts.jsx](../../src/pages/Drafts.jsx) | Title column is fixed at 200px, so Subject shrinks to "Full …". (`09-drafts.png`) | Stacked list rows below `md`: title chip, subject below in up to 2 lines, delete icon at the right end. Table unchanged from `md` up. |
| 4 | Scheduled emails table, [ScheduledEmailsCard.jsx](../../src/components/email/scheduled%20email/ScheduledEmailsCard.jsx) | Status (176px) and actions (104px) are fixed, leaving about 60px for Recipients and Subject combined. *Worked out from the CSS: demo mode has no scheduled emails, so there's no screenshot.* | Same list-row pattern. Line 1: subject. Line 2: "N recipients · send time". Status badge at the right end. Edit and Cancel go into a ••• menu ([Menu.jsx](../../src/components/common/Menu.jsx)). |
| 5 | Dashboard, [Dashboard.jsx](../../src/pages/Dashboard.jsx) | Below `lg`, "Needs a follow-up" and "Recent outreach" sit in a full-height grid (`min-h-[420px] flex-1`). Each shows about 1.3 items in its own scrolling box inside the scrolling page. (`13-dashboard-bottom-notour.png`) | Below `lg`, panels take their natural height and the page scrolls once. Show the first 3 items in each, plus the "View all" link both panels already have. |
| 6 | Personalization table, [RecipientTable.jsx](../../src/components/personalize/RecipientTable.jsx) and [PersonalizationPanel.jsx](../../src/components/personalize/PersonalizationPanel.jsx) | 572px of table in a 269px box: value fields are cut off at the right. The "New column / Add column / Preview as…" row wraps awkwardly. (`16-personalize-columns.png`) | Keep it sideways-scrolling, but pin the Email column to the left edge (`sticky left-0` with a background) and narrow the column minimums on phones. Make the add-column row wrap cleanly. Editing one recipient at a time in a sheet is a possible later step; settle it with `/prototype` first. |
| 7 | Demo tour card, [Demowalkthrough.jsx](../../src/components/Demowalkthrough.jsx) | It shows on top of open popups and covers their footers. (`04-detail-thread.png`) | Hide it, or keep it under the popup, while a popup is open. |
| 8 | Cramped but not broken | [AddonOnboarding.jsx](../../src/components/dashboard/AddonOnboarding.jsx): logo, text, Install and close share one row, so the text gets very narrow (not shown in demo mode). [FollowUpQueueCard.jsx](../../src/components/followups/FollowUpQueueCard.jsx): three 112px stats fit by a few pixels. | Low priority. Stack the banner's buttons under the text below `sm`. |

Every fix follows the Principle at the top of [DESIGN.md](../../DESIGN.md): on phones the app should feel like a native app; desktop stays as it is.

Suggested order: 1, 2, 3, 4, 5, 6, 7, 8 (compose and sending first, since that's the app's main job). The user may change it.

## What the research showed

- **Lists on phones are stacked rows, not tables.** The title wraps and details go on a smaller line below. Seen on [GitHub issues](https://github.com/facebook/react/issues) (`r1-github-issues.png`).
- **Phones drop secondary columns and cap long lists with "View all"** instead of a box that scrolls on its own: [GitHub repo home](https://github.com/facebook/react) (`r2-github-files.png`).
- **Tasks with several fields use a full-screen dialog.** When buttons don't fit side by side they stack, with the confirm button on top: [Material 3 dialogs](https://m3.material.io/components/dialogs/guidelines). Apple says sheets are for small, focused tasks and longer flows go full screen: [HIG sheets](https://developer.apple.com/design/human-interface-guidelines/sheets). This is why defect 2 goes full screen rather than becoming a bottom sheet.
- **Short forms can become a bottom sheet** with a full-width main button. shadcn's [responsive dialog](https://ui.shadcn.com/docs/components/drawer) measured 359px wide with a 24px corner radius (`r4-shadcn-drawer-open.png`). Not needed now: the short dialogs already fit.
- **Couldn't check:** Gmail's mobile compose (needs login), Airtable and Notion row editing on phones (needs login).

## How to check your work

- **Demo mode** (no backend needed): `localStorage.setItem('mailtracker-demo','true')`, then open `/dashboard`.
- **Phone screenshots:** [shoot.mjs](shoot.mjs) drives headless Chrome at 375×812 with touch emulation. Run `node docs/mobile-handoff/shoot.mjs <outDir> docs/mobile-handoff/plan-app2.json`; [plan-app2.json](plan-app2.json) is an example plan (go to a page, run JS, type, press a key, take a screenshot). A Vite server for this project was already running on port 5179; check it's up before relying on it.
- **Check desktop too:** compare at 1280px before and after. Nothing may change there.
- After each fix the user plans to run `/break-ui` on the screen (long emails and subjects at 320px), and to test on a real phone with `npm run dev -- --host`.
