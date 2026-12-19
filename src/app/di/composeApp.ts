import { AppServices } from '../../application/AppServices';
import type { Clock } from '../../domain/Clock';
import { SystemClock } from '../../domain/Clock';
import {
  BrowserStorageKitchenStockRepository,
  BrowserStorageMenuRepository,
  BrowserStorageOrderRepository,
  BrowserStoragePrepBatchRepository,
  BrowserStoragePrepRecipeRepository,
  STORAGE_KEYS,
} from '../../infrastructure/repositories/BrowserStorageRepositories';
import { KitchenStockSeed } from '../../infrastructure/seed/KitchenStockSeed';
import { MenuSeed } from '../../infrastructure/seed/MenuSeed';
import { PrepRecipeSeed } from '../../infrastructure/seed/PrepRecipeSeed';
import { seedIfEmpty } from '../../infrastructure/seed/seedIfEmpty';
import type { KeyValueStorage } from '../../infrastructure/storage/KeyValueStorage';
import { InMemoryKeyValueStorage } from '../../infrastructure/storage/KeyValueStorage';

/** Browser storage when available, otherwise a non-persistent fallback. */
export function pickStorage(): KeyValueStorage {
  try {
    const probe = 'lezzet.probe';

    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);

    return window.localStorage;
  } catch {
    console.warn('localStorage is not available; data will not be saved.');

    return new InMemoryKeyValueStorage();
  }
}

export function buildAppServices(storage: KeyValueStorage, clock: Clock = new SystemClock()): AppServices {
  return new AppServices(
    {
      menu: new BrowserStorageMenuRepository(storage),
      stock: new BrowserStorageKitchenStockRepository(storage, clock),
      orders: new BrowserStorageOrderRepository(storage, clock),
      prepBatches: new BrowserStoragePrepBatchRepository(storage, clock),
      prepRecipes: new BrowserStoragePrepRecipeRepository(storage),
    },
    clock,
  );
}

/** Loads the starting data into any repository that is still empty. */
export async function seedAppData(services: AppServices, clock: Clock): Promise<void> {
  const { menu, stock, prepRecipes } = services.repositories;

  await seedIfEmpty(menu, MenuSeed.create());
  await seedIfEmpty(stock, KitchenStockSeed.create(clock));
  await seedIfEmpty(prepRecipes, PrepRecipeSeed.create());
}

/** Wipes everything the app stored and loads the starting data again. */
export async function resetAppData(storage: KeyValueStorage, services: AppServices): Promise<void> {
  for (const key of Object.values(STORAGE_KEYS)) {
    storage.removeItem(key);
  }

  await seedAppData(services, services.clock);
}
