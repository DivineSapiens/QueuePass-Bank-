import { useState } from 'react';
import { BRANCH_INFO, GRACE_PERIOD_SECONDS, getCounterById } from '../data/branchData';
import { useQueue } from '../context/QueueContext';
import { formatMmSs } from '../utils/chime';
import { BottomNav } from './BottomNav';
import { StaffShortcut } from './StaffShortcut';

export function TurnAlertScreen() {
  const {
    state,
    activeCustomerToken,
    graceRemainingSeconds,
    isCustomerCheckedIn,
    toggleChime,
    checkInCustomer,
    stepBackCustomer,
    navigate,
  } = useQueue();
  const [checkedInLocal, setCheckedInLocal] = useState(false);

  const alert = state.graceAlert;
  const tokenCode = alert?.tokenCode ?? activeCustomerToken?.code ?? 'A-104';
  const counterLabel =
    alert?.counterLabel ?? activeCustomerToken?.counterLabel ?? 'Counter 3';
  const staffName =
    alert?.staffName ?? activeCustomerToken?.staffName ?? 'Maya Chen';
  const serviceLabel =
    alert?.serviceLabel ?? activeCustomerToken?.serviceLabel ?? 'Teller & Cash';
  const fallbackCounter = getCounterById(
    activeCustomerToken?.counterId ?? 'counter-3',
  );
  const wayfinding = alert?.wayfinding ?? fallbackCounter.wayfinding;

  const remaining = alert?.active
    ? graceRemainingSeconds
    : checkedInLocal || isCustomerCheckedIn
      ? 0
      : 108; // 01:48 fallback preview matching Stitch if navigated directly
  const total = alert?.totalSeconds ?? GRACE_PERIOD_SECONDS;
  const pct = Math.max(0, Math.min(100, (remaining / total) * 100));

  const checkedIn = checkedInLocal || isCustomerCheckedIn;

  const handleCheckIn = () => {
    checkInCustomer();
    setCheckedInLocal(true);
  };

  const handleNeedMinute = () => {
    stepBackCustomer(false);
    navigate('live-token');
  };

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
        <button
          type="button"
          aria-pressed={!state.chimeEnabled}
          onClick={toggleChime}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-sm hover:bg-surface-bright transition-colors duration-state-change whitespace-nowrap shrink-0"
        >
          <span
            className="material-symbols-outlined text-body-md"
            aria-hidden="true"
          >
            {state.chimeEnabled ? 'volume_up' : 'volume_off'}
          </span>
          <span>{state.chimeEnabled ? 'Chime On' : 'Chime Muted'}</span>
        </button>
      </header>

      <main className="px-page-margin flex-1 flex flex-col gap-gutter-lg">
        {/* High-Visibility It's Your Turn Call-Up Card */}
        <article className="rounded-xl bg-surface-container-high border-2 border-secondary p-gutter-xl flex flex-col gap-gutter-lg">
          <header className="flex items-center justify-between gap-gutter-sm">
            <span
              role="status"
              className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm"
            >
              <span>{checkedIn ? 'Checked in' : "It's your turn"}</span>
            </span>
            <span className="font-mono text-mono-md text-secondary tabular-nums">
              {tokenCode}
            </span>
          </header>

          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-display-lg-mobile text-on-surface">
              {counterLabel}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Teller:{' '}
              <strong className="text-on-surface font-semibold">
                {staffName}
              </strong>{' '}
              · {serviceLabel}
            </p>
          </div>

          {/* Grace Period Countdown Timer */}
          <div className="rounded-lg bg-surface-container-lowest border border-tertiary/40 p-gutter-lg flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-sm text-tertiary uppercase">
                {checkedIn ? 'Desk Confirmed' : 'Grace Period'}
              </span>
              <span className="font-mono text-mono-lg text-tertiary tabular-nums">
                {checkedIn ? 'Active' : formatMmSs(remaining)}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-surface-enter ${
                  checkedIn ? 'bg-secondary' : 'bg-tertiary-container'
                }`}
                style={{ width: `${checkedIn ? 100 : pct}%` }}
              />
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              {checkedIn
                ? `${staffName} has your token ready at ${counterLabel}.`
                : 'Missing this 2-minute window automatically steps your token back 1 spot.'}
            </p>
          </div>
        </article>

        {/* Action Buttons */}
        <section className="flex flex-col gap-gutter-md">
          <button
            type="button"
            onClick={handleCheckIn}
            className={`w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md font-label text-label-lg active:scale-95 transition-transform duration-state-change ease-state-change ${
              checkedIn
                ? 'bg-secondary-container text-on-secondary-container'
                : 'bg-primary-container text-on-primary-container hover:bg-primary'
            }`}
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              check_circle
            </span>
            <span>
              {checkedIn
                ? `Checked in at ${counterLabel}`
                : `I'm at ${counterLabel} · Check in`}
            </span>
          </button>

          <button
            type="button"
            onClick={handleNeedMinute}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-surface-container-high text-on-surface border border-outline-variant font-label text-label-lg hover:bg-surface-bright transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              swap_vert
            </span>
            <span>Need a minute? Step back 1 spot</span>
          </button>
        </section>

        {/* Counter Wayfinding Directions */}
        <article className="rounded-xl bg-surface-container border border-outline-variant p-gutter-lg flex items-center gap-gutter-md">
          <div className="w-10 h-10 shrink-0 rounded-md bg-surface-container-high text-primary flex items-center justify-center">
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              directions
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="font-title text-title-md text-on-surface">
              {counterLabel} Wayfinding
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              {wayfinding}
            </p>
          </div>
        </article>

        <StaffShortcut variant="inline" />
      </main>

      <BottomNav activeTab="token" />
    </div>
  );
}
