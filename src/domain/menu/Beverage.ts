import type { Money } from '../value-objects/Money';
import { Quantity } from '../value-objects/Quantity';

import type { MenuItemKind } from './MenuItem';
import { MenuItem } from './MenuItem';
import type { MenuItemSnapshot } from './MenuItemSnapshot';
import type { Recipe } from './Recipe';

export type BeverageSize = 'S' | 'M' | 'L';

/** A drink whose price and recipe scale with its cup size. */
export class Beverage extends MenuItem {
  readonly kind: MenuItemKind = 'Beverage';

  constructor(
    code: string,
    name: string,
    category: string,
    private readonly basePrice: Money,
    private readonly recipe: Recipe,
    private readonly size: BeverageSize,
  ) {
    super(code, name, category);
  }

  getSize(): BeverageSize {
    return this.size;
  }

  private getMultiplier(): number {
    switch (this.size) {
      case 'S':
        return 0.75;
      case 'M':
        return 1.0;
      case 'L':
        return 1.25;
    }
  }

  private roundHalfUp(value: number): number {
    return Math.floor(value + 0.5);
  }

  price(): Money {
    return this.basePrice.multiply(this.getMultiplier());
  }

  ingredientsNeeded(): Map<string, Quantity> {
    const multiplier = this.getMultiplier();
    const result = new Map<string, Quantity>();

    for (const [code, quantity] of this.recipe.ingredientsNeeded()) {
      const amount = this.roundHalfUp(quantity.getAmount() * multiplier);

      result.set(code, Quantity.create(amount, quantity.getUnit()));
    }

    return result;
  }

  toSnapshot(): MenuItemSnapshot {
    return {
      kind: 'Beverage',
      code: this.code,
      name: this.name,
      category: this.category,
      basePrice: this.basePrice.getAmount(),
      size: this.size,
      recipe: this.recipe.toSnapshot(),
    };
  }
}
