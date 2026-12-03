import { Button } from '@/bbl/button'
import { SpinnerLoader } from '@/bbl/building-block-spinner-loader'
import { ConfirmDialog } from '@/patterns/confirm-dialog'
import { BROADCAST_COPY } from '@/data/broadcast'
import type { BroadcastForm } from './useBroadcastForm'

/* The form's dialogs — webds `confirm-dialog`, the `sectioned` shell the CNH
 * file draws (600 wide, Cancel as the outline on the left, the answer filled on
 * the right). */
export function Dialogs({
  f,
  onBack,
  notEditable,
  onNotEditable,
}: {
  f: BroadcastForm
  onBack: () => void
  notEditable?: boolean
  onNotEditable: () => void
}) {
  /* Save draft runs Submit's checks, so its failures say which button failed. */
  const failTitle = f.action === 'draft' ? BROADCAST_COPY.draftFailTitle : BROADCAST_COPY.submitFailTitle
  return (
    <>
      {(f.creating || f.readingFile) && (
        /* Submitting covers the whole page, opaque, with the brand spinner; so
           does Submit's full read of the file. Spinner only, no text (requester,
           21 Oct 2026; the read showed "Checking file…"), which stays its label. */
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-[var(--space-4)] bg-[var(--color-surface-primary-default)] opacity-90"
        >
          <SpinnerLoader size="l" appearance="brand" label={f.readingFile ? BROADCAST_COPY.checking : undefined} />
        </div>
      )}

      {f.leaveOpen && (
        <ConfirmDialog
          anatomy="sectioned"
          contentType="label-xl"
          layer="fixed"
          width={600}
          title="You are about to leave this page"
          cancelLabel="Leave"
          confirmLabel="Stay"
          onCancel={() => {
            f.setLeaveOpen(false)
            onBack()
          }}
          onConfirm={() => f.setLeaveOpen(false)}
          onDismiss={() => f.setLeaveOpen(false)}
          className="z-50"
        >
          The changes you made will not be saved
        </ConfirmDialog>
      )}

      {f.blocked && (
        <ConfirmDialog
          anatomy="sectioned"
          contentType="label-xl"
          layer="fixed"
          width={600}
          /* A file the read cannot use: the final design's dialog, Close / Try
             again (Submit Result master 918:689311, requester 1 Dec 2026; 12 Nov
             – 1 Dec the system-fail title over the read's reason; before 12 Nov
             "The audience file cannot be used" with Close only). The reason
             shows under Upload File once it is closed. */
          title={BROADCAST_COPY.fileBlockedTitle}
          cancelLabel="Close"
          confirmLabel="Try again"
          onCancel={f.closeBlocked}
          onConfirm={f.retryBlocked}
          onDismiss={f.closeBlocked}
          className="z-50"
        >
          {BROADCAST_COPY.fileBlockedBody}
        </ConfirmDialog>
      )}

      {f.dndFail && (
        <ConfirmDialog
          anatomy="sectioned"
          contentType="label-xl"
          layer="fixed"
          width={600}
          /* Quiet periods that leave no time to send: the system's answer on
             Submit or Save draft, one dialog for both (BA Natsinee, 12 Nov 2026;
             was an Alert on the Do Not Disturb card that blocked Submit). One
             Edit button, no Try again: not a system failure, so trying again
             cannot pass until the quiet time is edited (requester, 1 Dec 2026,
             final design 918:687246 / 1370:366449). Edit closes it and brings
             the Do Not Disturb card into view; Esc or outside just closes. */
          title={BROADCAST_COPY.dndCoversAllTitle}
          actions={<Button onClick={f.editDnd}>{BROADCAST_COPY.dndEdit}</Button>}
          onDismiss={f.closeDndFail}
          className="z-50"
        >
          {BROADCAST_COPY.dndCoversAllBody}
        </ConfirmDialog>
      )}

      {f.checkFailed && (
        <ConfirmDialog
          anatomy="sectioned"
          contentType="label-xl"
          layer="fixed"
          width={600}
          title={failTitle}
          cancelLabel="Close"
          confirmLabel="Try again"
          onCancel={() => f.setCheckFailed(false)}
          onConfirm={() => {
            f.setCheckFailed(false)
            f.readFile()
          }}
          onDismiss={() => f.setCheckFailed(false)}
          className="z-50"
        >
          Please try again
        </ConfirmDialog>
      )}

      {(notEditable || f.notEditable) && (
        <ConfirmDialog
          anatomy="sectioned"
          contentType="label-xl"
          layer="fixed"
          width={600}
          /* The broadcast is no longer a Draft (dev challenge, 3 Dec 2026): opened by
             link, or submitted by someone else before this Save draft / Submit. Trying
             again cannot help, so one button, named for where it goes, and no Escape,
             scrim or Close: the page behind cannot be used. Copy composed, PROPOSAL. */
          title={BROADCAST_COPY.notEditableTitle}
          actions={<Button onClick={onNotEditable}>{BROADCAST_COPY.notEditableBack}</Button>}
          className="z-50"
        >
          {BROADCAST_COPY.notEditableBody}
        </ConfirmDialog>
      )}

      {f.failed && (
        <ConfirmDialog
          anatomy="sectioned"
          contentType="label-xl"
          layer="fixed"
          width={600}
          title={failTitle}
          cancelLabel="Close"
          confirmLabel="Try again"
          onCancel={() => f.setFailed(false)}
          onConfirm={() => {
            f.setFailed(false)
            f.create()
          }}
          onDismiss={() => f.setFailed(false)}
          className="z-50"
        >
          Please try again
        </ConfirmDialog>
      )}
    </>
  )
}
