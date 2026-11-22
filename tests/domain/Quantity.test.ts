import { describe, it, expect } from "vitest";
import { Quantity } from "../../src/domain/value-objects/Quantity";

describe("Quantity", () => {
  it("should create a valid quantity", () => {
    const quantity = Quantity.create(100, "g");
    expect(quantity.getAmount()).toBe(100);
    expect(quantity.getUnit()).toBe("g");
  });

  it("should reject negative amounts", () => {
    expect(() => Quantity.create(-10, "g")).toThrow();
  });

  it("should add quantities with the same unit", () => {
    const first = Quantity.create(100, "g");
    const second = Quantity.create(50, "g");

    expect(first.add(second).getAmount()).toBe(150);
  });

  it("should reject addition with different units", () => {
    const first = Quantity.create(100, "g");
    const second = Quantity.create(50, "ml");

    expect(() => first.add(second)).toThrow();
  });

  it("should reject subtraction with insufficient quantity", () => {
    const first = Quantity.create(20, "g");
    const second = Quantity.create(50, "g");

    expect(() => first.subtract(second)).toThrow();
  });
});
