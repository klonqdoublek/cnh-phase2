# CNH Phase 2 hand-off

For the dev team building CNH Phase 2 from this prototype. This page says what to build and links each part to its Figma. It describes what `main` runs on 4 Dec 2026 (design freeze).

## Overview

The **Customer Notification Hub (CNH)** is Bangkok Bank's back-office console for notifications sent to customers by push, email and SMS. It is a web console at 1920 × 1080, built on the **webds** design system.

Phase 1 (Notification management) moved notification templates into the console. Phase 2 adds two features on top of it:

1. **Import templates:** bring templates into the Notification management list from a `.jsonl` file. The file is processed on a server, and each import's status and result have their own page.
2. **Broadcast message** (the menu reads **Broadcasting**): send one message to many customers from an uploaded recipient file, now or at a scheduled time, with quiet hours.

### Figma

| Feature | File | Where to look |
|---|---|---|
| Import | [CNH Phase 2 Import Template](https://www.figma.com/design/Yd9yyAx8ko3q2Atg0kfxe2/) | Page *Flow Ver.2 [4 Dec 2026]*, section [375:24152](https://www.figma.com/design/Yd9yyAx8ko3q2Atg0kfxe2/?node-id=375-24152) (task flow, every screen); page *Screen Ver.2 [4 Dec 2026]* (master screens) |
| Broadcast | [CNH Phase 2 Broadcast Message](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/) | Page *Flow [4 Dec 2026]* (task flow); page *Screen [4 Dec 2026] + prompt [4 Dec 2026]* (master screens and local components, final copy) |

When the prototype and Figma disagree on copy, the Broadcast master screens carry the writer's final pass (4 Dec 2026). The exceptions are listed under [Open questions](#open-questions).

### Run it

```bash
npm install
npm run dev     # http://localhost:5175
npm run build   # typecheck + production build
```

- **Fonts:** install **BBL Sans Office** on the machine that opens the prototype. The type tokens list it first. The BBL Sans web fonts that `src/styles/bbl-fonts.css` loads return 404, so without the installed font every screen falls back to `sans-serif`.
- **States:** every screen state has its own hash route (tables below). There is no demo panel; open a state by typing its route.

## Shared by both features

### Shell

- `src/shell/AppShell.tsx`: webds `product-shell` with the sidebar (*Notification management*, *Broadcasting*), the profile row and the log-out dialog.
- **Import has no sidebar item.** It lives under Notification management: the **Import** button opens a menu (*Import file*, *View import status*).
- Login: `#/login`, webds `sign-in-split`.

### Status lifecycle

Both features run a server job and show its status with the same badge component (`src/pages/broadcast/list/BroadcastStatus.tsx`).

| Status (Broadcast / Import) | Meaning | Badge |
|---|---|---|
| Draft (Broadcast only) | Saved with Save as draft. Nothing is processed. | Caution (yellow) |
| Queued / Queue | The job is in the queue, waiting to start. | Disabled (grey) |
| Processing | The job reads the file, validates it and processes row by row. Counts so far show in the drawer and refresh when it is opened again. | Accent (blue) |
| Published | The job has finished and the report is generated. **Not every row was necessarily sent or imported:** the counts still show successes and failures. | Positive (green) |
| Error | Validation failed, or an error stopped the job. The stored Broadcast value is `FAILED`. | Negative (red) |
| Cancelled (Broadcast only) | A Draft or Queued broadcast was cancelled. Read only. | Disabled (grey) |

- Import reads **Queue**; Broadcast reads **Queued**.
- **Download report** is offered on **Published** only, and only once the report is generated (the system starts generating it when the status turns Published).

### Shared list and drawer parts

The Import Template page reuses Broadcast's list and drawer parts. Build them once:

- `src/pages/broadcast/list/`: `ListTable`, `ListFooter` (pagination), `BroadcastStatus`, `drawer-parts`, `ReportDownload`.
- `src/pages/notifications/`: `FilterSelect`, `ListSearch` (Broadcast list and Import Template page).

Shared behaviour:

- **List pages:** 50 rows per page.
- **Loading and load fail:** as CNH Phase 1. A load fail reads *Unable to get information* with **Try again**.
- **Detail drawer:**
  - 720 wide, from the right, no scrim.
  - The header shows *Created by*, *Updated by* and a time.
  - The collapse icon, Escape or a click outside closes it.
- **Download:**
  - Asks first: *Download the … report?* with **Cancel** / **Download**.
  - Saves a CSV, then the toast *Download Success* / *\<file\> is saved*.
  - **Download fails:** the modal *Unable to download* / *Please try again* with **Close** (back to where the user was) and **Try again**.

### File upload

- **Both features use the Core Website Design Library *File Upload*:** `src/components/upload/CoreFileUpload.tsx`. webds does not ship it, so it is hand-built from tokens (Figma set key `65a09f4aea85f32940fb928d61eaa293de148ee4`).
- **One file per upload.** Files come from the system file chooser only: **no drag and drop**.

### Design system rules

- webds components and patterns are installed under `src/components/bbl/` and `src/components/patterns/`. Do not edit them.
- Every value is a token; no literal hex.
- No dark mode.
- Layout of Create / Edit broadcast: see [layout-grid.md](layout-grid.md).

## Feature 1: Import templates

### Flow

1. On Notification management, **Import** opens a menu: **Import file** or **View import status**.
2. **Import file** opens the *Import templates* dialog.
3. The user picks one `.jsonl` file and presses **Import**. The checks run at that point, not on pick.
4. A file that passes is sent to the server. The dialog closes and a toast reads **Import in progress** / *Check its status in View import status.* (3 s). The user stays on the list.
5. The server processes the file (about 10 minutes in production). Imported templates land on Notification management as **Drafts**, newest first.
6. **View import status** lists every import, with its status, counts and report.

### Import dialog

| Check (in order, on Import) | What shows | Route |
|---|---|---|
| No file | The upload turns Error (*Select a .jsonl file to import*) and an Inline Message under it reads *Please select a .jsonl file to import* | `#/list/import/no-file` |
| Not `.jsonl` | The chooser offers `.jsonl` only. A file of another type is not taken; the upload reads as with no file | `#/list/import/wrong-type` |
| Over 10 MB | The file stays in its slot, in Error, reading *Max file size: 10 MB* | `#/list/import/too-large` |
| Uploading | A spinner covers the whole dialog (no text) | `#/list/import/uploading` |
| Some record imported before | After the spinner, alone on the list: *Replace imported templates?* / *Some templates in \<file\> were imported before.*, **Cancel** (back to the dialog with the file) / **Replace** | `#/list/import/duplicate` |
| Upload fails | Modal *Unable to import templates* / *Please try again*, **Close** (back to the dialog with the file) / **Try again** | `#/list/import/failure` |

- Other dialog states: `#/list/import` (initial), `#/list/import/selected` (file picked), `#/list/import-menu` (the Import menu open).
- **Picked-file slot:** file name, metadata *JSONL*, trash mark. No preview.
- **Blocking:** a file in error blocks Import until it is removed. Pressing Import reads *Remove the file and choose another to continue*.
- **The imported-before check:** the backend does it per record. The prototype stands in: a template name matching one imported before, trimmed and case-insensitive. The seed is `statements.jsonl`.
- **No template field is checked in the dialog.** Row errors are found by the server job and listed in the report.
- **File format:**
  - One template per line: `recordType: "TEMPLATE"`, `templateName`, `description`, `serviceCodes`, `channels` (PUSH, EMAIL, SMS), `templateLanguages`.
  - It is the same format the Notification management list downloads.
- After submit, on Notification management: `#/list/import/processing` (toast), `#/list/import/process-failed` (server failure, PROPOSAL), `#/list/import/success` (job done, drafts on the list).

Code: `src/pages/notifications/ImportDialog.tsx`, copy in `src/data/import-spec.ts` (`IMPORT_COPY`).

**Figma:** [375:24152](https://www.figma.com/design/Yd9yyAx8ko3q2Atg0kfxe2/?node-id=375-24152). For the no-file state see [376:42506](https://www.figma.com/design/Yd9yyAx8ko3q2Atg0kfxe2/?node-id=376-42506); for the wrong-type state see [680:210480](https://www.figma.com/design/Yd9yyAx8ko3q2Atg0kfxe2/?node-id=680-210480).

### View import status page

- **Entry:** the Import menu's *View import status*. A breadcrumb reads *Notification management › View import status*. The sidebar keeps Notification management selected.
- **List:**
  - Columns: **Import file name**, **Import status**, **Created by**, **Created datetime**, **Updated datetime** (`–` while Queue). Newest first.
  - Search by import file name; filter by Import status.
- **Empty:** *No files imported yet* / *Import a template file to see its result here*.
- **Import on this page (PROPOSAL):** a primary **Import** in the header and in the empty state opens the same dialog. The file shows as a Queue row on top.
- **Loading:**
  - Opening the page shows Landing loading.
  - Changing a filter shows Filter loading.
  - Opening a row shows the drawer with a spinner first.

| State | Route |
|---|---|
| List | `#/import-template` |
| Loading / error / empty | `#/import-template/loading`, `/error`, `/empty` |
| Filter loading | `#/import-template/filter-loading` |
| Import dialog opened from this page | `#/import-template/import` |
| Drawer (seeded ids `IMP-0005` … `IMP-0012`) | `#/import-template/view/<id>` |
| Drawer loading | `#/import-template/view/<id>/loading` |
| Download confirm / fail | `#/import-template/view/<id>/download`, `…/download/fail` |

### Import drawer

- **Header:** file name, Import status, *Created by*, *Updated by*, *Updated at*.
- **Import result:** Templates in file, Imported, Failed. These show in every status; Queue reads the file's count, 0, 0.
- **Import details:** Import file name, Created datetime, Updated datetime.
- **Error:** a red note: *A system error stopped the import. Import the file again from Notification management.* There is no retry; the user imports the file again.
- **Footer, Published only:**
  - While the report is being generated, the footer is empty.
  - Once it is ready, **Download report**.
  - An import where nothing failed still offers it, and its file holds the header row only.
- **Report:** the failed rows only. CSV columns `LineNumber`, `CNHTransactionID`, `Status`, `AttemptCount`, `LastError`.

Code: `src/pages/import-template/`, `src/data/import-history.ts`.

**Figma:** sections *2. View import status*, *3. View import (drawer)*, *4. Download report* and *Import from View import status* inside [375:24152](https://www.figma.com/design/Yd9yyAx8ko3q2Atg0kfxe2/?node-id=375-24152). Report-generating drawer: [375:25410](https://www.figma.com/design/Yd9yyAx8ko3q2Atg0kfxe2/?node-id=375-25410). Nothing-failed drawer: [375:25550](https://www.figma.com/design/Yd9yyAx8ko3q2Atg0kfxe2/?node-id=375-25550).

## Feature 2: Broadcast message

### List

- **Route:** `#/broadcast`, titled **Broadcasting**, with a **Create broadcast** button.
- **Columns:** **Broadcast name**, **Service code**, **Channel**, **Broadcast time**, **Status**.
- **Search and filters:** search by broadcast name or description; filters for Service code, Channel and Status; **Clear**.
- **Row marks:**
  - A Published row whose report is ready shows a download mark beside its status. It goes through the same confirm as the drawer.
  - A Draft whose last update did not finish shows a Caution mark beside its badge. See [Edit and Retry](#edit-and-retry).
- Clicking a row opens the detail drawer.

| State | Route |
|---|---|
| List / loading / error / empty | `#/broadcast`, `/loading`, `/error`, `/empty` |
| After Submit / Save as draft / Cancel (toast) | `#/broadcast/submitted`, `/draft-saved`, `/cancelled` |
| Row download confirm / fail / done | `#/broadcast/download`, `/download/fail`, `#/broadcast/download-success`, `/download-failed` |

**Figma:** list main [308:1003](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=308-1003).

### Detail drawer

- **Header:** name, status, *Created by*, *Updated by*, *Last updated*.
- **Delivery results** (Processing, Published, Error):
  - Rows: Total recipients, Successful, Failed, Not sent (only when there is any), Pending.
  - Processing shows progress so far.
  - Error adds a red note: *An error has occurred*. Recipients still waiting when it stopped count as Not sent.
- **Broadcast information**, in Create's order:
  - Description, Service code, Recipient identification type, Uploaded recipient information, Column name, Broadcast time.
  - Quiet time: one period per line, for example *Monday–Friday, 18:00–08:00*, then *(GMT+7, Bangkok time)* once.
- **One section per channel:** Push (title, content, deep link), Email (subject, content, sender name, sender email address), SMS (content).
- **Footer by status:**

  | Status | Footer |
  |---|---|
  | Draft | **Cancel broadcast** (left), **Edit** (right) |
  | Queued | **Cancel broadcast** only. A Queued broadcast cannot be edited. |
  | Published | **Download report** once the report is ready. Until then it is disabled beside *The report is being generated. Download report is available once it is ready.* |
  | Processing, Error, Cancelled | Nothing |

- **Cancel:**
  - Asks *Cancel this broadcast?*: **Keep broadcast** / **Cancel broadcast**.
  - Then the list shows *Broadcast cancelled* and the row turns Cancelled.
  - If the status cannot be updated: *Unable to cancel the broadcast* with **Close** / **Try again**.
- **Delivery report:** `{id}-delivery-report.csv`, one row per recipient: ID, Channel, Result (Success, Failed, Not sent, Waiting to send), Reason.

| State | Route |
|---|---|
| Drawer (seeded `BC-0001` … `BC-0012`) | `#/broadcast/view/<id>` |
| Cancel confirm / fail | `#/broadcast/view/<id>/cancel`, `…/cancel-fail` |
| Report download confirm / fail | `#/broadcast/view/<id>/download`, `…/download/fail` |

- **Useful fixtures:**
  - `BC-0003`: Published, report still generating.
  - `BC-0004`: Processing, inside a quiet period.
  - `BC-0009`: Error.
  - `BC-0012`: Draft with an update not completed.

**Figma:** View detail local component [353:100984](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=353-100984) (one variant per status); flow section [350:73548](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=350-73548).

### Create and Edit

- **One page, four steps, and a sticky footer:** **Save as draft** and **Submit**.
- **Submit** goes ahead at once; there is no confirm dialog.
- **Header:** **Create** for a new broadcast, **Edit broadcast** for an existing one.

**Step 1: Enter general information about the broadcast** (card *General information*)

- Broadcast name\*: max 100, placeholder *Enter broadcast name*.
- Description: Text Area, max 250, line breaks allowed, placeholder *Enter description (optional)*.

**Step 2: Provide recipient information** (card *Recipient information*)

- **Service code\*:** a dropdown. One value today: `BROADCASTNOTI`.
- **Recipient identification type\*:**

  | Type | Line under it | Column holds | Channels |
  |---|---|---|---|
  | **CIS ID** (default) | *For push notification, email and SMS broadcast* | CIS IDs | Any of Push, Email, SMS |
  | **Email** | *For email broadcast only* | Email addresses | Email only |
  | **Mobile number** | *For SMS broadcast only* | Mobile numbers | SMS only |

- **Uploading recipient information\*:**
  - Upload *Upload file* / *Supported file type: .CSV and .XLSX* / *Max file size: 10 MB*.
  - `.csv` or `.xlsx`, at most 10 MB, with no row or column limit.
  - **Only the type and size are checked on pick.** The whole file is read on Submit.
- **After upload:**
  - The file row (name, size, trash).
  - *File preview (first 5 rows)*: the rows do not scroll; the columns scroll sideways.
  - There is no row or column count.
- **Recipient identification column name\*:**
  - The user picks the column; the system does not pick it.
  - Before a file is uploaded, the hint reads *Upload the file first*. After upload, *Data in the column must match your selected recipient identification type (CIS ID, email, or mobile number)*.
  - Changing the type empties the column.

**Step 3: Enter broadcast content**

- **One card per channel:** Push notification, Email, SMS.
  - With CIS ID, each card has an on/off switch in its title row. A card that is off keeps what was typed, is disabled, and is not checked.
  - With Email or Mobile number, only that channel's card shows, always on, with no switch.
- **Fields:**

  | Card | Field | Required | Max |
  |---|---|---|---|
  | Push notification | Push title | Yes | 255 |
  | Push notification | Push content | Yes | 2048 |
  | Push notification | Deep link | No | 2048 |
  | Email | Email subject | Yes | 255 |
  | Email | Email content | Yes | 2048 |
  | Email | Sender name | Yes | 255 |
  | Email | Sender email address | Yes, must be an email | 255 |
  | SMS | SMS content | Yes | 800 |

- **One language per broadcast** (Thai or English), so there is no language select.
- **Any character is allowed.** Only the length is checked. Deep link has no format check.
- **Dynamic fields:**
  - In Push title, Push content, Email subject, Email content and SMS content.
  - Either the **`{ }`** button in the box's toolbar or typing **`$`** opens the file's columns (with a search). The pick goes in as **`${COLUMN}`**, a chip the caret steps over and Backspace erases whole.
  - Before a file is uploaded, the button is disabled and `$` opens nothing.
  - Deep link and the sender fields take no dynamic field.
- **Preview:**
  - Each card shows the message as the customer gets it, on its right half: a push banner, an inbox mail, an SMS bubble.
  - `${COLUMN}` values are filled from the file's first data row. An empty part shows its field label in grey.

**Step 4: Set broadcast time**

- **Card *Broadcast options*:**
  - **Broadcast now** (*Start broadcasting immediately*), or **Schedule for later** (*Start broadcasting on the scheduled date and time*) with **Broadcast time\***.
  - Broadcast time uses 5-minute steps and must be later than now. Placeholder *Select broadcast date and time*.
- **Outlook line under the options:**
  - *Broadcasting starts immediately*
  - *Broadcasting will start at \<date, time\>*
  - *Broadcasting will start after quiet time at \<date, time\>*: the start falls in a quiet period.
- **Card *Quiet time*:**
  - A switch before the title, with *Select days and time you want to pause broadcasting* under it. Off on a new broadcast; the periods are disabled until it is on.
  - Up to **3 periods**, each on its own bordered card: **Day** (Monday … Sunday), then **Time (GMT+7, Bangkok time)**, from and to (5-minute steps), or **All day**.
  - An end before the start reads *Next day* under it.
  - With two or more periods, each has a trash in its corner.
  - **Add more quiet time +** is hidden at three.
- **Delivery rules:**
  - Sending pauses inside a quiet period and resumes when it ends.
  - A start inside a quiet period moves to its end.
  - Periods that touch chain together; overlaps are allowed.
  - An overnight period belongs to the day it starts.
  - There is no end date.

**Footer**

- **Create:** both buttons are always enabled.
- **Edit:** Save as draft is disabled until a value differs from the draft as opened. Submit stays enabled.

| State | Route |
|---|---|
| Create, empty / loading / load fail | `#/broadcast/create`, `/loading`, `/load-fail` |
| Create presets | `#/broadcast/create/<preset>`: `filled`, `cis`, `email`, `sms`, `large-file`, `long-message`, `long-message-email`, `long-message-sms`, `quiet`, `dnd-rules`, `checking`, `submitting`, `leave` (leave-page dialog) |
| Edit / loading / Submit fails | `#/broadcast/edit/<id>`, `…/loading`, `…/fail` |

**Figma:** Create main [310:7441](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=310-7441); master screens (Deliver #2) [918:670395](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=918-670395); local components [306:2154](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=306-2154); flow section *4 Nov - Create Broadcast* [322:26412](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=322-26412).

### Validation

How errors behave (CNH Phase 1's error behaviour):

- **Character limit:** checked while typing **and** on Submit. Typing past the limit is allowed and the counter keeps counting (`120/100`). The error goes once the text is back within the limit.
- **Every other rule is checked on Submit only.** Its error stays until the next Submit, even after the field is fixed.
- **A field that goes away drops its error:** a card switched off, a period removed, Quiet time switched off, Broadcast now picked.
- **Error states:** fields use the webds field's own Error states. After a Submit with errors, the page scrolls to the first one.
- **Save as draft runs every Submit check**, the file read included. Only its failure dialog's title differs.

| Rule | Error | Route |
|---|---|---|
| Broadcast name empty (spaces count as empty) | *This field is required* | `#/broadcast/create/errors` |
| Over a maximum | *Maximum N characters allowed.* | `#/broadcast/create/over-max` |
| Service code empty | *This field is required* | `#/broadcast/create/errors` |
| No file | *Upload an audience file to continue* | `#/broadcast/create/errors` |
| Not `.csv` / `.xlsx` (on pick) | *Invalid file format. Only .csv and .xlsx files can be uploaded* | `#/broadcast/create/file-error` |
| Over 10 MB (on pick) | *The file is larger than 10 MB* | |
| No column picked | *Select the column that identifies each recipient* | `#/broadcast/create/no-column` |
| No channel on (CIS ID) | Alert under the step title: *Please enable at least 1 notification channel*, red stroke on each card | `#/broadcast/create/no-channel` |
| Required message field empty | *This field is required* | `#/broadcast/create/channel-errors` |
| Sender email address not an email | *Invalid email address* | `#/broadcast/create/invalid-sender-email` |
| `${FIELD}` with no column in the file | *${FIELD} not match any column in the uploaded file* (several joined by commas) | `#/broadcast/create/unknown-field` |
| Schedule for later without a time | *This field is required* | `#/broadcast/create/schedule-empty` |
| Broadcast time in the past | *Scheduled broadcast time must be in the future* | `#/broadcast/create/schedule-past` |
| Quiet period with no day | *Select at least 1 day* | `#/broadcast/create/dnd-errors` |
| Quiet period starts and ends at the same time | *The quiet period cannot start and end at the same time* | `#/broadcast/create/dnd-errors` |
| Quiet periods cover every day, all day | No warning while editing. Submit / Save as draft open *The selected quiet time covers all broadcast times* / *Please edit the quiet time*, one **Edit** (scrolls to Quiet time) | `#/broadcast/create/dnd-all-week`, `dnd-all-week-hours`, `dnd-all-week-submit`, `dnd-all-week-draft` |
| Save as draft with field errors | The same errors as Submit | `#/broadcast/create/draft-errors` |

- **On Submit, once every field passes:** a spinner covers the page while the whole file is read.
- **The file has no rows, or no valid recipient:**
  - The dialog *Invalid recipient information* / *Your file may contain incomplete recipient information or some information that may be in an incorrect format. Please check the file and upload it again.*, with one **OK**.
  - After OK, the reason shows under the upload.
  - Routes: `#/broadcast/create/file-blocked`, `draft-file-blocked`.
- **Rows the job skips:**
  - CIS ID: empty or duplicate.
  - Email: empty, not `x@y.z`, or duplicate (case-insensitive).
  - Mobile number: empty, not 9–15 digits with an optional `+`, or duplicate.
  - There is no check that the picked column holds the right kind of data.

**System failures** (each with **Close** / **Try again**):

| Case | Title | Route |
|---|---|---|
| Submit fails, or the file read fails | *Unable to submit the broadcast* / *Please try again* | `#/broadcast/create/fail`, `fail-dialog`, `check-fail` |
| Save as draft fails | *Unable to save the draft* / *Please try again* | |
| Create cannot load its data | *Unable to load information* / *Please try again* (Back / Try again) | `#/broadcast/create/load-fail` |

Code: `src/pages/broadcast/create/useBroadcastForm.ts` (`validate`, `saveDraft`), copy in `src/data/broadcast.ts` (`BROADCAST_COPY`).

**Figma:**
- *Submit Result*: [325:68618](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=325-68618).
- Invalid recipient: [1928:479126](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=1928-479126).
- *Save Draft*: [325:72355](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=325-72355).
- Quiet time dialog: [918:687246](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=918-687246).
- Message field conditions: [687:725091](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=687-725091).

### Edit and Retry

- **Only a Draft can be edited.**
  - Edit reached for a broadcast that is no longer a Draft shows *Unable to edit the broadcast* over the page, with one button, **Back to Broadcasting**. It lands on the list with that broadcast's drawer open. The dialog cannot be closed any other way.
  - It can happen two ways: opened by link (`#/broadcast/edit/BC-0011`, any non-Draft id), or submitted by someone else while the page was open (found on the next Save as draft or Submit; what was typed is lost). Routes `#/broadcast/edit/<id>/changed`, `…/changed-dialog`.
- **Concurrent edits:** no merge and no overwrite. The second save meets the dialog above.
- **Update not completed:** an update from Edit can fail part-way.
  - The broadcast stays a Draft, with a Caution mark on the list.
  - Its drawer shows a red note: *Some changes were not saved. Retry to finish the update. The broadcast cannot be edited until the update is complete.* The footer shows **Retry** beside a disabled **Edit**.
  - **Retry succeeds:** the user stays where they pressed it, the note goes, Edit is enabled, and the toast reads *Retry successful*.
  - **Retry fails:** *Unable to update the broadcast*, with **Close** / **Try again**.
  - Edit opened by link in this state is locked: a red Alert above the footer, every field disabled, **Retry save** in place of Save as draft, and Submit disabled until Retry save succeeds.

| State | Route |
|---|---|
| Drawer with Retry / Retry fails / Retry done | `#/broadcast/view/BC-0012`, `…/retry-fail`, `…/updated` |
| Locked Edit / Retry save fails / done | `#/broadcast/edit/BC-0012`, `…/retry-fail`, `…/updated` |

**Figma:** *Draft Status* (Retry) [350:74863](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=350-74863); *Edit, no longer a Draft* [1955:864731](https://www.figma.com/design/u2fZplMakSiBhP7H4shMeV/?node-id=1955-864731).

## Prototype only (do not build)

These stand in for the backend or help a demo:

- **Fixtures:** every record lives in memory (`src/data/`). A refresh resets them. Seeded ids: `BC-0001` … `BC-0012`, `IMP-0005` … `IMP-0012`; submitted imports are `IMP-J<n>`.
- **Import job timing:** Queue 5 s, Processing 15 s, report 10 s after Published (`QUEUE_MS`, `PROCESS_MS`, `REPORT_MS` in `src/data/import-spec.ts`). Production takes about 10 minutes.
- **Import server check:** a template with no name fails. A file name containing `reject` makes the whole job fail. The imported-before check matches template names in the browser.
- **Recipient file read:**
  - The browser reads `.csv` only (an `.xlsx` asks to be saved as `.csv`).
  - Presets load `audience-cis-large.csv` (100 rows × 55 columns).
  - `?fields=few` seeds a file with a few columns instead.
- **Reports:** the delivery and import reports are written in the browser from the counts (mock rows).
- **Routes per state** (the tables above) exist so every state can be opened directly. The product does not need them.

## Open questions

These are not decided. The prototype shows one answer for demo:

- **Broadcast status names.** The final design's writer pass names them Scheduled / Broadcasting / Completed / Canceled. The prototype keeps the BA's job lifecycle names, Queued / Processing / Published / Cancelled (29 Oct 2026). Ask the BA which the system uses.
- **Copy the writer has not finished in Figma:** the Step 4 picker screens and the Edit screens still read *Sending starts …*, and the error copy on the master screens mixes the old and new pass. The prototype keeps its error copy.
- **Broadcast, pending BA:**
  - A file Submit cannot use: the dialog and wording.
  - Whether the week-wide reading of "every day, all day" is right.
  - Overnight periods: a period belongs to the day it starts, so with Monday–Friday 20:00–08:00, Monday 00:00–08:00 is not quiet. Should it be (Q11)?
  - Time zone choice (Q19).
  - The Published report-generating line.
  - After a successful Retry of a failed Submit: Queued or Draft? Can a broadcast in that state be cancelled?
  - *Unable to edit the broadcast* copy (composed).
- **Import, pending BA:**
  - The 10 MB limit.
  - Duplicates by name or by content, and what happens to replaced templates that were edited or Published.
  - Server failure after the upload and what the user can do.
  - Whether the real time is about 10 minutes for any size.
  - Email or in-app notice when done.
  - A second import of the same file while the first runs.
  - The drawer counts and notes per status.
  - Import on the View import status page.
  - The nothing-failed report (Figma offers it; the BA asked on 6 Nov 2026 for no report then).
  - Copy of the Replace dialog and the Published wording (writer).

## Appendix

- [layout-grid.md](layout-grid.md): the Create / Edit broadcast page grid at every width (1920 drawn: 8 columns, gutter 24, margin 32; Device L / M / S from webds Responsive tokens).
