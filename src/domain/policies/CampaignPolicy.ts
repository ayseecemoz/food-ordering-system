
import { Money } from "../value-objects/Money";

export interface CampaignPolicy {
  calculateDiscount(subtotal: Money, isMember: boolean): Money;
}
