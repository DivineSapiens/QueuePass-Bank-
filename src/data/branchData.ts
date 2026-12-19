import type {
  BankCounter,
  QueueStateSnapshot,
  ServiceCategory,
} from '../types/queue';

export const BRANCH_INFO = {
  brandName: 'QueuePass Bank',
  branchName: 'Apex Bank · Main Branch',
  deskLabel: 'Reception Desk #1 · Lobby North',
  openCountersTotal: 4,
};

export const GRACE_PERIOD_SECONDS = 120; // 02:00

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: 'teller',
    name: 'Teller & Cash',
    shortName: 'Teller & Cash',
    icon: 'payments',
    summary: '3 counters open · Deposits, FX',
    countersOpen: 3,
    baseWaitMin: 6,
    waitTone: 'secondary',
    tokenPrefix: 'A',
    reasons: [
      'Cash Deposit / Withdrawal',
      'Check Clearing & Drafts',
      'Foreign Exchange',
    ],
  },
  {
    id: 'accounts',
    name: 'Account Services',
    shortName: 'Accounts',
    icon: 'manage_accounts',
    summary: '2 counters open · Cards, KYC',
    countersOpen: 2,
    baseWaitMin: 9,
    waitTone: 'default',
    tokenPrefix: 'B',
    reasons: [
      'Open New Account',
      'Debit Card Replacement',
      'ID & KYC Update',
    ],
  },
  {
    id: 'loans',
    name: 'Loans & Mortgages',
    shortName: 'Loans & Credit',
    icon: 'real_estate_agent',
    summary: '1 counter open · Rates, applications',
    countersOpen: 1,
    baseWaitMin: 14,
    waitTone: 'tertiary',
    tokenPrefix: 'L',
    reasons: [
      'Mortgage Consultation',
      'Personal Loan Inquiry',
      'Rate Refinance',
    ],
  },
  {
    id: 'business',
    name: 'Business Banking',
    shortName: 'Business',
    icon: 'domain',
    summary: '1 counter open · Wires, treasury',
    countersOpen: 1,
    baseWaitMin: 5,
    waitTone: 'secondary',
    tokenPrefix: 'C',
    reasons: [
      'Wire Transfer',
      'Merchant Deposit',
      'Treasury Advisory',
    ],
  },
];

export const BANK_COUNTERS: BankCounter[] = [
  {
    id: 'counter-3',
    label: 'Counter 3',
    number: '3',
    staffName: 'Maya Chen',
    specialty: 'Teller & Cash',
    categoryId: 'teller',
    wayfinding: 'Ground Floor · Left Wing, 3rd desk past reception',
    baseQueueCount: 3,
    baseWaitMin: 6,
    waitTone: 'secondary',
  },
  {
    id: 'counter-5',
    label: 'Counter 5',
    number: '5',
    staffName: 'David Park',
    specialty: 'Teller & Cash',
    categoryId: 'teller',
    wayfinding: 'Ground Floor · Left Wing, 5th desk past reception',
    baseQueueCount: 4,
    baseWaitMin: 9,
    waitTone: 'default',
  },
  {
    id: 'counter-7',
    label: 'Counter 7',
    number: '7',
    staffName: 'Elena Rostova',
    specialty: 'FX & Drafts',
    categoryId: 'teller',
    wayfinding: 'Ground Floor · Center Hall, 7th desk beside FX board',
    baseQueueCount: 5,
    baseWaitMin: 12,
    waitTone: 'tertiary',
  },
  {
    id: 'counter-2',
    label: 'Counter 2',
    number: '2',
    staffName: 'Priya Nair',
    specialty: 'Cards & KYC',
    categoryId: 'accounts',
    wayfinding: 'Ground Floor · Right Wing, 2nd desk past reception',
    baseQueueCount: 3,
    baseWaitMin: 9,
    waitTone: 'default',
  },
  {
    id: 'counter-4',
    label: 'Counter 4',
    number: '4',
    staffName: 'Liam Ortiz',
    specialty: 'New Accounts',
    categoryId: 'accounts',
    wayfinding: 'Ground Floor · Right Wing, 4th desk near lounge',
    baseQueueCount: 4,
    baseWaitMin: 12,
    waitTone: 'tertiary',
  },
  {
    id: 'office-1',
    label: 'Office 1',
    number: '1',
    staffName: 'Sarah Jenkins',
    specialty: 'Mortgages & Rates',
    categoryId: 'loans',
    wayfinding: 'Mezzanine Level · Advisory Suite 1, take glass elevator',
    baseQueueCount: 3,
    baseWaitMin: 14,
    waitTone: 'tertiary',
  },
  {
    id: 'counter-8',
    label: 'Counter 8',
    number: '8',
    staffName: 'Marcus Vance',
    specialty: 'Wires & Treasury',
    categoryId: 'business',
    wayfinding: 'Ground Floor · East Executive Bay, Desk 8',
    baseQueueCount: 2,
    baseWaitMin: 5,
    waitTone: 'secondary',
  },
];

export function getServiceById(id: string): ServiceCategory {
  return (
    SERVICE_CATEGORIES.find((s) => s.id === id) ?? SERVICE_CATEGORIES[0]
  );
}

export function getCounterById(id: string): BankCounter {
  return BANK_COUNTERS.find((c) => c.id === id) ?? BANK_COUNTERS[0];
}

export function getCountersForCategory(categoryId: string): BankCounter[] {
  const matched = BANK_COUNTERS.filter((c) => c.categoryId === categoryId);
  return matched.length > 0 ? matched : BANK_COUNTERS.slice(0, 3);
}

export function createInitialQueueState(): QueueStateSnapshot {
  const now = Date.now();
  return {
    version: 1,
    counterOpen: true,
    servingToken: {
      id: 'tok-a103',
      code: 'A-103',
      categoryId: 'teller',
      serviceLabel: 'Teller & Cash',
      reason: 'Cash Deposit / Withdrawal',
      counterId: 'counter-3',
      counterLabel: 'Counter 3',
      staffName: 'Maya Chen',
      note: 'In progress at Counter 3',
      steppedBackCount: 0,
      swapsLeft: 2,
      status: 'checked_in',
      createdAt: now - 8 * 60 * 1000,
    },
    // Starts at 03:42 elapsed to match Stitch Teller Counter Dashboard
    servingStartedAt: now - (3 * 60 + 42) * 1000,
    waitingQueue: [
      {
        id: 'tok-a104',
        code: 'A-104',
        categoryId: 'teller',
        serviceLabel: 'Teller & Cash',
        reason: 'Cash Deposit / Withdrawal',
        counterId: 'counter-3',
        counterLabel: 'Counter 3',
        staffName: 'Maya Chen',
        note: 'Waiting in lobby · Reception Desk #1',
        steppedBackCount: 0,
        swapsLeft: 2,
        status: 'waiting',
        createdAt: now - 6 * 60 * 1000,
      },
      {
        id: 'tok-a105',
        code: 'A-105',
        categoryId: 'teller',
        serviceLabel: 'Teller & Cash',
        reason: 'Check Clearing & Drafts',
        counterId: 'counter-3',
        counterLabel: 'Counter 3',
        staffName: 'Maya Chen',
        note: 'Waiting in lobby · Reception Desk #1',
        steppedBackCount: 0,
        swapsLeft: 2,
        status: 'waiting',
        createdAt: now - 4 * 60 * 1000,
      },
      {
        id: 'tok-a106',
        code: 'A-106',
        categoryId: 'teller',
        serviceLabel: 'Teller & Cash',
        reason: 'Foreign Exchange',
        counterId: 'counter-3',
        counterLabel: 'Counter 3',
        staffName: 'Maya Chen',
        note: 'Waiting in lobby · Reception Desk #1',
        steppedBackCount: 0,
        swapsLeft: 2,
        status: 'waiting',
        createdAt: now - 2 * 60 * 1000,
      },
    ],
    activeCustomerTokenCode: 'A-104',
    activeCustomerHistory: [],
    feedEvents: [
      {
        id: 'evt-1',
        primaryToken: 'A-101',
        textAfter: 'checked in at Counter 3',
        timestamp: now - 4 * 60 * 1000,
      },
      {
        id: 'evt-2',
        primaryToken: 'A-100',
        textAfter: 'completed in 04:18',
        timestamp: now - 9 * 60 * 1000,
      },
    ],
    graceAlert: null,
    chimeEnabled: true,
    appInstalled: false,
    nextSequenceByPrefix: {
      A: 107,
      B: 204,
      L: 302,
      C: 401,
    },
    selectedServiceId: 'teller',
  };
}
