import { Money } from '../value-objects/Money';

import type { CampaignPolicy } from './CampaignPolicy';

export class NoCampaign implements CampaignPolicy {
  readonly name = 'No campaign';

  calculateDiscount(_lineSubtotals: readonly Money[], _isMember: boolean): Money {
    return Money.create(0);
  }
}
