import { useQueue } from '../context/QueueContext';

interface BottomNavProps {
  activeTab: 'token' | 'scan';
}

export function BottomNav({ activeTab }: BottomNavProps) {
  const { navigate, isCustomerTurn } = useQueue();

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 inset-x-0 z-30 bg-surface-container-low border-t border-outline-variant"
    >
      <div className="max-w-md mx-auto grid grid-cols-2 h-16">
        <button
          type="button"
          onClick={() => navigate(isCustomerTurn ? 'turn-alert' : 'live-token')}
          aria-current={activeTab === 'token' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change ${
            activeTab === 'token'
              ? 'text-primary border-t-2 border-primary-container'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="relative inline-flex">
            <span
              className={`material-symbols-outlined text-title-md ${
                activeTab === 'token' ? 'material-symbols-filled' : ''
              }`}
              aria-hidden="true"
            >
              confirmation_number
            </span>
            {isCustomerTurn && activeTab !== 'token' && (
              <span
                className="w-2 h-2 rounded-full bg-tertiary-container absolute -top-0.5 -right-1"
                aria-label="Your turn alert active"
              />
            )}
          </span>
          <span className="font-label text-label-sm">My Token</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('qr-scan')}
          aria-current={activeTab === 'scan' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-gutter-xs transition-colors duration-state-change ${
            activeTab === 'scan'
              ? 'text-primary border-t-2 border-primary-container'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span
            className={`material-symbols-outlined text-title-md ${
              activeTab === 'scan' ? 'material-symbols-filled' : ''
            }`}
            aria-hidden="true"
          >
            qr_code_scanner
          </span>
          <span className="font-label text-label-sm">Scan QR</span>
        </button>
      </div>
    </nav>
  );
}
