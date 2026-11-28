
import { describe, it, expect } from "vitest";
import { Dish } from "../../src/domain/menu/Dish";
import { Recipe } from "../../src/domain/menu/Recipe";
import { Money } from "../../src/domain/value-objects/Money";
import { Quantity } from "../../src/domain/value-objects/Quantity";

describe("Dish", () => {
  const createDish = () => {
    const ingredients = new Map([
      ["tomato", Quantity.create(100, "g")],
      ["cheese", Quantity.create(50, "g")],
    ]);

    const recipe = new Recipe(ingredients);

    return new Dish(
      "D001",
      "Cheese Pizza",
      "Main Course",
      Money.create(250),
      recipe
    );
  };

  it("should return its price", () => {
    const dish = createDish();

    expect(dish.price().getAmount()).toBe(250);
  });

  it("should return its ingredients", () => {
    const dish = createDish();

    const ingredients = dish.ingredientsNeeded();

    expect(ingredients.get("tomato")?.getAmount()).toBe(100);
    expect(ingredients.get("cheese")?.getAmount()).toBe(50);
  });

  it("should return a separate ingredients map", () => {
    const dish = createDish();

    const ingredients = dish.ingredientsNeeded();
    ingredients.clear();

    expect(dish.ingredientsNeeded().size).toBe(2);
  });
});
