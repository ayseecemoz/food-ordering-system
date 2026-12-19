import type { Clock } from '../domain/Clock';

import { CampaignRegistry } from './campaigns/CampaignRegistry';
import type { KitchenStockRepository } from './repositories/KitchenStockRepository';
import type { MenuRepository } from './repositories/MenuRepository';
import type { OrderRepository } from './repositories/OrderRepository';
import type { PrepBatchRepository } from './repositories/PrepBatchRepository';
import type { PrepRecipeRepository } from './repositories/PrepRecipeRepository';
import { GetDashboardSummary } from './use-cases/dashboard/GetDashboardSummary';
import { GetMenuItemDetail } from './use-cases/menu/GetMenuItemDetail';
import { GetMenuItems } from './use-cases/menu/GetMenuItems';
import { AdvanceOrder } from './use-cases/orders/AdvanceOrder';
import { CancelOrder } from './use-cases/orders/CancelOrder';
import { GetOrders } from './use-cases/orders/GetOrders';
import { OrderBuilder } from './use-cases/orders/OrderBuilder';
import { PlaceOrder } from './use-cases/orders/PlaceOrder';
import { QuoteOrder } from './use-cases/orders/QuoteOrder';
import { CancelPrepBatch } from './use-cases/prep/CancelPrepBatch';
import { CompletePrepBatch } from './use-cases/prep/CompletePrepBatch';
import { CreatePrepBatch } from './use-cases/prep/CreatePrepBatch';
import { GetPrepBatches } from './use-cases/prep/GetPrepBatches';
import { GetPrepRecipes } from './use-cases/prep/GetPrepRecipes';
import { PreviewPrepBatch } from './use-cases/prep/PreviewPrepBatch';
import { AdjustStockCount } from './use-cases/stock/AdjustStockCount';
import { GetKitchenStocks } from './use-cases/stock/GetKitchenStocks';
import { GetStockHistory } from './use-cases/stock/GetStockHistory';
import { ReceiveStock } from './use-cases/stock/ReceiveStock';
import { RecordStockUsage } from './use-cases/stock/RecordStockUsage';

export interface AppRepositories {
  menu: MenuRepository;
  stock: KitchenStockRepository;
  orders: OrderRepository;
  prepBatches: PrepBatchRepository;
  prepRecipes: PrepRecipeRepository;
}

/**
 * Wires every use case to its repositories. The presentation layer asks
 * this object for use cases and never touches a repository directly.
 */
export class AppServices {
  readonly campaigns = new CampaignRegistry();

  // F1 — Menu
  readonly getMenuItems: GetMenuItems;
  readonly getMenuItemDetail: GetMenuItemDetail;

  // F2 — Kitchen stock
  readonly getKitchenStocks: GetKitchenStocks;
  readonly receiveStock: ReceiveStock;
  readonly recordStockUsage: RecordStockUsage;
  readonly adjustStockCount: AdjustStockCount;
  readonly getStockHistory: GetStockHistory;

  // F3 — Delivery orders
  readonly quoteOrder: QuoteOrder;
  readonly placeOrder: PlaceOrder;
  readonly advanceOrder: AdvanceOrder;
  readonly cancelOrder: CancelOrder;
  readonly getOrders: GetOrders;

  // F4 — Prep batches
  readonly getPrepRecipes: GetPrepRecipes;
  readonly previewPrepBatch: PreviewPrepBatch;
  readonly createPrepBatch: CreatePrepBatch;
  readonly completePrepBatch: CompletePrepBatch;
  readonly cancelPrepBatch: CancelPrepBatch;
  readonly getPrepBatches: GetPrepBatches;

  // F5 — Dashboard
  readonly getDashboardSummary: GetDashboardSummary;

  constructor(
    readonly repositories: AppRepositories,
    readonly clock: Clock,
  ) {
    const { menu, stock, orders, prepBatches, prepRecipes } = repositories;
    const builder = new OrderBuilder(menu, orders, this.campaigns, clock);

    this.getMenuItems = new GetMenuItems(menu);
    this.getMenuItemDetail = new GetMenuItemDetail(menu, stock);

    this.getKitchenStocks = new GetKitchenStocks(stock);
    this.receiveStock = new ReceiveStock(stock);
    this.recordStockUsage = new RecordStockUsage(stock);
    this.adjustStockCount = new AdjustStockCount(stock);
    this.getStockHistory = new GetStockHistory(stock);

    this.quoteOrder = new QuoteOrder(builder, stock);
    this.placeOrder = new PlaceOrder(builder, orders, stock);
    this.advanceOrder = new AdvanceOrder(orders, stock);
    this.cancelOrder = new CancelOrder(orders, stock);
    this.getOrders = new GetOrders(orders);

    this.getPrepRecipes = new GetPrepRecipes(prepRecipes, stock);
    this.previewPrepBatch = new PreviewPrepBatch(prepRecipes, stock);
    this.createPrepBatch = new CreatePrepBatch(prepBatches, prepRecipes, stock, clock);
    this.completePrepBatch = new CompletePrepBatch(prepBatches, stock);
    this.cancelPrepBatch = new CancelPrepBatch(prepBatches);
    this.getPrepBatches = new GetPrepBatches(prepBatches);

    this.getDashboardSummary = new GetDashboardSummary(menu, stock, orders, prepBatches);
  }
}
