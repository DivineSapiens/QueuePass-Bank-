import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  GRACE_PERIOD_SECONDS,
  createInitialQueueState,
  getCounterById,
  getCountersForCategory,
  getServiceById,
} from '../data/branchData';
import type {
  AppRoute,
  QueueStateSnapshot,
  QueueToken,
  ServiceCategoryId,
} from '../types/queue';
import { formatMmSs, playTurnChime } from '../utils/chime';

const STORAGE_KEY = 'queuepass_bank_state_v1';
const CHANNEL_NAME = 'queuepass_bank_sync';

function loadInitialState(): QueueStateSnapshot {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialQueueState();
    const parsed = JSON.parse(raw) as QueueStateSnapshot;
    if (
      !parsed ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.waitingQueue)
    ) {
      return createInitialQueueState();
    }
    return parsed;
  } catch {
    return createInitialQueueState();
  }
}

interface QueueContextValue {
  state: QueueStateSnapshot;
  route: AppRoute;
  now: number;
  elapsedSeconds: number;
  graceRemainingSeconds: number;
  activeCustomerToken: QueueToken | null;
  aheadCount: number;
  estimatedWaitMin: number;
  progressPercent: number;
  isCustomerTurn: boolean;
  isCustomerCheckedIn: boolean;
  navigate: (nextRoute: AppRoute) => void;
  setSelectedService: (serviceId: ServiceCategoryId) => void;
  issueToken: (
    categoryId: ServiceCategoryId,
    reason: string,
    counterSelection: string,
  ) => QueueToken;
  stepBackCustomer: (auto?: boolean) => boolean;
  toggleChime: () => void;
  triggerGraceAlert: () => void;
  checkInCustomer: () => void;
  toggleCounterOpen: () => void;
  completeAndCallNext: () => void;
  sendGraceFromTeller: () => void;
  addWalkInToken: () => void;
  markAppInstalled: () => void;
  resetDemo: () => void;
  graceJustSent: boolean;
}

const QueueContext = createContext<QueueContextValue | null>(null);

function routeFromHash(): AppRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  switch (hash) {
    case 'qr-scan':
    case 'service-counter':
    case 'live-token':
    case 'turn-alert':
    case 'teller-dashboard':
      return hash;
    default:
      return 'qr-scan';
  }
}

export function QueueProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<QueueStateSnapshot>(loadInitialState);
  const [route, setRoute] = useState<AppRoute>(routeFromHash);
  const [now, setNow] = useState<number>(() => Date.now());
  const [graceJustSent, setGraceJustSent] = useState(false);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const lastRemoteVersionRef = useRef<number>(0);
  const autoSteppedForExpiryRef = useRef<number | null>(null);
  const graceBannerTimerRef = useRef<number | null>(null);

  const commitState = useCallback(
    (updater: (prev: QueueStateSnapshot) => QueueStateSnapshot) => {
      setState((prev) => {
        const next = updater(prev);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage quota errors
        }
        try {
          channelRef.current?.postMessage({
            type: 'STATE_SYNC',
            payload: next,
            sentAt: Date.now(),
          });
        } catch {
          // Ignore broadcast errors
        }
        return next;
      });
    },
    [],
  );

  // Sync across browser tabs via BroadcastChannel & storage events
  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event) => {
        if (event.data?.type === 'STATE_SYNC' && event.data?.payload) {
          const sentAt = Number(event.data.sentAt || 0);
          if (sentAt >= lastRemoteVersionRef.current) {
            lastRemoteVersionRef.current = sentAt;
            setState(event.data.payload as QueueStateSnapshot);
          }
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as QueueStateSnapshot;
          if (parsed && parsed.version === 1) {
            setState(parsed);
          }
        } catch {
          // Ignore invalid JSON
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      channelRef.current?.close();
      channelRef.current = null;
      if (graceBannerTimerRef.current) {
        window.clearTimeout(graceBannerTimerRef.current);
      }
    };
  }, []);

  // Sync hash routing
  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    const targetHash = `#${nextRoute}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // 1-second clock for elapsed serving timer, grace countdown, and relative times
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const activeCustomerToken = useMemo(() => {
    if (state.servingToken?.code === state.activeCustomerTokenCode) {
      return state.servingToken;
    }
    return (
      state.waitingQueue.find(
        (t) => t.code === state.activeCustomerTokenCode,
      ) ??
      state.waitingQueue[0] ??
      state.servingToken ??
      null
    );
  }, [state.activeCustomerTokenCode, state.servingToken, state.waitingQueue]);

  const waitingIndex = useMemo(() => {
    if (!activeCustomerToken) return -1;
    return state.waitingQueue.findIndex(
      (t) => t.code === activeCustomerToken.code,
    );
  }, [activeCustomerToken, state.waitingQueue]);

  const isCustomerServing = Boolean(
    activeCustomerToken &&
      state.servingToken?.code === activeCustomerToken.code,
  );

  const isCustomerCheckedIn = Boolean(
    isCustomerServing && state.servingToken?.status === 'checked_in',
  );

  const isCustomerTurn = Boolean(
    state.graceAlert?.active &&
      activeCustomerToken &&
      state.graceAlert.tokenCode === activeCustomerToken.code,
  );

  const aheadCount = useMemo(() => {
    if (isCustomerServing) return 0;
    if (waitingIndex === -1) return 0;
    // Include currently serving customer if one is at the desk
    return waitingIndex + (state.servingToken ? 1 : 0);
  }, [isCustomerServing, state.servingToken, waitingIndex]);

  const estimatedWaitMin = useMemo(() => {
    if (isCustomerServing || isCustomerTurn) return 0;
    return Math.max(2, aheadCount * 2);
  }, [aheadCount, isCustomerServing, isCustomerTurn]);

  const progressPercent = useMemo(() => {
    if (isCustomerServing || isCustomerTurn) return 100;
    if (aheadCount === 1) return 85;
    if (aheadCount === 2) return 75;
    if (aheadCount === 3) return 60;
    return Math.max(20, 100 - aheadCount * 15);
  }, [aheadCount, isCustomerServing, isCustomerTurn]);

  const elapsedSeconds = useMemo(() => {
    if (!state.servingToken || !state.counterOpen) return 0;
    return Math.max(0, Math.floor((now - state.servingStartedAt) / 1000));
  }, [now, state.counterOpen, state.servingStartedAt, state.servingToken]);

  const graceRemainingSeconds = useMemo(() => {
    if (!state.graceAlert?.active) return 0;
    return Math.max(0, Math.ceil((state.graceAlert.expiresAt - now) / 1000));
  }, [now, state.graceAlert]);

  const stepBackCustomer = useCallback(
    (auto = false): boolean => {
      let swapped = false;
      commitState((prev) => {
        const currentTime = Date.now();
        const queue = [...prev.waitingQueue];
        const isServingActive =
          prev.servingToken?.code === prev.activeCustomerTokenCode;

        // Case 1: Customer is currently called up at the counter -> swap with first person waiting
        if (isServingActive && prev.servingToken && queue.length > 0) {
          if (prev.servingToken.swapsLeft <= 0 && !auto) return prev;
          const partner = { ...queue[0] };
          const currentCustomer: QueueToken = {
            ...prev.servingToken,
            status: 'waiting',
            swapsLeft: Math.max(0, prev.servingToken.swapsLeft - 1),
            steppedBackCount: prev.servingToken.steppedBackCount + 1,
            note: `Stepped back ${prev.servingToken.steppedBackCount + 1} spot`,
          };
          const promotedPartner: QueueToken = {
            ...partner,
            status: 'called',
            movedUpViaSwap: true,
            swappedFromCode: currentCustomer.code,
            note: `Moved up via swap with ${currentCustomer.code}`,
          };
          const remaining = queue.slice(1);
          swapped = true;
          return {
            ...prev,
            servingToken: promotedPartner,
            servingStartedAt: currentTime,
            waitingQueue: [currentCustomer, ...remaining],
            graceAlert: null,
            activeCustomerHistory: [
              {
                id: `log-${currentTime}`,
                partnerCode: partner.code,
                timestamp: currentTime,
                auto,
              },
              ...prev.activeCustomerHistory,
            ],
            feedEvents: [
              {
                id: `evt-${currentTime}`,
                primaryToken: currentCustomer.code,
                textMiddle: auto
                  ? 'auto-swapped with'
                  : 'swapped with',
                secondaryToken: partner.code,
                timestamp: currentTime,
              },
              ...prev.feedEvents,
            ].slice(0, 8),
          };
        }

        // Case 2: Customer is waiting in line -> swap with person directly behind them
        const idx = queue.findIndex(
          (t) => t.code === prev.activeCustomerTokenCode,
        );
        if (idx === -1 || idx >= queue.length - 1) return prev;
        const me = queue[idx];
        if (me.swapsLeft <= 0 && !auto) return prev;

        const partner = queue[idx + 1];
        const nextSwapsLeft = Math.max(0, me.swapsLeft - 1);
        const nextStepCount = me.steppedBackCount + 1;

        queue[idx] = {
          ...partner,
          movedUpViaSwap: true,
          swappedFromCode: me.code,
          note: `Moved up via swap with ${me.code}`,
        };
        queue[idx + 1] = {
          ...me,
          movedUpViaSwap: false,
          swapsLeft: nextSwapsLeft,
          steppedBackCount: nextStepCount,
          note: `Stepped back ${nextStepCount} spot${nextStepCount > 1 ? 's' : ''}`,
        };

        swapped = true;
        return {
          ...prev,
          waitingQueue: queue,
          graceAlert:
            prev.graceAlert?.tokenCode === me.code ? null : prev.graceAlert,
          activeCustomerHistory: [
            {
              id: `log-${currentTime}`,
              partnerCode: partner.code,
              timestamp: currentTime,
              auto,
            },
            ...prev.activeCustomerHistory,
          ],
          feedEvents: [
            {
              id: `evt-${currentTime}`,
              primaryToken: me.code,
              textMiddle: auto ? 'auto-swapped with' : 'swapped with',
              secondaryToken: partner.code,
              timestamp: currentTime,
            },
            ...prev.feedEvents,
          ].slice(0, 8),
        };
      });
      return swapped;
    },
    [commitState],
  );

  // Auto-step back when the 02:00 grace period expires
  useEffect(() => {
    if (!state.graceAlert?.active) return;
    if (graceRemainingSeconds > 0) return;
    if (autoSteppedForExpiryRef.current === state.graceAlert.expiresAt) return;

    autoSteppedForExpiryRef.current = state.graceAlert.expiresAt;
    stepBackCustomer(true);
    if (route === 'turn-alert') {
      navigate('live-token');
    }
  }, [
    graceRemainingSeconds,
    navigate,
    route,
    state.graceAlert,
    stepBackCustomer,
  ]);

  const setSelectedService = useCallback(
    (serviceId: ServiceCategoryId) => {
      commitState((prev) => ({
        ...prev,
        selectedServiceId: serviceId,
      }));
    },
    [commitState],
  );

  const issueToken = useCallback(
    (
      categoryId: ServiceCategoryId,
      reason: string,
      counterSelection: string,
    ): QueueToken => {
      const service = getServiceById(categoryId);
      const counter =
        counterSelection === 'auto'
          ? getCountersForCategory(categoryId)[0]
          : getCounterById(counterSelection);
      const currentTime = Date.now();
      let created!: QueueToken;

      commitState((prev) => {
        const prefix = service.tokenPrefix;
        const seq = prev.nextSequenceByPrefix[prefix] ?? 107;
        const code = `${prefix}-${seq}`;

        created = {
          id: `tok-${prefix.toLowerCase()}${seq}-${currentTime}`,
          code,
          categoryId,
          serviceLabel: service.name,
          reason,
          counterId: counter.id,
          counterLabel: counter.label,
          staffName: counter.staffName,
          note: 'Waiting in lobby · Reception Desk #1',
          steppedBackCount: 0,
          swapsLeft: 2,
          status: 'waiting',
          createdAt: currentTime,
        };

        return {
          ...prev,
          selectedServiceId: categoryId,
          activeCustomerTokenCode: code,
          activeCustomerHistory: [],
          graceAlert: null,
          waitingQueue: [...prev.waitingQueue, created],
          nextSequenceByPrefix: {
            ...prev.nextSequenceByPrefix,
            [prefix]: seq + 1,
          },
          feedEvents: [
            {
              id: `evt-${currentTime}`,
              primaryToken: code,
              textAfter: `checked in for ${reason}`,
              timestamp: currentTime,
            },
            ...prev.feedEvents,
          ].slice(0, 8),
        };
      });

      return created;
    },
    [commitState],
  );

  const toggleChime = useCallback(() => {
    commitState((prev) => {
      const nextEnabled = !prev.chimeEnabled;
      if (nextEnabled) {
        playTurnChime();
      }
      return { ...prev, chimeEnabled: nextEnabled };
    });
  }, [commitState]);

  const triggerGraceAlert = useCallback(() => {
    const currentTime = Date.now();
    commitState((prev) => {
      const target =
        prev.waitingQueue.find(
          (t) => t.code === prev.activeCustomerTokenCode,
        ) ??
        (prev.servingToken?.code === prev.activeCustomerTokenCode
          ? prev.servingToken
          : prev.waitingQueue[0] ?? prev.servingToken);
      if (!target) return prev;

      const counter = getCounterById(target.counterId);
      if (prev.chimeEnabled) {
        playTurnChime();
      }

      return {
        ...prev,
        graceAlert: {
          active: true,
          tokenCode: target.code,
          counterLabel: target.counterLabel,
          staffName: target.staffName,
          serviceLabel: target.serviceLabel,
          wayfinding: counter.wayfinding,
          expiresAt: currentTime + GRACE_PERIOD_SECONDS * 1000,
          totalSeconds: GRACE_PERIOD_SECONDS,
        },
      };
    });
  }, [commitState]);

  const checkInCustomer = useCallback(() => {
    const currentTime = Date.now();
    commitState((prev) => {
      const targetCode =
        prev.graceAlert?.tokenCode ?? prev.activeCustomerTokenCode;
      const fromQueue = prev.waitingQueue.find((t) => t.code === targetCode);
      const isAlreadyServing = prev.servingToken?.code === targetCode;

      const checkedInToken: QueueToken | null = isAlreadyServing && prev.servingToken
        ? {
            ...prev.servingToken,
            status: 'checked_in',
            note: `Checked in at ${prev.servingToken.counterLabel}`,
          }
        : fromQueue
          ? {
              ...fromQueue,
              status: 'checked_in',
              note: `Checked in at ${fromQueue.counterLabel}`,
            }
          : prev.servingToken;

      const remainingQueue = fromQueue
        ? prev.waitingQueue.filter((t) => t.code !== targetCode)
        : prev.waitingQueue;

      return {
        ...prev,
        servingToken: checkedInToken,
        servingStartedAt: isAlreadyServing ? prev.servingStartedAt : currentTime,
        waitingQueue: remainingQueue,
        graceAlert: null,
        feedEvents: [
          {
            id: `evt-${currentTime}`,
            primaryToken: targetCode,
            textAfter: `checked in at ${checkedInToken?.counterLabel ?? 'Counter 3'}`,
            timestamp: currentTime,
          },
          ...prev.feedEvents,
        ].slice(0, 8),
      };
    });
  }, [commitState]);

  const toggleCounterOpen = useCallback(() => {
    commitState((prev) => ({
      ...prev,
      counterOpen: !prev.counterOpen,
    }));
  }, [commitState]);

  const completeAndCallNext = useCallback(() => {
    const currentTime = Date.now();
    commitState((prev) => {
      const finished = prev.servingToken;
      const elapsed = finished
        ? formatMmSs(Math.floor((currentTime - prev.servingStartedAt) / 1000))
        : '00:00';
      const [nextToken, ...restQueue] = prev.waitingQueue;
      const nextEvents = [...prev.feedEvents];

      if (finished) {
        nextEvents.unshift({
          id: `evt-done-${currentTime}`,
          primaryToken: finished.code,
          textAfter: `completed in ${elapsed}`,
          timestamp: currentTime,
        });
      }

      if (!nextToken) {
        return {
          ...prev,
          servingToken: null,
          waitingQueue: [],
          graceAlert: null,
          feedEvents: nextEvents.slice(0, 8),
        };
      }

      const promoted: QueueToken = {
        ...nextToken,
        status: 'called',
        note: `Called to ${nextToken.counterLabel}`,
      };

      const shouldAlertCustomer = promoted.code === prev.activeCustomerTokenCode;
      if (shouldAlertCustomer && prev.chimeEnabled) {
        playTurnChime();
      }

      const counter = getCounterById(promoted.counterId);

      return {
        ...prev,
        servingToken: promoted,
        servingStartedAt: currentTime,
        waitingQueue: restQueue,
        graceAlert: shouldAlertCustomer
          ? {
              active: true,
              tokenCode: promoted.code,
              counterLabel: promoted.counterLabel,
              staffName: promoted.staffName,
              serviceLabel: promoted.serviceLabel,
              wayfinding: counter.wayfinding,
              expiresAt: currentTime + GRACE_PERIOD_SECONDS * 1000,
              totalSeconds: GRACE_PERIOD_SECONDS,
            }
          : prev.graceAlert?.tokenCode === finished?.code
            ? null
            : prev.graceAlert,
        feedEvents: nextEvents.slice(0, 8),
      };
    });
  }, [commitState]);

  const sendGraceFromTeller = useCallback(() => {
    const currentTime = Date.now();
    commitState((prev) => {
      const target =
        prev.waitingQueue.find(
          (t) => t.code === prev.activeCustomerTokenCode,
        ) ??
        (prev.servingToken?.code === prev.activeCustomerTokenCode
          ? prev.servingToken
          : prev.servingToken ?? prev.waitingQueue[0]);
      if (!target) return prev;
      const counter = getCounterById(target.counterId);
      if (prev.chimeEnabled) {
        playTurnChime();
      }

      return {
        ...prev,
        graceAlert: {
          active: true,
          tokenCode: target.code,
          counterLabel: target.counterLabel,
          staffName: target.staffName,
          serviceLabel: target.serviceLabel,
          wayfinding: counter.wayfinding,
          expiresAt: currentTime + GRACE_PERIOD_SECONDS * 1000,
          totalSeconds: GRACE_PERIOD_SECONDS,
        },
        feedEvents: [
          {
            id: `evt-grace-${currentTime}`,
            primaryToken: target.code,
            textAfter: `sent 02:00 grace alert`,
            timestamp: currentTime,
          },
          ...prev.feedEvents,
        ].slice(0, 8),
      };
    });

    setGraceJustSent(true);
    if (graceBannerTimerRef.current) {
      window.clearTimeout(graceBannerTimerRef.current);
    }
    graceBannerTimerRef.current = window.setTimeout(() => {
      setGraceJustSent(false);
    }, 3000);
  }, [commitState]);

  const addWalkInToken = useCallback(() => {
    const currentTime = Date.now();
    const reasons = [
      'Cash Deposit / Withdrawal',
      'Check Clearing & Drafts',
      'Foreign Exchange',
    ];
    commitState((prev) => {
      const seq = prev.nextSequenceByPrefix.A ?? 107;
      const code = `A-${seq}`;
      const reason = reasons[seq % reasons.length];
      const token: QueueToken = {
        id: `tok-walkin-${seq}-${currentTime}`,
        code,
        categoryId: 'teller',
        serviceLabel: 'Teller & Cash',
        reason,
        counterId: 'counter-3',
        counterLabel: 'Counter 3',
        staffName: 'Maya Chen',
        note: 'Waiting in lobby · Reception Desk #1',
        steppedBackCount: 0,
        swapsLeft: 2,
        status: 'waiting',
        createdAt: currentTime,
      };
      return {
        ...prev,
        waitingQueue: [...prev.waitingQueue, token],
        nextSequenceByPrefix: {
          ...prev.nextSequenceByPrefix,
          A: seq + 1,
        },
        feedEvents: [
          {
            id: `evt-walk-${currentTime}`,
            primaryToken: code,
            textAfter: 'added as walk-in customer',
            timestamp: currentTime,
          },
          ...prev.feedEvents,
        ].slice(0, 8),
      };
    });
  }, [commitState]);

  const markAppInstalled = useCallback(() => {
    commitState((prev) => ({ ...prev, appInstalled: true }));
  }, [commitState]);

  const resetDemo = useCallback(() => {
    const fresh = createInitialQueueState();
    autoSteppedForExpiryRef.current = null;
    commitState(() => fresh);
  }, [commitState]);

  const value = useMemo<QueueContextValue>(
    () => ({
      state,
      route,
      now,
      elapsedSeconds,
      graceRemainingSeconds,
      activeCustomerToken,
      aheadCount,
      estimatedWaitMin,
      progressPercent,
      isCustomerTurn,
      isCustomerCheckedIn,
      navigate,
      setSelectedService,
      issueToken,
      stepBackCustomer,
      toggleChime,
      triggerGraceAlert,
      checkInCustomer,
      toggleCounterOpen,
      completeAndCallNext,
      sendGraceFromTeller,
      addWalkInToken,
      markAppInstalled,
      resetDemo,
      graceJustSent,
    }),
    [
      state,
      route,
      now,
      elapsedSeconds,
      graceRemainingSeconds,
      activeCustomerToken,
      aheadCount,
      estimatedWaitMin,
      progressPercent,
      isCustomerTurn,
      isCustomerCheckedIn,
      navigate,
      setSelectedService,
      issueToken,
      stepBackCustomer,
      toggleChime,
      triggerGraceAlert,
      checkInCustomer,
      toggleCounterOpen,
      completeAndCallNext,
      sendGraceFromTeller,
      addWalkInToken,
      markAppInstalled,
      resetDemo,
      graceJustSent,
    ],
  );

  return (
    <QueueContext.Provider value={value}>{children}</QueueContext.Provider>
  );
}

export function useQueue(): QueueContextValue {
  const ctx = useContext(QueueContext);
  if (!ctx) {
    throw new Error('useQueue must be used within a QueueProvider');
  }
  return ctx;
}
