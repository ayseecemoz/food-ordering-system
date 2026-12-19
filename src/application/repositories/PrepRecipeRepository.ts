import type { PrepRecipe } from '../../domain/prep/PrepRecipe';

import type { Repository } from './Repository';

/** Prep recipes are identified by the code of the ingredient they produce. */
export type PrepRecipeRepository = Repository<PrepRecipe, string>;
