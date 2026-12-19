import type { KitchenStock } from '../../../domain/stock/KitchenStock';
import { Quantity } from '../../../domain/value-objects/Quantity';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import { loadStock } from '../../services/StockRequirements';

export interface ReceiveStockRequest {
  ingredientCode: string;
  amount: number;
  note?: string;
}

/** Records goods coming into the kitchen (a delivery from a supplier). */
export class ReceiveStock {
  constructor(private readonly stockRepository: KitchenStockRepository) {}

  async execute(request: ReceiveStockRequest): Promise<KitchenStock> {
    const stock = await loadStock(this.stockRepository, request.ingredientCode);

    stock.receipt(Quantity.create(request.amount, stock.ingredient.unit), request.note ?? 'Goods receipt');

    await this.stockRepository.save(stock);

    return stock;
  }
}
