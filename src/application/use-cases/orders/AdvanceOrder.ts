import { EntityNotFoundError, InvalidStatusTransitionError } from '../../../domain/errors/DomainError';
import type { Order } from '../../../domain/order/Order';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import type { OrderRepository } from '../../repositories/OrderRepository';
import { loadStocks, saveStocks } from '../../services/StockRequirements';

/**
 * Moves an order one step forward:
 * Placed -> Preparing (reserved ingredients are consumed),
 * Preparing -> OnTheWay -> Delivered.
 */
export class AdvanceOrder {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly stockRepository: KitchenStockRepository,
  ) {}

  async execute(orderNumber: string): Promise<Order> {
    const order = await this.orderRepository.findById(orderNumber);

    if (!order) {
      throw new EntityNotFoundError(`Order ${orderNumber} does not exist`);
    }

    switch (order.getStatus()) {
      case 'Placed': {
        const requirements = order.getIngredientRequirements();
        const stocks = await loadStocks(this.stockRepository, requirements.keys());

        for (const [code, quantity] of requirements) {
          stocks.get(code)?.consumeReserved(quantity, `Order ${order.number}`);
        }

        order.startPreparing();
        await saveStocks(this.stockRepository, stocks.values());
        break;
      }
      case 'Preparing':
        order.sendOnTheWay();
        break;
      case 'OnTheWay':
        order.deliver();
        break;
      default:
        throw new InvalidStatusTransitionError(`Order ${order.number} cannot be advanced from ${order.getStatus()}`);
    }

    await this.orderRepository.save(order);

    return order;
  }
}
