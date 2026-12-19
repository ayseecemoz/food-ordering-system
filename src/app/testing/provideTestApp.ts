import type { EnvironmentProviders, Provider } from '@angular/core';
import { provideRouter } from '@angular/router';

import { AppServices } from '../../application/AppServices';
import { SystemClock } from '../../domain/Clock';
import { InMemoryKitchenStockRepository } from '../../infrastructure/repositories/InMemoryKitchenStockRepository';
import { InMemoryMenuRepository } from '../../infrastructure/repositories/InMemoryMenuRepository';
import { InMemoryOrderRepository } from '../../infrastructure/repositories/InMemoryOrderRepository';
import { InMemoryPrepBatchRepository } from '../../infrastructure/repositories/InMemoryPrepBatchRepository';
import { InMemoryPrepRecipeRepository } from '../../infrastructure/repositories/InMemoryPrepRecipeRepository';
import { KitchenStockSeed } from '../../infrastructure/seed/KitchenStockSeed';
import { MenuSeed } from '../../infrastructure/seed/MenuSeed';
import { PrepRecipeSeed } from '../../infrastructure/seed/PrepRecipeSeed';
import { InMemoryKeyValueStorage } from '../../infrastructure/storage/KeyValueStorage';
import { APP_SERVICES, APP_STORAGE } from '../di/tokens';

/** Providers that run a page on seeded in-memory repositories (for specs). */
export async function provideTestApp(): Promise<(Provider | EnvironmentProviders)[]> {
  const clock = new SystemClock();
  const repositories = {
    menu: new InMemoryMenuRepository(),
    stock: new InMemoryKitchenStockRepository(),
    orders: new InMemoryOrderRepository(),
    prepBatches: new InMemoryPrepBatchRepository(),
    prepRecipes: new InMemoryPrepRecipeRepository(),
  };

  for (const item of MenuSeed.create()) await repositories.menu.save(item);
  for (const stock of KitchenStockSeed.create(clock)) await repositories.stock.save(stock);
  for (const recipe of PrepRecipeSeed.create()) await repositories.prepRecipes.save(recipe);

  return [
    provideRouter([]),
    { provide: APP_SERVICES, useValue: new AppServices(repositories, clock) },
    { provide: APP_STORAGE, useValue: new InMemoryKeyValueStorage() },
  ];
}
