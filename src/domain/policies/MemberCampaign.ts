import { CampaignPolicy } from "./CampaignPolicy";
import { Money } from "../value-objects/Money";

export class MemberCampaign implements CampaignPolicy {
  constructor(private readonly percentage: number = 5) {
    if (
      !Number.isFinite(percentage) ||
      percentage < 0 ||
      percentage > 100
    ) {
      throw new Error("Invalid discount percentage");
    }
  }

  calculateDiscount(
    lineSubtotals: readonly Money[],
    isMember: boolean
  ): Money {
    if (!isMember) {
      return Money.create(0);
    }

    return lineSubtotals.reduce(
      (total, lineSubtotal) =>
        total.add(lineSubtotal.multiply(this.percentage / 100)),
      Money.create(0)
    );
  }
}