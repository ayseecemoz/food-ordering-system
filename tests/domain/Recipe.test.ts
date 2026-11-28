
import { describe, it, expect } from "vitest";
import { Recipe } from "../../src/domain/menu/Recipe";
import { Quantity } from "../../src/domain/value-objects/Quantity";

describe("Recipe", () => {
  it("should reject an empty recipe", () => {
    expect(() => new Recipe(new Map())).toThrow(
      "Recipe cannot be empty"
    );
  });

  it("should store ingredients", () => {
    const ingredients = new Map([
      ["tomato", Quantity.create(100, "g")],
      ["water", Quantity.create(200, "ml")],
    ]);

    const recipe = new Recipe(ingredients);

    expect(recipe.getIngredients().size).toBe(2);
  });

  it("should return a copy of ingredients", () => {
    const recipe = new Recipe(
      new Map([
        ["tomato", Quantity.create(100, "g")],
      ])
    );

    const ingredients = recipe.getIngredients();
    ingredients.clear();

    expect(recipe.getIngredients().size).toBe(1);
  });

  it("should return ingredients through ingredientsNeeded", () => {
    const recipe = new Recipe(
      new Map([
        ["cheese", Quantity.create(50, "g")],
      ])
    );

    expect(
      recipe.ingredientsNeeded().get("cheese")?.getAmount()
    ).toBe(50);
  });
});
