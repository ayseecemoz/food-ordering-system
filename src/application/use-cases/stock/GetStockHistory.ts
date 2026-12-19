import type { KitchenStock } from '../../../domain/stock/KitchenStock';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import { loadStock } from '../../services/StockRequirements';

export class GetStockHistory {
  constructor(private readonly stockRepository: KitchenStockRepository) {}

  /** Returns the stock; its history is available through `getHistory()`. */
  async execute(ingredientCode: string): Promise<KitchenStock> {
    return loadStock(this.stockRepository, ingredientCode);
  }
}
