# Validation rules (dev hand-off)

Every input rule in the Phase 2 prototype, with its error copy, when it shows and a route that opens the state. The rules say Do Not Disturb (DND); the card reads **Quiet time** on screen since the writer pass of 4 Dec 2026. Read it next to the code. If this file and `docs/requirements.md` disagree, `requirements.md` wins: it holds the rulings and their dates.

Routes are hash routes on the dev server (`npm run dev`, http://localhost:5175). There is no Prototype control or Task flow button since design freeze (3 Dec 2026): open each state by its route.

## How errors behave (Create and Edit broadcast)

- **Character limit: live, and again on Submit.** A text field over its maximum (Broadcast name, Description, every message field) turns Error while the user types, and Submit stays blocked until it is fixed. Typing past the limit is allowed; the counter (`120/100`) always counts. The error goes as soon as the text is back within the limit (requester, 30 Nov 2026; 27–30 Nov it showed on Submit only, before 27 Nov message fields were live and Broadcast name and Description on Submit only).
- **Every other rule is checked on Submit.** Required fields, the file, the ID column, an unknown `${FIELD}`, the schedule and Do Not Disturb fire on Submit only.
- **Submit errors stay until the next Submit.** Fixing a field does not clear its Submit error. The next Submit checks everything again. This is CNH Phase 1's *Error behavior* (Figma `JjvzdUwg5LlKHDQvo2fny0` 123:95723).
- **Only a field that goes away drops its error:** a channel card switched off, a quiet period removed, Do Not Disturb switched off, or *Broadcast now* picked.
- **DS states.** A field with an error uses the webds field's own Error states: `Error` (empty), `Error - Typing` (focused with a value) and `Error - Completed` (a value, not focused). The box border and the message turn Negative, the counter stays. No component is restyled for errors.
- **Scroll.** After a Submit with errors, the page scrolls to the first field with an error (`[data-error="true"]`).
- **A switched-off channel card** keeps what was typed and is not checked.

## Create / Edit broadcast

Code: `src/pages/broadcast/create/useBroadcastForm.ts` (`validate`, `saveDraft`), copy in `src/data/broadcast.ts` (`BROADCAST_COPY`).

### Step 1: Basic information

| Field | Required | Max | Error | Route |
|---|---|---|---|---|
| Broadcast name | Yes (spaces only count as empty) | 100 | *This field is required* / *Maximum 100 characters allowed.* | `#/broadcast/create/errors`, `#/broadcast/create/over-max` |
| Description (Text Area, line breaks allowed) | No | 250 | *Maximum 250 characters allowed.* | `#/broadcast/create/over-max` |

Name and description are saved trimmed. The limit is checked on the length as typed.

### Step 2: Validate Audience file

| Field | Rule | Error | When | Route |
|---|---|---|---|---|
| Service code | Required. One option today: `BROADCASTNOTI` | *This field is required* | Submit | `#/broadcast/create/errors` |
| Recipient identification type | Always set (CIS ID by default) | none | | |
| Uploading recipient information | Required | *Upload an audience file to continue* | Submit | `#/broadcast/create/errors` |
| Uploading recipient information | `.csv` or `.xlsx` only | *Invalid file format. Only .csv and .xlsx files can be uploaded* | On pick | `#/broadcast/create/file-error` |
| Uploading recipient information | 10 MB at most (10,485,760 bytes) | *The file is larger than 10 MB* | On pick | Pick any file over 10 MB |
| Uploading recipient information | One file at a time | No error: the chooser takes one file, and there is no drag and drop (BA, 27 Nov 2026) | On pick | |
| Recipient identification column name | Required once a file is read | *Select the column that identifies each recipient* | Submit | `#/broadcast/create/no-column` |

On pick, only the type and size are checked (BA, 19 Oct 2026). The whole file is read on Submit, after every field passes:

| Case | What shows | Route |
|---|---|---|
| File has no rows | Dialog *Invalid recipient information*, body *Your file may contain incomplete recipient information or some information that may be in an incorrect format. Please check the file and upload it again.*, **OK** only. After OK, *The file has no recipients* shows under Uploading recipient information | |
| File has no valid recipient | Same dialog. After OK, *The file has no valid recipients. Fix the file and upload it again* shows under Uploading recipient information | `#/broadcast/create/file-blocked` |
| The read fails (system) | *Unable to submit the broadcast* (or *Unable to save the draft* on Save draft), body *Please try again*, **Close** / **Try again** | `#/broadcast/create/check-fail` |

**OK** leaves the reason under Uploading recipient information. On the system failure, **Close** returns to the form and **Try again** reads the file again. The reason text comes from the backend in production (PROPOSAL, pending BA, Q16).

Row rules the job applies (the prototype runs them on Submit; invalid rows are skipped, not shown):

| Recipient type | Row is invalid when |
|---|---|
| CIS ID | Empty, or a duplicate CIS ID |
| Email | Empty, not `x@y.z`, or a duplicate (case-insensitive) |
| SMS | Empty, not 9–15 digits with an optional leading `+` (spaces and dashes ignored), or a duplicate |

No row or column limit (requester, 4 Nov 2026). No check that the picked column holds the right kind of data (BA, 12 Nov 2026).

### Step 3: Create broadcast message

| Card | Field | Required | Max |
|---|---|---|---|
| Push notification | Push title | Yes | 255 |
| Push notification | Push content | Yes | 2048 |
| Push notification | Deep link | No | 2048 |
| Email | Email subject | Yes | 255 |
| Email | Email content | Yes | 2048 |
| Email | Sender name | Yes | 255 |
| Email | Sender email address | Yes | 255 |
| SMS | SMS content | Yes | 800 |

| Rule | Error | Route |
|---|---|---|
| No channel switched on (CIS ID only; Email and SMS always have their one channel) | Negative Alert above the cards: *Please enable at least 1 notification channel* | `#/broadcast/create/no-channel` |
| Required field empty (spaces only count as empty) | *This field is required* | `#/broadcast/create/channel-errors` |
| Over the maximum | *Maximum N characters allowed.* | `#/broadcast/create/over-max` |
| Sender email address is not an email (`x@y.z`) | *Invalid email address* (the audience file's row check, reused) | `#/broadcast/create/invalid-sender-email` |
| A `${FIELD}` with no matching column in the file (message boxes only: Push title, Push content, Email subject, Email content, SMS content) | *${FIELD} not match any column in the uploaded file* (several in one line, joined by commas: *${A}, ${B}, ${C} not match any column in the uploaded file*) | `#/broadcast/create/unknown-field` |

One message per field, in this order: required, then the maximum, then the email format (Sender email address only), then the unknown field.

**Characters:** any character is allowed (BA sync, 9 Nov 2026). The V.4.3 allowed list and the forbidden runs (`<#…>`, `<@…>`, `[=…]`, `[#…]`) are not used in Broadcast.

**No format check** on Deep link (requester, 2 Nov 2026, as CNH Template Management V.4.3). Only its length is checked. Sender email address is required and checked as an email since 27 Nov 2026 (BA Natsinee); before that it was optional with no format check, as the Template form, which keeps it that way.

### Step 4: Select Delivery Date

| Rule | Error | Route |
|---|---|---|
| Schedule for later: Broadcast time required | *This field is required* | `#/broadcast/create/schedule-empty` |
| Schedule for later: Broadcast time later than now | *Scheduled broadcast time must be in the future* | `#/broadcast/create/schedule-past` |
| Do Not Disturb on: each period needs at least one day | *Select at least 1 day* | `#/broadcast/create/dnd-errors` |
| Do Not Disturb on: a period that is not All day cannot start and end at the same time | *The quiet period cannot start and end at the same time* | `#/broadcast/create/dnd-errors` |
| Do Not Disturb leaves no time to send (the periods together cover every day, all day) | No warning while editing; Submit and Save draft stay enabled. Pressing either opens *The selected quiet time covers all broadcast times* / *Please edit the quiet time* with one **Edit**, which closes it and brings the Do Not Disturb card into view (final design, 1 Dec 2026) | `#/broadcast/create/dnd-all-week`, `#/broadcast/create/dnd-all-week-hours`, `#/broadcast/create/dnd-all-week-submit` |
| At most 3 quiet periods | No error: the add button is hidden at 3 | `#/broadcast/create/dnd-rules`, then add a third period |

### Save as draft

**Save draft runs every Submit check**, in the same order, then saves a Draft instead of queueing it (BA Natsinee, Figma thread 2026635930, 30 Nov 2026: "Validate all Require field as submit button"; a draft missing them left the Broadcast list's columns blank). Every rule in this file applies, the full file read included. Only the failure dialog's title differs.

| Case | What shows | Route |
|---|---|---|
| Any field rule fails | The same errors as Submit, the page scrolls to the first | `#/broadcast/create/draft-errors` |
| The file cannot be used | The same dialog as Submit, *Invalid recipient information*, **OK** only; the reason shows under Uploading recipient information after OK | `#/broadcast/create/draft-file-blocked` |
| The read or the save fails | *Unable to save the draft*, *Please try again*, **Close** / **Try again** | |

Until 30 Nov 2026 Save draft checked the name only (*Enter a broadcast name to save a draft*, route `draft-no-name`, both removed).

### System failures

| Case | What shows | Route |
|---|---|---|
| Submit fails | *Unable to submit the broadcast*, **Close** / **Try again** | `#/broadcast/create/fail`, `#/broadcast/create/fail-dialog` |
| Create broadcast cannot load | *Unable to load information* | `#/broadcast/create/loading`, `#/broadcast/create/load-fail` |
| Leave with unsaved changes | *Leave this page?* | `#/broadcast/create/leave` |

## Import templates

Code: `src/pages/notifications/ImportDialog.tsx`, copy in `src/data/import-spec.ts` (`IMPORT_COPY`).

| Rule | Error | When | Route |
|---|---|---|---|
| A file is required | The zone turns Error (*Select a .jsonl file to import*) and an Inline Message under it reads *Please select a .jsonl file to import* (Import Figma, 4 Dec 2026) | Import pressed | `#/list/import/no-file` |
| `.jsonl` only | The chooser offers `.jsonl` only. A file of another type is not taken, and the zone reads as with no file (Import Figma, 4 Dec 2026) | On pick | `#/list/import/wrong-type` |
| One file at a time | Chooser only (no drag and drop since 18 Nov 2026) | On pick | |
| 10 MB at most | *Max file size: 10 MB* in the file's slot | Import pressed | `#/list/import/too-large` |
| Upload fails | Modal *Unable to import templates*, body *Please try again*, **Close** (back to the dialog with the file) / **Try again** (since 24 Nov 2026) | After upload | `#/list/import/failure` |
| A record in the file was imported before (checked by template, since 24 Nov 2026; the backend checks it in production) | Dialog *Replace imported templates?*, **Replace** | After upload | `#/list/import/duplicate` |
| Server job fails (PROPOSAL) | Status *Error* on View import status | After the job | `#/list/import/process-failed` |

Row errors (for example *Missing template name*) are found by the server job and listed in the import's report, not in the dialog.

## Notification management (Phase 1 Template form)

Code: `src/pages/template/form-spec.ts`, `TemplateForm.tsx`. Transcribed from the original build and **not** changed for Phase 2. It differs from Broadcast:

- The limit and the character rule show **while typing**.
- Copy: *Character limit exceeded* and *You can use these special characters only ~ ฿ ^ _ : . / ?*; both at once, one per line.
- Allowed: Thai, English, digits, space, line break and `~ ฿ ^ _ : . / ?`. Forbidden runs `<#…>`, `<@…>`, `[=…]`, `[#…]`. Raw-format fields skip the allowed list but keep the forbidden runs.
- Edit leaves an unchanged value over its limit alone (saved under an older limit).

Whether Phase 1 moves to Broadcast's rules (length only) is not decided.
