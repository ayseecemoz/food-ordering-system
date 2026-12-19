import { EntityNotFoundError } from '../../../domain/errors/DomainError';
import type { Order } from '../../../domain/order/Order';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import type { OrderRepository } from '../../repositories/OrderRepository';
import { loadStocks, saveStocks } from '../../services/StockRequirements';

/** Cancels an order that has not started cooking and frees its reservation. */
export class CancelOrder {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly stockRepository: KitchenStockRepository,
  ) {}

  async execute(orderNumber: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderNumber);

    if (!order) {
      throw new EntityNotFoundError(`Order ${orderNumber} does not exist`);
    }

    const wasPlaced = order.getStatus() === 'Placed';

    // Throws if the order is already being prepared or finished.
    order.cancel();

    if (wasPlaced) {
      const requirements = order.getIngredientRequirements();
      const stocks = await loadStocks(this.stockRepository, requirements.keys());

      for (const [code, quantity] of requirements) {
        stocks.get(code)?.releaseReservation(quantity);
      }

      await saveStocks(this.stockRepository, stocks.values());
    }

    await this.orderRepository.save(order);

    return order;
  }
}
