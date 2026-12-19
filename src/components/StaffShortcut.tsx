import { useQueue } from '../context/QueueContext';

/**
 * Unobtrusive shortcut allowing reviewers and users to switch seamlessly
 * from the mobile Customer App screens to the Teller Counter Dashboard.
 */
export function StaffShortcut({ variant }: { variant: 'desktop' | 'inline' }) {
  const { navigate, state } = useQueue();

  if (variant === 'desktop') {
    return (
      <button
        type="button"
        onClick={() => navigate('teller-dashboard')}
        className="hidden md:inline-flex items-center gap-gutter-xs fixed top-4 right-4 z-20 px-gutter-md py-gutter-sm rounded-full bg-surface-container-low text-on-surface-variant border border-outline-variant font-label text-label-sm hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change whitespace-nowrap"
      >
        <span
          className="material-symbols-outlined text-body-md text-primary"
          aria-hidden="true"
        >
          support_agent
        </span>
        <span>Counter 3 · Staff</span>
        <span className="font-mono text-on-surface-variant tabular-nums">
          ({state.waitingQueue.length})
        </span>
      </button>
    );
  }

  return (
    <div className="pt-gutter-xs flex justify-center md:hidden">
      <button
        type="button"
        onClick={() => navigate('teller-dashboard')}
        className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-surface-container-low text-on-surface-variant border border-outline-variant font-label text-label-sm hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change whitespace-nowrap"
      >
        <span
          className="material-symbols-outlined text-body-md text-primary"
          aria-hidden="true"
        >
          support_agent
        </span>
        <span>Open Counter 3 Staff Dashboard</span>
      </button>
    </div>
  );
}
