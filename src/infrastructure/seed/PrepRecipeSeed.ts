import { Recipe } from '../../domain/menu/Recipe';
import { PrepRecipe } from '../../domain/prep/PrepRecipe';
import { Quantity } from '../../domain/value-objects/Quantity';

import { INGREDIENT } from './IngredientCodes';

export class PrepRecipeSeed {
  static create(): PrepRecipe[] {
    const dough = new PrepRecipe(
      INGREDIENT.dough,
      Quantity.create(1000, 'g'),
      new Recipe(
        new Map([
          [INGREDIENT.flour, Quantity.create(600, 'g')],
          [INGREDIENT.water, Quantity.create(350, 'ml')],
          [INGREDIENT.yeast, Quantity.create(10, 'g')],
        ]),
      ),
    );

    const tomatoSauce = new PrepRecipe(
      INGREDIENT.tomatoSauce,
      Quantity.create(800, 'g'),
      new Recipe(
        new Map([
          [INGREDIENT.tomato, Quantity.create(700, 'g')],
          [INGREDIENT.oliveOil, Quantity.create(50, 'ml')],
        ]),
      ),
    );

    return [dough, tomatoSauce];
  }
}
