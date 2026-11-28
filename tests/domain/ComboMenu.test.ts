
import { describe, it, expect } from "vitest";
import { ComboMenu } from "../../src/domain/menu/ComboMenu";
import { Beverage } from "../../src/domain/menu/Beverage";
import { Dish } from "../../src/domain/menu/Dish";
import { MenuItem } from "../../src/domain/menu/MenuItem";
import { Recipe } from "../../src/domain/menu/Recipe";
import { Money } from "../../src/domain/value-objects/Money";
import { Quantity } from "../../src/domain/value-objects/Quantity";

describe("ComboMenu", () => {
  const recipe = new Recipe(
    new Map([
      ["cheese", Quantity.create(50, "g")],
      ["bread", Quantity.create(2, "pcs")]
    ])
  );

  const beverageRecipe = new Recipe(
    new Map([
      ["cheese", Quantity.create(20, "g")],
      ["water", Quantity.create(200, "ml")]
    ])
  );

  const dish = new Dish(
    "D001",
    "Sandwich",
    "Food",
    Money.create(100),
    recipe
  );

  const beverage = new Beverage(
    "B001",
    "Drink",
    "Beverage",
    Money.create(50),
    beverageRecipe,
    "M"
  );

  it("should apply 15 percent discount", () => {
    const combo = new ComboMenu(
      "C001",
      "Lunch Combo",
      "Combo",
      [dish, beverage]
    );

    expect(combo.price().getAmount()).toBe(127.5);
  });

  it("should require at least two items", () => {
    expect(
      () => new ComboMenu("C002", "Invalid", "Combo", [dish])
    ).toThrow("A combo must contain at least two items");
  });

  it("should combine ingredients with the same code", () => {
    const combo = new ComboMenu(
      "C003",
      "Lunch Combo",
      "Combo",
      [dish, beverage]
    );

    const ingredients = combo.ingredientsNeeded();

    expect(ingredients.get("cheese")?.getAmount()).toBe(70);
    expect(ingredients.get("bread")?.getAmount()).toBe(2);
    expect(ingredients.get("water")?.getAmount()).toBe(200);
  });

  it("should work through MenuItem base type", () => {
    const combo: MenuItem = new ComboMenu(
      "C004",
      "Lunch Combo",
      "Combo",
      [dish, beverage]
    );

    expect(combo.price().getAmount()).toBe(127.5);
    expect(combo.ingredientsNeeded().get("cheese")?.getAmount()).toBe(70);
  });
});
