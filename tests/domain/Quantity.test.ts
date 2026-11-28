
import { describe, it, expect } from "vitest";
import { Quantity } from "../../src/domain/value-objects/Quantity";

describe("Quantity", () => {
  it("should create a valid quantity", () => {
    const quantity = Quantity.create(100, "g");
    expect(quantity.getAmount()).toBe(100);
    expect(quantity.getUnit()).toBe("g");
  });

  it("should reject negative quantities", () => {
    expect(() => Quantity.create(-10, "g")).toThrow("Invalid quantity amount");
  });

  it("should reject decimal quantities", () => {
    expect(() => Quantity.create(1.5, "g")).toThrow("Invalid quantity amount");
  });

  it("should reject invalid units", () => {
    expect(() => Quantity.create(100, "kg" as "g")).toThrow("Invalid quantity unit");
  });

  it("should add quantities with the same unit", () => {
    const result = Quantity.create(100, "g").add(Quantity.create(50, "g"));
    expect(result.getAmount()).toBe(150);
  });

  it("should reject adding quantities with different units", () => {
    expect(() => Quantity.create(100, "g").add(Quantity.create(50, "ml"))).toThrow("Unit mismatch");
  });

  it("should subtract quantities with the same unit", () => {
    const result = Quantity.create(100, "g").subtract(Quantity.create(40, "g"));
    expect(result.getAmount()).toBe(60);
  });

  it("should reject subtraction when quantity is insufficient", () => {
    expect(() => Quantity.create(30, "g").subtract(Quantity.create(50, "g"))).toThrow("Insufficient quantity");
  });
});
