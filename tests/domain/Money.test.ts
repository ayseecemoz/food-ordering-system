import { describe, it, expect } from "vitest";
import { Money } from "../../src/domain/value-objects/Money";

describe("Money", () => {
  it("should create a valid money value", () => {
    const money = Money.create(100);
    expect(money.getAmount()).toBe(100);
  });

  it("should reject negative amounts", () => {
    expect(() => Money.create(-10)).toThrow();
  });

  it("should add two money values", () => {
    const first = Money.create(50);
    const second = Money.create(30);

    expect(first.add(second).getAmount()).toBe(80);
  });

  it("should subtract money values", () => {
    const first = Money.create(100);
    const second = Money.create(40);

    expect(first.subtract(second).getAmount()).toBe(60);
  });

  it("should reject subtraction when amount is insufficient", () => {
    const first = Money.create(20);
    const second = Money.create(50);

    expect(() => first.subtract(second)).toThrow();
  });
});

  it("should preserve kuruş precision", () => {
    const money = Money.create(19.99);
    expect(money.getAmount()).toBe(19.99);
  });

  it("should multiply money with half-up rounding", () => {
    const money = Money.create(10.25);
    expect(money.multiply(1.5).getAmount()).toBe(15.38);
  });
