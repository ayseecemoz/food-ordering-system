
import { CampaignPolicy } from "./CampaignPolicy";
import { Money } from "../value-objects/Money";

export class NoCampaign implements CampaignPolicy {
  calculateDiscount(subtotal: Money, isMember: boolean): Money {
    return Money.create(0);
  }
}
