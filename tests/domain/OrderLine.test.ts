
import { describe, it, expect } from "vitest";
import { OrderLine } from "../../src/domain/order/OrderLine";
import { Dish } from "../../src/domain/menu/Dish";
import { Recipe } from "../../src/domain/menu/Recipe";
import { Money } from "../../src/domain/value-objects/Money";
import { Quantity } from "../../src/domain/value-objects/Quantity";

describe("OrderLine", () => {
  const createDish = () =>
    new Dish(
      "D001",
      "Pizza",
      "Main Course",
      Money.create(200),
      new Recipe(
        new Map([
          ["cheese", Quantity.create(50, "g")],
        ])
      )
    );

  it("should reject zero or negative quantity", () => {
    expect(() => new OrderLine(createDish(), 0)).toThrow();
    expect(() => new OrderLine(createDish(), -1)).toThrow();
  });

  it("should calculate subtotal", () => {
    const line = new OrderLine(createDish(), 2);

    expect(line.getSubtotal().getAmount()).toBe(400);
  });

  it("should increase quantity", () => {
    const line = new OrderLine(createDish(), 2);
    line.increaseQuantity(3);

    expect(line.getQuantity()).toBe(5);
  });

  it("should decrease quantity", () => {
    const line = new OrderLine(createDish(), 3);
    line.decreaseQuantity(1);

    expect(line.getQuantity()).toBe(2);
  });

  it("should reject invalid quantity changes", () => {
    const line = new OrderLine(createDish(), 2);

    expect(() => line.increaseQuantity(0)).toThrow();
    expect(() => line.decreaseQuantity(0)).toThrow();
    expect(() => line.decreaseQuantity(3)).toThrow();
  });
});
