import { useEffect, useRef, useState } from 'react';
import { useQueue } from '../context/QueueContext';

interface InstallDialogProps {
  open: boolean;
  onClose: () => void;
}

export function InstallDialog({ open, onClose }: InstallDialogProps) {
  const { state, markAppInstalled } = useQueue();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [justInstalled, setJustInstalled] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleInstall = () => {
    markAppInstalled();
    setJustInstalled(true);
    window.setTimeout(() => {
      setJustInstalled(false);
      onClose();
    }, 450);
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      aria-labelledby="modal-install-title"
      aria-describedby="modal-install-desc"
      className="m-auto w-11/12 max-w-sm rounded-xl bg-surface-container-highest text-on-surface border border-outline-variant p-gutter-xl backdrop:bg-scrim/80"
    >
      <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <div className="w-11 h-11 shrink-0 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              account_balance
            </span>
          </div>
          <div>
            <h2
              id="modal-install-title"
              className="font-headline text-headline-md text-on-surface"
            >
              Install QueuePass Bank
            </h2>
            <p
              id="modal-install-desc"
              className="font-body text-body-sm text-on-surface-variant mt-gutter-xs"
            >
              Save your live token &amp; receive turn alerts even with your
              screen locked.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex items-center justify-center w-8 h-8 shrink-0 rounded-full bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md">close</span>
        </button>
      </header>

      <footer className="flex flex-col gap-gutter-sm mt-gutter-lg">
        <button
          type="button"
          onClick={handleInstall}
          className={`w-full py-gutter-md px-gutter-lg rounded-md font-label text-label-lg transition-colors duration-state-change ${
            justInstalled || state.appInstalled
              ? 'bg-secondary-container text-on-secondary-container'
              : 'bg-primary-container text-on-primary-container hover:bg-primary'
          }`}
        >
          {justInstalled || state.appInstalled ? 'App Installed' : 'Install App'}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="w-full py-gutter-md px-gutter-lg rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-bright transition-colors duration-state-change"
        >
          Continue in Instant App
        </button>
      </footer>
    </dialog>
  );
}
