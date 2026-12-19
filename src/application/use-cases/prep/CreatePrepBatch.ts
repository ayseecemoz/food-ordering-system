import type { Clock } from '../../../domain/Clock';
import { EntityNotFoundError } from '../../../domain/errors/DomainError';
import { PrepBatch } from '../../../domain/prep/PrepBatch';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import type { PrepBatchRepository } from '../../repositories/PrepBatchRepository';
import type { PrepRecipeRepository } from '../../repositories/PrepRecipeRepository';
import {
  assertSufficient,
  checkRequirements,
  formatDocumentNumber,
  loadStocks,
} from '../../services/StockRequirements';

export interface CreatePrepBatchRequest {
  outputIngredientCode: string;
  batchCount: number;
}

/** Plans a batch after checking that the raw ingredients are available. */
export class CreatePrepBatch {
  constructor(
    private readonly batchRepository: PrepBatchRepository,
    private readonly recipeRepository: PrepRecipeRepository,
    private readonly stockRepository: KitchenStockRepository,
    private readonly clock: Clock,
  ) {}

  async execute(request: CreatePrepBatchRequest): Promise<PrepBatch> {
    const recipe = await this.recipeRepository.findById(request.outputIngredientCode);

    if (!recipe) {
      throw new EntityNotFoundError(`No prep recipe for ingredient ${request.outputIngredientCode}`);
    }

    const existing = await this.batchRepository.findAll();
    const batch = new PrepBatch(
      formatDocumentNumber('PB', existing.length + 1),
      recipe,
      request.batchCount,
      this.clock,
    );

    const requirements = batch.getRequirements();
    const stocks = await loadStocks(this.stockRepository, requirements.keys());

    assertSufficient(checkRequirements(requirements, stocks));

    await this.batchRepository.save(batch);

    return batch;
  }
}
