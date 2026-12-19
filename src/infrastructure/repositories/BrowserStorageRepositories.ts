import type { KitchenStockRepository } from '../../application/repositories/KitchenStockRepository';
import type { MenuRepository } from '../../application/repositories/MenuRepository';
import type { OrderRepository } from '../../application/repositories/OrderRepository';
import type { PrepBatchRepository } from '../../application/repositories/PrepBatchRepository';
import type { PrepRecipeRepository } from '../../application/repositories/PrepRecipeRepository';
import type { Clock } from '../../domain/Clock';
import type { MenuItem } from '../../domain/menu/MenuItem';
import type { MenuItemSnapshot } from '../../domain/menu/MenuItemSnapshot';
import { menuItemFromSnapshot } from '../../domain/menu/MenuItemSnapshot';
import type { OrderSnapshot, OrderStatus } from '../../domain/order/Order';
import { Order } from '../../domain/order/Order';
import type { PrepBatchSnapshot, PrepBatchStatus } from '../../domain/prep/PrepBatch';
import { PrepBatch } from '../../domain/prep/PrepBatch';
import type { PrepRecipeSnapshot } from '../../domain/prep/PrepRecipe';
import { PrepRecipe } from '../../domain/prep/PrepRecipe';
import type { KitchenStockSnapshot } from '../../domain/stock/KitchenStock';
import { KitchenStock } from '../../domain/stock/KitchenStock';
import type { KeyValueStorage } from '../storage/KeyValueStorage';

import { BrowserStorageRepository } from './BrowserStorageRepository';

/** Storage keys are versioned so a future format change can migrate safely. */
export const STORAGE_KEYS = {
  menu: 'lezzet.v1.menu',
  stock: 'lezzet.v1.stock',
  orders: 'lezzet.v1.orders',
  prepBatches: 'lezzet.v1.prep-batches',
  prepRecipes: 'lezzet.v1.prep-recipes',
} as const;

export class BrowserStorageMenuRepository
  extends BrowserStorageRepository<MenuItem, string, MenuItemSnapshot>
  implements MenuRepository
{
  constructor(storage: KeyValueStorage) {
    super(
      storage,
      STORAGE_KEYS.menu,
      {
        toSnapshot: (item) => item.toSnapshot(),
        fromSnapshot: menuItemFromSnapshot,
      },
      (item) => item.code,
    );
  }
}

export class BrowserStorageKitchenStockRepository
  extends BrowserStorageRepository<KitchenStock, string, KitchenStockSnapshot>
  implements KitchenStockRepository
{
  constructor(storage: KeyValueStorage, clock: Clock) {
    super(
      storage,
      STORAGE_KEYS.stock,
      {
        toSnapshot: (stock) => stock.toSnapshot(),
        fromSnapshot: (snapshot) => KitchenStock.fromSnapshot(snapshot, clock),
      },
      (stock) => stock.ingredient.code,
    );
  }
}

export class BrowserStorageOrderRepository
  extends BrowserStorageRepository<Order, string, OrderSnapshot>
  implements OrderRepository
{
  constructor(storage: KeyValueStorage, clock: Clock) {
    super(
      storage,
      STORAGE_KEYS.orders,
      {
        toSnapshot: (order) => order.toSnapshot(),
        fromSnapshot: (snapshot) => Order.fromSnapshot(snapshot, clock),
      },
      (order) => order.number,
    );
  }

  async findByStatus(status: OrderStatus): Promise<Order[]> {
    const orders = await this.findAll();

    return orders.filter((order) => order.getStatus() === status);
  }
}

export class BrowserStoragePrepBatchRepository
  extends BrowserStorageRepository<PrepBatch, string, PrepBatchSnapshot>
  implements PrepBatchRepository
{
  constructor(storage: KeyValueStorage, clock: Clock) {
    super(
      storage,
      STORAGE_KEYS.prepBatches,
      {
        toSnapshot: (batch) => batch.toSnapshot(),
        fromSnapshot: (snapshot) => PrepBatch.fromSnapshot(snapshot, clock),
      },
      (batch) => batch.number,
    );
  }

  async findByStatus(status: PrepBatchStatus): Promise<PrepBatch[]> {
    const batches = await this.findAll();

    return batches.filter((batch) => batch.getStatus() === status);
  }
}

export class BrowserStoragePrepRecipeRepository
  extends BrowserStorageRepository<PrepRecipe, string, PrepRecipeSnapshot>
  implements PrepRecipeRepository
{
  constructor(storage: KeyValueStorage) {
    super(
      storage,
      STORAGE_KEYS.prepRecipes,
      {
        toSnapshot: (recipe) => recipe.toSnapshot(),
        fromSnapshot: PrepRecipe.fromSnapshot,
      },
      (recipe) => recipe.outputIngredientCode,
    );
  }
}
