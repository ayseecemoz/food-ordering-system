import type { PrepRecipe } from '../../../domain/prep/PrepRecipe';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import type { PrepRecipeRepository } from '../../repositories/PrepRecipeRepository';

export interface PrepRecipeOption {
  recipe: PrepRecipe;
  outputName: string;
}

export class GetPrepRecipes {
  constructor(
    private readonly recipeRepository: PrepRecipeRepository,
    private readonly stockRepository: KitchenStockRepository,
  ) {}

  async execute(): Promise<PrepRecipeOption[]> {
    const recipes = await this.recipeRepository.findAll();
    const options: PrepRecipeOption[] = [];

    for (const recipe of recipes) {
      const stock = await this.stockRepository.findById(recipe.outputIngredientCode);

      options.push({
        recipe,
        outputName: stock?.ingredient.name ?? recipe.outputIngredientCode,
      });
    }

    return options;
  }
}
