import { useState } from 'react';
import { BRANCH_INFO, SERVICE_CATEGORIES } from '../data/branchData';
import { useQueue } from '../context/QueueContext';
import { BottomNav } from './BottomNav';
import { InstallDialog } from './InstallDialog';
import { StaffShortcut } from './StaffShortcut';

export function QRScanScreen() {
  const { state, setSelectedService, navigate } = useQueue();
  const [installOpen, setInstallOpen] = useState(false);

  const selectedId = state.selectedServiceId;

  const waitTextColor = (tone: 'secondary' | 'default' | 'tertiary') => {
    if (tone === 'secondary') return 'text-secondary';
    if (tone === 'tertiary') return 'text-tertiary';
    return 'text-on-surface';
  };

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto w-full pb-24">
      <StaffShortcut variant="desktop" />

      {/* Header */}
      <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <div className="w-9 h-9 shrink-0 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              account_balance
            </span>
          </div>
          <div className="min-w-0">
            <h1 className="font-title text-title-md text-on-surface truncate">
              {BRANCH_INFO.brandName}
            </h1>
            <p className="font-body text-body-sm text-on-surface-variant truncate">
              Instant Branch Check-In
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setInstallOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-surface-container-high text-primary border border-outline-variant font-label text-label-sm hover:bg-surface-bright transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
        >
          <span
            className="material-symbols-outlined text-body-md"
            aria-hidden="true"
          >
            {state.appInstalled ? 'check_circle' : 'download'}
          </span>
          <span>{state.appInstalled ? 'Installed' : 'Get App'}</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="px-page-margin flex-1 flex flex-col gap-gutter-xl">
        {/* Reception QR Verified Viewfinder Card */}
        <section aria-label="Reception QR verification">
          <article className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <span
                  role="status"
                  aria-label="QR Verified"
                  className="inline-block w-2 h-2 rounded-full bg-secondary"
                />
                <span className="font-label text-label-sm text-secondary uppercase">
                  Reception QR Verified
                </span>
              </div>
              <span
                role="status"
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm"
              >
                <span>Ready</span>
              </span>
            </header>

            {/* Viewfinder Frame */}
            <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-gutter-lg flex items-center gap-gutter-lg">
              <div className="w-16 h-16 shrink-0 rounded-md bg-surface-container-high border-2 border-secondary flex items-center justify-center text-secondary">
                <span
                  className="material-symbols-outlined text-display-lg-mobile"
                  aria-hidden="true"
                >
                  qr_code_2
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs min-w-0">
                <h2 className="font-title text-title-md text-on-surface text-balance">
                  {BRANCH_INFO.branchName}
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {BRANCH_INFO.deskLabel}
                </p>
                <p className="font-mono text-mono-md text-secondary tabular-nums">
                  {BRANCH_INFO.openCountersTotal} counters open
                </p>
              </div>
            </div>
          </article>
        </section>

        {/* Quick-select Bank Service Cards */}
        <section
          aria-label="Quick-select bank service"
          className="flex flex-col gap-gutter-md"
        >
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-surface">
              Choose a service
            </h2>
            <span className="font-body text-body-sm text-on-surface-variant">
              Live branch wait
            </span>
          </div>

          <div className="grid grid-cols-1 gap-gutter-md">
            {SERVICE_CATEGORIES.map((service) => {
              const isSelected = service.id === selectedId;
              return (
                <button
                  key={service.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedService(service.id)}
                  className={`w-full text-left rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md transition-colors duration-state-change ease-state-change ${
                    isSelected
                      ? 'bg-surface-container-high border-2 border-primary-container'
                      : 'bg-surface-container border border-outline-variant hover:bg-surface-container-high'
                  }`}
                >
                  <div className="flex items-center gap-gutter-md min-w-0">
                    <div
                      className={`w-10 h-10 shrink-0 rounded-md flex items-center justify-center ${
                        isSelected
                          ? 'bg-primary-container/20 text-primary'
                          : 'bg-surface-container-high text-on-surface-variant'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-title-md"
                        aria-hidden="true"
                      >
                        {service.icon}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-title text-title-md text-on-surface">
                        {service.name}
                      </h3>
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {service.summary}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`font-mono text-mono-md tabular-nums ${waitTextColor(
                        service.waitTone,
                      )}`}
                    >
                      ~{service.baseWaitMin} min
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Primary CTA */}
          <button
            type="button"
            onClick={() => navigate('service-counter')}
            className="w-full mt-gutter-xs inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary active:scale-95 transition-transform duration-state-change ease-state-change"
          >
            <span>Get token</span>
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </button>

          <StaffShortcut variant="inline" />
        </section>
      </main>

      <BottomNav activeTab="scan" />
      <InstallDialog open={installOpen} onClose={() => setInstallOpen(false)} />
    </div>
  );
}
