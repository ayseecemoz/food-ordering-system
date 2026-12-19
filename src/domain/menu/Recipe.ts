import { ValidationError } from '../errors/DomainError';
import type { Unit } from '../value-objects/Quantity';
import { Quantity } from '../value-objects/Quantity';

export interface RecipeEntrySnapshot {
  ingredientCode: string;
  amount: number;
  unit: Unit;
}

/** A non-empty set of ingredient quantities, keyed by ingredient code. */
export class Recipe {
  private readonly ingredients: Map<string, Quantity>;

  constructor(ingredients: Map<string, Quantity>) {
    if (ingredients.size === 0) {
      throw new ValidationError('Recipe cannot be empty');
    }

    this.ingredients = new Map(ingredients);
  }

  getIngredients(): Map<string, Quantity> {
    return new Map(this.ingredients);
  }

  ingredientsNeeded(): Map<string, Quantity> {
    return this.getIngredients();
  }

  toSnapshot(): RecipeEntrySnapshot[] {
    return [...this.ingredients].map(([ingredientCode, quantity]) => ({
      ingredientCode,
      amount: quantity.getAmount(),
      unit: quantity.getUnit(),
    }));
  }

  static fromSnapshot(entries: readonly RecipeEntrySnapshot[]): Recipe {
    return new Recipe(
      new Map(entries.map((entry) => [entry.ingredientCode, Quantity.create(entry.amount, entry.unit)])),
    );
  }
}
