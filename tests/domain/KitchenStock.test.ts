
import { describe, it, expect } from "vitest";
import { Ingredient } from "../../src/domain/stock/Ingredients";
import { KitchenStock } from "../../src/domain/stock/KitchenStock";
import { Quantity } from "../../src/domain/value-objects/Quantity";

describe("KitchenStock", () => {
  const createStock = () => {
    const ingredient = new Ingredient(
      "ING001",
      "Flour",
      "g",
      Quantity.create(100, "g")
    );

    return new KitchenStock(
      ingredient,
      Quantity.create(1000, "g")
    );
  };

  it("should initialize stock correctly", () => {
    const stock = createStock();

    expect(stock.getOnHand().getAmount()).toBe(1000);
    expect(stock.getReserved().getAmount()).toBe(0);
    expect(stock.getAvailable().getAmount()).toBe(1000);
  });

  it("should receive stock", () => {
    const stock = createStock();

    stock.receipt(Quantity.create(500, "g"));

    expect(stock.getOnHand().getAmount()).toBe(1500);
  });

  it("should record stock receipts", () => {
    const stock = createStock();

    stock.receipt(Quantity.create(200, "g"));

    expect(stock.getHistory()).toHaveLength(1);
    expect(stock.getHistory()[0]?.kind).toBe("Receipt");
    expect(
      stock.getHistory()[0]?.resultingBalance.getAmount()
    ).toBe(1200);
  });

  it("should use available stock", () => {
    const stock = createStock();

    stock.usage(Quantity.create(300, "g"), "Cooking");

    expect(stock.getOnHand().getAmount()).toBe(700);
  });

  it("should reject usage beyond available stock", () => {
    const stock = createStock();

    expect(() =>
      stock.usage(Quantity.create(1200, "g"), "Cooking")
    ).toThrow("Insufficient stock");
  });

  it("should reserve stock", () => {
    const stock = createStock();

    stock.reserve(Quantity.create(300, "g"));

    expect(stock.getReserved().getAmount()).toBe(300);
    expect(stock.getAvailable().getAmount()).toBe(700);
  });

  it("should release a reservation", () => {
    const stock = createStock();

    stock.reserve(Quantity.create(300, "g"));
    stock.releaseReservation(Quantity.create(100, "g"));

    expect(stock.getReserved().getAmount()).toBe(200);
    expect(stock.getAvailable().getAmount()).toBe(800);
  });

  it("should consume reserved stock", () => {
    const stock = createStock();

    stock.reserve(Quantity.create(300, "g"));
    stock.consumeReserved(Quantity.create(200, "g"));

    expect(stock.getOnHand().getAmount()).toBe(800);
    expect(stock.getReserved().getAmount()).toBe(100);
    expect(stock.getAvailable().getAmount()).toBe(700);
  });

  it("should adjust stock count", () => {
    const stock = createStock();

    stock.countAdjustment(
      Quantity.create(800, "g"),
      "Physical stock count"
    );

    expect(stock.getOnHand().getAmount()).toBe(800);
    expect(stock.getHistory()[0]?.kind).toBe("CountAdjustment");
  });

  it("should reject an empty adjustment reason", () => {
    const stock = createStock();

    expect(() =>
      stock.countAdjustment(
        Quantity.create(800, "g"),
        " "
      )
    ).toThrow("Adjustment reason is required");
  });

  it("should reject a different unit", () => {
    const stock = createStock();

    expect(() =>
      stock.receipt(Quantity.create(100, "ml"))
    ).toThrow("Unit mismatch");
  });
});
