import { describe, it, expect } from 'vitest';
import { InMemoryKitchenStockRepository } from '../../src/infrastructure/repositories/InMemoryKitchenStockRepository';
import { Ingredient } from '../../src/domain/stock/Ingredients';
import { KitchenStock } from '../../src/domain/stock/KitchenStock';
import { Quantity } from '../../src/domain/value-objects/Quantity';
import { FakeClock } from '../support/FakeClock';

function createStock(code: string, name: string): KitchenStock {
  const ingredient = new Ingredient(code, name, 'g', Quantity.create(100, 'g'));

  return new KitchenStock(ingredient, Quantity.create(500, 'g'), new FakeClock());
}

describe('InMemoryKitchenStockRepository', () => {
  it('should save and find stock by ingredient', async () => {
    const repository = new InMemoryKitchenStockRepository();
    const stock = createStock('ING001', 'Flour');

    await repository.save(stock);

    const result = await repository.findById(stock.ingredient.code);

    expect(result).toBe(stock);
  });

  it('should return all saved stocks', async () => {
    const repository = new InMemoryKitchenStockRepository();

    const flour = createStock('ING001', 'Flour');
    const sugar = createStock('ING002', 'Sugar');

    await repository.save(flour);
    await repository.save(sugar);

    const result = await repository.findAll();

    expect(result).toHaveLength(2);
    expect(result).toContain(flour);
    expect(result).toContain(sugar);
  });

  it('should return null when stock does not exist', async () => {
    const repository = new InMemoryKitchenStockRepository();
    const ingredient = createStock('ING999', 'Unknown').ingredient;

    const result = await repository.findById(ingredient.code);

    expect(result).toBeNull();
  });

  it('should update existing stock with the same ingredient code', async () => {
    const repository = new InMemoryKitchenStockRepository();

    const original = createStock('ING001', 'Flour');
    const updated = createStock('ING001', 'Flour');

    await repository.save(original);
    await repository.save(updated);

    const result = await repository.findAll();

    expect(result).toHaveLength(1);
    expect(result[0]).toBe(updated);
  });
});
