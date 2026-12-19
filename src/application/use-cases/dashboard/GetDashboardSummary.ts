import type { OrderStatus } from '../../../domain/order/Order';
import { Money } from '../../../domain/value-objects/Money';
import type { Quantity } from '../../../domain/value-objects/Quantity';
import type { KitchenStockRepository } from '../../repositories/KitchenStockRepository';
import type { MenuRepository } from '../../repositories/MenuRepository';
import type { OrderRepository } from '../../repositories/OrderRepository';
import type { PrepBatchRepository } from '../../repositories/PrepBatchRepository';

export interface LowStockEntry {
  ingredientCode: string;
  ingredientName: string;
  available: Quantity;
  reorderLevel: Quantity;
}

export interface DashboardSummary {
  menuItemCount: number;
  ingredientCount: number;
  lowStock: LowStockEntry[];
  ordersByStatus: Record<OrderStatus, number>;
  /** Orders that are placed but not yet delivered or cancelled. */
  activeOrderCount: number;
  /** Sum of totals of delivered orders. */
  deliveredRevenue: Money;
  plannedPrepBatches: number;
  completedPrepBatches: number;
}

export class GetDashboardSummary {
  constructor(
    private readonly menuRepository: MenuRepository,
    private readonly stockRepository: KitchenStockRepository,
    private readonly orderRepository: OrderRepository,
    private readonly batchRepository: PrepBatchRepository,
  ) {}

  async execute(): Promise<DashboardSummary> {
    const [menu, stocks, orders, batches] = await Promise.all([
      this.menuRepository.findAll(),
      this.stockRepository.findAll(),
      this.orderRepository.findAll(),
      this.batchRepository.findAll(),
    ]);

    const ordersByStatus: Record<OrderStatus, number> = {
      Cart: 0,
      Placed: 0,
      Preparing: 0,
      OnTheWay: 0,
      Delivered: 0,
      Cancelled: 0,
    };

    let deliveredRevenue = Money.create(0);

    for (const order of orders) {
      ordersByStatus[order.getStatus()] += 1;

      if (order.getStatus() === 'Delivered') {
        deliveredRevenue = deliveredRevenue.add(order.getTotal());
      }
    }

    return {
      menuItemCount: menu.length,
      ingredientCount: stocks.length,
      lowStock: stocks
        .filter((stock) => stock.isBelowReorderLevel())
        .map((stock) => ({
          ingredientCode: stock.ingredient.code,
          ingredientName: stock.ingredient.name,
          available: stock.getAvailable(),
          reorderLevel: stock.ingredient.reorderLevel,
        })),
      ordersByStatus,
      activeOrderCount: ordersByStatus.Placed + ordersByStatus.Preparing + ordersByStatus.OnTheWay,
      deliveredRevenue,
      plannedPrepBatches: batches.filter((batch) => batch.getStatus() === 'Planned').length,
      completedPrepBatches: batches.filter((batch) => batch.getStatus() === 'Completed').length,
    };
  }
}
