
import { Quantity } from "../value-objects/Quantity";

export class Recipe {
  private readonly ingredients: Map<string, Quantity>;

  constructor(ingredients: Map<string, Quantity>) {
    if (ingredients.size === 0) {
      throw new Error("Recipe cannot be empty");
    }

    this.ingredients = new Map(ingredients);
  }

  getIngredients(): Map<string, Quantity> {
    return new Map(this.ingredients);
  }

  ingredientsNeeded(): Map<string, Quantity> {
    return this.getIngredients();
  }
}
