import clsx from 'clsx';
import { X } from 'lucide-react';
import { AlertDialog, Dialog as RadixDialog } from 'radix-ui';
import type { ReactNode } from 'react';
import { Button } from './button';

const overlay = 'fixed inset-0 z-40 bg-on-surface/45';

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** "sheet" sits at the bottom edge; "form" fills the screen. Both on mobile only. */
  mobile?: 'form' | 'sheet';
}

export function Dialog({ title, onClose, children, mobile = 'form' }: DialogProps) {
  return (
    <RadixDialog.Root open onOpenChange={(open) => !open && onClose()}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className={overlay} />
        <RadixDialog.Content
          aria-describedby={undefined}
          className={clsx(
            'fixed z-50 flex flex-col gap-4 overflow-y-auto bg-surface p-4 shadow-dialog outline-none',
            mobile === 'form'
              ? 'inset-0'
              : 'inset-x-0 bottom-0 max-h-[85dvh] rounded-t-lg pb-[max(1rem,env(safe-area-inset-bottom))]',
            'md:inset-auto md:top-1/2 md:left-1/2 md:max-h-[calc(100dvh-4rem)] md:w-[560px] md:-translate-1/2 md:rounded-lg md:p-6',
          )}
        >
          <div className="flex items-center justify-between gap-4">
            <RadixDialog.Title className="text-headline-md">{title}</RadixDialog.Title>
            <RadixDialog.Close
              aria-label="Close"
              className="flex size-11 items-center justify-center rounded-md text-muted hover:bg-background md:size-8"
            >
              <X size={20} strokeWidth={1.5} aria-hidden />
            </RadixDialog.Close>
          </div>
          {children}
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmLabel: string;
  loading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog(props: ConfirmDialogProps) {
  const { title, description, confirmLabel, loading, onConfirm, onClose } = props;
  return (
    <AlertDialog.Root open onOpenChange={(open) => !open && !loading && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={overlay} />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-[420px] -translate-1/2 rounded-lg bg-surface p-6 shadow-dialog outline-none">
          <AlertDialog.Title className="text-headline-md">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-3 break-words text-muted">
            {description}
          </AlertDialog.Description>
          <div className="mt-6 flex justify-end gap-2">
            <AlertDialog.Cancel asChild>
              <Button variant="secondary" disabled={loading}>
                Cancel
              </Button>
            </AlertDialog.Cancel>
            {/* Not AlertDialog.Action, which would close before the request finishes. */}
            <Button variant="danger" loading={loading} onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
