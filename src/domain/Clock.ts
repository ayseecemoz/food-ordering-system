/**
 * Source of the current time. Domain objects never call `new Date()`
 * themselves; they receive a Clock so tests can control time.
 */
export interface Clock {
  now(): Date;
}

export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
