import { EntityNotFoundError } from '../../../domain/errors/DomainError';
import type { MenuItem } from '../../../domain/menu/MenuItem';
import type { Money } from '../../../domain/value-objects/Money';
import type { Quantity } from '../../../domain/value-objects/Quantity';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import type { MenuRepository } from '../../repositories/MenuRepository';

export interface IngredientLine {
  ingredientCode: string;
  ingredientName: string;
  quantity: Quantity;
}

export interface MenuItemDetail {
  item: MenuItem;
  price: Money;
  ingredients: IngredientLine[];
}

export class GetMenuItemDetail {
  constructor(
    private readonly menuRepository: MenuRepository,
    private readonly stockRepository: KitchenStockRepository,
  ) {}

  async execute(code: string): Promise<MenuItemDetail> {
    const item = await this.menuRepository.findById(code);

    if (!item) {
      throw new EntityNotFoundError(`Menu item ${code} does not exist`);
    }

    const ingredients: IngredientLine[] = [];

    for (const [ingredientCode, quantity] of item.ingredientsNeeded()) {
      const stock = await this.stockRepository.findById(ingredientCode);

      ingredients.push({
        ingredientCode,
        ingredientName: stock?.ingredient.name ?? ingredientCode,
        quantity,
      });
    }

    return { item, price: item.price(), ingredients };
  }
}
