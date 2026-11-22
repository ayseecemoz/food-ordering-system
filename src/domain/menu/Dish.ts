
import { MenuItem } from "./MenuItem";
import { Money } from "../value-objects/Money";
import { Quantity } from "../value-objects/Quantity";
import { Recipe } from "./Recipe";

export class Dish extends MenuItem {
  constructor(
    code: string,
    name: string,
    category: string,
    private readonly dishPrice: Money,
    private readonly recipe: Recipe
  ) {
    super(code, name, category);
  }

  price(): Money {
    return this.dishPrice;
  }

  ingredientsNeeded(): Map<string, Quantity> {
    return this.recipe.ingredientsNeeded();
  }
}
