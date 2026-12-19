import type { OrderRepository } from '../../application/repositories/OrderRepository';
import type { Order, OrderStatus } from '../../domain/order/Order';

import { InMemoryRepository } from './InMemoryRepository';

export class InMemoryOrderRepository extends InMemoryRepository<Order, string> implements OrderRepository {
  constructor() {
    super((order) => order.number);
  }

  async findByStatus(status: OrderStatus): Promise<Order[]> {
    const orders = await this.findAll();

    return orders.filter((order) => order.getStatus() === status);
  }
}
