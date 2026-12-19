import { EntityNotFoundError } from '../../../domain/errors/DomainError';
import type { PrepBatch } from '../../../domain/prep/PrepBatch';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import type { PrepBatchRepository } from '../../repositories/PrepBatchRepository';
import {
  assertSufficient,
  checkRequirements,
  loadStock,
  loadStocks,
  saveStocks,
} from '../../services/StockRequirements';

/**
 * Runs a planned batch: the raw ingredients are used up and the finished
 * prepared ingredient is added to the stock in one step.
 */
export class CompletePrepBatch {
  constructor(
    private readonly batchRepository: PrepBatchRepository,
    private readonly stockRepository: KitchenStockRepository,
  ) {}

  async execute(batchNumber: string): Promise<PrepBatch> {
    const batch = await this.batchRepository.findById(batchNumber);

    if (!batch) {
      throw new EntityNotFoundError(`Prep batch ${batchNumber} does not exist`);
    }

    const requirements = batch.getRequirements();
    const inputStocks = await loadStocks(this.stockRepository, requirements.keys());
    const outputStock = await loadStock(this.stockRepository, batch.getOutputIngredientCode());
    const reason = `Prep batch ${batch.number}`;

    // Re-check at completion time: stock may have changed since planning.
    assertSufficient(checkRequirements(requirements, inputStocks));

    // Leaves a planned batch untouched if it is no longer planned.
    batch.complete();

    for (const [code, quantity] of requirements) {
      inputStocks.get(code)?.usage(quantity, reason);
    }

    outputStock.receipt(batch.getOutput(), reason);

    await saveStocks(this.stockRepository, inputStocks.values());
    await this.stockRepository.save(outputStock);
    await this.batchRepository.save(batch);

    return batch;
  }
}
