import { ValidationError } from '../errors/DomainError';
import type { Money } from '../value-objects/Money';
import type { Quantity } from '../value-objects/Quantity';

import type { MenuItemSnapshot } from './MenuItemSnapshot';

export type MenuItemKind = 'Dish' | 'Beverage' | 'Combo';

/**
 * Abstract parent of everything that can be sold from the menu.
 * Concrete items decide their own price and ingredient needs.
 */
export abstract class MenuItem {
  protected constructor(
    public readonly code: string,
    public readonly name: string,
    public readonly category: string,
  ) {
    if (!code.trim()) {
      throw new ValidationError('Menu item code is required');
    }

    if (!name.trim()) {
      throw new ValidationError('Menu item name is required');
    }
  }

  abstract readonly kind: MenuItemKind;

  abstract price(): Money;

  abstract ingredientsNeeded(): Map<string, Quantity>;

  abstract toSnapshot(): MenuItemSnapshot;
}
