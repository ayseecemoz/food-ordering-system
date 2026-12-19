import { Clock } from '../../src/domain/Clock';

/** Clock whose time only changes when a test says so. */
export class FakeClock implements Clock {
  private current: Date;

  constructor(start: Date | string = '2026-06-01T10:00:00.000Z') {
    this.current = new Date(start);
  }

  now(): Date {
    return new Date(this.current);
  }

  advanceMinutes(minutes: number): void {
    this.current = new Date(this.current.getTime() + minutes * 60_000);
  }
}
