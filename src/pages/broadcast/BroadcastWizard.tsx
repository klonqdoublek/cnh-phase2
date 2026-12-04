import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Alert } from '@/bbl/alert'
import { Button } from '@/bbl/button'
import { Icon } from '@/bbl/icon'
import { OutlineButton } from '@/bbl/outline-button'
import { SpinnerLoader } from '@/bbl/building-block-spinner-loader'
import { ConfirmDialog } from '@/patterns/confirm-dialog'
import { ConsolePage } from '@/patterns/console-page'
import { BROADCAST_COPY, type Broadcast } from '@/data/broadcast'
import { ListToast } from './list/ListToast'
import type { FormPreset } from '@/data/broadcast-presets'
import { Dialogs } from './create/Dialogs'
import { AudienceFile, BasicInfo, ChannelAlert, Delivery, DndCard, MessageContent, Section, type FocusRef } from './create/sections'
import { useBroadcastForm } from './create/useBroadcastForm'
import { PAGE_COLUMN } from './create/fields'
import { cn } from '@/lib/cn'
import { seedWithColumns, useColumns } from '@/prototype/audience-fields'

export type SaveKind = 'draft' | 'submit'

export type BroadcastWizardProps = {
  /** Edit: the Draft reopened, saved back under its own id. */
  initial?: Broadcast
  failNext?: boolean
  /** Edit (`…/changed`): the next Save draft or Submit finds the broadcast submitted by someone else. */
  changedNext?: boolean
  /** `…/changed-dialog`: that Unable to edit held open over the filled form (task flow screen). */
  changedHeld?: boolean
  /** Edit opened for a broadcast that is no longer a Draft (by link): the loading
   *  body under the Unable to edit dialog, no data shown (dev, 3 Dec 2026). */
  notEditable?: boolean
  /** Unable to edit's one button: back to the list, that broadcast's drawer open (dev). */
  onNotEditable?: () => void
  /** `…/loading`: the page while the form (or the draft) loads. */
  loading?: boolean
  /** `…/load-fail`: the dropdown data could not be got ("Able to get data?"
   *  No): the empty page under the Unable to load information dialog. */
  loadFailed?: boolean
  preset?: FormPreset
  onBack: () => void
  onCreate: (broadcast: Omit<Broadcast, 'id'>, kind: SaveKind) => void
  /** Edit of a Draft whose last update did not finish (`initial.updateFailed`):
   *  re-runs that update. Returns false when the system still cannot update. */
  onRetry?: () => boolean
  /** Open with the Unable to update dialog already up (its preset route). */
  retryFailed?: boolean
  /** After a successful Retry save: the Retry successful toast. */
  updated?: boolean
  /** Hold that toast open (its preset route). */
  holdToast?: boolean
  onToastClose?: () => void
}

/**
 * Create / Edit broadcast — one page, four steps, the actions pinned below.
 * The frame is webds `console-page` (CNH's own: 82 header with a back mark,
 * a column on the layout grid — 6 of 8 columns over 1440 (1386 at 1920, was
 * 1280 until the DS team's layout, 25 Nov 2026), the webds `--grid-*` tokens
 * below that (3 Dec 2026), see `PAGE_COLUMN` — scrolling at py 32, a 76
 * footer on the same column); each step is its
 * `FormStep`. Layout and step copy are draft 2.2 webds-matched (Figma
 * 85:19401, 15 Oct 2026): the channels moved from checkboxes onto their own
 * cards' switches, and the message content sits under the audience step.
 * Do Not Disturb is its own card under Delivery Date, in the same step
 * (requester, 21 Oct 2026; Figma 409:75574). The message moved out of the
 * audience step into its own Step 3, the channel cards standing on the page
 * as CNH Phase 1's Step 2 (requester, 5 Nov 2026); Delivery Date is Step 4.
 */
/** 177 wide; on Device S (under 768) the two share the footer's width. */
const FOOTER_BUTTON = 'w-[177px] max-[767px]:w-auto max-[767px]:min-w-0 max-[767px]:flex-1'

export function BroadcastWizard(props: BroadcastWizardProps) {
  /* The seeded file's size (`?fields=`) picks the form's seed, so it keys the form. */
  const columns = useColumns()
  return <Wizard key={columns} {...props} />
}

/** How long Try again shows the loading page before the form (prototype). */
const RELOAD_MS = 900

function Wizard({
  onBack,
  onCreate,
  failNext,
  changedNext,
  changedHeld,
  notEditable,
  onNotEditable,
  loading: loadingRoute,
  loadFailed,
  preset,
  initial,
  onRetry,
  retryFailed: openRetryFailed,
  updated,
  holdToast,
  onToastClose,
}: BroadcastWizardProps) {
  /* The page load: `ready`, `loading` (spinner) or `failed` (empty page and
     the dialog). Try again runs the load again; this time it succeeds. */
  const [load, setLoad] = useState<'ready' | 'loading' | 'failed'>(
    loadFailed ? 'failed' : loadingRoute ? 'loading' : 'ready',
  )
  const [retrying, setRetrying] = useState(false)
  useEffect(() => {
    if (!retrying) return
    const t = window.setTimeout(() => {
      setRetrying(false)
      setLoad('ready')
    }, RELOAD_MS)
    return () => window.clearTimeout(t)
  }, [retrying])

  const columns = useColumns()
  const f = useBroadcastForm({ onCreate, failNext, changedNext, changedHeld, preset, initial, adaptSeed: seedWithColumns(columns) })
  /* The page shows its loading body while it loads, after a failed load
     (under the dialog), and for an Edit that is no longer a Draft (#150). */
  const loading = load !== 'ready' || notEditable
  const body = useRef<HTMLDivElement>(null)
  const focus: FocusRef = useRef(null)
  /* Retry save could not finish the update: the page stays locked. */
  const [retryFailed, setRetryFailed] = useState(!!openRetryFailed && f.locked)
  const retry = () => {
    setRetryFailed(false)
    if (onRetry && !onRetry()) setRetryFailed(true)
  }

  return (
    <div className="relative h-full bg-[var(--color-surface-secondary-default)]">
      <ConsolePage
        className={cn('h-full', PAGE_COLUMN)}
        columnWidth="fill"
        bodyRef={body}
        back={
          <button
            type="button"
            aria-label="Back"
            onClick={() => (f.dirty && !f.locked ? f.setLeaveOpen(true) : onBack())}
            className="grid size-[24px] cursor-pointer place-items-center"
          >
            <Icon slug="chevron-left" size={24} />
          </button>
        }
        title={f.editing ? BROADCAST_COPY.edit : BROADCAST_COPY.createTitle}
        actions={
          <>
            {/* Locked (requester, 16 Nov 2026): Save draft turns Retry save, the same
                update as the drawer's Retry, and Submit waits until it succeeds. */}
            {f.locked ? (
              <OutlineButton className={FOOTER_BUTTON} disabled={loading} onClick={retry}>
                {BROADCAST_COPY.retrySave}
                <Icon slug="refresh" size={16} color="currentColor" />
              </OutlineButton>
            ) : (
              <OutlineButton className={FOOTER_BUTTON} disabled={loading || (f.editing && !f.changed)} onClick={() => f.saveDraft(body.current)}>
                Save as draft
              </OutlineButton>
            )}
            <Button className={FOOTER_BUTTON} disabled={loading || f.locked} onClick={() => f.submit(body.current)}>
              Submit
            </Button>
          </>
        }
      >
        {loading ? (
          /* Create notification's loading body (#/create/loading); empty under
             the load-fail dialog. */
          <div className="flex min-h-[60vh] items-center justify-center">
            {(load === 'loading' || notEditable) && <SpinnerLoader size="l" appearance="brand" />}
          </div>
        ) : (
          <>
            <Section title="Step 1: Enter general information about the broadcast">
              <BasicInfo f={f} />
            </Section>
            <Section title="Step 2: Provide recipient information">
              <AudienceFile f={f} />
            </Section>
            <Section title="Step 3: Enter broadcast content" alert={<ChannelAlert f={f} />}>
              <MessageContent f={f} focus={focus} />
            </Section>
            <Section title="Step 4: Set broadcast time">
              <div className="flex flex-col gap-[var(--space-8)]">
                <Delivery f={f} />
                <DndCard f={f} />
              </div>
            </Section>
            {/* Why every field is disabled: the drawer's note, pinned right above the
                footer (requester, 17 Nov 2026; was above Step 1), as the drawer draws it
                above Retry / Edit. The pattern's footer is a fixed 76, so the band sticks
                to the bottom of the body instead. */}
            {f.locked && (
              <div className="sticky bottom-0 z-[1] -mb-[var(--space-8)] bg-[var(--color-surface-secondary-default)] py-[var(--space-4)]">
                <Alert
                  appearance="negative"
                  icon={<Icon slug="close-circle" size={24} color="var(--color-icon-negative-default)" />}
                  title={BROADCAST_COPY.updateFailedNote}
                />
              </div>
            )}
          </>
        )}
      </ConsolePage>
      <Dialogs f={f} onBack={onBack} notEditable={notEditable} onNotEditable={onNotEditable ?? onBack} />
      {retryFailed &&
        createPortal(
          <ConfirmDialog
            anatomy="sectioned"
            contentType="label-xl"
            layer="fixed"
            width={600}
            title={BROADCAST_COPY.retryFailTitle}
            cancelLabel="Close"
            confirmLabel="Try again"
            onCancel={() => setRetryFailed(false)}
            onConfirm={retry}
            onDismiss={() => setRetryFailed(false)}
            className="z-50"
          >
            Please try again
          </ConfirmDialog>,
          document.body,
        )}
      <ListToast
        open={!!updated && !!initial}
        title={BROADCAST_COPY.updatedTitle}
        description={initial ? BROADCAST_COPY.updatedBody(initial.name) : ''}
        hold={!!holdToast}
        onClose={() => onToastClose?.()}
      />
      {load === 'failed' && (
        <ConfirmDialog
          anatomy="sectioned"
          contentType="label-xl"
          layer="fixed"
          width={600}
          title={BROADCAST_COPY.formLoadFailTitle}
          cancelLabel="Back"
          confirmLabel="Try again"
          onCancel={onBack}
          onDismiss={onBack}
          onConfirm={() => {
            setLoad('loading')
            setRetrying(true)
          }}
          className="z-50"
        >
          {BROADCAST_COPY.formLoadFailBody}
        </ConfirmDialog>
      )}
    </div>
  )
}
