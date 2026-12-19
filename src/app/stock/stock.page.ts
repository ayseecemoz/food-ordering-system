import type { OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonFooter, IonHeader, IonToolbar } from '@ionic/angular';

import type { KitchenStock, StockRecord } from '../../domain/stock/KitchenStock';
import { APP_SERVICES } from '../di/tokens';
import { describeError, formatDateTime, formatQuantity, formatSigned, toWholeNumber } from '../shared/format';
import { NavComponent } from '../shared/nav/nav.component';

type StockAction = 'receipt' | 'usage' | 'count';

@Component({
  selector: 'app-stock',
  templateUrl: './stock.page.html',
  imports: [IonHeader, IonToolbar, IonContent, IonFooter, FormsModule, NavComponent],
})
export class StockPage implements OnInit {
  private readonly services = inject(APP_SERVICES);

  readonly stocks = signal<KitchenStock[]>([]);
  readonly onlyLow = signal(false);
  readonly selected = signal<KitchenStock | null>(null);
  readonly history = signal<StockRecord[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal('');
  readonly successMessage = signal('');

  readonly visibleStocks = computed(() =>
    this.onlyLow() ? this.stocks().filter((stock) => stock.isBelowReorderLevel()) : this.stocks(),
  );
  readonly lowStockCount = computed(() => this.stocks().filter((stock) => stock.isBelowReorderLevel()).length);

  action: StockAction = 'receipt';
  amount: number | null = null;
  reason = '';

  readonly formatQuantity = formatQuantity;
  readonly formatDateTime = formatDateTime;
  readonly formatSigned = formatSigned;

  async ngOnInit(): Promise<void> {
    await this.reload();
    this.isLoading.set(false);
  }

  select(stock: KitchenStock): void {
    this.selected.set(stock);
    this.history.set(stock.getHistory().reverse());
    this.resetForm();
    this.clearMessages();
  }

  closePanel(): void {
    this.selected.set(null);
  }

  setAction(action: StockAction): void {
    this.action = action;
    this.clearMessages();
  }

  async submit(): Promise<void> {
    const stock = this.selected();

    if (!stock) {
      return;
    }

    this.clearMessages();

    const ingredientCode = stock.ingredient.code;
    const amount = toWholeNumber(this.amount);

    try {
      if (this.action === 'receipt') {
        await this.services.receiveStock.execute({
          ingredientCode,
          amount,
          note: this.reason,
        });
      } else if (this.action === 'usage') {
        await this.services.recordStockUsage.execute({
          ingredientCode,
          amount,
          reason: this.reason,
        });
      } else {
        await this.services.adjustStockCount.execute({
          ingredientCode,
          countedAmount: amount,
          reason: this.reason,
        });
      }

      this.successMessage.set('Saved.');
      await this.reload(ingredientCode);
      this.resetForm();
    } catch (error) {
      this.errorMessage.set(describeError(error));
    }
  }

  private async reload(keepSelected?: string): Promise<void> {
    try {
      this.stocks.set(await this.services.getKitchenStocks.execute());

      if (keepSelected) {
        const refreshed = await this.services.getStockHistory.execute(keepSelected);

        this.selected.set(refreshed);
        this.history.set(refreshed.getHistory().reverse());
      }
    } catch (error) {
      this.errorMessage.set(describeError(error));
    }
  }

  private resetForm(): void {
    this.amount = null;
    this.reason = '';
    this.action = 'receipt';
  }

  private clearMessages(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
  }
}
