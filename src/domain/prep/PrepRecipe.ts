import { ValidationError } from '../errors/DomainError';
import type { RecipeEntrySnapshot } from '../menu/Recipe';
import { Recipe } from '../menu/Recipe';
import type { Unit } from '../value-objects/Quantity';
import { Quantity } from '../value-objects/Quantity';

export interface PrepRecipeSnapshot {
  outputIngredientCode: string;
  yieldAmount: number;
  yieldUnit: Unit;
  inputs: RecipeEntrySnapshot[];
}

/**
 * How the kitchen makes one prepared ingredient (dough, sauce...):
 * the raw inputs of a single batch and the amount that batch yields.
 */
export class PrepRecipe {
  constructor(
    public readonly outputIngredientCode: string,
    private readonly yieldPerBatch: Quantity,
    private readonly inputs: Recipe,
  ) {
    if (!outputIngredientCode.trim()) {
      throw new ValidationError('Output ingredient code is required');
    }

    if (yieldPerBatch.isZero()) {
      throw new ValidationError('A batch must yield something');
    }
  }

  getYieldPerBatch(): Quantity {
    return this.yieldPerBatch;
  }

  requirementsFor(batchCount: number): Map<string, Quantity> {
    const result = new Map<string, Quantity>();

    for (const [code, quantity] of this.inputs.ingredientsNeeded()) {
      result.set(code, quantity.multiply(batchCount));
    }

    return result;
  }

  outputFor(batchCount: number): Quantity {
    return this.yieldPerBatch.multiply(batchCount);
  }

  toSnapshot(): PrepRecipeSnapshot {
    return {
      outputIngredientCode: this.outputIngredientCode,
      yieldAmount: this.yieldPerBatch.getAmount(),
      yieldUnit: this.yieldPerBatch.getUnit(),
      inputs: this.inputs.toSnapshot(),
    };
  }

  static fromSnapshot(snapshot: PrepRecipeSnapshot): PrepRecipe {
    return new PrepRecipe(
      snapshot.outputIngredientCode,
      Quantity.create(snapshot.yieldAmount, snapshot.yieldUnit),
      Recipe.fromSnapshot(snapshot.inputs),
    );
  }
}
