import { EntityNotFoundError, InsufficientStockError, UnitMismatchError } from '../../domain/errors/DomainError';
import type { KitchenStock } from '../../domain/stock/KitchenStock';
import type { Quantity } from '../../domain/value-objects/Quantity';
import type { KitchenStockRepository } from '../repositories/KitchenStockRepository';

/** One ingredient of a requirement list compared with what is in stock. */
export interface StockCheckLine {
  ingredientCode: string;
  ingredientName: string;
  required: Quantity;
  available: Quantity;
  sufficient: boolean;
}

export async function loadStock(repository: KitchenStockRepository, ingredientCode: string): Promise<KitchenStock> {
  const stock = await repository.findById(ingredientCode);

  if (!stock) {
    throw new EntityNotFoundError(`Ingredient ${ingredientCode} is not in the kitchen stock`);
  }

  return stock;
}

export async function loadStocks(
  repository: KitchenStockRepository,
  ingredientCodes: Iterable<string>,
): Promise<Map<string, KitchenStock>> {
  const result = new Map<string, KitchenStock>();

  for (const code of ingredientCodes) {
    result.set(code, await loadStock(repository, code));
  }

  return result;
}

export async function saveStocks(repository: KitchenStockRepository, stocks: Iterable<KitchenStock>): Promise<void> {
  for (const stock of stocks) {
    await repository.save(stock);
  }
}

export function checkRequirements(
  requirements: ReadonlyMap<string, Quantity>,
  stocks: ReadonlyMap<string, KitchenStock>,
): StockCheckLine[] {
  const lines: StockCheckLine[] = [];

  for (const [code, required] of requirements) {
    const stock = stocks.get(code);

    if (!stock) {
      throw new EntityNotFoundError(`Ingredient ${code} is not in the kitchen stock`);
    }

    if (stock.ingredient.unit !== required.getUnit()) {
      throw new UnitMismatchError();
    }

    const available = stock.getAvailable();

    lines.push({
      ingredientCode: code,
      ingredientName: stock.ingredient.name,
      required,
      available,
      sufficient: required.getAmount() <= available.getAmount(),
    });
  }

  return lines;
}

export function assertSufficient(lines: readonly StockCheckLine[]): void {
  const missing = lines.filter((line) => !line.sufficient);

  if (missing.length === 0) {
    return;
  }

  const details = missing
    .map(
      (line) =>
        `${line.ingredientName} (need ${line.required.getAmount()} ${line.required.getUnit()}, ` +
        `available ${line.available.getAmount()} ${line.available.getUnit()})`,
    )
    .join(', ');

  throw new InsufficientStockError(`Not enough stock: ${details}`);
}

export function formatDocumentNumber(prefix: string, sequence: number): string {
  return `${prefix}-${String(sequence).padStart(4, '0')}`;
}
