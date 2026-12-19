import type { KitchenStockRepository } from '../../application/repositories/KitchenStockRepository';
import type { KitchenStock } from '../../domain/stock/KitchenStock';

import { InMemoryRepository } from './InMemoryRepository';

export class InMemoryKitchenStockRepository
  extends InMemoryRepository<KitchenStock, string>
  implements KitchenStockRepository
{
  constructor() {
    super((stock) => stock.ingredient.code);
  }
}
