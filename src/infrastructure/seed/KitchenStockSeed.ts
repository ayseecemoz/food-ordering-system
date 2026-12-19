import type { Clock } from '../../domain/Clock';
import { Ingredient } from '../../domain/stock/Ingredients';
import { KitchenStock } from '../../domain/stock/KitchenStock';
import type { Unit } from '../../domain/value-objects/Quantity';
import { Quantity } from '../../domain/value-objects/Quantity';

import { INGREDIENT } from './IngredientCodes';

interface IngredientSeed {
  code: string;
  name: string;
  unit: Unit;
  reorderLevel: number;
  openingStock: number;
  prepared?: boolean;
}

const INGREDIENT_SEEDS: IngredientSeed[] = [
  { code: INGREDIENT.beef, name: 'Beef', unit: 'g', reorderLevel: 1000, openingStock: 5000 },
  { code: INGREDIENT.cheese, name: 'Cheese', unit: 'g', reorderLevel: 500, openingStock: 3000 },
  { code: INGREDIENT.bread, name: 'Bread', unit: 'pcs', reorderLevel: 10, openingStock: 50 },
  { code: INGREDIENT.milk, name: 'Milk', unit: 'ml', reorderLevel: 1000, openingStock: 5000 },
  { code: INGREDIENT.coffee, name: 'Coffee', unit: 'g', reorderLevel: 250, openingStock: 1500 },
  { code: INGREDIENT.dough, name: 'Dough', unit: 'g', reorderLevel: 1000, openingStock: 4000, prepared: true },
  { code: INGREDIENT.flour, name: 'Flour', unit: 'g', reorderLevel: 2000, openingStock: 10000 },
  { code: INGREDIENT.water, name: 'Water', unit: 'ml', reorderLevel: 2000, openingStock: 20000 },
  { code: INGREDIENT.yeast, name: 'Yeast', unit: 'g', reorderLevel: 50, openingStock: 500 },
  {
    code: INGREDIENT.tomatoSauce,
    name: 'Tomato Sauce',
    unit: 'g',
    reorderLevel: 500,
    openingStock: 2000,
    prepared: true,
  },
  { code: INGREDIENT.tomato, name: 'Tomato', unit: 'g', reorderLevel: 1000, openingStock: 6000 },
  { code: INGREDIENT.oliveOil, name: 'Olive Oil', unit: 'ml', reorderLevel: 300, openingStock: 2000 },
];

export class KitchenStockSeed {
  static create(clock: Clock): KitchenStock[] {
    return INGREDIENT_SEEDS.map((seed) => {
      const ingredient = new Ingredient(
        seed.code,
        seed.name,
        seed.unit,
        Quantity.create(seed.reorderLevel, seed.unit),
        seed.prepared ?? false,
      );

      return new KitchenStock(ingredient, Quantity.create(seed.openingStock, seed.unit), clock);
    });
  }
}
