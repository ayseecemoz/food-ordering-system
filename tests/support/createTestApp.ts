import { AppServices } from '../../src/application/AppServices';
import { InMemoryKitchenStockRepository } from '../../src/infrastructure/repositories/InMemoryKitchenStockRepository';
import { InMemoryMenuRepository } from '../../src/infrastructure/repositories/InMemoryMenuRepository';
import { InMemoryOrderRepository } from '../../src/infrastructure/repositories/InMemoryOrderRepository';
import { InMemoryPrepBatchRepository } from '../../src/infrastructure/repositories/InMemoryPrepBatchRepository';
import { InMemoryPrepRecipeRepository } from '../../src/infrastructure/repositories/InMemoryPrepRecipeRepository';
import { KitchenStockSeed } from '../../src/infrastructure/seed/KitchenStockSeed';
import { MenuSeed } from '../../src/infrastructure/seed/MenuSeed';
import { PrepRecipeSeed } from '../../src/infrastructure/seed/PrepRecipeSeed';
import { seedIfEmpty } from '../../src/infrastructure/seed/seedIfEmpty';
import { FakeClock } from './FakeClock';

/** The whole application on in-memory repositories and a fake clock. */
export async function createTestApp(): Promise<{
  app: AppServices;
  clock: FakeClock;
}> {
  const clock = new FakeClock();
  const app = new AppServices(
    {
      menu: new InMemoryMenuRepository(),
      stock: new InMemoryKitchenStockRepository(),
      orders: new InMemoryOrderRepository(),
      prepBatches: new InMemoryPrepBatchRepository(),
      prepRecipes: new InMemoryPrepRecipeRepository(),
    },
    clock,
  );

  await seedIfEmpty(app.repositories.menu, MenuSeed.create());
  await seedIfEmpty(app.repositories.stock, KitchenStockSeed.create(clock));
  await seedIfEmpty(app.repositories.prepRecipes, PrepRecipeSeed.create());

  return { app, clock };
}

export const ADDRESS = 'Atatürk Cd. 12, Ankara';

export function orderRequest(
  lines: { menuItemCode: string; quantity: number }[],
  overrides: Partial<{
    customerId: string;
    deliveryAddress: string;
    isMember: boolean;
    campaignId: string;
  }> = {},
) {
  return {
    customerId: 'C001',
    deliveryAddress: ADDRESS,
    isMember: false,
    campaignId: 'none',
    lines,
    ...overrides,
  };
}
