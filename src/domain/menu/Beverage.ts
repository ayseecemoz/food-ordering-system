
import { MenuItem } from "./MenuItem";
import { Money } from "../value-objects/Money";
import { Quantity } from "../value-objects/Quantity";
import { Recipe } from "./Recipe";

export type BeverageSize = "S" | "M" | "L";

export class Beverage extends MenuItem {
  constructor(
    code: string,
    name: string,
    category: string,
    private readonly basePrice: Money,
    private readonly recipe: Recipe,
    private readonly size: BeverageSize
  ) {
    super(code, name, category);
  }

  private getMultiplier(): number {
    switch (this.size) {
      case "S":
        return 0.75;
      case "M":
        return 1.00;
      case "L":
        return 1.25;
    }
  }

  private roundHalfUp(value: number): number {
    return Math.floor(value + 0.5);
  }

  price(): Money {
    const calculated =
      this.basePrice.getAmount() * this.getMultiplier();

    const rounded =
      Math.floor(calculated * 100 + 0.5) / 100;

    return Money.create(rounded);
  }

  ingredientsNeeded(): Map<string, Quantity> {
    const multiplier = this.getMultiplier();
    const result = new Map<string, Quantity>();

    for (const [code, quantity] of this.recipe.ingredientsNeeded()) {
      const amount = this.roundHalfUp(
        quantity.getAmount() * multiplier
      );

      result.set(
        code,
        Quantity.create(amount, quantity.getUnit())
      );
    }

    return result;
  }
}


