
import { describe, it, expect } from "vitest";

import { Money } from "../../src/domain/value-objects/Money";
import { NoCampaign } from "../../src/domain/policies/NoCampaign";
import { MemberCampaign } from "../../src/domain/policies/MemberCampaign";
import { PercentOffAboveThreshold } from "../../src/domain/policies/PercentOffAboveThreshold";

describe("Campaign Policies", () => {
  it("should return zero discount with NoCampaign", () => {
    const campaign = new NoCampaign();

    expect(
      campaign.calculateDiscount([Money.create(500)], true).getAmount()
    ).toBe(0);
  });

  it("should give 5 percent discount to members", () => {
    const campaign = new MemberCampaign();

    expect(
      campaign.calculateDiscount([Money.create(200)], true).getAmount()
    ).toBe(10);
  });

  it("should not give discount to non-members", () => {
    const campaign = new MemberCampaign();

    expect(
      campaign.calculateDiscount([Money.create(200)], false).getAmount()
    ).toBe(0);
  });

  it("should round member discount half-up", () => {
    const campaign = new MemberCampaign();

    expect(
      campaign.calculateDiscount([Money.create(10.10)], true).getAmount()
    ).toBe(0.51);
  });

  it("should calculate member discount separately for each order line", () => {
    const campaign = new MemberCampaign();

    const discount = campaign.calculateDiscount(
      [Money.create(10.10), Money.create(20.20)],
      true
    );

    expect(discount.getAmount()).toBe(1.52);
  });

  it("should apply 10 percent discount at 400 TL", () => {
    const campaign = new PercentOffAboveThreshold();

    expect(
      campaign.calculateDiscount([Money.create(400)], false).getAmount()
    ).toBe(40);
  });

  it("should apply 10 percent discount above 400 TL", () => {
    const campaign = new PercentOffAboveThreshold();

    expect(
      campaign.calculateDiscount([Money.create(500)], false).getAmount()
    ).toBe(50);
  });

  it("should not apply discount below 400 TL", () => {
    const campaign = new PercentOffAboveThreshold();

    expect(
      campaign.calculateDiscount([Money.create(399.99)], false).getAmount()
    ).toBe(0);
  });
});
