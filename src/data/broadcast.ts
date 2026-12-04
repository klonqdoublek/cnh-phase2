/* Broadcast message — records, copy and the rules the list, drawer and Create
 * form share. Ported from the cnh-tm-phase2 build
 * (.reference/cnh-tm-phase2/app-extract.js, `BROADCAST_COPY` … `STATUS_TONE`).
 * Copy and fixtures are transcribed, not composed. */

import type { Channel } from './templates'

/** Broadcast's own service codes (requirement update, 9 Nov 2026): only
 *  BROADCASTNOTI today. More may follow, likely named BROADCAST + the
 *  service's name. Not Phase 1's template codes (SERVICE_CODE_LOV). */
export const BROADCAST_SERVICE_CODES = ['BROADCASTNOTI']

export const BROADCAST_COPY = {
  listTitle: 'Broadcasting',
  create: 'Create broadcast',
  /* The Create page's header (final design 310:7441, writer pass of 4 Dec 2026); the list's button keeps Create broadcast. */
  createTitle: 'Create',
  edit: 'Edit broadcast',
  createLede: 'Create a manual notification for a selected audience.',
  emptyTitle: 'No broadcasts created yet',
  emptyLine: 'Create a broadcast to send one message to many customers',
  /* Composed (docs/broadcast-gaps.md): the list's search and its no-results
     line, after the Notification management list. */
  search: 'Search by broadcast name or description',
  noResults: 'No results found',
  /* The list's load fail: Notification management's copy, reused (20 Oct 2026). */
  loadFail: 'Unable to get information',
  /* Create broadcast cannot get its dropdown data ("Able to get data?" No):
     the Figma flow's dialog (Broadcast file, 4 Nov - Create Broadcast,
     12 Nov 2026). Back leaves for the list; Try again loads the page again. */
  formLoadFailTitle: 'Unable to load information',
  formLoadFailBody: 'Please try again',
  /* The final design's File Upload copy (Create broadcast 1662:1002583, writer pass of 4 Dec 2026). */
  dropTitle: 'Supported file type: .CSV and .XLSX',
  /* Was `Supported file types: CSV, XLSX · Maximum 10 MB · Up to 1,000
     recipients` (original build); reworded without the `·` joins, 28 Oct 2026;
     "and 1,000 recipients" dropped by the BA's MoM, 29 Oct 2026. The file has
     no row or column limit (requester, 4 Nov 2026). */
  dropHint: 'Max file size: 10 MB',
  browse: 'Upload file',
  sample: 'Download sample file',
  noFile: 'Upload an audience file to continue',
  noValidRows: 'The file has no valid recipients. Fix the file and upload it again',
  fileSize: 'The file is larger than 10 MB',
  fileFormat: 'Invalid file format. Only .csv and .xlsx files can be uploaded',
  xlsxNotInPrototype: 'This prototype can only read .csv. Save the sheet as .csv and upload it again',
  fileEmpty: 'The file has no recipients',
  checking: 'Checking file…',
  previewTitle: 'File preview (first 5 rows)',
  required: 'This field is required',
  /** The audience file's row check, reused for Sender email address (BA
   *  Natsinee, 27 Nov 2026: required, and its format is checked). */
  invalidEmail: 'Invalid email address',
  /** A `${…}` the audience file has no column for, e.g. after the file or the
   *  ID column changed. The final design's line (Submit Result 918:858231); several
   *  join with commas in one line (requester with writer Natdanai, 3 Dec 2026). */
  unknownField: (tokens: string[]) => `${tokens.join(', ')} not match any column in the uploaded file`,
  noColumn: 'Select the column that identifies each recipient',
  noChannel: 'Please enable at least 1 notification channel',
  msgMax: (n: number) => `Maximum ${n} characters allowed.`,
  startPast: 'Scheduled broadcast time must be in the future',
  dndNoDay: 'Select at least 1 day',
  dndSame: 'The quiet period cannot start and end at the same time',
  /** The dialog the system returns on Submit or Save draft when the quiet
   *  periods leave no time to send (BA Natsinee, 12 Nov 2026). Copy and the one
   *  Edit button from the final design, Step 4 Delivery Date masters 918:687246
   *  / 1370:366449 (requester, 1 Dec 2026; was *Unable to submit the broadcast*
   *  / *Unable to save the draft* over "Do Not Disturb covers every day, all
   *  day. No message will be sent.", composed). */
  dndCoversAllTitle: 'The selected quiet time covers all broadcast times',
  dndCoversAllBody: 'Please edit the quiet time',
  dndEdit: 'Edit',
  submitFailTitle: 'Unable to submit the broadcast',
  /** A file the read cannot use (no rows, no valid recipient): the final
   *  design's dialog, Submit Result master 918:688927 (requester, 4 Dec 2026;
   *  1–4 Dec "Unable to proceed" with Close / Try again). The reason itself
   *  stays under Upload File after OK. */
  fileBlockedTitle: 'Invalid recipient information',
  fileBlockedBody:
    'Your file may contain incomplete recipient information or some information that may be in an incorrect format. Please check the file and upload it again.',
  fileBlockedOk: 'OK',
  /* Composed, PROPOSAL (dev challenge, 3 Dec 2026): Edit reached for a broadcast that is
     no longer a Draft — opened by link, or submitted by someone else while this page was open. */
  notEditableTitle: 'Unable to edit the broadcast',
  notEditableBody: 'This broadcast has been submitted and can no longer be edited.',
  notEditableBack: 'Back to Broadcasting',
  createdTitle: 'Broadcast submitted',
  createdBody: (name: string) => `${name} will be sent outside the quiet period`,
  draftTitle: 'Draft saved',
  draftBody: (name: string) => `${name} is saved as a draft`,
  /* Save draft runs every Submit check (BA Natsinee, 30 Nov 2026), so its
     failures read as Notification management's draft ones (TemplateForm). */
  draftFailTitle: 'Unable to save the draft',
  /* Cancel a draft (19 Oct 2026), or a Queued broadcast (BA MoM, 29 Oct 2026). Composed: the original build has no cancel. */
  cancel: 'Cancel broadcast',
  cancelTitle: 'Cancel this broadcast?',
  cancelBody: (name: string) => `${name} will not be sent, and it cannot be edited again.`,
  /* Draft and Queued share one dialog, Keep broadcast (BA Natsinee, 12 Nov 2026;
     Draft read Keep draft, Queued Keep broadcast since 29 Oct). Composed. */
  cancelKeep: 'Keep broadcast',
  cancelledTitle: 'Broadcast cancelled',
  cancelledBody: (name: string) => `${name} is cancelled`,
  /* Download report from a list row or the drawer (22 Oct 2026), through
     Notification management's confirm and toast. Composed after its copy. */
  reportTitle: 'Download the delivery report?',
  reportBody: 'The report will be saved as a CSV file',
  /* Published, the report not ready yet (BA MoM, 29 Oct 2026: generation starts when the
     status turns Published). PROPOSAL, pending BA; the line is the Import Template
     drawer's, composed 30 Oct 2026. */
  reportGenerating: 'The report is being generated. Download report is available once it is ready.',
  reportConfirm: 'Download',
  reportDoneTitle: 'Download Success',
  reportDoneBody: (file: string) => `${file} is saved`,
  /* "Be able to download?" No (requester 22 Oct 2026): Notification
     management's failure copy, Figma 1:14740. Broadcast shows it as a modal
     with Close / Try again since 12 Nov 2026 (BA Natsinee), Import Template
     since 24 Nov 2026 (BA Natsinee, 18 Nov). */
  reportFailTitle: 'Unable to download',
  reportFailBody: 'Please try again',
  /* The status could not be updated: Submit's fail dialog, reworded. */
  cancelFailTitle: 'Unable to cancel the broadcast',
  /* A Draft whose last update did not finish every stage (BA, 5 Nov 2026):
     Retry in the drawer, Edit locked until it succeeds. Composed. */
  updateFailedNote:
    'Some changes were not saved. Retry to finish the update. The broadcast cannot be edited until the update is complete.',
  updateFailedMark: 'Update not completed',
  retry: 'Retry',
  /* The Edit page's Save draft while locked (requester, 16 Nov 2026: "Retry Save"). */
  retrySave: 'Retry save',
  retryFailTitle: 'Unable to update the broadcast',
  /* Retry succeeded, on the page it was pressed (requester, 16 Nov 2026: the
     toast says the retry worked; was `Broadcast updated` / `{name} is updated`). */
  updatedTitle: 'Retry successful',
  updatedBody: (name: string) => `${name} is updated and can be edited again`,
}

export const MAX_FILE_BYTES = 10485760
const MOBILE = /^\+?\d{9,15}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const isEmail = (value: string) => EMAIL.test(value.trim())

/* ── audience file ─────────────────────────────────────────────────────── */

export type Audience = { headers: string[]; rows: string[][] }
export type AudienceResult = { ok: true; audience: Audience } | { ok: false; message: string }

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let quoted = false
  const s = text.replace(/^﻿/, '')
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (quoted) {
      if (ch === '"' && s[i + 1] === '"') {
        cell += '"'
        i++
      } else if (ch === '"') quoted = false
      else cell += ch
    } else if (ch === '"') quoted = true
    else if (ch === ',') {
      row.push(cell)
      cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++
      row.push(cell)
      rows.push(row)
      row = []
      cell = ''
    } else cell += ch
  }
  if (cell !== '' || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''))
}

/** On pick. Only the file type and size are validated (BA, 19 Oct 2026): the
 *  browser can show a preview but cannot read the whole file, so row counts and
 *  row checks wait for Submit (`checkAudience`). The prototype parses every row
 *  here only because it has no server to read the file later. */
export function readAudience(name: string, text: string, size = text.length): AudienceResult {
  const lower = name.toLowerCase()
  if (!lower.endsWith('.csv') && !lower.endsWith('.xlsx')) return { ok: false, message: BROADCAST_COPY.fileFormat }
  if (size > MAX_FILE_BYTES) return { ok: false, message: BROADCAST_COPY.fileSize }
  if (lower.endsWith('.xlsx')) return { ok: false, message: BROADCAST_COPY.xlsxNotInPrototype }
  const all = parseCsv(text)
  return { ok: true, audience: { headers: (all[0] ?? []).map((h) => h.trim()), rows: all.slice(1) } }
}

export async function readAudienceFile(file: File): Promise<AudienceResult> {
  return file.name.toLowerCase().endsWith('.csv')
    ? readAudience(file.name, await file.text(), file.size)
    : readAudience(file.name, '', file.size)
}

/* ── recipients ────────────────────────────────────────────────────────── */

/** Three recipient types (BA / Dev sync, 28 Oct 2026): CIS ID, Email or SMS.
 *  Before, CIS or Direct recipient, where Direct then picked Email or SMS on
 *  the channel cards; the second pick confused users. */
export type RecipientType = 'cis' | 'email' | 'sms'
export type IdKind = 'cis' | 'mobile' | 'email'

export const RECIPIENT_TYPE_LABEL: Record<RecipientType, string> = { cis: 'CIS ID', email: 'Email', sms: 'Mobile number' }

/** The one channel an Email or SMS broadcast sends by; CIS ID picks its own. */
export const TYPE_CHANNEL: Record<Exclude<RecipientType, 'cis'>, Channel> = { email: 'Email', sms: 'SMS' }

export const idKind = (type: RecipientType): IdKind => (type === 'sms' ? 'mobile' : type)

export const ID_LABEL: Record<IdKind, string> = { cis: 'CIS ID', mobile: 'Mobile number', email: 'Email address' }
const DUPLICATE: Record<IdKind, string> = {
  cis: 'Duplicate CIS ID',
  mobile: 'Duplicate mobile number',
  email: 'Duplicate email address',
}

export type RecipientRow = { line: number; id: string; errors: string[] }
export type RecipientCheck = { rows: RecipientRow[]; valid: number; invalid: number }

export function checkRecipients(audience: Audience, column: string, kind: IdKind): RecipientCheck {
  const index = audience.headers.indexOf(column)
  const label = ID_LABEL[kind]
  const seen = new Set<string>()
  const rows = audience.rows.map((row, i) => {
    const id = index >= 0 ? (row[index] ?? '').trim() : ''
    const key = kind === 'mobile' ? id.replace(/[\s-]/g, '') : kind === 'email' ? id.toLowerCase() : id
    const errors: string[] = []
    if (!key) errors.push(`${label} is required`)
    else if (kind === 'mobile' && !MOBILE.test(key)) errors.push('Invalid mobile number')
    else if (kind === 'email' && !EMAIL.test(key)) errors.push(BROADCAST_COPY.invalidEmail)
    else if (seen.has(key)) errors.push(DUPLICATE[kind])
    if (key) seen.add(key)
    return { line: i + 2, id, errors }
  })
  const invalid = rows.filter((r) => r.errors.length).length
  return { rows, valid: rows.length - invalid, invalid }
}

export type AudienceCheck = { ok: true; check: RecipientCheck } | { ok: false; message: string }

/** On Submit: the whole file is read. No rows or no valid recipient blocks
 *  the broadcast; invalid rows are otherwise skipped. */
export function checkAudience(audience: Audience, column: string, kind: IdKind): AudienceCheck {
  const total = audience.rows.length
  if (total === 0) return { ok: false, message: BROADCAST_COPY.fileEmpty }
  const check = checkRecipients(audience, column, kind)
  if (check.valid === 0) return { ok: false, message: BROADCAST_COPY.noValidRows }
  return { ok: true, check }
}

/* ── message content ───────────────────────────────────────────────────── */

export const fieldsOf = (audience: Audience | null | undefined, idColumn: string) =>
  (audience?.headers ?? []).filter((h) => h && h !== idColumn).map((column) => ({ column, token: `\${${column}}` }))

/** The `${…}` tokens in a message that name no field of the file, each once. */
export const unknownTokens = (text: string, fields: { column: string }[]) => {
  const known = new Set(fields.map((f) => f.column))
  return [...new Set([...text.matchAll(/\$\{([^{}$\s]+)\}/g)].filter((m) => !known.has(m[1])).map((m) => m[0]))]
}

export function smsInfo(text: string) {
  const unicode = /[^\x00-\x7F]/.test(text)
  const single = unicode ? 70 : 160
  const multi = unicode ? 67 : 153
  const length = [...text].length
  return { unicode, length, single, segments: length === 0 ? 0 : length <= single ? 1 : Math.ceil(length / multi) }
}

/* ── delivery and Do Not Disturb ───────────────────────────────────────── */

export const DAYS = [
  { day: 1, label: 'Monday' },
  { day: 2, label: 'Tuesday' },
  { day: 3, label: 'Wednesday' },
  { day: 4, label: 'Thursday' },
  { day: 5, label: 'Friday' },
  { day: 6, label: 'Saturday' },
  { day: 0, label: 'Sunday' },
]

/** One quiet period: the days it starts on and its hours, or the whole day.
 *  `to` before `from` runs overnight into the next day. */
export type DndRule = { id: string; days: number[]; allDay: boolean; from: string; to: string }
/** Do Not Disturb holds any number of quiet periods (BA, 2026-10-14 — e.g.
 *  Mon – Fri 18:00–08:00 and Sat, Sun all day); the original build had one. */
export type Dnd = { enabled: boolean; rules: DndRule[]; timeZone: string }

export const dndRule = (part: Partial<DndRule> = {}): DndRule => ({
  id: `dnd-${Math.random().toString(36).slice(2, 8)}`,
  days: [],
  allDay: false,
  from: '20:00',
  to: '08:00',
  ...part,
})

export const DEFAULT_DND: Dnd = {
  enabled: true,
  rules: [{ id: 'dnd-weekdays', days: [1, 2, 3, 4, 5], allDay: false, from: '20:00', to: '08:00' }],
  timeZone: 'Asia/Bangkok',
}
/** The BA's own example (2026-10-14): weeknights, and the whole weekend. */
export const BA_DND: Dnd = {
  enabled: true,
  rules: [
    { id: 'dnd-weeknights', days: [1, 2, 3, 4, 5], allDay: false, from: '18:00', to: '08:00' },
    { id: 'dnd-weekend', days: [6, 0], allDay: true, from: '00:00', to: '00:00' },
  ],
  timeZone: 'Asia/Bangkok',
}
/** Composed (29 Oct 2026) so the list, drawer and Edit show more than two
 *  periods: weeknights, Saturday from noon and all of Sunday. */
export const THREE_PERIOD_DND: Dnd = {
  enabled: true,
  rules: [
    { id: 'dnd-weeknights', days: [1, 2, 3, 4, 5], allDay: false, from: '20:00', to: '08:00' },
    { id: 'dnd-saturday', days: [6], allDay: false, from: '12:00', to: '08:00' },
    { id: 'dnd-sunday', days: [0], allDay: true, from: '00:00', to: '00:00' },
  ],
  timeZone: 'Asia/Bangkok',
}
/** At most three quiet periods (BA, 6 Nov 2026; was no maximum since 5 Nov):
 *  Add more period goes away once there are three. */
export const DND_MAX_PERIODS = 3
/** `offset` follows the quiet period's time label (design critique, 27 Oct
 *  2026), in place of a Time zone row under the periods. */
export const TIME_ZONES = [{ value: 'Asia/Bangkok', label: 'Asia/Bangkok (GMT+7)', offset: 'GMT+7' }]
/** How the final design names the zone (writer pass, 4 Dec 2026): the Time label and the drawer. */
const TIME_ZONE_LABEL: Record<string, string> = { 'Asia/Bangkok': 'GMT+7, Bangkok time' }
export const timeZoneLabel = (zone: string) => TIME_ZONE_LABEL[zone] ?? zone

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}
const at = (base: Date, hhmm: string, addDays = 0) => {
  const d = new Date(base)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + addDays)
  d.setMinutes(minutes(hhmm))
  return d
}

/** When `t` falls in one rule's quiet period, the moment that period ends. */
function ruleUntil(t: Date, rule: DndRule): Date | null {
  if (!rule.days.length || (!rule.allDay && rule.from === rule.to)) return null
  const overnight = !rule.allDay && minutes(rule.from) > minutes(rule.to)
  for (const back of [1, 0]) {
    const day = at(t, '00:00', -back)
    if (!rule.days.includes(day.getDay())) continue
    const from = rule.allDay ? day : at(day, rule.from)
    const to = rule.allDay ? at(day, '00:00', 1) : at(day, rule.to, overnight ? 1 : 0)
    if (t >= from && t < to) return to
  }
  return null
}

/** When `t` falls in a quiet period, the moment that period ends; otherwise
 *  null. Where rules overlap, the latest end wins. */
export function quietUntil(t: Date, dnd: Dnd): Date | null {
  if (!dnd.enabled) return null
  let end: Date | null = null
  for (const rule of dnd.rules) {
    const until = ruleUntil(t, rule)
    if (until && (!end || until > end)) end = until
  }
  return end
}

/** Whether the quiet periods leave no moment in the week to send, however
 *  they add up: Mon – Sun All day, or Mon – Fri All day and Sat, Sun All day
 *  (BA / Dev sync, 28 Oct 2026). Every 5-minute step of one week is tried. */
export function dndNeverSends(dnd: Dnd): boolean {
  if (!dnd.enabled || !dnd.rules.length) return false
  const monday = new Date(2026, 9, 26)
  for (let m = 0; m < 7 * 24 * 60; m += 5) if (!quietUntil(new Date(monday.getTime() + m * 60_000), dnd)) return false
  return true
}

/** The first moment a broadcast starting at `t` can actually send — rules
 *  that run into each other (Fri night, then all of Sat and Sun) chain. */
export function firstSend(t: Date, dnd: Dnd): Date {
  let next = t
  for (let i = 0; i < 64; i++) {
    const end = quietUntil(next, dnd)
    if (!end) return next
    next = end
  }
  return next
}

export const fmtDateTime = (d: Date) =>
  `${String(d.getDate()).padStart(2, '0')} ${d.toLocaleString('en-US', { month: 'short' })} ${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

/** Broadcast start as the list and the drawer show it. A Draft saved with
 *  Send as soon as possible has no start yet, so it reads the option's label
 *  with no date (writer Natdanai, 24 Nov 2026). From Queued on, the submit time
 *  shows; the drawer adds "(as soon as possible)" (`asapNote`). */
export const SEND_ASAP = 'Broadcast now'
export const startLabel = (b: Pick<Broadcast, 'status' | 'startMode' | 'start'>, asapNote = false) =>
  b.status === 'Draft' && b.startMode === 'now'
    ? SEND_ASAP
    : `${fmtDateTime(new Date(b.start))}${asapNote && b.startMode === 'now' ? ' (as soon as possible)' : ''}`

export const fmtDays = (days: number[]) => {
  const ordered = DAYS.map((d) => d.day).filter((d) => days.includes(d))
  if (ordered.join() === '1,2,3,4,5') return 'Monday–Friday'
  if (ordered.join() === '6,0') return 'Saturday–Sunday'
  if (ordered.length === 7) return 'Monday–Sunday'
  return ordered.map((d) => DAYS.find((x) => x.day === d)!.label).join(', ')
}

/** The period ends on the day after it starts (BA, 2026-10-19): its end is
 *  before its start. Never for All day, a same-day period, or From = To. */
export const endsNextDay = (rule: DndRule) => !rule.allDay && minutes(rule.to) < minutes(rule.from)

/** "Monday–Friday, 18:00–08:00", "Monday, 12:00–15:00" or "Saturday–Sunday, all day": the final
 *  design's drawer (View detail 353:100984, writer pass of 4 Dec 2026). No "(Next day)": an end
 *  before the start already reads as the next morning. */
export const fmtDndRule = (rule: DndRule) =>
  `${fmtDays(rule.days)}, ${rule.allDay ? 'all day' : `${rule.from}–${rule.to}`}`

/** Each rule on a line of its own, the time zone once at the end. */
export const fmtDnd = (dnd: Dnd) =>
  dnd.enabled ? `${dnd.rules.map(fmtDndRule).join('\n')} (${TIME_ZONE_LABEL[dnd.timeZone] ?? dnd.timeZone})` : 'Off'

/* ── records ───────────────────────────────────────────────────────────── */

export type BroadcastContent = {
  smsMessage: string
  emailSubject: string
  emailBody: string
  pushTitle: string
  pushBody: string
  /** Optional, as the Template form's Deep link (BA & Dev feedback, 30 Oct 2026). */
  pushDeeplink: string
  /** Required; one language, so one name (BA & Dev feedback, 30 Oct 2026). */
  emailSenderName: string
  /** Optional. */
  emailSenderAddress: string
}

export const EMPTY_CONTENT: BroadcastContent = {
  smsMessage: '',
  emailSubject: '',
  emailBody: '',
  pushTitle: '',
  pushBody: '',
  pushDeeplink: '',
  emailSenderName: '',
  emailSenderAddress: '',
}

/** The message boxes a dynamic field goes into; the deep link and the sender
 *  take none. */
export const MESSAGE_BOXES = ['pushTitle', 'pushBody', 'emailSubject', 'emailBody', 'smsMessage'] as const
export const isMessageBox = (key: string): key is (typeof MESSAGE_BOXES)[number] =>
  (MESSAGE_BOXES as readonly string[]).includes(key)

/** The status list of values (16 Oct 2026) and the BA's Broadcast Job Lifecycle
 *  (29 Oct 2026; built 2 Nov 2026):
 *  DRAFT — saved, nothing processed · QUEUED — the job is in the queue,
 *  waiting to start (was QUEUE) · PROCESSING — the job reads the file,
 *  validates it and sends row by row; a row is checked against the send time
 *  and the quiet hours first, so rows in a quiet period wait · PUBLISHED —
 *  the job has finished and its report is created; not every row was sent
 *  successfully · FAILED (reads "Error") — failed validation, or an error in
 *  Processing · CANCELLED — a Draft or Queued broadcast, cancelled.
 *  Only a Draft or a Queued broadcast can be cancelled. */
export const BROADCAST_STATUSES = ['Draft', 'Queued', 'Processing', 'Published', 'Failed', 'Cancelled'] as const
/** A status a broadcast can hold. */
export type BroadcastOwnStatus = (typeof BROADCAST_STATUSES)[number]
/** What the badge and the shared maps below take: a broadcast's statuses and
 *  `Queue`, Import's own value for its waiting step, which Import keeps showing
 *  as it did until its own session changes it (requester, 2 Nov 2026: this
 *  change is Broadcast only). Not a Broadcast status. */
export type BroadcastStatus = BroadcastOwnStatus | 'Queue'

export type Broadcast = {
  id: string
  name: string
  description: string
  /** One of Broadcast's own service codes, picked from a dropdown on Step 2
   *  (BA & Dev feedback, 30 Oct 2026; Broadcast's own list since 9 Nov 2026). */
  serviceCode: string
  channels: Channel[]
  audienceFile: string
  /** Only a Draft carries its file's text, so Edit can reopen it. */
  audienceText?: string
  recipients: number
  recipientType: RecipientType
  recipientColumn: string
  startMode: 'now' | 'schedule'
  /** `YYYY-MM-DDTHH:mm`, local time. */
  start: string
  dnd: Dnd
  status: BroadcastOwnStatus
  success: number
  failed: number
  /** Recipients still unsent when a system error stopped the broadcast
   *  (Failed). The Broadcast End that also cut recipients off is gone (BA MoM,
   *  29 Oct 2026). */
  notSent?: number
  /** Processing and inside a quiet period (the old Paused status; Processing
   *  until 28 Oct 2026, Published until 2 Nov 2026). */
  quiet?: boolean
  /** Published only: false while the report is still being generated, which
   *  starts when the status turns Published (BA MoM, 29 Oct 2026). Absent is
   *  ready. */
  reportPending?: boolean
  /** Draft only: the last Save draft or Submit from Edit did not update every
   *  stage (BA, 5 Nov 2026). The drawer offers Retry instead of Edit, and the
   *  record cannot be edited until Retry succeeds. */
  updateFailed?: boolean
  /** With `updateFailed`: the changes that update did not save. The record
   *  shows what was saved; a successful Retry applies these (16 Nov 2026). */
  pendingUpdate?: Partial<Omit<Broadcast, 'id' | 'status' | 'updateFailed' | 'pendingUpdate'>>
  content: BroadcastContent
  createdBy: string
  createdAt: string
  /** The last edit, the drawer's Updated at (BA, 6 Nov 2026; label 12 Nov
   *  2026). Absent until someone edits the broadcast: the drawer then reads
   *  the creation time. */
  updatedAt?: string
  /** Who made the last edit, the drawer's Updated by (BA Natsinee, 12 Nov
   *  2026). Absent until someone edits: the drawer then reads createdBy. */
  updatedBy?: string
}

/* The deep link is the Template fixture's; the sender name is composed
   (30 Oct 2026). */
const content = (message: string, subject = '', body = message): BroadcastContent => ({
  smsMessage: message,
  emailSubject: subject,
  emailBody: body,
  pushTitle: subject,
  pushBody: message,
  pushDeeplink: 'bualuang://notification/detail',
  emailSenderName: 'Bangkok Bank',
  emailSenderAddress: 'creditcard.loyalty.programme@bangkokbank.com',
})

const cis = { recipientType: 'cis' as const, recipientColumn: 'CIS_ID' }

const FIRST = ['Somchai', 'Araya', 'Nattapong', 'Siriporn', 'Thanapol', 'Kanya', 'Piti', 'Mana']
const LAST = ['Yimdee', 'Chaisri', 'Wongsa', 'Klaykeaw', 'Suksai', 'Thongdee', 'Chaiyo', 'Deejai']

const cisFile = (n: number) =>
  'CIS_ID,CUSTOMER_NAME,ACCOUNT_NO,AMOUNT,PROMOTION_CODE\n' +
  Array.from(
    { length: n },
    (_, i) =>
      `${200001 + i},${FIRST[i % 8]} ${LAST[(i * 3) % 8]},${String(1e9 + i * 7919).slice(0, 10)},${(250 + ((i * 37) % 2000)).toFixed(2)},NOV26`,
  ).join('\n') +
  '\n'

const directFile = (n: number) =>
  'MOBILE_NO,CUSTOMER_NAME,AMOUNT\n' +
  Array.from(
    { length: n },
    (_, i) => `08${String(10000000 + (i + 1) * 7919).slice(-8)},${FIRST[i % 8]} ${LAST[(i * 3) % 8]},${(250 + ((i * 37) % 2000)).toFixed(2)}`,
  ).join('\n') +
  '\n'

const FIXTURES: Broadcast[] = [
  /* Composed (28 Oct 2026) so every status has an Email or SMS example as
     well as a CIS ID one: this Draft, BC-0011 Queued and BC-0010 Cancelled. */
  {
    id: 'BC-0012',
    name: 'Card delivery notice',
    description: 'Tell customers their new debit card is on its way.',
    serviceCode: 'BROADCASTNOTI',
    channels: ['SMS'],
    audienceFile: 'card-delivery-mobile.csv',
    audienceText: directFile(420),
    recipients: 420,
    recipientType: 'sms',
    recipientColumn: 'MOBILE_NO',
    startMode: 'schedule',
    start: '2026-11-04T10:00',
    /* Saved with Do Not Disturb off; the update that turned it on did not
       finish, so a successful Retry brings the quiet period in (requester's
       example, 16 Nov 2026). */
    dnd: { ...DEFAULT_DND, enabled: false },
    status: 'Draft',
    /* Its last update did not finish (BA, 5 Nov 2026). Composed. */
    updateFailed: true,
    pendingUpdate: { dnd: DEFAULT_DND },
    success: 0,
    failed: 0,
    content: content('Dear ${CUSTOMER_NAME}, your new debit card will be delivered within 7 days.'),
    createdBy: 'Naree R.',
    createdAt: '2026-10-09T11:20',
  },
  {
    id: 'BC-0011',
    name: 'Fixed deposit maturity reminder',
    description: '',
    serviceCode: 'BROADCASTNOTI',
    channels: ['Email'],
    audienceFile: 'fixed-deposit-email.csv',
    recipients: 350,
    recipientType: 'email',
    recipientColumn: 'EMAIL',
    startMode: 'schedule',
    start: '2026-10-15T08:00',
    dnd: THREE_PERIOD_DND,
    status: 'Queued',
    success: 0,
    failed: 0,
    content: content('', 'Your fixed deposit is maturing', 'Dear Customer, your fixed deposit will mature on 20 October 2026.'),
    createdBy: 'Somchai J.',
    createdAt: '2026-10-09T09:05',
  },
  {
    id: 'BC-0010',
    name: 'Mobile number update request',
    description: '',
    serviceCode: 'BROADCASTNOTI',
    channels: ['SMS'],
    audienceFile: 'mobile-update.csv',
    recipients: 150,
    recipientType: 'sms',
    recipientColumn: 'MOBILE_NO',
    startMode: 'schedule',
    start: '2026-10-20T09:00',
    dnd: DEFAULT_DND,
    status: 'Cancelled',
    success: 0,
    failed: 0,
    content: content('Dear Customer, please update your mobile number at any Bangkok Bank branch.'),
    createdBy: 'Panisa R.',
    createdAt: '2026-10-08T16:30',
  },
  /* Composed (19 Oct 2026) so the list and drawer show a Failed broadcast: a
     system error stopped it while it was sending, so whoever was still waiting
     is Not sent. */
  {
    id: 'BC-0009',
    name: 'Loan payment reminder',
    description: '',
    serviceCode: 'BROADCASTNOTI',
    channels: ['Email'],
    audienceFile: 'loan-due-october.csv',
    recipients: 500,
    recipientType: 'email',
    recipientColumn: 'EMAIL',
    startMode: 'now',
    start: '2026-10-07T14:00',
    dnd: BA_DND,
    status: 'Failed',
    success: 120,
    failed: 2,
    notSent: 378,
    content: content('', 'Your loan payment is due', 'Dear Customer, your loan payment is due on 15 October 2026.'),
    createdBy: 'Naree R.',
    createdAt: '2026-10-07T13:52',
  },
  /* Composed (19 Oct 2026): a draft cancelled before it was submitted. */
  {
    id: 'BC-0008',
    name: 'Year-end promotion',
    description: '',
    serviceCode: 'BROADCASTNOTI',
    channels: ['SMS'],
    audienceFile: 'promotion-december.csv',
    recipients: 800,
    ...cis,
    startMode: 'schedule',
    start: '2026-12-01T09:00',
    /* Four periods until 6 Nov 2026 (the lunch break dropped for the three-period maximum). */
    dnd: {
      enabled: true,
      rules: [
        { id: 'dnd-weeknights', days: [1, 2, 3, 4, 5], allDay: false, from: '20:00', to: '08:00' },
        { id: 'dnd-saturday', days: [6], allDay: true, from: '00:00', to: '00:00' },
        { id: 'dnd-sunday', days: [0], allDay: true, from: '00:00', to: '00:00' },
      ],
      timeZone: 'Asia/Bangkok',
    },
    status: 'Cancelled',
    success: 0,
    failed: 0,
    content: content('Dear ${CUSTOMER_NAME}, use code ${PROMOTION_CODE} for our year-end promotion.'),
    createdBy: 'Panisa R.',
    createdAt: '2026-10-08T15:20',
  },
  {
    id: 'BC-0007',
    name: 'November statement notice',
    description: 'Draft for the November statement campaign.',
    serviceCode: 'BROADCASTNOTI',
    channels: ['Email'],
    audienceFile: 'statement-november.csv',
    audienceText: cisFile(640),
    recipients: 640,
    ...cis,
    startMode: 'schedule',
    start: '2026-11-02T09:00',
    dnd: THREE_PERIOD_DND,
    status: 'Draft',
    success: 0,
    failed: 0,
    content: content('', 'Your November statement', ''),
    createdBy: 'Panisa R.',
    createdAt: '2026-10-06T09:40',
    /* Composed (6 Nov 2026): edited after it was saved, so Last update differs. */
    updatedAt: '2026-10-10T14:05',
  },
  {
    id: 'BC-0006',
    name: 'October Customer Campaign',
    description: 'Send payment confirmation and special offer to selected customers in October.',
    serviceCode: 'BROADCASTNOTI',
    channels: ['Email', 'SMS', 'Push notification'],
    audienceFile: 'customer_list_october.csv',
    recipients: 1000,
    ...cis,
    startMode: 'schedule',
    start: '2026-10-12T09:00',
    dnd: BA_DND,
    status: 'Queued',
    success: 0,
    failed: 0,
    content: content(
      'Dear ${CUSTOMER_NAME}, your payment of THB ${AMOUNT} was successful.',
      'Special offer for ${CUSTOMER_NAME}',
    ),
    createdBy: 'Panisa R.',
    createdAt: '2026-10-05T10:12',
  },
  {
    id: 'BC-0005',
    name: 'Interest rate update',
    description: '',
    serviceCode: 'BROADCASTNOTI',
    channels: ['SMS'],
    audienceFile: 'savings-mobile.csv',
    recipients: 1000,
    recipientType: 'sms',
    recipientColumn: 'MOBILE_NO',
    startMode: 'now',
    start: '2026-10-05T10:00',
    dnd: DEFAULT_DND,
    /* Sending row by row (BA Broadcast Job Lifecycle, 2 Nov 2026; was validating
       with nothing attempted, 28 Oct 2026). Composed counts. */
    status: 'Processing',
    success: 412,
    failed: 3,
    content: content(
      'Dear Customer, effective 1 November 2026, our savings account interest rate will be updated. Thank you.',
    ),
    createdBy: 'Panisa R.',
    createdAt: '2026-10-05T10:00',
  },
  {
    id: 'BC-0004',
    name: 'Branch closure notice',
    description: 'Branch BKK-12, closed 10 October.',
    serviceCode: 'BROADCASTNOTI',
    channels: ['Push notification', 'SMS'],
    audienceFile: 'branch-bkk-12.csv',
    recipients: 860,
    ...cis,
    startMode: 'schedule',
    start: '2026-10-03T19:00',
    dnd: DEFAULT_DND,
    /* Inside the quiet period, still Processing since the BA's lifecycle
       (2 Nov 2026; was Published): the rest wait to send. */
    status: 'Processing',
    quiet: true,
    success: 402,
    failed: 3,
    content: content('Dear Customer, our branch will be closed on 10 October 2026.', 'Branch closure'),
    createdBy: 'Somchai J.',
    createdAt: '2026-10-02T11:05',
  },
  {
    id: 'BC-0003',
    name: 'App maintenance',
    description: '',
    serviceCode: 'BROADCASTNOTI',
    channels: ['Push notification'],
    audienceFile: 'mbanking-active.csv',
    recipients: 998,
    ...cis,
    startMode: 'now',
    start: '2026-09-29T08:15',
    dnd: { ...DEFAULT_DND, enabled: false },
    /* Finished, report still being generated (2 Nov 2026, composed). */
    status: 'Published',
    reportPending: true,
    success: 991,
    failed: 7,
    content: content('Bualuang mBanking will be unavailable on 30 Sep 2026, 00:00–04:00.', 'Scheduled maintenance'),
    createdBy: 'Panisa R.',
    createdAt: '2026-09-29T08:15',
  },
  {
    id: 'BC-0002',
    name: 'Credit card statement reminder',
    description: '',
    serviceCode: 'BROADCASTNOTI',
    channels: ['Email'],
    audienceFile: 'cc-statement.csv',
    recipients: 1000,
    recipientType: 'email',
    recipientColumn: 'EMAIL',
    startMode: 'schedule',
    start: '2026-09-21T07:00',
    dnd: DEFAULT_DND,
    status: 'Published',
    success: 988,
    failed: 12,
    content: content('', 'Your statement is ready', 'Your credit card statement is ready.'),
    createdBy: 'Naree R.',
    createdAt: '2026-09-19T14:30',
  },
  /* Composed, 2026-10-14. Was the deck's scenario F: the end came before every
     recipient was sent, 174 Not sent; with no Broadcast End (BA MoM, 29 Oct
     2026) every recipient was attempted. */
  {
    id: 'BC-0001',
    name: 'Savings interest rate update',
    description: 'Tell savings customers about the new interest rate.',
    serviceCode: 'BROADCASTNOTI',
    channels: ['SMS'],
    audienceFile: 'savings-customers.csv',
    recipients: 1000,
    ...cis,
    startMode: 'schedule',
    start: '2026-09-15T10:00',
    dnd: DEFAULT_DND,
    status: 'Published',
    success: 994,
    failed: 6,
    content: content('Dear Customer, effective 1 October 2026, our savings account interest rate will be updated. Thank you.'),
    createdBy: 'Panisa R.',
    createdAt: '2026-09-12T09:30',
  },
]

/** The list holds 200 broadcasts, as Notification management holds 200
 *  templates, so the list runs to four pages of 50 (requester, 4 Dec 2026).
 *  The 12 fixtures above come first, unchanged: routes, presets and docs name
 *  them by id. The rest repeat them in order with the next ids, BC-0013 to
 *  BC-0200. A repeat never carries an unfinished update, so BC-0012 stays the
 *  one Retry example. */
export const BROADCAST_COUNT = 200

export const BROADCASTS: Broadcast[] = [
  ...FIXTURES,
  ...Array.from({ length: BROADCAST_COUNT - FIXTURES.length }, (_, i): Broadcast => {
    const { updateFailed, pendingUpdate, ...fixture } = FIXTURES[i % FIXTURES.length]
    return { ...fixture, id: `BC-${String(FIXTURES.length + i + 1).padStart(4, '0')}` }
  }),
]

export const STATUS_TONE: Record<BroadcastStatus, 'caution' | 'disabled' | 'accent' | 'positive' | 'negative'> = {
  Draft: 'caution',
  Queued: 'disabled',
  Queue: 'disabled',
  Processing: 'accent',
  Published: 'positive',
  Failed: 'negative',
  Cancelled: 'disabled',
}

/** What the badge and the Status filter read. FAILED reads "Error" (UX
 *  writer, 28 Oct 2026; "System error" since the 27 Oct critique): the
 *  drawer's Delivery result also counts "Failed" recipients, and the two read
 *  as the same thing. The value stays FAILED. PROPOSAL, pending BA. */
export const STATUS_LABEL: Record<BroadcastStatus, string> = {
  Draft: 'Draft',
  Queued: 'Queued',
  Queue: 'Queue',
  Processing: 'Processing',
  Published: 'Published',
  Failed: 'Error',
  Cancelled: 'Cancelled',
}

/** Draft and Queued can be cancelled; once processing starts, not (BA MoM, 29 Oct 2026). */
export const isCancellable = (b: Broadcast) => b.status === 'Draft' || b.status === 'Queued'

/** A record whose update did not finish cannot be edited until Retry succeeds (BA, 5 Nov 2026). */
export const isEditable = (b: Broadcast) => b.status === 'Draft' && !b.updateFailed

/** A successful Retry: the unsaved changes land and the record is editable again. */
export const retryUpdate = ({ pendingUpdate, ...b }: Broadcast): Broadcast => ({ ...b, ...pendingUpdate, updateFailed: false })

/** Recipients not yet attempted: not sent, not failed, not stopped by a system error. */
export const waitingOf = (b: Broadcast) => Math.max(0, b.recipients - b.success - b.failed - (b.notSent ?? 0))

export const EMPTY = '–'
export const fmtNumber = (n: number) => n.toLocaleString('en-US')

/** The toast the list shows after Create returns, or after a draft is
 *  cancelled — held open on its preset route. */
export type ListToast = { name: string; draft: boolean; cancelled?: boolean; updated?: boolean }

/* ── delivery report ───────────────────────────────────────────────────── */

/* The drawer's Download report (BA, 2026-10-14). A broadcast here carries
 * counts, not per-recipient attempts, so the rows are made up from the counts:
 * one row per recipient, Success then Failed then Waiting to send, keyed by the
 * file's ID column. The totals always equal the drawer's. Copy is composed —
 * the original build has no report (docs/broadcast-gaps.md). */

const FAIL_REASONS: Record<Channel, string[]> = {
  SMS: ['Invalid mobile number', 'Number not reachable'],
  Email: ['Mailbox not found', 'Message rejected'],
  'Push notification': ['No active device'],
}

const recipientId = (column: string, n: number) => {
  if (/mobile|phone|tel/i.test(column)) return `08${String(10000000 + n * 7919).slice(-8)}`
  if (/e-?mail/i.test(column)) return `customer${String(n).padStart(4, '0')}@example.com`
  return `CIS${String(n).padStart(6, '0')}`
}

const csvCell = (value: string) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value)

export const deliveryReportName = (b: Broadcast) => `${b.id}-delivery-report.csv`

/** The footer offers Download report in Published alone (BA MoM, 29 Oct 2026;
 *  was once anything was attempted, Error included). */
export const reportOffered = (b: Broadcast) => b.status === 'Published'
/** It works only once the report is generated, which starts when the status
 *  turns Published. */
export const reportReady = (b: Broadcast) => reportOffered(b) && !b.reportPending

export function deliveryReportCsv(b: Broadcast): string {
  const waiting = waitingOf(b)
  const reasons = b.channels.flatMap((c) => FAIL_REASONS[c])
  const rows = [[b.recipientColumn, 'Channel', 'Result', 'Reason']]
  let n = 0
  const add = (count: number, result: string, reason: (i: number) => string) => {
    for (let i = 0; i < count; i++) rows.push([recipientId(b.recipientColumn, ++n), b.channels.join(', '), result, reason(i)])
  }
  add(b.success, 'Success', () => '')
  add(b.failed, 'Failed', (i) => reasons[i % reasons.length])
  add(b.notSent ?? 0, 'Not sent', () => 'System error')
  add(waiting, 'Waiting to send', () => '')
  return rows.map((row) => row.map(csvCell).join(',')).join('\n') + '\n'
}
