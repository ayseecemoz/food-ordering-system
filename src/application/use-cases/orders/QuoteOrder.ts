import type { Money } from '../../../domain/value-objects/Money';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import type { StockCheckLine } from '../../services/StockRequirements';
import { checkRequirements, loadStocks } from '../../services/StockRequirements';

import type { OrderBuilder, OrderRequest } from './OrderBuilder';

export interface OrderQuoteResult {
  subtotal: Money;
  discount: Money;
  total: Money;
  campaignName: string;
  ingredientChecks: StockCheckLine[];
  /** True when every ingredient is available. */
  canPlace: boolean;
}

/** Prices a cart and checks stock without changing anything. */
export class QuoteOrder {
  constructor(
    private readonly builder: OrderBuilder,
    private readonly stockRepository: KitchenStockRepository,
  ) {}

  async execute(request: OrderRequest): Promise<OrderQuoteResult> {
    const { order, campaign } = await this.builder.build(request, 'DRAFT', false);
    const quote = order.quote(campaign, request.isMember);
    const requirements = order.getIngredientRequirements();
    const stocks = await loadStocks(this.stockRepository, requirements.keys());
    const ingredientChecks = checkRequirements(requirements, stocks);

    return {
      ...quote,
      campaignName: campaign.name,
      ingredientChecks,
      canPlace: ingredientChecks.every((line) => line.sufficient),
    };
  }
}
