import { ValidationError } from '../errors/DomainError';
import { Money } from '../value-objects/Money';
import type { Quantity } from '../value-objects/Quantity';

import type { MenuItemKind } from './MenuItem';
import { MenuItem } from './MenuItem';
import type { MenuItemSnapshot } from './MenuItemSnapshot';

/** A bundle of menu items sold together at a 15% discount. */
export class ComboMenu extends MenuItem {
  readonly kind: MenuItemKind = 'Combo';

  private readonly items: MenuItem[];

  constructor(code: string, name: string, category: string, items: MenuItem[]) {
    super(code, name, category);

    if (items.length < 2) {
      throw new ValidationError('A combo must contain at least two items');
    }

    this.items = [...items];
  }

  getItems(): MenuItem[] {
    return [...this.items];
  }

  price(): Money {
    const total = this.items.reduce((sum, item) => sum.add(item.price()), Money.create(0));

    return total.multiply(0.85);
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

  toSnapshot(): MenuItemSnapshot {
    return {
      kind: 'Combo',
      code: this.code,
      name: this.name,
      category: this.category,
      items: this.items.map((item) => item.toSnapshot()),
    };
  }
}
