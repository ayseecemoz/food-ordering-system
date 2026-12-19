import type { OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonFooter, IonHeader, IonToolbar } from '@ionic/angular';

import type { CampaignOption } from '../../application/campaigns/CampaignRegistry';
import type { OrderQuoteResult } from '../../application/use-cases/orders/QuoteOrder';
import type { MenuItem } from '../../domain/menu/MenuItem';
import type { Order, OrderStatus } from '../../domain/order/Order';
import { APP_SERVICES } from '../di/tokens';
import { describeError, formatDateTime, formatMoney, formatQuantity } from '../shared/format';
import { NavComponent } from '../shared/nav/nav.component';

const NEXT_STEP_LABEL: Partial<Record<OrderStatus, string>> = {
  Placed: 'Start preparing',
  Preparing: 'Send on the way',
  OnTheWay: 'Mark delivered',
};

@Component({
  selector: 'app-orders',
  templateUrl: './orders.page.html',
  imports: [IonHeader, IonToolbar, IonContent, IonFooter, FormsModule, NavComponent],
})
export class OrdersPage implements OnInit {
  private readonly services = inject(APP_SERVICES);

  readonly menu = signal<MenuItem[]>([]);
  readonly quantities = signal<Record<string, number>>({});
  readonly quote = signal<OrderQuoteResult | null>(null);
  readonly orders = signal<Order[]>([]);
  readonly campaigns: CampaignOption[] = this.services.campaigns.list();
  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  readonly isLoading = signal(true);

  readonly cartLineCount = computed(() => Object.values(this.quantities()).filter((q) => q > 0).length);

  customerId = '';
  deliveryAddress = '';
  isMember = false;
  campaignId = 'none';

  readonly formatMoney = formatMoney;
  readonly formatQuantity = formatQuantity;
  readonly formatDateTime = formatDateTime;

  async ngOnInit(): Promise<void> {
    try {
      this.menu.set(await this.services.getMenuItems.execute());
      await this.loadOrders();
    } catch (error) {
      this.errorMessage.set(describeError(error));
    } finally {
      this.isLoading.set(false);
    }
  }

  quantityOf(code: string): number {
    return this.quantities()[code] ?? 0;
  }

  async change(code: string, delta: number): Promise<void> {
    const next = Math.max(0, this.quantityOf(code) + delta);

    this.quantities.update((current) => ({ ...current, [code]: next }));
    await this.updateQuote();
  }

  async updateQuote(): Promise<void> {
    this.errorMessage.set('');

    const lines = this.cartLines();

    if (lines.length === 0) {
      this.quote.set(null);

      return;
    }

    try {
      this.quote.set(
        await this.services.quoteOrder.execute({
          customerId: this.customerId.trim() || 'guest',
          deliveryAddress: this.deliveryAddress,
          isMember: this.isMember,
          campaignId: this.campaignId,
          lines,
        }),
      );
    } catch (error) {
      this.quote.set(null);
      this.errorMessage.set(describeError(error));
    }
  }

  async place(): Promise<void> {
    this.errorMessage.set('');
    this.successMessage.set('');

    try {
      const order = await this.services.placeOrder.execute({
        customerId: this.customerId,
        deliveryAddress: this.deliveryAddress,
        isMember: this.isMember,
        campaignId: this.campaignId,
        lines: this.cartLines(),
      });

      this.successMessage.set(`Order ${order.number} placed.`);
      this.quantities.set({});
      this.quote.set(null);
      await this.loadOrders();
    } catch (error) {
      this.errorMessage.set(describeError(error));
    }
  }

  nextStepLabel(order: Order): string | null {
    return NEXT_STEP_LABEL[order.getStatus()] ?? null;
  }

  canCancel(order: Order): boolean {
    return order.getStatus() === 'Placed';
  }

  async advance(order: Order): Promise<void> {
    await this.run(() => this.services.advanceOrder.execute(order.number));
  }

  async cancel(order: Order): Promise<void> {
    await this.run(() => this.services.cancelOrder.execute(order.number));
  }

  private async run(action: () => Promise<unknown>): Promise<void> {
    this.errorMessage.set('');
    this.successMessage.set('');

    try {
      await action();
      await this.loadOrders();
    } catch (error) {
      this.errorMessage.set(describeError(error));
    }
  }

  private async loadOrders(): Promise<void> {
    this.orders.set(await this.services.getOrders.execute());
  }

  private cartLines(): { menuItemCode: string; quantity: number }[] {
    return Object.entries(this.quantities())
      .filter(([, quantity]) => quantity > 0)
      .map(([menuItemCode, quantity]) => ({ menuItemCode, quantity }));
  }
}
