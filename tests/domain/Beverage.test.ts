
import { describe, it, expect } from "vitest";
import { Beverage } from "../../src/domain/menu/Beverage";
import { MenuItem } from "../../src/domain/menu/MenuItem";
import { Recipe } from "../../src/domain/menu/Recipe";
import { Money } from "../../src/domain/value-objects/Money";
import { Quantity } from "../../src/domain/value-objects/Quantity";

describe("Beverage", () => {
  const recipe = new Recipe(
    new Map([
      ["coffee", Quantity.create(100, "g")],
      ["milk", Quantity.create(200, "ml")],
      ["cup", Quantity.create(1, "pcs")]
    ])
  );

  it("should calculate S size price correctly", () => {
    const beverage = new Beverage(
      "B001", "Coffee", "Hot Drink",
      Money.create(100), recipe, "S"
    );

    expect(beverage.price().getAmount()).toBe(75);
  });

  it("should calculate M size price correctly", () => {
    const beverage = new Beverage(
      "B002", "Coffee", "Hot Drink",
      Money.create(100), recipe, "M"
    );

    expect(beverage.price().getAmount()).toBe(100);
  });

  it("should calculate L size price correctly", () => {
    const beverage = new Beverage(
      "B003", "Coffee", "Hot Drink",
      Money.create(100), recipe, "L"
    );

    expect(beverage.price().getAmount()).toBe(125);
  });

  it("should round price to the nearest kuruş using half-up rounding", () => {
    const beverage = new Beverage(
      "B004", "Coffee", "Hot Drink",
      Money.create(10.25), recipe, "S"
    );

    expect(beverage.price().getAmount()).toBe(7.69);
  });

  it("should scale ingredient quantities and round half-up", () => {
    const beverage = new Beverage(
      "B005", "Coffee", "Hot Drink",
      Money.create(100), recipe, "S"
    );

    const ingredients = beverage.ingredientsNeeded();

    expect(ingredients.get("coffee")?.getAmount()).toBe(75);
    expect(ingredients.get("milk")?.getAmount()).toBe(150);
    expect(ingredients.get("cup")?.getAmount()).toBe(1);
  });

  it("should use MenuItem base type for price and ingredients", () => {
    const beverage: MenuItem = new Beverage(
      "B006", "Coffee", "Hot Drink",
      Money.create(100), recipe, "L"
    );

    expect(beverage.price().getAmount()).toBe(125);
    expect(beverage.ingredientsNeeded().get("coffee")?.getAmount()).toBe(125);
  });

  it("should round ingredient quantities half-up", () => {
    const smallRecipe = new Recipe(
      new Map([
        ["sugar", Quantity.create(2, "g")]
      ])
    );

    const beverage = new Beverage(
      "B007", "Coffee", "Hot Drink",
      Money.create(100), smallRecipe, "S"
    );

    expect(beverage.ingredientsNeeded().get("sugar")?.getAmount()).toBe(2);
  });
});
