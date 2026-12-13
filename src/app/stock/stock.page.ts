
import {
  Component,
  Inject,
  OnInit,
  ChangeDetectorRef,
} from '@angular/core';

import {
  IonHeader,
  IonToolbar,
  IonContent,
  IonBadge,
} from '@ionic/angular';

import { KitchenStockRepository } from '../../application/repositories/KitchenStockRepository';
import { KITCHEN_STOCK_REPOSITORY } from '../../application/repositories/KitchenStockRepositoryToken';
import { GetKitchenStocks } from '../../application/use-cases/stock/GetKitchenStocks';
import { KitchenStock } from '../../domain/stock/KitchenStock';

@Component({
  selector: 'app-stock',
  templateUrl: './stock.page.html',
  styleUrls: ['./stock.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonContent,
    IonBadge,
  ],
})
export class StockPage implements OnInit {
  stocks: KitchenStock[] = [];
  isLoading = true;
  errorMessage = '';

  private readonly getKitchenStocks: GetKitchenStocks;

  constructor(
    @Inject(KITCHEN_STOCK_REPOSITORY)
    stockRepository: KitchenStockRepository,
    private readonly cdr: ChangeDetectorRef
  ) {
    this.getKitchenStocks = new GetKitchenStocks(stockRepository);
  }

  async ngOnInit(): Promise<void> {
    try {
      this.stocks = await this.getKitchenStocks.execute();
    } catch (error) {
      console.error('F2 stock loading error:', error);
      this.errorMessage = 'Kitchen stock could not be loaded.';
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  isLowStock(stock: KitchenStock): boolean {
    return (
      stock.getAvailable().getAmount() <=
      stock.ingredient.reorderLevel.getAmount()
    );
  }

  get lowStockCount(): number {
    return this.stocks.filter((stock) => this.isLowStock(stock)).length;
  }
}
