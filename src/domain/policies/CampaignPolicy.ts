
import { Money } from "../value-objects/Money";

export interface CampaignPolicy {
  calculateDiscount(
    lineSubtotals: readonly Money[],
    isMember: boolean
  ): Money;
}
