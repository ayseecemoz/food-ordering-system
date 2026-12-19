import { describe, expect, it } from 'vitest';
import {
  EntityNotFoundError,
  InsufficientStockError,
  InvalidStatusTransitionError,
  ValidationError,
} from '../../src/domain/errors/DomainError';
import { createTestApp, orderRequest } from '../support/createTestApp';

describe('Prep batches (F4)', () => {
  it('previews what a batch needs and yields', async () => {
    const { app } = await createTestApp();

    const preview = await app.previewPrepBatch.execute('I006', 3);

    expect(preview.output.getAmount()).toBe(3000);
    expect(preview.canProduce).toBe(true);
    expect(preview.ingredientChecks.map((line) => [line.ingredientCode, line.required.getAmount()])).toEqual([
      ['I007', 1800],
      ['I008', 1050],
      ['I009', 30],
    ]);
  });

  it('completes a batch: raw ingredients out, prepared ingredient in', async () => {
    const { app } = await createTestApp();

    const batch = await app.createPrepBatch.execute({
      outputIngredientCode: 'I006',
      batchCount: 2,
    });

    expect(batch.number).toBe('PB-0001');
    expect(batch.getStatus()).toBe('Planned');
    // Planning alone does not touch stock.
    expect((await app.repositories.stock.findById('I006'))?.getOnHand().getAmount()).toBe(4000);

    await app.completePrepBatch.execute(batch.number);

    const dough = await app.repositories.stock.findById('I006');
    const flour = await app.repositories.stock.findById('I007');

    expect(dough?.getOnHand().getAmount()).toBe(6000);
    expect(flour?.getOnHand().getAmount()).toBe(8800);
    expect(dough?.getHistory().at(-1)?.reason).toBe('Prep batch PB-0001');
    expect(flour?.getHistory().at(-1)?.kind).toBe('Usage');
  });

  it('refuses a batch when raw ingredients are short', async () => {
    const { app } = await createTestApp();

    // 10000 g flour / 600 g = 16 batches at most.
    await expect(
      app.createPrepBatch.execute({
        outputIngredientCode: 'I006',
        batchCount: 17,
      }),
    ).rejects.toBeInstanceOf(InsufficientStockError);
    expect(await app.repositories.prepBatches.findAll()).toHaveLength(0);
  });

  it('re-checks stock at completion and leaves everything unchanged on failure', async () => {
    const { app } = await createTestApp();
    const batch = await app.createPrepBatch.execute({
      outputIngredientCode: 'I006',
      batchCount: 10,
    });

    await app.recordStockUsage.execute({
      ingredientCode: 'I007',
      amount: 9000,
      reason: 'Waste',
    });

    await expect(app.completePrepBatch.execute(batch.number)).rejects.toBeInstanceOf(InsufficientStockError);

    expect((await app.repositories.prepBatches.findById(batch.number))?.getStatus()).toBe('Planned');
    expect((await app.repositories.stock.findById('I006'))?.getOnHand().getAmount()).toBe(4000);
  });

  it('cannot complete or cancel a batch twice', async () => {
    const { app } = await createTestApp();
    const batch = await app.createPrepBatch.execute({
      outputIngredientCode: 'I010',
      batchCount: 1,
    });

    await app.completePrepBatch.execute(batch.number);

    await expect(app.completePrepBatch.execute(batch.number)).rejects.toBeInstanceOf(InvalidStatusTransitionError);
    await expect(app.cancelPrepBatch.execute(batch.number)).rejects.toBeInstanceOf(InvalidStatusTransitionError);
  });

  it('cancels a planned batch without moving stock', async () => {
    const { app } = await createTestApp();
    const batch = await app.createPrepBatch.execute({
      outputIngredientCode: 'I010',
      batchCount: 1,
    });

    const cancelled = await app.cancelPrepBatch.execute(batch.number);

    expect(cancelled.getStatus()).toBe('Cancelled');
    expect((await app.repositories.stock.findById('I010'))?.getOnHand().getAmount()).toBe(2000);
  });

  it('validates the batch count and the recipe', async () => {
    const { app } = await createTestApp();

    await expect(app.createPrepBatch.execute({ outputIngredientCode: 'I006', batchCount: 0 })).rejects.toBeInstanceOf(
      ValidationError,
    );
    await expect(app.createPrepBatch.execute({ outputIngredientCode: 'I001', batchCount: 1 })).rejects.toBeInstanceOf(
      EntityNotFoundError,
    );
  });

  it('lets a prepared ingredient feed an order after a batch', async () => {
    const { app } = await createTestApp();

    // Use up the dough so a pizza cannot be ordered...
    await app.recordStockUsage.execute({
      ingredientCode: 'I006',
      amount: 3900,
      reason: 'Waste',
    });
    await expect(app.placeOrder.execute(orderRequest([{ menuItemCode: 'D002', quantity: 1 }]))).rejects.toBeInstanceOf(
      InsufficientStockError,
    );

    // ...then make more dough and order again.
    const batch = await app.createPrepBatch.execute({
      outputIngredientCode: 'I006',
      batchCount: 1,
    });

    await app.completePrepBatch.execute(batch.number);

    const order = await app.placeOrder.execute(orderRequest([{ menuItemCode: 'D002', quantity: 1 }]));

    expect(order.getStatus()).toBe('Placed');
  });
});

describe('Dashboard (F5)', () => {
  it('summarises orders, revenue, low stock and batches', async () => {
    const { app } = await createTestApp();

    const delivered = await app.placeOrder.execute(orderRequest([{ menuItemCode: 'D001', quantity: 1 }]));

    for (let step = 0; step < 3; step += 1) {
      await app.advanceOrder.execute(delivered.number);
    }

    const cancelled = await app.placeOrder.execute(orderRequest([{ menuItemCode: 'B001', quantity: 1 }]));

    await app.cancelOrder.execute(cancelled.number);
    await app.placeOrder.execute(orderRequest([{ menuItemCode: 'B001', quantity: 2 }]));
    await app.recordStockUsage.execute({
      ingredientCode: 'I003',
      amount: 45,
      reason: 'Event',
    });
    await app.createPrepBatch.execute({
      outputIngredientCode: 'I010',
      batchCount: 1,
    });

    const summary = await app.getDashboardSummary.execute();

    expect(summary.ordersByStatus.Delivered).toBe(1);
    expect(summary.ordersByStatus.Cancelled).toBe(1);
    expect(summary.ordersByStatus.Placed).toBe(1);
    expect(summary.activeOrderCount).toBe(1);
    expect(summary.deliveredRevenue.getAmount()).toBe(280);
    expect(summary.lowStock.map((entry) => entry.ingredientCode)).toContain('I003');
    expect(summary.plannedPrepBatches).toBe(1);
    expect(summary.menuItemCount).toBe(6);
  });
});
