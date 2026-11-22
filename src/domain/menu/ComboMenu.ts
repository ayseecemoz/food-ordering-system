
import { MenuItem } from "./MenuItem";
import { Money } from "../value-objects/Money";
import { Quantity } from "../value-objects/Quantity";

export class ComboMenu extends MenuItem {
  constructor(
    code: string,
    name: string,
    category: string,
    private readonly items: MenuItem[]
  ) {
    super(code, name, category);

    if (items.length < 2) {
      throw new Error("A combo must contain at least two items");
    }
  }

  price(): Money {
    const total = this.items.reduce(
      (sum, item) => sum + item.price().getAmount(),
      0
    );

    const discounted = total * 0.85;

    const rounded =
      Math.floor(discounted * 100 + 0.5) / 100;

    return Money.create(rounded);
  }

  ingredientsNeeded(): Map<string, Quantity> {
    const result = new Map<string, Quantity>();

    for (const item of this.items) {
      for (const [code, quantity] of item.ingredientsNeeded()) {
        const existing = result.get(code);

        if (existing) {
          result.set(code, existing.add(quantity));
        } else {
          result.set(code, quantity);
        }
      }
    }

    return result;
  }
}
