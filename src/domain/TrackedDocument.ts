import type { Clock } from './Clock';
import { InvalidStatusTransitionError } from './errors/DomainError';

export interface StatusHistory<TStatus extends string> {
  status: TStatus;
  date: Date;
}

/** JSON-safe copy of the tracking state, used for persistence. */
export interface TrackingSnapshot<TStatus extends string> {
  createdAt: string;
  status: TStatus;
  history: { status: TStatus; date: string }[];
}

/**
 * Abstract base of documents that move through a fixed set of statuses
 * (orders, prep batches). Subclasses declare which transitions are legal;
 * the base class records every change with the injected Clock.
 */
export abstract class TrackedDocument<TStatus extends string> {
  private createdAt: Date;
  private currentStatus: TStatus;
  private statusHistory: StatusHistory<TStatus>[];

  protected constructor(
    public readonly number: string,
    protected readonly clock: Clock,
    initialStatus: TStatus,
  ) {
    this.createdAt = clock.now();
    this.currentStatus = initialStatus;
    this.statusHistory = [{ status: initialStatus, date: clock.now() }];
  }

  get date(): Date {
    return new Date(this.createdAt);
  }

  getStatus(): TStatus {
    return this.currentStatus;
  }

  getStatusHistory(): StatusHistory<TStatus>[] {
    return this.statusHistory.map((entry) => ({
      ...entry,
      date: new Date(entry.date),
    }));
  }

  protected transitionTo(nextStatus: TStatus, allowedPreviousStatuses: readonly TStatus[]): void {
    if (!allowedPreviousStatuses.includes(this.currentStatus)) {
      throw new InvalidStatusTransitionError(`Invalid transition from ${this.currentStatus} to ${nextStatus}`);
    }

    this.currentStatus = nextStatus;
    this.statusHistory.push({ status: nextStatus, date: this.clock.now() });
  }

  protected trackingSnapshot(): TrackingSnapshot<TStatus> {
    return {
      createdAt: this.createdAt.toISOString(),
      status: this.currentStatus,
      history: this.statusHistory.map((entry) => ({
        status: entry.status,
        date: entry.date.toISOString(),
      })),
    };
  }

  protected restoreTracking(snapshot: TrackingSnapshot<TStatus>): void {
    this.createdAt = new Date(snapshot.createdAt);
    this.currentStatus = snapshot.status;
    this.statusHistory = snapshot.history.map((entry) => ({
      status: entry.status,
      date: new Date(entry.date),
    }));
  }
}
