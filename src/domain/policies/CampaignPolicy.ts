import type { Money } from '../value-objects/Money';

/**
 * Strategy interface: each campaign decides how much discount an order gets.
 * Order only depends on this interface, never on a concrete campaign.
 */
export interface CampaignPolicy {
  readonly name: string;

  calculateDiscount(lineSubtotals: readonly Money[], isMember: boolean): Money;
}
