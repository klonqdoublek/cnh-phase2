import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BROADCAST_COPY,
  isEmail,
  DEFAULT_DND,
  EMPTY_CONTENT,
  dndRule,
  checkAudience,
  fieldsOf,
  isMessageBox,
  unknownTokens,
  dndNeverSends,
  firstSend,
  idKind,
  DND_MAX_PERIODS,
  TYPE_CHANNEL,
  readAudience,
  readAudienceFile,
  type AudienceResult,
  type Broadcast,
  type BroadcastContent,
  type BroadcastOwnStatus,
  type Dnd,
  type DndRule,
  type RecipientCheck,
  type RecipientType,
} from '@/data/broadcast'
import { formSeed, type FormPreset, type FormSeed } from '@/data/broadcast-presets'
import { CHANNELS, type Channel } from '@/data/templates'
import type { SaveKind } from '../BroadcastWizard'

/* The Create / Edit broadcast form's state and rules — `useBroadcastForm` in the
 * original build, ported as is. Waits are the original's: the file is "checked"
 * for 600 ms, a submit takes 900 ms. Since 19 Oct 2026 (BA) a pick checks only
 * type and size; Submit reads the whole file, for the same 600 ms, before the
 * confirm dialog. */

const CHECK_MS = 600
const CREATE_MS = 900

export const CHANNEL_FIELDS: Record<Channel, (keyof BroadcastContent)[]> = {
  'Push notification': ['pushTitle', 'pushBody', 'pushDeeplink'],
  Email: ['emailSubject', 'emailBody', 'emailSenderName', 'emailSenderAddress'],
  SMS: ['smsMessage'],
}
/** Optional, as on the Template form: only their maximum is checked. */
/* Sender email address is required since 27 Nov 2026 (BA Natsinee; optional
   from 30 Oct, as the Template form). */
const OPTIONAL: (keyof BroadcastContent)[] = ['pushDeeplink']
/** Each message box's maximum — the Template form's TH fields, which draft 2.2
 *  (Figma 85:19401, 15 Oct 2026) copies into the channel cards. */
export const CONTENT_MAX: Record<keyof BroadcastContent, number> = {
  pushTitle: 255,
  pushBody: 2048,
  emailSubject: 255,
  emailBody: 2048,
  smsMessage: 800,
  pushDeeplink: 2048,
  emailSenderName: 255,
  emailSenderAddress: 255,
}

/** A field over its maximum. Shown live while typing (V.4.3) and checked
 *  again on Submit, which stays blocked until it is fixed; typing past the
 *  maximum is allowed and the counter keeps counting (requester, 30 Nov 2026:
 *  real-time plus Submit on every field, Broadcast name and Description too;
 *  27 Nov it was Submit only). Length is the only rule
 *  (BA sync, 9 Nov 2026: every input field checks its max characters only; the
 *  V.4.3 allowed list and forbidden runs are gone, to let users type any
 *  character). */
export function textProblem(key: keyof BroadcastContent, value: string) {
  return value.length > CONTENT_MAX[key] ? BROADCAST_COPY.msgMax(CONTENT_MAX[key]) : undefined
}
const overMax = (value: string, max: number) => (value.length > max ? BROADCAST_COPY.msgMax(max) : undefined)
const LIVE = (message: string) => /^Maximum \d+ characters allowed\.$/.test(message)
/** Live error first, else the last Submit's that is not a length error (a
 *  length error follows the text as it changes). */
const shown = (live: string | undefined, kept: string | undefined) => live ?? (kept && !LIVE(kept) ? kept : undefined)

export type FormErrors = Partial<
  Record<
    | 'name'
    | 'description'
    | 'serviceCode'
    | 'file'
    | 'channels'
    | 'column'
    | 'dnd'
    | keyof BroadcastContent
    | 'startDate'
    | 'startTime'
    | `dndDays:${string}`
    | `dndTime:${string}`,
    string
  >
>
export type ErrorKey = keyof FormErrors

const pad = (n: number) => String(n).padStart(2, '0')
/** `YYYY-MM-DD` of a local date. */
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const iso = (d: Date) => `${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`
/** A `YYYY-MM-DD` date and an `HH:mm` time, as a local moment. */
const combine = (date: string, time: string) => {
  if (!date || !time) return null
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  return new Date(y, m - 1, d, hh, mm, 0, 0)
}

const fromDraft = (b: Broadcast): FormSeed => ({
  serviceCode: b.serviceCode,
  file: b.audienceText === undefined ? undefined : { name: b.audienceFile, text: b.audienceText },
  recipientType: b.recipientType,
  column: b.recipientColumn,
  channels: b.channels,
  name: b.name,
  description: b.description,
  content: b.content,
  mode: b.startMode,
  dnd: b.dnd,
})

export function useBroadcastForm({
  onCreate,
  failNext,
  changedNext,
  changedHeld,
  preset,
  initial,
  adaptSeed = (s) => s,
}: {
  onCreate: (broadcast: Omit<Broadcast, 'id'>, kind: SaveKind) => void
  failNext?: boolean
  /** Edit (`…/changed`): someone else submits this Draft while the page is open, so
   *  the next Save draft or Submit finds it no longer a Draft (dev, 3 Dec 2026). */
  changedNext?: boolean
  /** That dialog already open (`…/changed-dialog`). */
  changedHeld?: boolean
  preset?: FormPreset
  initial?: Broadcast
  /** Prototype only: lets the Prototype control swap the seeded file. */
  adaptSeed?: (seed: FormSeed) => FormSeed
}) {
  const [seed] = useState<FormSeed>(() => adaptSeed(initial ? fromDraft(initial) : preset ? formSeed(preset) : {}))
  /* Errors are the last Submit's (or Save draft's) and stay until the next
   * one, while the user types or switches a channel on: CNH Phase 1 "Error
   * behavior" (Figma JjvzdUwg5LlKHDQvo2fny0 123:95723, requester 22 Oct 2026).
   * Only a field that goes away (a channel switched off, a quiet period
   * removed, Send as soon as possible) drops its error. */
  const [errors, setErrors] = useState<FormErrors>(() => (seed.errors as FormErrors) ?? {})
  const [name, setName] = useState(seed.name ?? '')
  const [description, setDescription] = useState(seed.description ?? '')
  const [serviceCode, setServiceCode] = useState(seed.serviceCode ?? '')
  const [file, setFile] = useState<File | null>(() =>
    seed.file ? new File([seed.file.text], seed.file.name, { type: 'text/csv' }) : null,
  )
  const [read, setRead] = useState<AudienceResult | null>(() =>
    seed.file ? readAudience(seed.file.name, seed.file.text) : null,
  )
  const [fileText, setFileText] = useState(seed.file?.text ?? '')
  const [recipientType, setType] = useState<RecipientType>(seed.recipientType ?? 'cis')
  const [column, setColumn] = useState(seed.column ?? '')
  const [channels, setChannels] = useState<Channel[]>(seed.channels ?? [])
  const [content, setContent] = useState<BroadcastContent>(seed.content ?? EMPTY_CONTENT)
  const [mode, setMode] = useState<'now' | 'schedule'>(seed.mode ?? 'now')
  const draftStart = initial?.startMode === 'schedule' ? new Date(initial.start) : null
  const [startDate, setStartDate] = useState(() => {
    if (draftStart) return ymd(draftStart)
    if (seed.start) {
      const d = new Date()
      d.setDate(d.getDate() + seed.start.inDays)
      return ymd(d)
    }
    return ''
  })
  const [startTime, setStartTime] = useState(() =>
    draftStart ? `${pad(draftStart.getHours())}:${pad(draftStart.getMinutes())}` : (seed.start?.time ?? ''),
  )
  // New broadcasts start with Do Not Disturb off; its default period waits, disabled, under the switch (requester, 22 Oct 2026).
  const [dnd, setDnd] = useState<Dnd>(seed.dnd ?? { ...DEFAULT_DND, enabled: false })
  const [leaveOpen, setLeaveOpen] = useState(seed.open === 'leave')
  const [creating, setCreating] = useState(seed.open === 'submitting')
  const [failed, setFailed] = useState(seed.open === 'fail')
  const [failPending, setFailPending] = useState(!!failNext)
  /** Which button started the checks: Save draft runs Submit's (BA Natsinee,
   *  30 Nov 2026), then saves a Draft instead of queueing it. */
  const [action, setAction] = useState<'submit' | 'draft'>(seed.action ?? 'submit')
  /* The timers read the button through a ref: their closures predate setAction. */
  const actionRef = useRef(action)
  /** The system's answer when the quiet periods leave no time to send. */
  const [dndFail, setDndFail] = useState<'submit' | 'draft' | null>(
    seed.open === 'dnd-submit' ? 'submit' : seed.open === 'dnd-draft' ? 'draft' : null,
  )
  /** Unable to edit: the server finds the broadcast is no longer a Draft. */
  const [notEditable, setNotEditable] = useState(!!changedHeld)

  const audience = read && read.ok ? read.audience : null
  const kind = idKind(recipientType)
  /** The full read on Submit; a preset that opens on its result runs it on arrival. */
  const [arrival] = useState(() =>
    seed.open === 'blocked' && audience && column
      ? checkAudience(audience, column, kind)
      : null,
  )
  const [check, setCheck] = useState<RecipientCheck | null>(arrival?.ok ? arrival.check : null)
  const [readingFile, setReadingFile] = useState(seed.open === 'checking')
  const [blocked, setBlocked] = useState<string | null>(arrival && !arrival.ok ? arrival.message : null)
  const [checkFailed, setCheckFailed] = useState(seed.open === 'check-fail')
  const fields = useMemo(() => fieldsOf(audience, column), [audience, column])
  const checking = file !== null && read === null
  const dirty = !!(file || name || description || serviceCode || channels.length || Object.values(content).some(Boolean))
  /* Edit: Save draft stays disabled until at least one value differs from the
   * draft as opened, as CNH Phase 1 Update (requester, 4 Nov 2026). Submit stays
   * enabled, so a complete draft can be submitted unchanged. */
  const values = JSON.stringify([
    name, description, serviceCode, file?.name ?? '', fileText, recipientType, column,
    [...channels].sort(), content, mode, startDate, startTime, dnd,
  ])
  const [opened] = useState(values)
  const changed = values !== opened
  /* CIS ID offers every channel on its own switch; Email and SMS send by that one channel. */
  const offered = recipientType === 'cis' ? [...CHANNELS] : [TYPE_CHANNEL[recipientType]]

  const clear = (...keys: ErrorKey[]) =>
    setErrors((prev) => {
      const next = { ...prev }
      for (const k of keys) delete next[k]
      return next
    })
  const setC = (key: keyof BroadcastContent) => (v: string) => setContent((c) => ({ ...c, [key]: v }))

  /** Two or more files dropped at once: none is taken and the zone holds
   *  "1 File Only" until one file is dropped or chosen (BA MoM, 29 Oct 2026, as
   *  Import; was: the first file was taken and the rest dropped silently). */
  const [tooMany, setTooMany] = useState(false)

  const pick = (list: FileList | null | undefined) => {
    if (list && list.length > 1) return setTooMany(true)
    const f = list?.[0]
    if (!f) return
    setTooMany(false)
    setFile(f)
    setRead(null)
    setFileText('')
    setColumn('')
    f.text().then(setFileText, () => setFileText(''))
    readAudienceFile(f).then((result) => window.setTimeout(() => setRead(result), CHECK_MS))
  }
  const clearFile = () => {
    setFile(null)
    setRead(null)
    setFileText('')
    setColumn('')
  }

  const setRecipientType = (type: RecipientType) => {
    setType(type)
    /* Email and SMS are always on their one channel; back on CIS ID, that channel stays on. */
    if (type !== 'cis') setChannels([TYPE_CHANNEL[type]])
    setColumn('')
    clear('channels')
  }
  const toggleChannel = (channel: Channel, on: boolean) => {
    setChannels((prev) => (on ? CHANNELS.filter((c) => c === channel || prev.includes(c)) : prev.filter((c) => c !== channel)))
    if (!on) clear(...CHANNEL_FIELDS[channel])
  }
  /** A channel card's switch, on CIS ID only. */
  const setChannel = toggleChannel

  const start = mode === 'now' ? new Date() : combine(startDate, startTime)
  const first = start ? firstSend(start, dnd) : null
  const waits = !!(start && first && first.getTime() !== start.getTime())
  /** Do Not Disturb leaves no time to send. No warning on the form and Submit
   *  stays enabled; the system answers on Submit or Save draft (BA Natsinee, 12 Nov 2026). */
  const neverSends = useMemo(() => dndNeverSends(dnd), [dnd])

  const setDndEnabled = (enabled: boolean) => {
    setDnd((d) => ({ ...d, enabled }))
    clear(...dnd.rules.flatMap((r) => [`dndDays:${r.id}`, `dndTime:${r.id}`] as ErrorKey[]))
  }
  const setDndTimeZone = (timeZone: string) => setDnd((d) => ({ ...d, timeZone }))
  const setDndRule = (id: string, part: Partial<DndRule>) => {
    setDnd((d) => ({ ...d, rules: d.rules.map((r) => (r.id === id ? { ...r, ...part } : r)) }))
  }
  const addDndRule = () =>
    setDnd((d) => (d.rules.length >= DND_MAX_PERIODS ? d : { ...d, rules: [...d.rules, dndRule()] }))
  const removeDndRule = (id: string) => {
    setDnd((d) => ({ ...d, rules: d.rules.filter((r) => r.id !== id) }))
    clear(`dndDays:${id}`, `dndTime:${id}`)
  }

  const validate = () => {
    const e: FormErrors = {}
    if (!name.trim()) e.name = BROADCAST_COPY.required
    else if (name.length > 100) e.name = BROADCAST_COPY.msgMax(100)
    if (description.length > 250) e.description = BROADCAST_COPY.msgMax(250)
    if (!serviceCode) e.serviceCode = BROADCAST_COPY.required
    if (!file) e.file = BROADCAST_COPY.noFile
    else if (read && !read.ok) e.file = read.message
    if (!channels.length) e.channels = BROADCAST_COPY.noChannel
    if (audience?.headers.length && !column) e.column = BROADCAST_COPY.noColumn
    for (const c of channels)
      for (const k of CHANNEL_FIELDS[c])
        if (!content[k].trim()) {
          if (!OPTIONAL.includes(k)) e[k] = BROADCAST_COPY.required
        }
        else if (textProblem(k, content[k])) e[k] = textProblem(k, content[k])
        else if (k === 'emailSenderAddress' && !isEmail(content[k])) e[k] = BROADCAST_COPY.invalidEmail
        else if (audience && isMessageBox(k)) {
          /* A field the file has no column for — left behind when the file or
             its ID column changed — would send as typed (requester, 1 Nov 2026). */
          const missing = unknownTokens(content[k], fields)
          if (missing.length) e[k] = BROADCAST_COPY.unknownField(missing)
        }
    if (mode === 'schedule') {
      if (!startDate) e.startDate = BROADCAST_COPY.required
      if (!startTime) e.startTime = BROADCAST_COPY.required
      if (start && start <= new Date()) e.startDate = BROADCAST_COPY.startPast
    }
    if (dnd.enabled)
      for (const rule of dnd.rules) {
        if (!rule.days.length) e[`dndDays:${rule.id}`] = BROADCAST_COPY.dndNoDay
        if (!rule.allDay && rule.from === rule.to) e[`dndTime:${rule.id}`] = BROADCAST_COPY.dndSame
      }
    return e
  }

  const scrollToError = (root: HTMLElement | null) =>
    requestAnimationFrame(() =>
      root?.querySelector('[data-error="true"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
    )

  /** Read the whole file: a file that cannot be used blocks the broadcast,
   *  otherwise it is submitted at once. No confirm dialog and no wrong-column
   *  check (BA, 12 Nov 2026): the file's data cannot be validated before Submit,
   *  so Submit submits and the job reads the file after it. */
  const readFile = () => {
    if (!audience) return
    setCheck(null)
    setReadingFile(true)
    window.setTimeout(() => {
      setReadingFile(false)
      const result = checkAudience(audience, column, kind)
      if (!result.ok) return setBlocked(result.message)
      /* The system validates the quiet periods with the rest (BA Natsinee,
         12 Nov 2026), for Submit and Save draft alike (30 Nov 2026). */
      if (neverSends) return setDndFail(actionRef.current)
      setCheck(result.check)
      create(result.check)
    }, CHECK_MS)
  }

  /** Close on the blocked dialog: the reason stays on Step 2, scrolled to. */
  const closeBlocked = () => {
    if (blocked) setErrors((prev) => ({ ...prev, file: blocked }))
    setBlocked(null)
    scrollToError(document.body)
  }

  /** Try again on the blocked dialog: Submit's read runs again. */
  const retryBlocked = () => {
    setBlocked(null)
    readFile()
  }

  /** Submit and Save draft run the same checks, in the same order (BA
   *  Natsinee, 30 Nov 2026: "Validate all Require field as submit button";
   *  a draft missing them left the list's columns blank). */
  const run = (next: 'submit' | 'draft', root: HTMLElement | null) => {
    if (checking || readingFile) return
    setAction(next)
    actionRef.current = next
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return scrollToError(root)
    readFile()
  }
  const submit = (root: HTMLElement | null) => run('submit', root)

  const record = (status: BroadcastOwnStatus, checked = check): Omit<Broadcast, 'id'> => ({
    name: name.trim(),
    description: description.trim(),
    serviceCode,
    channels: CHANNELS.filter((c) => channels.includes(c)),
    audienceFile: file?.name ?? '',
    audienceText: file ? fileText : undefined,
    recipients: checked?.valid ?? 0,
    recipientType,
    recipientColumn: column,
    startMode: mode,
    start: iso(start ?? new Date()),
    dnd,
    status,
    success: 0,
    failed: 0,
    content,
    createdBy: initial?.createdBy ?? 'Panisa R.',
    createdAt: initial?.createdAt ?? iso(new Date()),
    /* Edit stamps the last update and its author (6 and 12 Nov 2026); a new
       broadcast has none yet. The signed-in user is the fixture's Panisa R. */
    ...(initial ? { updatedAt: iso(new Date()), updatedBy: 'Panisa R.' } : {}),
  })

  /** `checked` is the read Submit just made; Try again reuses the stored one. */
  const create = (checked = check) => {
    setCreating(true)
    window.setTimeout(() => {
      setCreating(false)
      if (changedNext) return setNotEditable(true)
      if (failPending) {
        setFailPending(false)
        setFailed(true)
        return
      }
      /* Submit is accepted into the queue (Queued); the job then reads the file,
         validates it and sends (Processing), and Published ends it (BA Broadcast Job
         Lifecycle, 29 Oct 2026; built 2 Nov 2026). Before, sending now went straight to Processing. */
      if (actionRef.current === 'draft') return onCreate(record('Draft', checked), 'draft')
      onCreate(record('Queued', checked), 'submit')
    }, CREATE_MS)
  }

  /** Save draft = Submit without sending: every check, then the save. Until
   *  30 Nov 2026 it needed the name only. */
  const saveDraft = (root: HTMLElement | null) => run('draft', root)

  const closeDndFail = () => setDndFail(null)
  /** Edit on that dialog: back to the Do Not Disturb card. */
  const editDnd = () => {
    setDndFail(null)
    requestAnimationFrame(() =>
      document.querySelector('[aria-label="Do Not Disturb"]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }),
    )
  }

  useEffect(() => {
    if (seed.press === 'submit') submit(null)
    if (seed.press === 'draft') saveDraft(null)
    // Runs once: a preset presses its button on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** The error a message field shows: over its maximum right now (live), else
   *  the last Submit's (required, unknown field), which stays until the next
   *  Submit. An off card shows none: what was typed is kept, unchecked. */
  const fieldError = (key: keyof BroadcastContent, on: boolean) =>
    on ? shown(textProblem(key, content[key]), errors[key]) : undefined
  /** Broadcast name and Description the same way (requester, 30 Nov 2026). */
  const nameError = shown(overMax(name, 100), errors.name)
  const descriptionError = shown(overMax(description, 250), errors.description)

  return {
    fieldError,
    nameError,
    descriptionError,
    editing: !!initial,
    errors,
    clear,
    setC,
    name,
    setName,
    description,
    setDescription,
    serviceCode,
    setServiceCode,
    file,
    read,
    audience,
    check,
    checking,
    pick,
    tooMany,
    clearFile,
    recipientType,
    setRecipientType,
    column,
    setColumn,
    kind,
    offered,
    channels,
    toggleChannel,
    setChannel,
    content,
    fields,
    mode,
    setMode,
    startDate,
    setStartDate,
    startTime,
    setStartTime,
    start,
    first,
    neverSends,
    waits,
    dnd,
    setDndEnabled,
    setDndTimeZone,
    setDndRule,
    addDndRule,
    removeDndRule,
    dirty,
    changed,
    leaveOpen,
    setLeaveOpen,
    readingFile,
    readFile,
    dndFail,
    closeDndFail,
    editDnd,
    blocked,
    action,
    closeBlocked,
    retryBlocked,
    checkFailed,
    setCheckFailed,
    creating,
    notEditable,
    failed,
    setFailed,
    submit,
    create,
    saveDraft,
  }
}

export type BroadcastForm = ReturnType<typeof useBroadcastForm>
