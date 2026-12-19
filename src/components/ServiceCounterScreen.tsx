import { useEffect, useState } from 'react';
import {
  BRANCH_INFO,
  SERVICE_CATEGORIES,
  getCountersForCategory,
  getServiceById,
} from '../data/branchData';
import { useQueue } from '../context/QueueContext';
import type { ServiceCategoryId } from '../types/queue';
import { BottomNav } from './BottomNav';
import { StaffShortcut } from './StaffShortcut';

export function ServiceCounterScreen() {
  const { state, setSelectedService, issueToken, navigate } = useQueue();
  const [categoryId, setCategoryId] = useState<ServiceCategoryId>(
    state.selectedServiceId,
  );
  const service = getServiceById(categoryId);
  const counters = getCountersForCategory(categoryId);

  const [reason, setReason] = useState<string>(service.reasons[0]);
  const [counterSelection, setCounterSelection] = useState<string>('auto');

  // Keep local selection aligned when category changes
  useEffect(() => {
    const nextService = getServiceById(categoryId);
    setReason(nextService.reasons[0]);
    setCounterSelection('auto');
  }, [categoryId]);

  const handleCategoryChange = (nextId: ServiceCategoryId) => {
    setCategoryId(nextId);
    setSelectedService(nextId);
  };

  const handleConfirm = () => {
    issueToken(categoryId, reason, counterSelection);
    navigate('live-token');
  };

  const waitTextColor = (tone: 'secondary' | 'default' | 'tertiary') => {
    if (tone === 'secondary') return 'text-secondary';
    if (tone === 'tertiary') return 'text-tertiary';
    return 'text-on-surface';
  };

  const liveQueueAhead =
    categoryId === 'teller'
      ? state.waitingQueue.length
      : counters[0].baseQueueCount;

  const autoWaitMin =
    categoryId === 'teller'
      ? Math.max(2, state.waitingQueue.length * 2)
      : counters[0].baseWaitMin;

  return (
    <div className="min-h-screen flex flex-col max-w-md mx-auto w-full pb-24">
      <StaffShortcut variant="desktop" />

      {/* Contextual Header */}
      <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center gap-gutter-md">
        <button
          type="button"
          onClick={() => navigate('qr-scan')}
          aria-label="Back to QR Scan"
          className="w-10 h-10 shrink-0 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center hover:bg-surface-bright transition-colors duration-state-change"
        >
          <span
            className="material-symbols-outlined text-title-md"
            aria-hidden="true"
          >
            arrow_back
          </span>
        </button>
        <div className="min-w-0">
          <h1 className="font-title text-title-md text-on-surface truncate">
            Check-In Details
          </h1>
          <p className="font-body text-body-sm text-on-surface-variant truncate">
            {BRANCH_INFO.branchName}
          </p>
        </div>
      </header>

      <main className="px-page-margin flex-1 flex flex-col gap-gutter-xl">
        {/* Step 1: Service Category Tabs */}
        <section
          aria-label="Step 1: Service category"
          className="flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-label text-label-sm text-on-surface-variant uppercase">
              1 · Service Category
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Service categories"
            className="grid grid-cols-2 gap-gutter-sm"
          >
            {SERVICE_CATEGORIES.map((cat) => {
              const active = cat.id === categoryId;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat.id)}
                  className={`py-gutter-sm px-gutter-md rounded-md font-label text-label-lg text-center transition-colors duration-state-change whitespace-nowrap ${
                    active
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:bg-surface-container-high'
                  }`}
                >
                  {cat.shortName}
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: Reason for Visit Pills */}
        <section
          aria-label="Step 2: Reason for visit"
          className="flex flex-col gap-gutter-sm"
        >
          <h2 className="font-label text-label-sm text-on-surface-variant uppercase">
            2 · Reason for Visit
          </h2>
          <div className="flex flex-wrap gap-gutter-sm">
            {service.reasons.map((item) => {
              const active = item === reason;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setReason(item)}
                  className={`px-gutter-md py-gutter-sm rounded-full font-label text-label-sm transition-colors duration-state-change ${
                    active
                      ? 'bg-primary-container/20 text-primary border border-primary-container'
                      : 'bg-surface-container text-on-surface-variant border border-outline-variant hover:text-on-surface'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 3: Choose Counter List */}
        <section
          aria-label="Step 3: Choose counter"
          className="flex flex-col gap-gutter-sm"
        >
          <h2 className="font-label text-label-sm text-on-surface-variant uppercase">
            3 · Choose Counter
          </h2>

          <div className="flex flex-col gap-gutter-sm">
            {/* Fastest available (Auto) */}
            <button
              type="button"
              aria-pressed={counterSelection === 'auto'}
              onClick={() => setCounterSelection('auto')}
              className={`w-full text-left rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md transition-colors duration-state-change ${
                counterSelection === 'auto'
                  ? 'bg-surface-container-high border-2 border-primary-container'
                  : 'bg-surface-container border border-outline-variant hover:bg-surface-container-high'
              }`}
            >
              <div className="flex items-center gap-gutter-md min-w-0">
                <span
                  className="material-symbols-outlined text-title-md text-primary shrink-0"
                  aria-hidden="true"
                >
                  bolt
                </span>
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-on-surface">
                    Fastest available (Auto)
                  </h3>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Assigns next open desk · {liveQueueAhead} ahead
                  </p>
                </div>
              </div>
              <span className="font-mono text-mono-md text-secondary tabular-nums shrink-0">
                ~{autoWaitMin} min
              </span>
            </button>

            {counters.map((counter) => {
              const isSelected = counterSelection === counter.id;
              const isMainCounter = counter.id === 'counter-3';
              const queueCount = isMainCounter
                ? state.waitingQueue.length
                : counter.baseQueueCount;
              const waitMin = isMainCounter
                ? Math.max(2, state.waitingQueue.length * 2)
                : counter.baseWaitMin;
              const isPaused = isMainCounter && !state.counterOpen;

              return (
                <button
                  key={counter.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setCounterSelection(counter.id)}
                  className={`w-full text-left rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md transition-colors duration-state-change ${
                    isSelected
                      ? 'bg-surface-container-high border-2 border-primary-container'
                      : 'bg-surface-container border border-outline-variant hover:bg-surface-container-high'
                  }`}
                >
                  <div className="min-w-0">
                    <h3 className="font-title text-title-md text-on-surface">
                      {counter.label} · {counter.staffName}
                    </h3>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {isPaused
                        ? `Paused briefly · ${counter.specialty}`
                        : `${queueCount} in queue · ${counter.specialty}`}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-mono-md tabular-nums shrink-0 ${
                      isPaused ? 'text-tertiary' : waitTextColor(counter.waitTone)
                    }`}
                  >
                    {isPaused ? 'Paused' : `~${waitMin} min`}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step-back allowance reminder + Primary CTA */}
        <section className="flex flex-col gap-gutter-md">
          <div className="rounded-lg bg-surface-container-low border border-outline-variant p-gutter-md flex items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-title-md text-tertiary shrink-0"
              aria-hidden="true"
            >
              swap_vert
            </span>
            <p className="font-body text-body-sm text-on-surface-variant">
              Running late? You can step back 1 spot up to{' '}
              <span className="text-tertiary font-semibold">2 times</span> per
              visit without losing your place.
            </p>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-primary-container text-on-primary-container font-label text-label-lg hover:bg-primary active:scale-95 transition-transform duration-state-change ease-state-change"
          >
            <span>Get Token</span>
            <span
              className="material-symbols-outlined text-title-md"
              aria-hidden="true"
            >
              confirmation_number
            </span>
          </button>

          <StaffShortcut variant="inline" />
        </section>
      </main>

      <BottomNav activeTab="scan" />
    </div>
  );
}
