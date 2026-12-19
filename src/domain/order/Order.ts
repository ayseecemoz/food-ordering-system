import type { Clock } from '../Clock';
import type { TrackingSnapshot } from '../TrackedDocument';
import { TrackedDocument } from '../TrackedDocument';
import { ValidationError } from '../errors/DomainError';
import type { MenuItemSnapshot } from '../menu/MenuItemSnapshot';
import { menuItemFromSnapshot } from '../menu/MenuItemSnapshot';
import type { CampaignPolicy } from '../policies/CampaignPolicy';
import { NoCampaign } from '../policies/NoCampaign';
import { Money } from '../value-objects/Money';
import type { Quantity } from '../value-objects/Quantity';

import { OrderLine } from './OrderLine';

export type OrderStatus = 'Cart' | 'Placed' | 'Preparing' | 'OnTheWay' | 'Delivered' | 'Cancelled';

export interface OrderQuote {
  subtotal: Money;
  discount: Money;
  total: Money;
}

export interface OrderSnapshot extends TrackingSnapshot<OrderStatus> {
  number: string;
  customerId: string;
  deliveryAddress: string;
  member: boolean;
  campaignName: string;
  discount: number;
  lines: { menuItem: MenuItemSnapshot; quantity: number }[];
}

/**
 * A delivery order. It owns its lines (composition): lines are created
 * and removed only through the order while it is still a cart.
 */
export class Order extends TrackedDocument<OrderStatus> {
  private lines: OrderLine[] = [];
  private deliveryAddress = '';
  private member = false;
  private campaignName = new NoCampaign().name;
  private discount: Money = Money.create(0);

  constructor(
    number: string,
    private readonly customerId: string,
    clock: Clock,
  ) {
    super(number, clock, 'Cart');

    if (!customerId.trim()) {
      throw new ValidationError('Customer ID is required');
    }
  }

  getCustomerId(): string {
    return this.customerId;
  }

  getDeliveryAddress(): string {
    return this.deliveryAddress;
  }

  setDeliveryAddress(address: string): void {
    if (this.getStatus() !== 'Cart') {
      throw new ValidationError('Address can only be changed on a cart');
    }

    this.deliveryAddress = address.trim();
  }

  isMember(): boolean {
    return this.member;
  }

  getCampaignName(): string {
    return this.campaignName;
  }

  getLines(): OrderLine[] {
    return [...this.lines];
  }

  addItem(line: OrderLine): void {
    if (this.getStatus() !== 'Cart') {
      throw new ValidationError('Items can only be added to a cart');
    }

    const existing = this.lines.find((item) => item.menuItem.code === line.menuItem.code);

    if (existing) {
      existing.increaseQuantity(line.getQuantity());
    } else {
      this.lines.push(line);
    }
  }

  removeItem(code: string): void {
    if (this.getStatus() !== 'Cart') {
      throw new ValidationError('Items can only be removed from a cart');
    }

    this.lines = this.lines.filter((line) => line.menuItem.code !== code);
  }

  getSubtotal(): Money {
    return this.lines.reduce((total, line) => total.add(line.getSubtotal()), Money.create(0));
  }

  /** Price the cart under a campaign without changing the order. */
  quote(campaign: CampaignPolicy, isMember: boolean): OrderQuote {
    const subtotal = this.getSubtotal();
    const discount = campaign.calculateDiscount(
      this.lines.map((line) => line.getSubtotal()),
      isMember,
    );

    return { subtotal, discount, total: subtotal.subtract(discount) };
  }

  getDiscount(): Money {
    return this.discount;
  }

  getTotal(): Money {
    return this.getSubtotal().subtract(this.discount);
  }

  /** Total amount of every ingredient needed to cook all lines. */
  getIngredientRequirements(): Map<string, Quantity> {
    const result = new Map<string, Quantity>();

    for (const line of this.lines) {
      for (const [code, perItem] of line.menuItem.ingredientsNeeded()) {
        const needed = perItem.multiply(line.getQuantity());
        const existing = result.get(code);

        result.set(code, existing ? existing.add(needed) : needed);
      }
    }

    return result;
  }

  place(campaign: CampaignPolicy = new NoCampaign(), isMember = false): void {
    if (this.lines.length === 0) {
      throw new ValidationError('Cannot place an empty order');
    }

    const quote = this.quote(campaign, isMember);

    this.transitionTo('Placed', ['Cart']);

    this.member = isMember;
    this.campaignName = campaign.name;
    this.discount = quote.discount;
  }

  startPreparing(): void {
    this.transitionTo('Preparing', ['Placed']);
  }

  sendOnTheWay(): void {
    this.transitionTo('OnTheWay', ['Preparing']);
  }

  deliver(): void {
    this.transitionTo('Delivered', ['OnTheWay']);
  }

  cancel(): void {
    this.transitionTo('Cancelled', ['Cart', 'Placed']);
  }

  toSnapshot(): OrderSnapshot {
    return {
      ...this.trackingSnapshot(),
      number: this.number,
      customerId: this.customerId,
      deliveryAddress: this.deliveryAddress,
      member: this.member,
      campaignName: this.campaignName,
      discount: this.discount.getAmount(),
      lines: this.lines.map((line) => ({
        menuItem: line.menuItem.toSnapshot(),
        quantity: line.getQuantity(),
      })),
    };
  }

  static fromSnapshot(snapshot: OrderSnapshot, clock: Clock): Order {
    const order = new Order(snapshot.number, snapshot.customerId, clock);

    order.lines = snapshot.lines.map((line) => new OrderLine(menuItemFromSnapshot(line.menuItem), line.quantity));
    order.deliveryAddress = snapshot.deliveryAddress;
    order.member = snapshot.member;
    order.campaignName = snapshot.campaignName;
    order.discount = Money.create(snapshot.discount);
    order.restoreTracking(snapshot);

    return order;
  }
}
