import type { Money } from '../value-objects/Money';
import type { Quantity } from '../value-objects/Quantity';

import type { MenuItemKind } from './MenuItem';
import { MenuItem } from './MenuItem';
import type { MenuItemSnapshot } from './MenuItemSnapshot';
import type { Recipe } from './Recipe';

export class Dish extends MenuItem {
  readonly kind: MenuItemKind = 'Dish';

  constructor(
    code: string,
    name: string,
    category: string,
    private readonly dishPrice: Money,
    private readonly recipe: Recipe,
  ) {
    super(code, name, category);
  }

  price(): Money {
    return this.dishPrice;
  }

  ingredientsNeeded(): Map<string, Quantity> {
    return this.recipe.ingredientsNeeded();
  }

  toSnapshot(): MenuItemSnapshot {
    return {
      kind: 'Dish',
      code: this.code,
      name: this.name,
      category: this.category,
      price: this.dishPrice.getAmount(),
      recipe: this.recipe.toSnapshot(),
    };
  }
}
