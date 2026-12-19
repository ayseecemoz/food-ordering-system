import { EntityNotFoundError } from '../../domain/errors/DomainError';
import type { CampaignPolicy } from '../../domain/policies/CampaignPolicy';
import { MemberCampaign } from '../../domain/policies/MemberCampaign';
import { NoCampaign } from '../../domain/policies/NoCampaign';
import { PercentOffAboveThreshold } from '../../domain/policies/PercentOffAboveThreshold';

export interface CampaignOption {
  id: string;
  policy: CampaignPolicy;
}

/** The campaigns a customer can pick when ordering. */
export class CampaignRegistry {
  private readonly options: CampaignOption[];

  constructor(
    options: CampaignOption[] = [
      { id: 'none', policy: new NoCampaign() },
      { id: 'member', policy: new MemberCampaign() },
      { id: 'threshold', policy: new PercentOffAboveThreshold() },
    ],
  ) {
    this.options = [...options];
  }

  list(): CampaignOption[] {
    return [...this.options];
  }

  get(id: string): CampaignPolicy {
    const option = this.options.find((candidate) => candidate.id === id);

    if (!option) {
      throw new EntityNotFoundError(`Campaign ${id} does not exist`);
    }

    return option.policy;
  }
}
