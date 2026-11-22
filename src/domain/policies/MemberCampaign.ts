
import { CampaignPolicy } from "./CampaignPolicy";
import { Money } from "../value-objects/Money";

export class MemberCampaign implements CampaignPolicy {
  constructor(private readonly percentage: number) {
    if (percentage < 0 || percentage > 100) {
      throw new Error("Invalid discount percentage");
    }
  }

  calculateDiscount(subtotal: Money, isMember: boolean): Money {
    if (!isMember) {
      return Money.create(0);
    }

    const discount =
      subtotal.getAmount() * (this.percentage / 100);

    const rounded = Math.floor(discount * 100 + 0.5) / 100;

    return Money.create(rounded);
  }
}
