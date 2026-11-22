
import { describe, it, expect } from "vitest";

import { Money } from "../../src/domain/value-objects/Money";
import { NoCampaign } from "../../src/domain/policies/NoCampaign";
import { MemberCampaign } from "../../src/domain/policies/MemberCampaign";
import { PercentOffAboveThreshold } from "../../src/domain/policies/PercentOffAboveThreshold";

describe("Campaign Policies", () => {

  it("should return zero discount with NoCampaign", () => {
    const campaign = new NoCampaign();

    const discount = campaign.calculateDiscount(
      Money.create(100),
      true
    );

    expect(discount.getAmount()).toBe(0);
  });

  it("should give discount to members", () => {
    const campaign = new MemberCampaign(10);

    const discount = campaign.calculateDiscount(
      Money.create(200),
      true
    );

    expect(discount.getAmount()).toBe(20);
  });

  it("should not give member discount to non-members", () => {
    const campaign = new MemberCampaign(10);

    const discount = campaign.calculateDiscount(
      Money.create(200),
      false
    );

    expect(discount.getAmount()).toBe(0);
  });

  it("should apply discount above threshold", () => {
    const campaign = new PercentOffAboveThreshold(
      Money.create(100),
      20
    );

    const discount = campaign.calculateDiscount(
      Money.create(200),
      false
    );

    expect(discount.getAmount()).toBe(40);
  });

  it("should not apply discount below threshold", () => {
    const campaign = new PercentOffAboveThreshold(
      Money.create(100),
      20
    );

    const discount = campaign.calculateDiscount(
      Money.create(80),
      false
    );

    expect(discount.getAmount()).toBe(0);
  });

});
