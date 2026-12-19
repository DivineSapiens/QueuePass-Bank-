import { BRANCH_INFO } from '../data/branchData';
import { useQueue } from '../context/QueueContext';
import { formatMmSs, formatRelativeTime } from '../utils/chime';
import { BottomNav } from './BottomNav';
import { StaffShortcut } from './StaffShortcut';

export function LiveTokenScreen() {
  const {
    state,
    now,
    activeCustomerToken,
    aheadCount,
    estimatedWaitMin,
    progressPercent,
    graceRemainingSeconds,
    isCustomerTurn,
    isCustomerCheckedIn,
    stepBackCustomer,
    toggleChime,
    triggerGraceAlert,
    navigate,
  } = useQueue();

  const tokenCode = activeCustomerToken?.code ?? 'A-104';
  const counterLabel = activeCustomerToken?.counterLabel ?? 'Counter 3';
  const serviceLabel = activeCustomerToken?.serviceLabel ?? 'Teller & Cash';
  const swapsLeft = activeCustomerToken?.swapsLeft ?? 0;

  const isServingMe = Boolean(
    activeCustomerToken &&
      state.servingToken?.code === activeCustomerToken.code,
  );
  const myQueueIndex = activeCustomerToken
    ? state.waitingQueue.findIndex((t) => t.code === activeCustomerToken.code)
    : -1;
  const hasPersonBehind = isServingMe
    ? state.waitingQueue.length > 0
    : myQueueIndex !== -1 && myQueueIndex < state.waitingQueue.length - 1;

  const canStepBack = swapsLeft > 0 && hasPersonBehind;

  const aheadText = isCustomerCheckedIn
    ? 'Serving now'
    : aheadCount === 0
      ? 'You are next'
      : aheadCount === 1
        ? '1 person'
        : `${aheadCount} people`;

  const waitText = isCustomerCheckedIn
    ? 'At desk'
    : estimatedWaitMin === 0
      ? 'Now'
      : `~${estimatedWaitMin} min`;

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto w-full pb-24">
      <StaffShortcut variant="desktop" />

      {/* Header */}
      <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-md">
        <div className="min-w-0">
          <h1 className="font-title text-title-md text-on-surface truncate">
            {BRANCH_INFO.brandName}
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant truncate">
            {BRANCH_INFO.branchName}
          </p>
        </div>
        <span
          role="status"
          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm shrink-0"
        >
          <span>{state.counterOpen ? 'Live Queue' : 'Paused'}</span>
        </span>
      </header>

      <main className="px-page-margin flex-1 flex flex-col gap-gutter-lg">
        {/* Simulated 02:00 Grace Period Alert Banner */}
        {isCustomerTurn && (
          <div className="rounded-lg bg-tertiary-container text-on-tertiary-container p-gutter-md flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <span
                className="material-symbols-outlined text-title-md shrink-0"
                aria-hidden="true"
              >
                notifications_active
              </span>
              <div className="min-w-0">
                <p className="font-label text-label-lg">
                  It&apos;s your turn at {counterLabel}
                </p>
                <p className="font-body text-body-sm">
                  Check in within{' '}
                  <span className="font-mono tabular-nums font-semibold">
                    {formatMmSs(graceRemainingSeconds)}
                  </span>{' '}
                  grace window
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('turn-alert')}
              className="px-gutter-md py-gutter-xs rounded-sm bg-on-tertiary-container text-tertiary font-label text-label-sm shrink-0 hover:opacity-90 transition-opacity"
            >
              Open
            </button>
          </div>
        )}

        {/* Active Token Hero Card */}
        <article className="rounded-xl bg-surface-container border border-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex items-start justify-between gap-gutter-md">
            <div>
              <p className="font-label text-label-sm text-on-surface-variant uppercase">
                Your Active Token
              </p>
              <p className="font-mono text-mono-display-mobile text-primary tabular-nums mt-gutter-xs">
                {tokenCode}
              </p>
            </div>
            <div className="text-right">
              <p className="font-title text-title-md text-on-surface">
                {counterLabel}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                {serviceLabel}
              </p>
            </div>
          </header>

          {/* Real-time Metrics */}
          <div className="grid grid-cols-2 gap-gutter-md pt-gutter-md border-t border-outline-variant">
            <div>
              <p className="font-body text-body-sm text-on-surface-variant">
                Ahead of you
              </p>
              <p className="font-mono text-mono-lg text-on-surface tabular-nums">
                {aheadText}
              </p>
            </div>
            <div>
              <p className="font-body text-body-sm text-on-surface-variant">
                Est. wait
              </p>
              <p className="font-mono text-mono-lg text-secondary tabular-nums">
                {waitText}
              </p>
            </div>
          </div>

          {/* Live Queue Progress Bar */}
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-body text-body-sm text-on-surface-variant">
                Now serving{' '}
                <span className="font-mono text-on-surface tabular-nums">
                  {state.servingToken?.code ?? '—'}
                </span>
              </span>
              <span className="font-mono text-mono-md text-secondary tabular-nums">
                {progressPercent}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-surface-container-lowest overflow-hidden">
              <div
                className="h-full rounded-full bg-secondary transition-all duration-surface-enter"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </article>

        {/* Step-back Token Swap Card */}
        <article className="rounded-lg bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-start justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-md text-on-surface">
                Need a couple more minutes?
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant mt-gutter-xs">
                Swap places with the person directly behind you without
                re-queuing.
              </p>
            </div>
            <span
              role="status"
              className="shrink-0 inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-sm tabular-nums"
            >
              <span>{swapsLeft} left</span>
            </span>
          </header>

          {/* Inline Step-back History */}
          {state.activeCustomerHistory.length > 0 && (
            <div className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-md flex flex-col gap-gutter-xs">
              <p className="font-label text-label-sm text-on-surface-variant uppercase">
                Step-back log
              </p>
              <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface">
                {state.activeCustomerHistory.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between tabular-nums"
                  >
                    <span>
                      {entry.auto ? 'Auto-swapped with ' : 'Swapped with '}
                      <strong className="font-mono text-primary">
                        {entry.partnerCode}
                      </strong>
                    </span>
                    <span className="font-mono text-on-surface-variant">
                      {formatRelativeTime(entry.timestamp, now)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <footer>
            <button
              type="button"
              disabled={!canStepBack}
              onClick={() => stepBackCustomer(false)}
              className={`w-full inline-flex items-center justify-center gap-gutter-sm py-gutter-md px-gutter-lg rounded-md bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg transition-colors duration-state-change ${
                canStepBack
                  ? 'hover:bg-surface-bright'
                  : 'opacity-40 cursor-not-allowed'
              }`}
            >
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true"
              >
                swap_vert
              </span>
              <span>
                {swapsLeft === 0
                  ? 'No step-backs remaining'
                  : !hasPersonBehind
                    ? 'Last in line'
                    : 'Step back 1 spot'}
              </span>
            </button>
          </footer>
        </article>

        {/* Turn Alert Chime Toggle & Simulated Turn Trigger */}
        <section className="rounded-lg bg-surface-container border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md">
              <span
                className="material-symbols-outlined text-title-md text-primary shrink-0"
                aria-hidden="true"
              >
                {state.chimeEnabled ? 'notifications' : 'notifications_off'}
              </span>
              <div>
                <p className="font-title text-title-md text-on-surface">
                  Turn alert chime
                </p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Plays sound when {counterLabel} calls you
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.chimeEnabled}
              aria-label="Toggle turn alert chime"
              onClick={toggleChime}
              className={`w-12 h-7 shrink-0 rounded-full p-gutter-xs flex items-center transition-colors duration-state-change ${
                state.chimeEnabled
                  ? 'bg-primary-container justify-end'
                  : 'bg-surface-container-highest justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-on-primary-container" />
            </button>
          </div>

          <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between">
            <span className="font-body text-body-sm text-on-surface-variant">
              Preview 02:00 turn alert
            </span>
            <button
              type="button"
              onClick={() => {
                triggerGraceAlert();
              }}
              className="font-label text-label-sm text-primary hover:underline"
            >
              Trigger call alert
            </button>
          </div>
        </section>

        <StaffShortcut variant="inline" />
      </main>

      <BottomNav activeTab="token" />
    </div>
  );
}
