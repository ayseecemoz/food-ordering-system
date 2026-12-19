import type { Order, OrderStatus } from '../../../domain/order/Order';
import type { OrderRepository } from '../../repositories/OrderRepository';

export class GetOrders {
  constructor(private readonly orderRepository: OrderRepository) {}

  /** Newest orders first. */
  async execute(status?: OrderStatus): Promise<Order[]> {
    const orders = status ? await this.orderRepository.findByStatus(status) : await this.orderRepository.findAll();

    return [...orders].sort((a, b) => b.number.localeCompare(a.number));
  }
}
