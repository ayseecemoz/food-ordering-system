import { CampaignPolicy } from "./CampaignPolicy";
import { Money } from "../value-objects/Money";

export class PercentOffAboveThreshold implements CampaignPolicy {
  constructor(
    private readonly threshold: Money = Money.create(400),
    private readonly percentage: number = 10
  ) {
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
    const subtotal = lineSubtotals.reduce(
      (total, lineSubtotal) => total.add(lineSubtotal),
      Money.create(0)
    );

    if (subtotal.isLessThan(this.threshold)) {
      return Money.create(0);
    }

    return subtotal.multiply(this.percentage / 100);
  }
}