import { BROADCASTS, isCancellable, reportReady } from '@/data/broadcast'
import flow from './flow-cnh-phase2.json'

/* Prototype runner only — the states each screen can be opened in, so the
 * Prototype control's Screen state group can switch the screen on show into
 * its loading, error, empty and dialog states (requester, 20 Oct 2026; brought
 * up to the 28 Oct routes). Every state is a route App.tsx already draws; this
 * file only lists them. A label comes from the webds flow archive (cnh-phase2)
 * when the archive draws that route, else it is composed here. Not product UI. */

export type Kind = 'Default' | 'Data' | 'Loading' | 'Empty' | 'Error' | 'Dialog' | 'Toast'
export const KINDS: readonly Kind[] = ['Default', 'Data', 'Loading', 'Empty', 'Error', 'Dialog', 'Toast']

export type ScreenState = { route: string; label: string; kind: Kind }
export type Screen = { name: string; states: ScreenState[] }

/** The archive's label up to its first " — ", keyed by route. */
const FLOW_LABEL = new Map(
  (flow.nodes as { route?: string; label: string }[]).filter((n) => n.route).map((n) => [n.route!, n.label.split(' — ')[0]]),
)

/** `own` keeps the label given here where the archive's head would only repeat the screen name or another state's. */
const s = (route: string, kind: Kind, label: string, own = false): ScreenState => ({
  route,
  kind,
  label: own ? label : (FLOW_LABEL.get(route) ?? label),
})

const NOTIFICATION_LIST: Screen = {
  name: 'Notification list',
  states: [
    s('#/list', 'Default', 'The list'),
    s('#/list/import-menu', 'Dialog', 'Import menu open', true),
    s('#/list/loading', 'Loading', 'Loading'),
    s('#/list/error', 'Error', 'Unable to get information'),
    s('#/list/empty', 'Empty', 'No templates'),
  ],
}

const IMPORT: Screen = {
  name: 'Import templates',
  states: [
    s('#/list/import', 'Default', 'Import dialog'),
    s('#/list/import/selected', 'Data', 'File selected'),
    s('#/list/import/uploading', 'Loading', 'Uploading'),
    s('#/list/import/no-file', 'Error', 'Import pressed with no file'),
    s('#/list/import/too-large', 'Error', 'File over 10 MB'),
    s('#/list/import/failure', 'Dialog', 'Unable to import templates'),
    s('#/list/import/duplicate', 'Dialog', 'Replace imported templates?'),
    s('#/list/import/processing', 'Toast', 'Submitted: Import in progress toast'),
    s('#/list/import/process-failed', 'Error', 'Import fails on the server (proposal): Error on View import status'),
    s('#/list/import/success', 'Data', 'Import done, new templates on the list'),
  ],
}

/** Import Template (BA & Dev deck, 30 Oct 2026): the list and one drawer per status. */
const IMPORT_TEMPLATE: Screen = {
  name: 'Import Template',
  states: [
    s('#/import-template', 'Default', 'Import Template list', true),
    s('#/import-template/view/IMP-0012', 'Data', 'Drawer: Queue', true),
    s('#/import-template/view/IMP-0011', 'Data', 'Drawer: Processing', true),
    s('#/import-template/view/IMP-0010', 'Data', 'Drawer: Published, report being generated', true),
    s('#/import-template/view/IMP-0009', 'Data', 'Drawer: Published, report ready', true),
    s('#/import-template/view/IMP-0007', 'Data', 'Drawer: Published, nothing failed', true),
    s('#/import-template/loading', 'Loading', 'Loading', true),
    s('#/import-template/empty', 'Empty', 'No files imported', true),
    s('#/import-template/error', 'Error', 'Unable to get information', true),
    s('#/import-template/view/IMP-0008', 'Error', 'Drawer: Error', true),
    s('#/import-template/view/IMP-0009/download', 'Dialog', 'Download the import report?', true),
    s('#/import-template/view/IMP-0009/download/fail', 'Dialog', 'Unable to download', true),
    s('#/import-template/import', 'Dialog', 'Import (PROPOSAL)', true),
  ],
}

const CREATE_NOTIFICATION: Screen = {
  name: 'Create notification',
  states: [
    s('#/create', 'Default', 'Empty form'),
    s('#/create/loading', 'Loading', 'Loading'),
    s('#/create/fail', 'Error', 'Save fails on the next press'),
  ],
}

/** Edit by link to a broadcast that is no longer a Draft: Unable to edit (dev, 3 Dec 2026). */
const NOT_EDITABLE_DEMO = 'BC-0011'

const editBroadcast = (id: string): Screen => {
  const b = BROADCASTS.find((x) => x.id === id)
  /* A non-Draft's page lists the demo Draft's states, with its own link in place of the demo one. */
  const draft = b && b.status !== 'Draft' ? 'BC-0007' : id
  const notDraft = b && b.status !== 'Draft' ? id : NOT_EDITABLE_DEMO
  /* A Draft whose last update did not finish opens locked, with Retry save (16 Nov 2026). */
  const locked = BROADCASTS.find((x) => x.id === draft)?.updateFailed
  return {
    name: 'Edit broadcast',
    states: [
      s(`#/broadcast/edit/${draft}`, 'Default', locked ? 'Locked: update not completed' : 'The draft'),
      s(`#/broadcast/edit/${draft}/loading`, 'Loading', 'Loading'),
      ...(locked
        ? [
            s(`#/broadcast/edit/${draft}/updated`, 'Toast', 'Retry successful'),
            s(`#/broadcast/edit/${draft}/retry-fail`, 'Error', 'Unable to update the broadcast', true),
          ]
        : [
            s(`#/broadcast/edit/${draft}/fail`, 'Error', 'Submit fails on the next press'),
            s(`#/broadcast/edit/${draft}/changed`, 'Error', 'Submitted by someone else: Unable to edit on the next save'),
            s(`#/broadcast/edit/${draft}/changed-dialog`, 'Dialog', 'Unable to edit: submitted by someone else'),
          ]),
      s(`#/broadcast/edit/${notDraft}`, 'Error', 'Unable to edit: opened by link, no longer a Draft'),
    ],
  }
}

const editNotification = (id: string): Screen => ({
  name: 'Edit notification',
  states: [s(`#/edit/${id}`, 'Default', 'The record'), s(`#/edit/${id}/fail`, 'Error', 'Save fails on the next press')],
})

const BROADCAST_LIST: Screen = {
  name: 'Broadcast list',
  states: [
    s('#/broadcast', 'Default', 'Broadcast list'),
    s('#/broadcast/loading', 'Loading', 'Loading'),
    s('#/broadcast/empty', 'Empty', 'No broadcasts'),
    s('#/broadcast/error', 'Error', 'Unable to get information'),
    s('#/broadcast/download/fail', 'Error', 'Download fails on the next press'),
    s('#/broadcast/download', 'Dialog', 'Download the delivery report?'),
    s('#/broadcast/submitted', 'Toast', 'Broadcast submitted'),
    s('#/broadcast/draft-saved', 'Toast', 'Draft saved'),
    s('#/broadcast/cancelled', 'Toast', 'Broadcast cancelled'),
    s('#/broadcast/download-success', 'Toast', 'Download Success'),
    s('#/broadcast/download-failed', 'Dialog', 'Unable to download'),
  ],
}

/** The drawer over the list: Cancel's states on a Draft or Queued, Download's where the report is ready. */
const broadcastDetail = (id: string): Screen => {
  const b = BROADCASTS.find((x) => x.id === id)
  const view = `#/broadcast/view/${id}`
  return {
    name: `Broadcast ${id}`,
    states: [
      s(view, 'Default', 'Opened', true),
      ...(b?.status === 'Draft' ? [s(`${view}/asap`, 'Data', 'Saved with Send as soon as possible', true)] : []),
      ...(b && isCancellable(b)
        ? [s(`${view}/cancel-fail`, 'Error', 'Unable to cancel the broadcast', true), s(`${view}/cancel`, 'Dialog', 'Cancel this broadcast?', true)]
        : []),
      ...(b?.updateFailed
        ? [s(`${view}/updated`, 'Toast', 'Retry successful'), s(`${view}/retry-fail`, 'Error', 'Unable to update the broadcast', true)]
        : []),
      ...(b && reportReady(b)
        ? [
            s(`${view}/download/fail`, 'Error', 'Download fails on the next press', true),
            s(`${view}/download`, 'Dialog', 'Download the delivery report?', true),
          ]
        : []),
    ],
  }
}

const CREATE_BROADCAST: Screen = {
  name: 'Create broadcast',
  states: [
    s('#/broadcast/create', 'Default', 'Empty', true),
    s('#/broadcast/create/cis', 'Data', 'CIS ID'),
    s('#/broadcast/create/email', 'Data', 'Email'),
    s('#/broadcast/create/sms', 'Data', 'SMS'),
    s('#/broadcast/create/step1-filled', 'Data', 'Step 1 filled'),
    s('#/broadcast/create/filled', 'Data', 'Filled'),
    s('#/broadcast/create/quiet', 'Data', 'Start in the quiet period'),
    s('#/broadcast/create/dnd-rules', 'Data', 'Start on a weekend, BA DND rules'),
    s('#/broadcast/create/dnd-all-week', 'Data', 'DND every day, all day'),
    s('#/broadcast/create/dnd-all-week-hours', 'Data', 'DND every day, all day: hours add up'),
    s('#/broadcast/create/dnd-all-week-submit', 'Error', 'DND every day, all day: Unable to submit', true),
    s('#/broadcast/create/dnd-all-week-draft', 'Error', 'DND every day, all day: Unable to save the draft', true),
    s('#/broadcast/create/large-file', 'Data', 'Large file, 100 × 55'),
    s('#/broadcast/create/long-message', 'Data', 'Long messages, CIS ID'),
    s('#/broadcast/create/long-message-email', 'Data', 'Long message, Email'),
    s('#/broadcast/create/long-message-sms', 'Data', 'Long message, SMS'),
    s('#/broadcast/create/loading', 'Loading', 'Loading'),
    s('#/broadcast/create/load-fail', 'Error', 'Unable to load information'),
    s('#/broadcast/create/checking', 'Loading', 'Checking file…'),
    s('#/broadcast/create/submitting', 'Loading', 'Submitting'),
    s('#/broadcast/create/file-error', 'Error', 'File cannot be read'),
    s('#/broadcast/create/errors', 'Error', 'Every section marked'),
    s('#/broadcast/create/no-channel', 'Error', 'Step 1 filled, Submit pressed'),
    s('#/broadcast/create/channel-typing', 'Error', 'A channel on and typed in'),
    s('#/broadcast/create/channel-errors', 'Error', 'Channel typed in, Submit pressed'),
    s('#/broadcast/create/draft-errors', 'Error', 'Save draft, every section marked'),
    s('#/broadcast/create/draft-file-blocked', 'Error', 'Unable to save the draft, file cannot be used'),
    s('#/broadcast/create/over-max', 'Error', 'Every text field over its maximum'),
    s('#/broadcast/create/unknown-field', 'Error', 'Dynamic field not in the file'),
    s('#/broadcast/create/invalid-sender-email', 'Error', 'Sender email address not an email'),
    s('#/broadcast/create/no-column', 'Error', 'No ID column selected'),
    s('#/broadcast/create/schedule-empty', 'Error', 'Schedule with no start'),
    s('#/broadcast/create/schedule-past', 'Error', 'Start in the past'),
    s('#/broadcast/create/dnd-errors', 'Error', 'Quiet period: no day, same start and end'),
    s('#/broadcast/create/file-blocked', 'Error', 'Unable to submit, file cannot be used'),
    s('#/broadcast/create/check-fail', 'Error', 'Unable to submit, file check failed', true),
    s('#/broadcast/create/fail', 'Error', 'Submit fails on the next press'),
    s('#/broadcast/create/fail-dialog', 'Error', 'Unable to submit'),
    s('#/broadcast/create/leave', 'Dialog', 'Leave this page?'),
  ],
}

/** The screen a route belongs to, or null when it has no other state. */
export function screenOf(hash: string): Screen | null {
  if (hash === '' || hash === '#/' || /^#\/list(\/(loading|error|empty|import-menu))?$/.test(hash)) return NOTIFICATION_LIST
  if (/^#\/list\/import(\/[a-z-]+)?$/.test(hash)) return IMPORT
  if (/^#\/import-template(\/(loading|error|empty|import|view\/[A-Z]+-[A-Z]?\d+(\/download(\/fail)?)?))?$/.test(hash)) return IMPORT_TEMPLATE
  if (/^#\/create(\/[a-z]+)?$/.test(hash)) return CREATE_NOTIFICATION
  const edit = hash.match(/^#\/edit\/([^/]+)/)
  if (edit) return editNotification(edit[1])
  if (/^#\/broadcast(\/(loading|error|empty|submitted|draft-saved|cancelled|download(\/fail)?|download-success|download-failed))?$/.test(hash))
    return BROADCAST_LIST
  const editB = hash.match(/^#\/broadcast\/edit\/([A-Z]+-\d+)/)
  if (editB) return editBroadcast(editB[1])
  const view = hash.match(/^#\/broadcast\/view\/([A-Z]+-\d+)/)
  if (view) {
    const detail = broadcastDetail(view[1])
    return detail.states.length > 1 ? detail : null
  }
  if (/^#\/broadcast\/create(\/[a-z0-9-]+)?$/.test(hash)) return CREATE_BROADCAST
  return null
}

/** The state on show: an exact route, the bare list for `#/`, the initial import for `/initial`. */
export const stateOf = (screen: Screen, hash: string) => {
  const h = hash === '' || hash === '#/' ? '#/list' : hash === '#/list/import/initial' ? '#/list/import' : hash
  return screen.states.find((st) => st.route === h)
}
