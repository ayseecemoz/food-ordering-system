import { DomainError } from '../../domain/errors/DomainError';
import type { Money } from '../../domain/value-objects/Money';
import type { Quantity } from '../../domain/value-objects/Quantity';

export function formatMoney(money: Money): string {
  return `₺${money.getAmount().toFixed(2)}`;
}

export function formatQuantity(quantity: Quantity): string {
  return `${quantity.getAmount()} ${quantity.getUnit()}`;
}

export function formatDateTime(date: Date): string {
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatSigned(value: number): string {
  return value > 0 ? `+${value}` : `${value}`;
}

/** Business-rule errors are shown as they are; anything else is generic. */
export function describeError(error: unknown): string {
  if (error instanceof DomainError) {
    return error.message;
  }

  console.error(error);

  return 'Something went wrong. Please try again.';
}

/** Reads a form number; empty or invalid text becomes NaN-safe 0. */
export function toWholeNumber(value: unknown): number {
  const parsed = Number(value);

  return Number.isFinite(parsed) ? Math.trunc(parsed) : 0;
}
