import { Money } from '../value-objects/Money';

import type { BeverageSize } from './Beverage';
import { Beverage } from './Beverage';
import { ComboMenu } from './ComboMenu';
import { Dish } from './Dish';
import type { MenuItem } from './MenuItem';
import type { RecipeEntrySnapshot } from './Recipe';
import { Recipe } from './Recipe';

interface BaseSnapshot {
  code: string;
  name: string;
  category: string;
}

export interface DishSnapshot extends BaseSnapshot {
  kind: 'Dish';
  price: number;
  recipe: RecipeEntrySnapshot[];
}

export interface BeverageSnapshot extends BaseSnapshot {
  kind: 'Beverage';
  basePrice: number;
  size: BeverageSize;
  recipe: RecipeEntrySnapshot[];
}

export interface ComboSnapshot extends BaseSnapshot {
  kind: 'Combo';
  items: MenuItemSnapshot[];
}

/** JSON-safe description of any menu item, used for persistence. */
export type MenuItemSnapshot = DishSnapshot | BeverageSnapshot | ComboSnapshot;

export function menuItemFromSnapshot(snapshot: MenuItemSnapshot): MenuItem {
  switch (snapshot.kind) {
    case 'Dish':
      return new Dish(
        snapshot.code,
        snapshot.name,
        snapshot.category,
        Money.create(snapshot.price),
        Recipe.fromSnapshot(snapshot.recipe),
      );
    case 'Beverage':
      return new Beverage(
        snapshot.code,
        snapshot.name,
        snapshot.category,
        Money.create(snapshot.basePrice),
        Recipe.fromSnapshot(snapshot.recipe),
        snapshot.size,
      );
    case 'Combo':
      return new ComboMenu(snapshot.code, snapshot.name, snapshot.category, snapshot.items.map(menuItemFromSnapshot));
  }
}
