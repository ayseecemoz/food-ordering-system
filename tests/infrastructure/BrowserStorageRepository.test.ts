import { describe, expect, it } from 'vitest';
import { AppServices } from '../../src/application/AppServices';
import { Beverage } from '../../src/domain/menu/Beverage';
import { ComboMenu } from '../../src/domain/menu/ComboMenu';
import { Dish } from '../../src/domain/menu/Dish';
import {
  BrowserStorageKitchenStockRepository,
  BrowserStorageMenuRepository,
  BrowserStorageOrderRepository,
  BrowserStoragePrepBatchRepository,
  BrowserStoragePrepRecipeRepository,
  STORAGE_KEYS,
} from '../../src/infrastructure/repositories/BrowserStorageRepositories';
import { MenuSeed } from '../../src/infrastructure/seed/MenuSeed';
import { seedIfEmpty } from '../../src/infrastructure/seed/seedIfEmpty';
import { KitchenStockSeed } from '../../src/infrastructure/seed/KitchenStockSeed';
import { PrepRecipeSeed } from '../../src/infrastructure/seed/PrepRecipeSeed';
import { InMemoryKeyValueStorage } from '../../src/infrastructure/storage/KeyValueStorage';
import { FakeClock } from '../support/FakeClock';
import { orderRequest } from '../support/createTestApp';

/** Builds the app on top of a storage; a new call simulates a page reload. */
function bootApp(storage: InMemoryKeyValueStorage, clock: FakeClock) {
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

async function seed(app: AppServices, clock: FakeClock): Promise<void> {
  await seedIfEmpty(app.repositories.menu, MenuSeed.create());
  await seedIfEmpty(app.repositories.stock, KitchenStockSeed.create(clock));
  await seedIfEmpty(app.repositories.prepRecipes, PrepRecipeSeed.create());
}

describe('BrowserStorageRepository', () => {
  it('restores every menu item kind with the same price and ingredients', async () => {
    const storage = new InMemoryKeyValueStorage();
    const clock = new FakeClock();
    const first = bootApp(storage, clock);

    await seed(first, clock);

    const reloaded = bootApp(storage, clock);
    const original = MenuSeed.create();
    const restored = await reloaded.repositories.menu.findAll();

    expect(restored).toHaveLength(original.length);
    expect(restored.find((i) => i.code === 'D001')).toBeInstanceOf(Dish);
    expect(restored.find((i) => i.code === 'B002')).toBeInstanceOf(Beverage);
    expect(restored.find((i) => i.code === 'C001')).toBeInstanceOf(ComboMenu);

    for (const item of original) {
      const copy = restored.find((candidate) => candidate.code === item.code);

      expect(copy?.price().getAmount()).toBe(item.price().getAmount());
      expect([...(copy?.ingredientsNeeded() ?? [])].map(([c, q]) => [c, q.getAmount()])).toEqual(
        [...item.ingredientsNeeded()].map(([c, q]) => [c, q.getAmount()]),
      );
    }
  });

  it('keeps orders, reservations and history after a page reload', async () => {
    const storage = new InMemoryKeyValueStorage();
    const clock = new FakeClock();
    const before = bootApp(storage, clock);

    await seed(before, clock);

    const order = await before.placeOrder.execute(
      orderRequest([{ menuItemCode: 'D001', quantity: 2 }], {
        isMember: true,
        campaignId: 'member',
      }),
    );

    clock.advanceMinutes(10);
    await before.advanceOrder.execute(order.number);
    await before.receiveStock.execute({ ingredientCode: 'I002', amount: 500 });

    // New objects, same storage: this is what a browser refresh does.
    const after = bootApp(storage, clock);
    const savedOrder = await after.repositories.orders.findById(order.number);
    const beef = await after.repositories.stock.findById('I001');
    const cheese = await after.repositories.stock.findById('I002');

    expect(savedOrder?.getStatus()).toBe('Preparing');
    expect(savedOrder?.getTotal().getAmount()).toBe(532); // 560 - 5%
    expect(savedOrder?.getDiscount().getAmount()).toBe(28);
    expect(savedOrder?.isMember()).toBe(true);
    expect(savedOrder?.getDeliveryAddress()).toBe('Atatürk Cd. 12, Ankara');
    expect(savedOrder?.getStatusHistory().map((e) => e.status)).toEqual(['Cart', 'Placed', 'Preparing']);
    expect(savedOrder?.getStatusHistory()[2]?.date.toISOString()).toBe('2026-06-01T10:10:00.000Z');
    expect(beef?.getOnHand().getAmount()).toBe(4700);
    expect(cheese?.getHistory().at(-1)?.kind).toBe('Receipt');
    expect(cheese?.getOnHand().getAmount()).toBe(3500);
  });

  it('keeps prep batches and continues the numbering after a reload', async () => {
    const storage = new InMemoryKeyValueStorage();
    const clock = new FakeClock();
    const before = bootApp(storage, clock);

    await seed(before, clock);
    await before.createPrepBatch.execute({ outputIngredientCode: 'I006', batchCount: 1 });

    const after = bootApp(storage, clock);
    const next = await after.createPrepBatch.execute({
      outputIngredientCode: 'I010',
      batchCount: 1,
    });

    expect(next.number).toBe('PB-0002');
    expect(await after.repositories.prepBatches.findAll()).toHaveLength(2);
    expect(await after.repositories.prepBatches.findByStatus('Planned')).toHaveLength(2);
  });

  it('does not overwrite saved data when seeding again', async () => {
    const storage = new InMemoryKeyValueStorage();
    const clock = new FakeClock();
    const app = bootApp(storage, clock);

    await seed(app, clock);
    await app.recordStockUsage.execute({
      ingredientCode: 'I001',
      amount: 100,
      reason: 'Waste',
    });

    const reloaded = bootApp(storage, clock);

    await seed(reloaded, clock);

    expect((await reloaded.repositories.stock.findById('I001'))?.getOnHand().getAmount()).toBe(4900);
  });

  it('saves, replaces and deletes by id', async () => {
    const storage = new InMemoryKeyValueStorage();
    const repository = new BrowserStorageMenuRepository(storage);
    const [burger, pizza] = MenuSeed.create();

    await repository.save(burger!);
    await repository.save(pizza!);
    await repository.save(burger!);
    expect(await repository.findAll()).toHaveLength(2);

    await repository.delete('D001');
    expect(await repository.findById('D001')).toBeNull();
    expect((await repository.findAll()).map((item) => item.code)).toEqual(['D002']);
  });

  it('starts empty instead of crashing on corrupted storage', async () => {
    const storage = new InMemoryKeyValueStorage();

    storage.setItem(STORAGE_KEYS.menu, '{not json');

    expect(await new BrowserStorageMenuRepository(storage).findAll()).toEqual([]);

    storage.setItem(STORAGE_KEYS.menu, '{"unexpected":"object"}');

    expect(await new BrowserStorageMenuRepository(storage).findAll()).toEqual([]);
  });
});
