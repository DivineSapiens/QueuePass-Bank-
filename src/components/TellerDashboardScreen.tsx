import { BRANCH_INFO } from '../data/branchData';
import { useQueue } from '../context/QueueContext';
import { formatMmSs, formatRelativeTime } from '../utils/chime';

export function TellerDashboardScreen() {
  const {
    state,
    now,
    elapsedSeconds,
    graceJustSent,
    isCustomerTurn,
    navigate,
    toggleCounterOpen,
    completeAndCallNext,
    sendGraceFromTeller,
    addWalkInToken,
    resetDemo,
  } = useQueue();

  const serving = state.servingToken;
  const waiting = state.waitingQueue;

  return (
    <div className="min-h-screen flex flex-col max-w-md lg:max-w-6xl mx-auto w-full px-page-margin lg:px-gutter-xl pt-gutter-lg lg:py-gutter-xl pb-gutter-xl gap-gutter-lg lg:gap-gutter-xl">
      {/* Header: Mobile stacks 2-tab switcher above staff header; Desktop matches 1-row bar */}
      <header className="flex flex-col lg:flex-row lg:flex-wrap lg:items-center lg:justify-between gap-gutter-md lg:gap-gutter-lg lg:pb-gutter-lg lg:border-b lg:border-outline-variant">
        {/* Desktop Brand & Title (left) */}
        <div className="hidden lg:flex items-center gap-gutter-md">
          <div className="w-10 h-10 shrink-0 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
            <span
              className="material-symbols-outlined text-headline-md"
              aria-hidden="true"
            >
              account_balance
            </span>
          </div>
          <div>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Counter 3 · Staff
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Maya Chen · Teller &amp; Cash · Apex Bank Main Branch
            </p>
          </div>
        </div>

        {/* Right group on desktop / Top switcher on mobile */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-gutter-md lg:gap-gutter-lg w-full lg:w-auto">
          <div className="w-full lg:w-72">
            <div
              role="tablist"
              aria-label="Teller view switcher"
              className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-md bg-surface-container-low border border-outline-variant"
            >
              <button
                role="tab"
                type="button"
                aria-selected="true"
                className="py-gutter-sm px-gutter-md rounded-sm bg-primary-container text-on-primary-container font-label text-label-lg text-center transition-colors duration-state-change whitespace-nowrap"
              >
                Counter 3
              </button>
              <button
                role="tab"
                type="button"
                aria-selected="false"
                onClick={() =>
                  navigate(isCustomerTurn ? 'turn-alert' : 'live-token')
                }
                className="py-gutter-sm px-gutter-md rounded-sm text-on-surface-variant hover:text-on-surface font-label text-label-lg text-center transition-colors duration-state-change whitespace-nowrap"
              >
                Customer View
              </button>
            </div>
          </div>

          {/* Mobile Staff Header & Open/Paused Toggle */}
          <div className="flex items-center justify-between gap-gutter-md lg:justify-end">
            <div className="lg:hidden">
              <h1 className="font-headline text-headline-md text-on-surface">
                Counter 3 · Staff
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                Maya Chen · Teller &amp; Cash
              </p>
            </div>

            <button
              type="button"
              aria-pressed={state.counterOpen}
              onClick={toggleCounterOpen}
              className={`inline-flex items-center gap-gutter-xs px-gutter-md lg:px-gutter-lg py-gutter-xs lg:py-gutter-sm rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap shrink-0 ${
                state.counterOpen
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-tertiary-container text-on-tertiary-container'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  state.counterOpen
                    ? 'bg-on-secondary-container'
                    : 'bg-on-tertiary-container'
                }`}
              />
              <span>{state.counterOpen ? 'Open' : 'Paused'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Grid: Single column on mobile, 12-col (5/7) on desktop */}
      <main
        role="tabpanel"
        aria-label="Counter 3 Dashboard"
        className="flex-1 flex flex-col lg:grid lg:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-stretch lg:items-start"
      >
        {/* Left Column (5 cols on desktop): Serving Now + Live Step-Back Feed */}
        <div className="contents lg:flex lg:flex-col lg:col-span-5 lg:gap-gutter-xl">
          {/* Serving Now Hero Card */}
          <article className="order-1 rounded-lg bg-surface-container border border-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
            <header className="flex items-start justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-sm text-secondary uppercase">
                  {serving ? 'Serving Now' : 'Counter Ready'}
                </span>
                <p className="font-mono text-mono-display-mobile lg:text-mono-display text-on-surface tabular-nums mt-gutter-xs">
                  {serving ? serving.code : '—'}
                </p>
                <p className="font-body text-body-sm lg:text-body-md text-on-surface-variant mt-gutter-xs">
                  {serving
                    ? serving.reason
                    : `${BRANCH_INFO.branchName} · Waiting for next customer`}
                </p>
              </div>
              <div className="text-right">
                <span className="font-label text-label-sm text-on-surface-variant uppercase">
                  Elapsed
                </span>
                <p className="font-mono text-mono-lg text-primary tabular-nums mt-gutter-xs">
                  {formatMmSs(elapsedSeconds)}
                </p>
              </div>
            </header>

            <footer className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                disabled={!serving && waiting.length === 0}
                onClick={completeAndCallNext}
                className={`w-full inline-flex items-center justify-center gap-gutter-sm py-gutter-md px-gutter-lg rounded-md bg-primary-container text-on-primary-container font-label text-label-lg transition-transform duration-state-change ${
                  !serving && waiting.length === 0
                    ? 'opacity-40 cursor-not-allowed'
                    : 'hover:bg-primary active:scale-95'
                }`}
              >
                <span>
                  {serving ? 'Complete & Call Next' : 'Call Next Customer'}
                </span>
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </button>

              <button
                type="button"
                disabled={!serving && waiting.length === 0}
                onClick={sendGraceFromTeller}
                className={`w-full inline-flex items-center justify-center gap-gutter-sm py-gutter-sm px-gutter-md rounded-md border border-outline-variant font-label text-label-lg transition-colors duration-state-change ${
                  graceJustSent
                    ? 'bg-tertiary-container text-on-tertiary-container'
                    : 'bg-surface-container-high text-tertiary hover:bg-surface-bright'
                } ${
                  !serving && waiting.length === 0
                    ? 'opacity-40 cursor-not-allowed'
                    : ''
                }`}
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true"
                >
                  notifications_active
                </span>
                <span>
                  {graceJustSent
                    ? 'Grace-period alert sent'
                    : 'Send grace-period alert'}
                </span>
              </button>
            </footer>
          </article>

          {/* Live Step-Back Feed (Below queue on mobile, below Serving Now on desktop) */}
          <section
            aria-label="Live step-back feed"
            className="order-3 lg:order-2 rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-sm lg:gap-gutter-md"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-xs">
                <span
                  role="status"
                  aria-label="Live feed"
                  className="inline-block w-2 h-2 rounded-full bg-secondary"
                />
                <h2 className="font-label text-label-sm text-on-surface-variant uppercase">
                  Live Step-Back Feed
                </h2>
              </div>
              <button
                type="button"
                onClick={resetDemo}
                className="font-label text-label-sm text-on-surface-variant hover:text-primary transition-colors"
              >
                Reset
              </button>
            </div>

            <ul className="flex flex-col gap-gutter-sm lg:gap-gutter-md font-body text-body-sm lg:text-body-md text-on-surface-variant">
              {state.feedEvents.slice(0, 5).map((evt) => (
                <li
                  key={evt.id}
                  className="flex items-center justify-between gap-gutter-sm"
                >
                  <span className="min-w-0 truncate">
                    {evt.primaryToken && (
                      <strong
                        className={`font-mono ${
                          evt.secondaryToken ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {evt.primaryToken}
                      </strong>
                    )}
                    {evt.textMiddle && <span> {evt.textMiddle} </span>}
                    {evt.secondaryToken && (
                      <strong className="font-mono text-secondary">
                        {evt.secondaryToken}
                      </strong>
                    )}
                    {evt.textAfter && <span> {evt.textAfter}</span>}
                  </span>
                  <span className="font-mono text-body-sm tabular-nums shrink-0">
                    {formatRelativeTime(evt.timestamp, now)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Right Column (7 cols on desktop): Next in Line Queue List */}
        <section
          aria-label="Next in line"
          className="order-2 lg:col-span-7 flex flex-col gap-gutter-sm lg:gap-gutter-lg lg:rounded-lg lg:bg-surface-container lg:border lg:border-outline-variant lg:p-gutter-xl"
        >
          <div className="flex items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-title text-title-md lg:font-headline lg:text-headline-md text-on-surface">
                Next in line
              </h2>
              <p className="hidden lg:block font-body text-body-sm text-on-surface-variant">
                Tokens highlighted in green moved up via customer swaps
              </p>
            </div>
            <div className="flex items-center gap-gutter-md">
              <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                {waiting.length} waiting
              </span>
              <button
                type="button"
                onClick={addWalkInToken}
                className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-high text-primary border border-outline-variant font-label text-label-sm hover:bg-surface-bright transition-colors whitespace-nowrap"
              >
                <span
                  className="material-symbols-outlined text-body-md"
                  aria-hidden="true"
                >
                  person_add
                </span>
                <span>Walk-in</span>
              </button>
            </div>
          </div>

          {waiting.length === 0 ? (
            <div className="rounded-lg bg-surface-container lg:bg-surface-container-low border border-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-headline-md text-on-surface-variant"
                aria-hidden="true"
              >
                inbox
              </span>
              <p className="font-title text-title-md text-on-surface">
                Queue is clear
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                Add a walk-in customer or issue a new token from the Customer
                View.
              </p>
              <div className="flex items-center gap-gutter-sm mt-gutter-xs">
                <button
                  type="button"
                  onClick={addWalkInToken}
                  className="px-gutter-md py-gutter-sm rounded-md bg-primary-container text-on-primary-container font-label text-label-sm hover:bg-primary"
                >
                  Add walk-in
                </button>
                <button
                  type="button"
                  onClick={resetDemo}
                  className="px-gutter-md py-gutter-sm rounded-md bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-sm hover:bg-surface-bright"
                >
                  Reset queue
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-sm lg:gap-gutter-md">
              {waiting.map((token, idx) => {
                const isSwappedUp = Boolean(token.movedUpViaSwap);
                const isSteppedBack = token.steppedBackCount > 0;
                const isNext = idx === 0;
                const etaMin = (idx + 1) * 2 + (serving ? 1 : 0);

                return (
                  <div
                    key={token.id}
                    className={`rounded-lg p-gutter-md lg:p-gutter-lg flex items-center justify-between gap-gutter-md ${
                      isSwappedUp
                        ? 'bg-surface-container lg:bg-surface-container-high border border-secondary/40'
                        : 'bg-surface-container lg:bg-surface-container-low border border-outline-variant'
                    }`}
                  >
                    <div className="flex items-center gap-gutter-md lg:gap-gutter-lg min-w-0">
                      <span
                        className={`font-mono text-mono-md tabular-nums shrink-0 ${
                          isSwappedUp
                            ? 'text-secondary'
                            : token.code === state.activeCustomerTokenCode
                              ? 'text-primary'
                              : 'text-on-surface'
                        }`}
                      >
                        {token.code}
                      </span>
                      <div className="min-w-0">
                        <p className="font-body text-body-md lg:font-title lg:text-title-md text-on-surface truncate">
                          {token.reason}
                        </p>
                        <p
                          className={`font-body text-body-sm truncate ${
                            isSwappedUp
                              ? 'text-secondary'
                              : isSteppedBack
                                ? 'text-tertiary'
                                : 'text-on-surface-variant'
                          }`}
                        >
                          {isSwappedUp
                            ? `Moved up via swap${token.swappedFromCode ? ` with ${token.swappedFromCode}` : ''}`
                            : isSteppedBack
                              ? `${token.note} · ${token.swapsLeft} swap${token.swapsLeft === 1 ? '' : 's'} left`
                              : token.note}
                        </p>
                      </div>
                    </div>

                    {isNext ? (
                      <span
                        role="status"
                        className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm shrink-0"
                      >
                        Next
                      </span>
                    ) : (
                      <span className="font-mono text-mono-md text-on-surface-variant tabular-nums shrink-0">
                        ~{etaMin} min
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
