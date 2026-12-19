import type { Order, OrderStatus } from '../../domain/order/Order';

import type { Repository } from './Repository';

/** Orders are identified by their order number (e.g. "ORD-0001"). */
export interface OrderRepository extends Repository<Order, string> {
  findByStatus(status: OrderStatus): Promise<Order[]>;
}
