import { EntityNotFoundError } from '../../../domain/errors/DomainError';
import type { PrepRecipe } from '../../../domain/prep/PrepRecipe';
import type { Quantity } from '../../../domain/value-objects/Quantity';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import type { PrepRecipeRepository } from '../../repositories/PrepRecipeRepository';
import type { StockCheckLine } from '../../services/StockRequirements';
import { checkRequirements, loadStocks } from '../../services/StockRequirements';

export interface PrepBatchPreview {
  recipe: PrepRecipe;
  output: Quantity;
  ingredientChecks: StockCheckLine[];
  canProduce: boolean;
}

/** Ingredient check for a batch that has not been created yet. */
export class PreviewPrepBatch {
  constructor(
    private readonly recipeRepository: PrepRecipeRepository,
    private readonly stockRepository: KitchenStockRepository,
  ) {}

  async execute(outputIngredientCode: string, batchCount: number): Promise<PrepBatchPreview> {
    const recipe = await this.recipeRepository.findById(outputIngredientCode);

    if (!recipe) {
      throw new EntityNotFoundError(`No prep recipe for ingredient ${outputIngredientCode}`);
    }

    const requirements = recipe.requirementsFor(batchCount);
    const stocks = await loadStocks(this.stockRepository, requirements.keys());
    const ingredientChecks = checkRequirements(requirements, stocks);

    return {
      recipe,
      output: recipe.outputFor(batchCount),
      ingredientChecks,
      canProduce: ingredientChecks.every((line) => line.sufficient),
    };
  }
}
