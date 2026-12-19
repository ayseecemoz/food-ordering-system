import type { KitchenStock } from '../../../domain/stock/KitchenStock';
import { Quantity } from '../../../domain/value-objects/Quantity';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import { loadStock } from '../../services/StockRequirements';

export interface RecordStockUsageRequest {
  ingredientCode: string;
  amount: number;
  reason: string;
}

/** Records goods leaving the kitchen stock (waste, tasting, spoilage...). */
export class RecordStockUsage {
  constructor(private readonly stockRepository: KitchenStockRepository) {}

  async execute(request: RecordStockUsageRequest): Promise<KitchenStock> {
    const stock = await loadStock(this.stockRepository, request.ingredientCode);

    stock.usage(Quantity.create(request.amount, stock.ingredient.unit), request.reason);

    await this.stockRepository.save(stock);

    return stock;
  }
}
