import type { KitchenStock } from '../../../domain/stock/KitchenStock';
import { Quantity } from '../../../domain/value-objects/Quantity';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import { loadStock } from '../../services/StockRequirements';

export interface AdjustStockCountRequest {
  ingredientCode: string;
  countedAmount: number;
  reason: string;
}

/** Sets the on-hand amount to what was physically counted on the shelf. */
export class AdjustStockCount {
  constructor(private readonly stockRepository: KitchenStockRepository) {}

  async execute(request: AdjustStockCountRequest): Promise<KitchenStock> {
    const stock = await loadStock(this.stockRepository, request.ingredientCode);

    stock.countAdjustment(Quantity.create(request.countedAmount, stock.ingredient.unit), request.reason);

    await this.stockRepository.save(stock);

    return stock;
  }
}
