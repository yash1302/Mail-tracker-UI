# Design rules

Taste the user has corrected or approved, written down so the next session doesn't repeat the mistake. Each rule has its reason; the comment under it holds the date and the source.

## Principle

- **Below `md` (768px), the app is designed like a native phone app; from `md` up, the desktop app stays exactly as it is.** When a screen needs a phone layout, start from how native iOS and Android apps solve the same task (native mail apps for compose: Send in the top bar, other actions in an overflow menu), not from shrinking the desktop layout. The rules below are this principle applied; when none covers a case, follow the principle. For the browser-level details that make a web app feel installed (tap highlight, `100dvh`, input zoom, pull-to-refresh), use the `mobile-native` skill.
  Why: the user's direction, "design native kind of app for mobile version keep desktop version as it is."
  <!-- 2026-12-26: user, after choosing the native mail-app layout for the compose form over two other prototypes. -->

## Spacing & layout

- **When adapting UI for phones, the layout at 768px and up must not change.** Write the phone style without a prefix and move the existing desktop value behind `md:` (or `lg:` where the code already switches there): `grid-cols-3` becomes `grid-cols-1 md:grid-cols-3`. Before finishing, compare at 1280px against the original; the boxes must measure the same. The only exception is text the user approves changing (see Copy).
  Why: the desktop app is finished and is what people use; phone support must not cost it anything.
  <!-- 2026-12-26: user's hard requirement in docs/mobile-handoff/MOBILE_HANDOFF.md, restated as "Don't change desktop." Made permanent by the agent on the user's instruction to decide. -->

- **Below `md`, a chip or tag list that can grow without limit shows the first 10, then a "+N more" button that reveals the rest.** Desktop shows them all. Never let a field grow to the full length of the list.
  Why: 1,284 recipient chips made the To field about 40,000px tall and pushed Subject and Message out of reach; the rest of the form must stay reachable.
  <!-- 2026-12-26: user approved collapsing the recipient chips ("fix these also"). Scope (all chip lists) and why decided by the agent on the user's instruction to decide. Pattern: PHONE_CHIP_LIMIT in src/components/email/compose email/RecipientInput.jsx -->

- **Below `md`, a page scrolls in `MainLayout`'s `<main>` only; it never makes its own full-height scrolling box.** Content that is taller than the screen grows the page instead (`overflow-visible md:overflow-auto`, or drop the fixed height below `md`).
  Why: there is one scrolling area per screen on a native phone app, and the tab bar's scroll memory and tap-the-open-tab-to-go-to-top (`src/hooks/useTabScroll.js`) only work on `<main>`; a page with its own box opens at the top every time and ignores the tab tap.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/app-shell) -->

- **Below `md`, anything fixed to the bottom of the screen sits above the tab bar: `bottom-[calc(<offset>+3.5rem+env(safe-area-inset-bottom))] md:bottom-<offset>`.** Never add a second bottom bar, and never make the tab bar `position: fixed`. A full-screen dialog or an overlay covers the tab bar instead (it is fine for it to be hidden then).
  Why: the tab bar (`src/components/sidebar/TabBar.jsx`, 56px) is the last row of the layout, not fixed, so it can never cover a page's end; a fixed toast or popup at `bottom-5` lands on top of it and hides the tabs. The demo tour, conversion toast and toasts (`src/index.css`) already follow this.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/app-shell) -->

- **Anything that touches a screen edge clears the notch, home bar and landscape sides with `env(safe-area-inset-*)`, at every width:** a full-screen dialog gets `max-md:pad-safe`, a centred dialog `pad-safe-4` with `max-h-safe-dialog`, the app shell `pad-safe-shell`, and a card or toast fixed near an edge adds the inset to its offset (`right-[calc(1rem+env(safe-area-inset-right,0px))] md:right-[calc(1.25rem+env(safe-area-inset-right,0px))]`, reference `src/components/Demowalkthrough.jsx`). The utilities are in `src/index.css`. Always write `env(…, 0px)` or inside `calc`/`max`, so the value is exactly the old one when there is no inset.
  Why: the home-screen app uses `viewport-fit=cover`, so content reaches under the notch and home bar; a phone in landscape or an iPad is 768px or wider and gets the desktop layout, so the `md:` values need the insets too. `env()` is 0 on desktop, so desktop doesn't move. Reference: home-screen-app C and D in `docs/mobile-handoff/PHONE_PROGRESS.md`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/home-screen-app) -->

- **Below `md`, a page whose content can be taller than the screen gets its own bottom padding: `pb-5 md:pb-0` on its outer wrapper.** A header that sticks inside such a page uses `sticky -top-5 md:static`, and the fields under it get `[&_*]:scroll-mt-16 md:[&_*]:scroll-mt-0` (the scroller is `<main>`, shared by every page, so it can't carry `scroll-pt-16`). Reference: `src/pages/SendEmails.jsx` and `src/components/email/compose email/EmailFormCard.jsx`.
  Why: `<main>`'s `py-5` is lost at the bottom when content overflows `MainLayout`'s `h-full` wrapper, so the page's end touches the tab bar; and sticky counts from inside `<main>`'s padding, so `top-0` leaves a 20px gap above the header where content shows through.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/compose) -->

- **Below `md`, a small icon button gets a 44px hit area with negative margins, so its row keeps its height: `max-md:h-11 max-md:w-11 max-md:-my-1.5` (plus `-ml-2`/`-mr-2` at a row's edge).** Text toggles get `max-md:-my-3 max-md:py-3`. Desktop sizes stay as they are.
  Why: a finger needs 44px, but growing the button itself would make headers and rows taller than the design. Reference: Back, × and attachment remove in `src/components/modals/EmailDetailModal.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/email-popup) -->

- **Below `md`, a control that must keep its look at under 44px (the 36px ••• trigger) gets a larger touch area from an invisible pseudo-element instead: `relative before:absolute before:-inset-[5px] before:content-[''] md:before:hidden`.** Pass it through `Menu`'s `triggerClassName`; it adds to the trigger, never replaces its look. Small text links (a header Sign in, footer Privacy/Terms) get the same pseudo-element, sized per link (`max-md:before:-inset-x-2 max-md:before:-inset-y-3.5`). The pseudo-element is placed from inside the border, so on a bordered button add the border width to the inset (`-inset-y-[7px]` on a 32px button with a 1px border), and measure the result: it must reach 44px.
  Why: the ••• stays the same size on every screen (Dashboard, Send, Follow-ups), and growing it or adding negative margins would shift a row's text. Reference: `FollowUpPhoneRow` in `src/components/followups/FollowUpPhoneRow.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/followups) -->
  <!-- 2026-12-27: text links and the border detail added by the autopilot, not yet reviewed by the user (mobile/public-pages); reference `src/pages/LandingPage.jsx` -->

- **Below `md`, a table becomes a list of stacked rows: the table is `max-md:hidden`, a `<ul className="md:hidden">` shows one row per item, and the whole row is one button that opens the item.** A row shows the title, then the detail in up to 2 lines (`line-clamp-2 [overflow-wrap:anywhere]`); a row action (delete) is a separate 44px button at the right edge, and the row lights up (`active:bg-paper`) only when the row itself is pressed, not its action. Reference: `PhoneRow` in `src/pages/Drafts.jsx`.
  Why: native lists are stacked rows you tap anywhere on; a table's columns don't fit at 320px and tiny per-cell links are hard to hit.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/drafts) -->

- **Below `md`, a table people edit cell by cell (it can't become stacked rows) stays a table that scrolls sideways with its key column pinned: `sticky left-0 bg-paper shadow-[inset_-1px_0_0_var(--color-line)] md:static md:shadow-none` on that column's `th` and `td`.** It has no scrolling box of its own vertically (`md:max-h-* md:overflow-auto`), bleeds to the card's edges (negative side margins, no side borders), gives value columns a `min-w-32`, shows 10 rows per page instead of desktop's count, and after a page change scrolls its first row back under the header. Cell fields are 40px; row and column remove buttons and the pager get 44px.
  Why: stacked rows would hide which value belongs to which column; pinning the key column keeps each row identifiable while swiping, and 10 rows keep the column names near the last field now that the page, not the table, scrolls. Reference: `src/components/personalize/RecipientTable.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/personalization) -->

- **Below `md`, a list inside a panel or dialog that can grow without limit (row issues, recipients missing a value) shows a fixed number of items, then "Show N more" (44px) or "and N more"; it never scrolls in its own box.** Use 10 in a panel, and fewer in a centred dialog (5) so its buttons stay on screen; the dialog's buttons stack full width at 44px with the main action on top (`max-md:flex-col-reverse max-md:items-stretch`). Desktop keeps its scrolling box (`md:max-h-* md:overflow-y-auto`).
  Why: a scroll box inside a scrolling page breaks the one-scroll rule and traps the thumb, and a 1,284-item list pushed the dialog's buttons off screen. Reference: `PHONE_ISSUE_LIMIT` in `src/components/personalize/SheetUpload.jsx` and `PHONE_LISTED` in `MissingValuesDialog.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/personalization) -->

- **In a phone row, a status badge sits at the right of the title line, and a row with more than one action gets a single ••• (`Menu`) alone at the row's right end.** The line under the title (who · when · files) wraps instead of cutting: each item carries its own "·" before it, and the "·" that starts a line is clipped off, so a long address takes its own line. Reference: `PhoneRow` and `META_ITEM` in `src/components/email/scheduled email/ScheduledEmailsCard.jsx`.
  Why: a badge and a ••• on the same side left about 60px for the address at 320px, and cutting both the address and the date ("bar…@nor…") told nothing apart.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/scheduled-sent) -->

- **Below `md`, a row of filter chips stays one line and scrolls sideways to the card's edge, with both ends fading (`overflow-x-auto [scrollbar-width:none] [mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-24px),transparent)]`, padding so the end chips clear the fade).** Chips are 36px tall (`max-md:h-9`) and never wrap their label.
  Why: wrapped filters take several lines above the list on a small screen; the fade shows there is more to swipe to, as native filter chip rows do. Reference: the filter row in `src/components/email/scheduled email/ScheduledEmailsCard.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/scheduled-sent) -->

- **Below `md`, an overview page (a home or summary screen) shows each list as an inset-grouped section: the title and a 44px "See all ›" above a `rounded-xl` card, the card at its natural height with the first 3 items.** "See all" goes to the full list's own page. Reference: `src/components/dashboard/DashboardPanel.jsx` (exactly the shared `Panel` from `md` up) and `OutreachTable`'s `phoneLimit` prop.
  Why: panels that scroll inside the page break the one-scroll rule, and native summary screens (iOS inset-grouped lists) show a few items per section with a way to see the rest; 3 items keep the next section above the fold.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/dashboard) -->

- **Below `md`, a row of number tiles is one sideways strip, not a grid: `-mx-4 px-4 scroll-px-4 overflow-x-auto overscroll-x-contain [scrollbar-width:none]` with both ends faded (`mask-image`), and the tiles `snap-start` in a `snap-x snap-mandatory` list, `min-w-[132px] shrink-0` and wider when the label needs it.**
  Why: a 5-column grid can't fit 320px, and stacking 5 tiles pushes the page's main job below the fold; the strip runs to the screen edge like native carousels, `scroll-px-4` lands a snapped tile at the page margin instead of under the fade, and the cut-off tile shows there is more. Reference: `src/components/dashboard/AnalyticsCards.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/dashboard) -->

- **Below `md`, a list page with up to 4 status filters shows them as a segmented control with each count under its label (44px, `role="tablist"`), sticky at the top with the search field and an icon-only Refresh under it (`sticky -top-5 -mx-4 bg-paper`); the stats card that desktop shows above the list is `max-md:hidden`.** Phones open on the filter that needs action (Pending), not All, and keep the chosen filter while the user visits other tabs (module-level state, phones only, reset on reload). Desktop keeps its tabs and default. More than 4 filters use the chip row instead.
  Why: native mail and task apps filter a list with a segmented control that stays in reach while scrolling; the counts in the segments replace a stats card that pushed the list below the fold, and opening on what needs doing makes the page's main job one tap. Reference: `src/components/followups/FollowUpQueue.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/followups) -->

- **Below `md`, a list the server sends in pages shows one growing list with a 44px "Show N more" at its end that appends the next page; desktop keeps its page buttons.** After Save or Delete, phones change or drop that row in place instead of refetching; only a new item refetches from the first page. The search and the number of pages loaded live in module-level state for the session (phones only, reset on reload), and coming back reloads pages 1..n from the server, so the tab bar's scroll memory lands on the same row and the rows are never stale.
  Why: page buttons are a website pattern and send the thumb back to the top; native lists keep growing and keep your place when you open an item, edit it, or visit another tab. Reference: `phoneMemory` and `PAGE_SIZE` in `src/pages/Contacts.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/contacts) -->

## Typography

- **Never shorten an email address or a file name with plain `truncate`.** Emails cut the part before the @ and keep the `@domain` visible (the `EmailText` pattern in `src/components/email/compose email/RecipientInput.jsx`). File names keep the extension with `src/components/common/FileName.jsx`.
  Why: cutting at the end hides the domain (or the extension), which is the part that tells two items apart, and hover tooltips don't exist on touch screens.
  <!-- 2026-12-26: user approved "cutting in the middle so the domain stays visible, the same way attachment names already work" -->

- **A missing name shows a person icon, never "?" or an empty space (`Avatar`'s `fallback` prop).** A person's own name in a phone header or account panel wraps to 2 lines instead of being cut; an email used as a name goes through `src/components/common/EmailText.jsx` (where the `EmailText` pattern now lives).
  Why: "?" reads like an error, and on touch there is no tooltip to read a cut name.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/app-shell) -->

- **Below `md`, a title in a list a person picks from wraps to 2 lines (`line-clamp-2 [overflow-wrap:anywhere] md:block md:truncate md:[overflow-wrap:normal]`) instead of being cut at the end.** Desktop keeps `truncate`.
  Why: touch has no hover tooltip, so a cut title can't be read in full, and two drafts that start the same look identical. Reference: draft titles in `src/components/email/compose email/DraftPicker.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/compose) -->

- **Below `md`, text people wrote (message bodies, subjects, names in a header) wraps with `max-md:[overflow-wrap:anywhere]`, and a name or subject in a header may take 2 lines (`max-md:line-clamp-2 max-md:whitespace-normal`).**
  Why: one long URL or unbroken word otherwise makes the whole screen scroll sideways, and touch has no tooltip to read a cut title. Reference: `src/components/modals/EmailDetailModal.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/email-popup) -->

- **Below `md`, a large display heading (a page hero or section title over 24px) shrinks only when its longest word would not fit: `max-sm:text-[min(44px,calc((100vw-48px)/5.6))]` (its size, the page's side padding, and about 5.5 for its widest word), so it is unchanged at 320px and up and never spills at page zoom 200%.** A page of fixed copy also gets `max-md:[overflow-wrap:anywhere]` on its root, so a long address or unbroken word breaks as a last resort instead of making the page scroll sideways.
  Why: at 200% zoom the hero heading ran off the screen ("applicati…"), and an email address in the legal text widened the whole page. Reference: `src/pages/LandingPage.jsx`, `src/pages/PrivacyPolicyPage.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/public-pages) -->

- **Below `md`, file names in a narrow list where several can start the same (`case_study_01…`, `case_study_02…`) wrap in full with `FileName`'s `wrapOnPhone` prop instead of the middle cut.** Desktop keeps the middle cut.
  Why: at 320px the middle cut leaves too few characters to show the part that differs, and touch has no tooltip; wrapping hides nothing and keeps the extension. Reference: `src/components/drafts/AttachmentList.jsx` and `AttachmentZone.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/drafts) -->

- **Below `md`, in a narrow column or list where many addresses can share one domain (recipient lists, uploaded sheets), the address takes two lines: the part before the @, then the `@domain` in gray, each cut at its end (`src/components/personalize/SplitEmail.jsx`).** Elsewhere keep the one-line `EmailText` middle cut.
  Why: with 1,284 rows on one long domain, the middle cut left "mem…@northwind-…" on every row, identical; on its own line the part before the @ tells rows apart and the domain stays visible. Reference: the pinned Email column in `RecipientTable.jsx`, `SheetUpload.jsx` and `MissingValuesDialog.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/personalization) -->

- **Below `md`, where an address is the thing the user is checking (which Gmail account is connected, the account a confirm will disconnect), it is shown in full and wraps (`[overflow-wrap:anywhere]`) instead of the `EmailText` middle cut.** Every address shown on its own gets `dir="ltr"`, so an address with Arabic or Hebrew letters keeps its `@domain` on the right. Lists of many addresses keep `EmailText` or `SplitEmail`.
  Why: a 68-character address kept only "bar…" of its name, which is exactly the part the user needed to read; there is one such address per screen, so wrapping costs a line or two, not a list's height. Reference: `AccountEmail` in `src/components/settings/PhoneSettings.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/settings) -->

## Interaction

- **Below `md`, a long form or full-screen dialog keeps its main action in a header that sticks to the top, on the right, with a text label that includes the count when there is one ("Send to 12").** Its other actions (drafts, scheduling, AI) go in a ••• menu (`src/components/common/Menu.jsx`), and the bottom action footer is hidden below `md` (`hidden md:flex`). Never show the main action twice. The header is `sticky top-0 md:static` and the scroll container gets `scroll-pt-16 md:scroll-pt-0`, so desktop is unchanged and a focused field never sits under the header. Reference: the compose form, `src/components/email/compose email/EmailFormCard.jsx`.
  Why: it is how native mail apps lay out compose (Gmail's open-source Android compose shows only Send in its top bar), which is the user's direction for the phone version (see Principle); the count stays in the label because a bare "Send" to 1,284 people is risky.
  <!-- 2026-12-26: user asked for "send button at top right by keeping UI same" instead of the agent's recommended sticky bottom footer, then chose "keep Native" over a duplicate icon-only Send ("Added") and a labelled Send without the count ("Moved"). Scope and count decided by the agent on the user's instruction to decide. -->

- **On phones, a button may go icon-only only when its icon can't be mistaken for another action.** A clock for Schedule is fine. A cancel or close action next to the main button keeps a short text label ("Cancel"), never a bare ×. A lightning bolt (`FiZap`) for AI or a file icon (`FiFileText`) for drafts is ambiguous, so it never stands alone: on phones those actions go in the ••• menu with their full labels (see the header rule above). Icon-only buttons always keep an `aria-label` that matches the desktop label.
  Why: a bare × next to Send reads like "discard email".
  <!-- 2026-12-26: user approved showing "Cancel" on phones instead of a bare × in the compose footer. aria-label rule from docs/mobile-handoff/MOBILE_HANDOFF.md. FiZap/FiFileText examples decided by the agent on the user's instruction to decide; updated the same day to point to the ••• menu once the native header rule was added. -->

- **Below `md`, a dialog for a long task (reading, writing, editing) fills the screen, has one exit in its header, and the phone's Back closes it.** The overlay is `md:p-4`; the dialog is `h-dvh` with `md:h-auto md:max-h-[90vh] md:rounded-lg md:border`; a footer Close or Cancel that repeats the header's × is `hidden md:flex`; its scrolling body is `overscroll-contain`. Call `useBackClose(depth, onBack)` (`src/hooks/useBackClose.js`) with how many levels are open (dialog, form inside it, confirm), so Back closes one level at a time. Short choices are bottom sheets instead. Reference: `src/components/modals/EmailDetailModal.jsx`. Dialogs built on `src/components/common/Modal.jsx` get all of this layout with its `fullScreen` prop (reference `src/components/drafts/DraftModal.jsx`).
  Why: native apps open long tasks full screen and the Back button or swipe closes them; a centred box with a page behind it reads like a website, and without the history entries Back leaves the whole page while the dialog is open.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/email-popup) -->
- **Below `md`, every full-screen dialog's top bar is 56px (`h-14`), the same as the app's top bar (a header that also shows who the thread is with, as in the email popup, may grow to fit), with its one exit (×, Back or "Cancel") at the left and the main action at the right.** When desktop keeps the × on the right, move it on phones only (`max-md:order-first max-md:-ml-2`).
  Why: the email popup had its × on the right while drafts, contacts and scheduled edit had it on the left, and the bars were 56, 61 or 89px; a user switching between them looked for the exit in a different place each time.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (end pass) -->

- **Below `md`, a control that desktop shows only on hover (remove, download) is always visible, with a 44px hit area: `md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100`.**
  Why: touch has no hover, so a hover-only button is invisible and can't be found. Reference: `src/components/drafts/AttachmentZone.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/drafts) -->

- **Below `md`, an action that loses work asks first with `ConfirmDialog`: deleting an item ("Delete draft?"), and leaving a form with typed or changed text ("Discard this draft?" / "Discard changes?", buttons Keep editing / Discard).** The phone's Back closes the question (`useBackClose`). A form with nothing typed closes at once. Desktop keeps its one-click behaviour. Disconnecting an account and Log out / Exit demo ask first too, naming the account in full.
  Why: on phones the delete icon sits at the row edge where the thumb scrolls, and Back or × is easy to hit by accident; there is no undo. Reference: `src/pages/Drafts.jsx` and `src/components/drafts/DraftModal.jsx`; for account actions `src/pages/Settings.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/drafts); account sentence added by the autopilot (mobile/settings) -->

- **Below `md`, a settings or account page is one inset-grouped list: a small title over a `rounded-xl` card, and each action is a full-width 48px row with an icon and a text label (`active:bg-paper`), not a button floating in the card.** Red text is only for actions that remove something (Disconnect, Log out, Exit demo); a fix-it action (Reconnect, Install, Try again) is ink text with the accent on its icon. When there can be several of the same thing (accounts), each gets its own card and the title turns plural.
  Why: it is iOS and Android Settings' own pattern and makes the fix one tap under the thing it fixes; the accent and the destructive red were nearly the same colour two rows apart, so a red Reconnect read as dangerous, and one card for two accounts read as one. Reference: `Section` and `ActionRow` in `src/components/settings/PhoneSettings.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/settings) -->

- **A phone row is a button only when tapping it does something: it opens the item, or, when the row has detail cut to 2 lines (an error) and nothing to open, it unfolds that detail (`aria-expanded`).** A row with neither is plain text with no pressed state.
  Why: a row that lights up and then does nothing feels broken, and touch has no tooltip to read a cut error. Reference: `PhoneRow` in `src/components/email/scheduled email/ScheduledEmailsCard.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/scheduled-sent) -->

- **In demo mode, an action that would change real data (save, cancel, delete, send) shows an info toast instead of calling the backend, worded like the rest of the app: "Demo mode — scheduled emails can't be changed."** This applies at every width.
  Why: the demo has no real account behind it, and a silent failure or an error toast looks like a bug. Reference: Save in `EditScheduledEmailModal` and Cancel email in `src/components/email/scheduled email/ScheduledEmailsCard.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/scheduled-sent) -->

- **Below `md`, a loading state has the shape of the phone layout: skeleton rows like the phone rows, skeleton blocks in number tiles; never the desktop skeleton and never a 0 that looks like a real value.** Desktop keeps its loading state. While loading, and when loading fails, phones never show the empty state ("No Gmail account connected" with Connect): a failed load says what couldn't load and offers a Try again row.
  Why: a desktop skeleton with button pills, or a tile showing 0 before the number arrives, jumps when the data lands and briefly tells the user something false; an empty state during a load or after an error tells a connected user to connect again. Reference: `FollowupQueue` and `AnalyticsCards` (`kpiLoading` in `src/pages/Dashboard.jsx`); `accountsStatus` and `AccountSkeleton` in `src/components/settings/PhoneSettings.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/dashboard); empty/error sentence added by the autopilot (mobile/settings) -->

- **A search field that filters as you type is 44px on phones and turns off the keyboard's helpers: `enterKeyHint="search" autoCapitalize="none" autoCorrect="off" spellCheck={false}`, and Enter only closes the keyboard (`e.currentTarget.blur()`).** On phones, a `type="search"` field hides the browser's own small × and shows an app-styled 44px "Clear search" button (`aria-label`) that clears the text and keeps the keyboard open.
  Why: names, companies and addresses get capitalised or "corrected" into words that match nothing, and the keyboard's Search key should reveal the results it is covering; the browser's × is tiny, blue on some phones, and looks like a website. Reference: the phone search in `src/components/followups/FollowUpQueue.jsx`; the Clear search button in `src/pages/Contacts.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/followups); Clear search sentence added by the autopilot (mobile/contacts) -->

- **Below `md`, an item people both read and edit (a contact) opens full screen as a read card first: back on the left, Edit on the right, every value shown in full, Delete at the foot with its confirm.** Edit swaps the card for the form in the same dialog (Cancel / title / Save header, 150ms cross-fade); Save or Cancel return to the card, not the list. The dialog is the screen's only `useBackClose` owner and counts its levels (card, form, question). Desktop opens straight into its edit dialog.
  Why: native Contacts on both platforms go row → card → Edit; opening straight into a form makes reading a value risky (one stray tap changes it) and hides long values inside one-line fields. Two `useBackClose` owners on one screen pop each other's history entries. Reference: `openInView` in `src/components/contacts/ContactModal.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/contacts) -->

- **Fields that describe someone else (a contact's name, company, email, custom values) get `autoComplete="off"` at every width; on phones, names and company get `autoCapitalize="words"`, and emails and variable names get `autoCapitalize="none"` with no autocorrect or spellcheck.**
  Why: the browser's autofill offered the user's own name and address for someone else's contact, and the keyboard "corrected" `{{variable}}` keys and addresses into words. `autoComplete="off"` changes no pixels on desktop. Reference: `src/components/contacts/ContactModal.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/contacts) -->

- **Below `md`, a floating hint card (a tour step, a promo like "Liking what you see?", a nudge) is a full-width `rounded-xl` card above the tab bar with 44px buttons, and only one shows at a time.** It hides (is not dismissed) while a popup is open and comes back where it was when the popup closes (`paused` prop); a second card waits until the first closes; it counts as seen only once it was actually on screen; the phone's Back does not close it, since it is a hint, not something opened. A tour on phones scrolls the highlighted section into view instead of pointing at it, shows "01 / 03" instead of progress dots, skips steps whose section isn't on the page, and keeps its step while the user visits other tabs (module-level, reset on reload). In landscape the card sits at the right (about 360px wide), 8px above the tab bar and below the top bar, instead of covering the screen. On a page without the tab bar (landing), the card leaves a phone-only spacer as tall as itself at the page end, so the footer links can be scrolled clear of it; it is never taller than the screen (`max-h` with scrolling inside, × always visible), and in landscape it is one row (text, button, ×).
  Why: on a 375px screen two stacked cards, or a card over a popup's footer, hide the very buttons the user needs; a hint marked seen while hidden is lost for the session. Reference: `paused` in `src/components/Demowalkthrough.jsx` and `src/components/Democonversiontoast.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/demo-tour) -->
  <!-- 2026-12-27: spacer, max height and one-row landscape added by the autopilot, not yet reviewed by the user (mobile/public-pages); reference `src/components/Exitintentnudge.jsx` -->

- **Below `md`, while a card is fixed to the bottom of the screen, toasts sit 8px above it instead of over its buttons: give the card `data-demo-card` and call `useToastLift(ref, key)` (`src/hooks/useToastLift.js`).** The lift is capped so a toast never goes under the top bar.
  Why: a ~5s toast covered the card's Sign up button; native snackbars sit above a bottom sheet for the same reason. Reference: the `--toast-lift` rule in `src/index.css`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/demo-tour) -->

- **A form works from the keyboard: each field has a `name` and the right `autoComplete` (`username` + `current-password` on sign-in), `enterKeyHint="next"` moves Return to the next field and the last field says `"go"` (or `"send"`).** Submitting with a required field empty focuses that field and turns only it red (`aria-invalid`, `aria-describedby` pointing at the message, `border-bad!`, since `border-line` otherwise wins); the message clears as soon as the user types. Below `md`, the last field gets `max-md:scroll-mb-24` so the main button rides above the keyboard, and an error from the server shows inline above the main button (`role="alert"`, wrapping with `[overflow-wrap:anywhere]`, scrolled into view) instead of a toast; desktop keeps its toast.
  Why: a bottom toast sits under the phone keyboard and over the main button, so a failed sign-in looked like nothing happened; an empty submit that reds every field, or leaves the cursor elsewhere, makes the user hunt for what's wrong. Reference: `src/pages/Login.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/login-signup) -->

- **A Back button in a phone app bar goes back only when the app has history to go back to (`window.history.state?.idx > 0 ? -1 : "/"`), otherwise to the app's home.** A button that hands off to another site (Continue with Google) disables on tap and shows a spinner until the page leaves, and re-enables on `pageshow` when `event.persisted`, so the browser's Back doesn't return to a dead button.
  Why: someone who opened `/login` from a link would otherwise leave the site with Back, and a slow Google redirect invited a second tap and a double redirect. Reference: `goBack` in `src/pages/Login.jsx`, the Google button in `src/pages/Signup.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/login-signup) -->

- **Behaviour only an installed app needs (a page replacing itself in history, unknown paths going home, no pull-to-refresh) applies only when `isAppLike()` is true (`src/utils/appLike.js`: below 768px or `display-mode: standalone`); in CSS use the same query, `@media (max-width: 767.98px), (display-mode: standalone)`.** Desktop browser tabs keep the old behaviour.
  Why: the home-screen app has no address bar or reload button, so dead ends and accidental reloads matter there, but the same change in a desktop tab breaks what desktop users rely on (the root `overscroll-behavior` also turned off touchpad swipe back/forward). A width check alone misses the app on a tablet or a phone in landscape. Reference: `src/routes.jsx`, `src/utils/OAuthSuccess.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/home-screen-app) -->

- **Phones offer the same actions and the same copy as desktop; a phone layout rearranges them but never adds a method, entry point or statement desktop lacks (a Google button on login, an "Explore the demo" link, a legal line).** Ideas like these go under "Needs you" for the user to decide at every width.
  Why: the phone version is the desktop app made native, not a different product; a sign-in method or a legal statement that exists only on phones is a product decision, not a layout one. Reference: login-signup B in `docs/mobile-handoff/PHONE_PROGRESS.md`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/login-signup) -->

## Copy

- **Placeholders must fit without being cut off at 320px with the 16px touch font.** In a full-width field inside a card that means about 24 characters or fewer. Shorten the wording instead of letting it be cut; changing the placeholder text on desktop too is acceptable.
  Why: a placeholder cut mid-word ("…for the frontend engin") looks broken.
  <!-- 2026-12-26: user approved shortening the compose subject placeholder to "e.g. Frontend engineer" knowing desktop text changes. Why decided by the agent on the user's instruction to decide. -->

- **Instructions say "Tap" on phones and "Click" from `md` up: `<span className="md:hidden">Tap</span><span className="hidden md:inline">Click</span>`.**
  Why: "Click" on a touch screen reads like a website, not a native app, and desktop copy must not change. Reference: the address hint in `src/components/email/compose email/RecipientInput.jsx` and `AttachmentUpload.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/compose) -->

- **Missing data shows words, never a blank: a name falls back to the email, then to "Unknown recipient" (with the person icon); an empty subject shows "(no subject)"; an action that can't work without the missing field (Write follow-up without an address) is hidden.** Never repeat the same value twice (an address as title and again below it). A value that is only spaces counts as missing (`?.trim()`), but `0` is a real value and shows "0"; `null` or a number from the backend is turned into text before a form edits it.
  Why: blank titles and dead buttons look broken. This applies at every width because it only changes what broken data shows; normal data looks the same on desktop. A spaces-only name from a sheet showed a blank row title, a 0 showed "Empty", and a `null` value crashed Save's `trim()`. Reference: `src/components/modals/EmailDetailModal.jsx`; `contactName` and `toRows` in `src/components/contacts/ContactModal.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/email-popup); spaces/0/null sentence added by the autopilot (mobile/contacts) -->

- **Numbers from the backend are formatted before they are shown: rates with at most 1 decimal (`Intl.NumberFormat`, `maximumFractionDigits: 1`), "—" when the value is missing or not a number, counts with thousands separators (`formatCount`).** A count beside a section title is hidden on phones when it counts items the phone doesn't show. This applies at every width.
  Why: an unrounded average ("9.999999999999998% reply rate") stretched a tile across the screen and a missing one showed "null%"; whole-number values look the same as before. Reference: `rate` in `src/components/dashboard/AnalyticsCards.jsx`.
  <!-- 2026-12-27: chosen by the autopilot, not yet reviewed by the user (mobile/dashboard) -->
