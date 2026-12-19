export type AppRoute =
  | 'qr-scan'
  | 'service-counter'
  | 'live-token'
  | 'turn-alert'
  | 'teller-dashboard';

export type ServiceCategoryId = 'teller' | 'accounts' | 'loans' | 'business';

export interface ServiceCategory {
  id: ServiceCategoryId;
  name: string;
  shortName: string;
  icon: string;
  summary: string;
  countersOpen: number;
  baseWaitMin: number;
  waitTone: 'secondary' | 'default' | 'tertiary';
  tokenPrefix: string;
  reasons: string[];
}

export interface BankCounter {
  id: string;
  label: string;
  number: string;
  staffName: string;
  specialty: string;
  categoryId: ServiceCategoryId;
  wayfinding: string;
  baseQueueCount: number;
  baseWaitMin: number;
  waitTone: 'secondary' | 'default' | 'tertiary';
}

export type TokenStatus =
  | 'waiting'
  | 'called'
  | 'checked_in'
  | 'completed';

export interface QueueToken {
  id: string;
  code: string;
  categoryId: ServiceCategoryId;
  serviceLabel: string;
  reason: string;
  counterId: string;
  counterLabel: string;
  staffName: string;
  note: string;
  movedUpViaSwap?: boolean;
  swappedFromCode?: string;
  steppedBackCount: number;
  swapsLeft: number;
  status: TokenStatus;
  createdAt: number;
}

export interface StepBackLogEntry {
  id: string;
  partnerCode: string;
  timestamp: number;
  auto?: boolean;
}

export interface FeedEvent {
  id: string;
  primaryToken?: string;
  secondaryToken?: string;
  textBefore?: string;
  textMiddle?: string;
  textAfter?: string;
  timestamp: number;
}

export interface GraceAlertState {
  active: boolean;
  tokenCode: string;
  counterLabel: string;
  staffName: string;
  serviceLabel: string;
  wayfinding: string;
  expiresAt: number;
  totalSeconds: number;
}

export interface QueueStateSnapshot {
  version: number;
  counterOpen: boolean;
  servingToken: QueueToken | null;
  servingStartedAt: number;
  waitingQueue: QueueToken[];
  activeCustomerTokenCode: string;
  activeCustomerHistory: StepBackLogEntry[];
  feedEvents: FeedEvent[];
  graceAlert: GraceAlertState | null;
  chimeEnabled: boolean;
  appInstalled: boolean;
  nextSequenceByPrefix: Record<string, number>;
  selectedServiceId: ServiceCategoryId;
}
