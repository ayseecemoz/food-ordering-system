import type { KitchenStock } from '../../../domain/stock/KitchenStock';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';

export class GetKitchenStocks {
  constructor(private readonly stockRepository: KitchenStockRepository) {}

  async execute(): Promise<KitchenStock[]> {
    const stocks = await this.stockRepository.findAll();

    return stocks.sort((a, b) => a.ingredient.code.localeCompare(b.ingredient.code));
  }
}
