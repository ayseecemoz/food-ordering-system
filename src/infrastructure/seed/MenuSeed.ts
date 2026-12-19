import { Beverage } from '../../domain/menu/Beverage';
import { ComboMenu } from '../../domain/menu/ComboMenu';
import { Dish } from '../../domain/menu/Dish';
import type { MenuItem } from '../../domain/menu/MenuItem';
import { Recipe } from '../../domain/menu/Recipe';
import { Money } from '../../domain/value-objects/Money';
import { Quantity } from '../../domain/value-objects/Quantity';

import { INGREDIENT } from './IngredientCodes';

export class MenuSeed {
  static create(): MenuItem[] {
    const burger = new Dish(
      'D001',
      'Classic Burger',
      'Main Course',
      Money.create(280),
      new Recipe(
        new Map([
          [INGREDIENT.bread, Quantity.create(1, 'pcs')],
          [INGREDIENT.beef, Quantity.create(150, 'g')],
        ]),
      ),
    );

    const pizza = new Dish(
      'D002',
      'Margherita Pizza',
      'Main Course',
      Money.create(320),
      new Recipe(
        new Map([
          [INGREDIENT.dough, Quantity.create(200, 'g')],
          [INGREDIENT.cheese, Quantity.create(100, 'g')],
          [INGREDIENT.tomatoSauce, Quantity.create(80, 'g')],
        ]),
      ),
    );

    const cheeseburger = new Dish(
      'D003',
      'Cheeseburger',
      'Main Course',
      Money.create(310),
      new Recipe(
        new Map([
          [INGREDIENT.bread, Quantity.create(1, 'pcs')],
          [INGREDIENT.beef, Quantity.create(150, 'g')],
          [INGREDIENT.cheese, Quantity.create(40, 'g')],
        ]),
      ),
    );

    const latteRecipe = new Recipe(
      new Map([
        [INGREDIENT.coffee, Quantity.create(18, 'g')],
        [INGREDIENT.milk, Quantity.create(200, 'ml')],
      ]),
    );

    const latte = new Beverage('B001', 'Latte', 'Beverage', Money.create(120), latteRecipe, 'M');

    const largeLatte = new Beverage('B002', 'Large Latte', 'Beverage', Money.create(120), latteRecipe, 'L');

    const combo = new ComboMenu('C001', 'Burger & Latte Combo', 'Combo', [burger, latte]);

    return [burger, pizza, cheeseburger, latte, largeLatte, combo];
  }
}
