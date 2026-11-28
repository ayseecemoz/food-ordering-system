
export interface StatusHistory<TStatus extends string> {
  status: TStatus;
  date: Date;
}

export abstract class TrackedDocument<TStatus extends string> {
  private currentStatus: TStatus;
  private statusHistory: StatusHistory<TStatus>[];

  constructor(
    public readonly number: string,
    public readonly date: Date,
    initialStatus: TStatus
  ) {
    this.currentStatus = initialStatus;

    this.statusHistory = [
      {
        status: initialStatus,
        date: new Date(date)
      }
    ];
  }

  getStatus(): TStatus {
    return this.currentStatus;
  }

  getStatusHistory(): StatusHistory<TStatus>[] {
    return this.statusHistory.map(entry => ({
      ...entry,
      date: new Date(entry.date)
    }));
  }

  protected transitionTo(
    nextStatus: TStatus,
    allowedPreviousStatuses: readonly TStatus[]
  ): void {
    if (!allowedPreviousStatuses.includes(this.currentStatus)) {
      throw new Error(
        `Invalid transition from ${this.currentStatus} to ${nextStatus}`
      );
    }

    this.currentStatus = nextStatus;

    this.statusHistory.push({
      status: nextStatus,
      date: new Date()
    });
  }
}
