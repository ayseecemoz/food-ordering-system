import { ValidationError } from '../errors/DomainError';
import { Money } from '../value-objects/Money';

import type { CampaignPolicy } from './CampaignPolicy';

/** Members get a percentage off every line. */
export class MemberCampaign implements CampaignPolicy {
  constructor(private readonly percentage: number = 5) {
    if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      throw new ValidationError('Invalid discount percentage');
    }
  }

  get name(): string {
    return `Member discount (${this.percentage}%)`;
  }

  calculateDiscount(lineSubtotals: readonly Money[], isMember: boolean): Money {
    if (!isMember) {
      return Money.create(0);
    }

    return lineSubtotals.reduce(
      (total, lineSubtotal) => total.add(lineSubtotal.multiply(this.percentage / 100)),
      Money.create(0),
    );
  }
}
