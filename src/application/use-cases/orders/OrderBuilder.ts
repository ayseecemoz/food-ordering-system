import type { Clock } from '../../../domain/Clock';
import { EntityNotFoundError, ValidationError } from '../../../domain/errors/DomainError';
import { Order } from '../../../domain/order/Order';
import { OrderLine } from '../../../domain/order/OrderLine';
import type { CampaignPolicy } from '../../../domain/policies/CampaignPolicy';
import type { CampaignRegistry } from '../../campaigns/CampaignRegistry';
import type { MenuRepository } from '../../repositories/MenuRepository';
import type { OrderRepository } from '../../repositories/OrderRepository';
import { formatDocumentNumber } from '../../services/StockRequirements';

export interface OrderLineRequest {
  menuItemCode: string;
  quantity: number;
}

export interface OrderRequest {
  customerId: string;
  deliveryAddress: string;
  isMember: boolean;
  campaignId: string;
  lines: OrderLineRequest[];
}

export interface BuiltOrder {
  order: Order;
  campaign: CampaignPolicy;
}

/** Turns an order request into a cart-status Order with its lines. */
export class OrderBuilder {
  constructor(
    private readonly menuRepository: MenuRepository,
    private readonly orderRepository: OrderRepository,
    private readonly campaigns: CampaignRegistry,
    private readonly clock: Clock,
  ) {}

  async nextOrderNumber(): Promise<string> {
    const existing = await this.orderRepository.findAll();

    return formatDocumentNumber('ORD', existing.length + 1);
  }

  /**
   * `requireAddress` is false only for price quotes, which are shown
   * before the customer has typed an address.
   */
  async build(request: OrderRequest, number: string, requireAddress = true): Promise<BuiltOrder> {
    if (requireAddress && !request.deliveryAddress.trim()) {
      throw new ValidationError('Delivery address is required');
    }

    const campaign = this.campaigns.get(request.campaignId);
    const order = new Order(number, request.customerId, this.clock);

    order.setDeliveryAddress(request.deliveryAddress);

    for (const line of request.lines) {
      const menuItem = await this.menuRepository.findById(line.menuItemCode);

      if (!menuItem) {
        throw new EntityNotFoundError(`Menu item ${line.menuItemCode} does not exist`);
      }

      order.addItem(new OrderLine(menuItem, line.quantity));
    }

    if (order.getLines().length === 0) {
      throw new ValidationError('The cart is empty');
    }

    return { order, campaign };
  }
}
