import { ValidationError } from '../errors/DomainError';
import { Money } from '../value-objects/Money';

import type { CampaignPolicy } from './CampaignPolicy';

/** Orders at or above a threshold get a percentage off the whole subtotal. */
export class PercentOffAboveThreshold implements CampaignPolicy {
  constructor(
    private readonly threshold: Money = Money.create(400),
    private readonly percentage: number = 10,
  ) {
    if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      throw new ValidationError('Invalid discount percentage');
    }
  }

  get name(): string {
    return `${this.percentage}% off orders of ₺${this.threshold.getAmount()}+`;
  }

  calculateDiscount(lineSubtotals: readonly Money[], _isMember: boolean): Money {
    const subtotal = lineSubtotals.reduce((total, lineSubtotal) => total.add(lineSubtotal), Money.create(0));

    if (subtotal.isLessThan(this.threshold)) {
      return Money.create(0);
    }

    return subtotal.multiply(this.percentage / 100);
  }
}
