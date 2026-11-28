
import { describe, it, expect } from "vitest";
import { Ingredient } from "../../src/domain/stock/Ingredients";
import { Quantity } from "../../src/domain/value-objects/Quantity";

describe("Ingredient", () => {
  it("should create an ingredient", () => {
    const ingredient = new Ingredient(
      "ING001",
      "Flour",
      "g",
      Quantity.create(500, "g")
    );

    expect(ingredient.code).toBe("ING001");
    expect(ingredient.name).toBe("Flour");
    expect(ingredient.unit).toBe("g");
    expect(ingredient.prepared).toBe(false);
  });

  it("should support prepared ingredients", () => {
    const ingredient = new Ingredient(
      "ING002",
      "Prepared Sauce",
      "g",
      Quantity.create(100, "g"),
      true
    );

    expect(ingredient.prepared).toBe(true);
  });

  it("should reject mismatched units", () => {
    expect(() =>
      new Ingredient(
        "ING003",
        "Milk",
        "ml",
        Quantity.create(100, "g")
      )
    ).toThrow("Unit mismatch");
  });
});
