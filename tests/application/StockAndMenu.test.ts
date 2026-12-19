import { describe, expect, it } from 'vitest';
import {
  EntityNotFoundError,
  InsufficientStockError,
  UnitMismatchError,
  ValidationError,
} from '../../src/domain/errors/DomainError';
import { Quantity } from '../../src/domain/value-objects/Quantity';
import { createTestApp } from '../support/createTestApp';

describe('Kitchen stock (F2)', () => {
  it('receives goods and records a signed history entry', async () => {
    const { app, clock } = await createTestApp();

    clock.advanceMinutes(30);
    const stock = await app.receiveStock.execute({
      ingredientCode: 'I001',
      amount: 1000,
      note: 'Supplier delivery',
    });

    const record = stock.getHistory().at(-1);

    expect(stock.getOnHand().getAmount()).toBe(6000);
    expect(record?.kind).toBe('Receipt');
    expect(record?.delta).toBe(1000);
    expect(record?.reason).toBe('Supplier delivery');
    expect(record?.date.toISOString()).toBe('2026-06-01T10:30:00.000Z');
  });

  it('records usage with a reason and rejects usage beyond available stock', async () => {
    const { app } = await createTestApp();

    const stock = await app.recordStockUsage.execute({
      ingredientCode: 'I002',
      amount: 200,
      reason: 'Spoiled',
    });

    expect(stock.getOnHand().getAmount()).toBe(2800);
    expect(stock.getHistory().at(-1)?.delta).toBe(-200);

    await expect(
      app.recordStockUsage.execute({
        ingredientCode: 'I002',
        amount: 99999,
        reason: 'Too much',
      }),
    ).rejects.toBeInstanceOf(InsufficientStockError);

    await expect(
      app.recordStockUsage.execute({
        ingredientCode: 'I002',
        amount: 10,
        reason: ' ',
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it('corrects the stock after a physical count', async () => {
    const { app } = await createTestApp();

    const stock = await app.adjustStockCount.execute({
      ingredientCode: 'I003',
      countedAmount: 44,
      reason: 'Monthly count',
    });
    const record = stock.getHistory().at(-1);

    expect(stock.getOnHand().getAmount()).toBe(44);
    expect(record?.kind).toBe('CountAdjustment');
    expect(record?.delta).toBe(-6);
    expect(record?.quantity.getAmount()).toBe(6);
    expect(record?.resultingBalance.getAmount()).toBe(44);
  });

  it('does not allow a count below the reserved amount', async () => {
    const { app } = await createTestApp();

    await app.repositories.stock.findById('I003').then(async (stock) => {
      stock?.reserve(Quantity.create(20, 'pcs'));
      if (stock) await app.repositories.stock.save(stock);
    });

    await expect(
      app.adjustStockCount.execute({
        ingredientCode: 'I003',
        countedAmount: 10,
        reason: 'Count',
      }),
    ).rejects.toThrow('Counted stock cannot be below reserved stock');
  });

  it('rejects zero amounts, unknown ingredients and wrong units', async () => {
    const { app } = await createTestApp();

    await expect(app.receiveStock.execute({ ingredientCode: 'I001', amount: 0 })).rejects.toBeInstanceOf(
      ValidationError,
    );
    await expect(app.receiveStock.execute({ ingredientCode: 'NOPE', amount: 5 })).rejects.toBeInstanceOf(
      EntityNotFoundError,
    );

    const stock = await app.getStockHistory.execute('I001');

    expect(() => stock.receipt(Quantity.create(5, 'ml'))).toThrow(UnitMismatchError);
  });

  it('lists stocks sorted by code and flags low stock', async () => {
    const { app } = await createTestApp();

    await app.recordStockUsage.execute({
      ingredientCode: 'I003',
      amount: 45,
      reason: 'Event',
    });

    const stocks = await app.getKitchenStocks.execute();
    const codes = stocks.map((stock) => stock.ingredient.code);

    expect(codes).toEqual([...codes].sort());
    expect(stocks.find((stock) => stock.ingredient.code === 'I003')?.isBelowReorderLevel()).toBe(true);
    expect(stocks.find((stock) => stock.ingredient.code === 'I001')?.isBelowReorderLevel()).toBe(false);
  });
});

describe('Menu (F1)', () => {
  it('searches by name, code and category ignoring case', async () => {
    const { app } = await createTestApp();

    expect((await app.getMenuItems.execute({ query: 'burger' })).length).toBe(3);
    expect((await app.getMenuItems.execute({ query: ' D002 ' })).map((i) => i.code)).toEqual(['D002']);
    expect((await app.getMenuItems.execute({ query: 'beverage' })).length).toBe(2);
    expect(await app.getMenuItems.execute({ query: 'sushi' })).toEqual([]);
  });

  it('filters by category and combines it with a search', async () => {
    const { app } = await createTestApp();

    const drinks = await app.getMenuItems.execute({ category: 'Beverage' });
    const latte = await app.getMenuItems.execute({
      category: 'Beverage',
      query: 'large',
    });

    expect(drinks.map((item) => item.code)).toEqual(['B001', 'B002']);
    expect(latte.map((item) => item.code)).toEqual(['B002']);
  });

  it('shows price and ingredient names for a menu item', async () => {
    const { app } = await createTestApp();

    const detail = await app.getMenuItemDetail.execute('D002');

    expect(detail.price.getAmount()).toBe(320);
    expect(detail.ingredients.map((line) => [line.ingredientName, line.quantity.getAmount()])).toEqual([
      ['Dough', 200],
      ['Cheese', 100],
      ['Tomato Sauce', 80],
    ]);
    await expect(app.getMenuItemDetail.execute('X1')).rejects.toBeInstanceOf(EntityNotFoundError);
  });

  it('prices a combo at 15% off and merges ingredient needs', async () => {
    const { app } = await createTestApp();

    const detail = await app.getMenuItemDetail.execute('C001');

    expect(detail.price.getAmount()).toBe(340); // (280 + 120) * 0.85
    expect(detail.ingredients).toHaveLength(4);
  });

  it('only uses ingredient codes that exist in the seeded stock', async () => {
    const { app } = await createTestApp();
    const stockCodes = new Set((await app.repositories.stock.findAll()).map((s) => s.ingredient.code));

    for (const item of await app.repositories.menu.findAll()) {
      for (const code of item.ingredientsNeeded().keys()) {
        expect(stockCodes.has(code)).toBe(true);
      }
    }
    for (const recipe of await app.repositories.prepRecipes.findAll()) {
      expect(stockCodes.has(recipe.outputIngredientCode)).toBe(true);
      for (const code of recipe.requirementsFor(1).keys()) {
        expect(stockCodes.has(code)).toBe(true);
      }
    }
  });
});
