import type { Order } from '../../../domain/order/Order';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import type { OrderRepository } from '../../repositories/OrderRepository';
import { assertSufficient, checkRequirements, loadStocks, saveStocks } from '../../services/StockRequirements';

import type { OrderBuilder, OrderRequest } from './OrderBuilder';

/**
 * Places a delivery order: prices it with the chosen campaign, reserves
 * every needed ingredient (all or nothing) and stores the order.
 */
export class PlaceOrder {
  constructor(
    private readonly builder: OrderBuilder,
    private readonly orderRepository: OrderRepository,
    private readonly stockRepository: KitchenStockRepository,
  ) {}

  async execute(request: OrderRequest): Promise<Order> {
    const number = await this.builder.nextOrderNumber();
    const { order, campaign } = await this.builder.build(request, number);

    const requirements = order.getIngredientRequirements();
    const stocks = await loadStocks(this.stockRepository, requirements.keys());

    // Check everything first so a failure never leaves a half-made reservation.
    assertSufficient(checkRequirements(requirements, stocks));

    order.place(campaign, request.isMember);

    for (const [code, quantity] of requirements) {
      stocks.get(code)?.reserve(quantity);
    }

    await saveStocks(this.stockRepository, stocks.values());
    await this.orderRepository.save(order);

    return order;
  }
}
