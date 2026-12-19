import type { PrepRecipeRepository } from '../../application/repositories/PrepRecipeRepository';
import type { PrepRecipe } from '../../domain/prep/PrepRecipe';

import { InMemoryRepository } from './InMemoryRepository';

export class InMemoryPrepRecipeRepository
  extends InMemoryRepository<PrepRecipe, string>
  implements PrepRecipeRepository
{
  constructor() {
    super((recipe) => recipe.outputIngredientCode);
  }
}
