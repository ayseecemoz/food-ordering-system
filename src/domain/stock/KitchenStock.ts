import type { Clock } from '../Clock';
import { InsufficientStockError, UnitMismatchError, ValidationError } from '../errors/DomainError';
import { Quantity } from '../value-objects/Quantity';

import type { IngredientSnapshot } from './Ingredients';
import { Ingredient } from './Ingredients';

export type StockRecordKind = 'Receipt' | 'Usage' | 'CountAdjustment';

export interface StockRecord {
  date: Date;
  kind: StockRecordKind;
  /** Absolute size of the movement. */
  quantity: Quantity;
  /** Signed change of the on-hand amount (+ in, - out). */
  delta: number;
  resultingBalance: Quantity;
  reason?: string;
}

export interface StockRecordSnapshot {
  date: string;
  kind: StockRecordKind;
  amount: number;
  delta: number;
  resultingBalance: number;
  reason?: string;
}

export interface KitchenStockSnapshot {
  ingredient: IngredientSnapshot;
  onHand: number;
  reserved: number;
  history: StockRecordSnapshot[];
}

/**
 * Stock of one ingredient. It owns its movement history (composition):
 * records exist only inside the stock and can only be added through the
 * stock's own methods.
 */
export class KitchenStock {
  private onHand: Quantity;
  private reserved: Quantity;
  private history: StockRecord[] = [];

  constructor(
    public readonly ingredient: Ingredient,
    openingStock: Quantity,
    private readonly clock: Clock,
  ) {
    if (openingStock.getUnit() !== ingredient.unit) {
      throw new UnitMismatchError();
    }

    this.onHand = openingStock;
    this.reserved = Quantity.zero(ingredient.unit);
  }

  getOnHand(): Quantity {
    return this.onHand;
  }

  getReserved(): Quantity {
    return this.reserved;
  }

  getAvailable(): Quantity {
    return this.onHand.subtract(this.reserved);
  }

  isBelowReorderLevel(): boolean {
    return this.getAvailable().getAmount() <= this.ingredient.reorderLevel.getAmount();
  }

  getHistory(): StockRecord[] {
    return this.history.map((record) => ({
      ...record,
      date: new Date(record.date),
    }));
  }

  private checkUnit(quantity: Quantity): void {
    if (quantity.getUnit() !== this.ingredient.unit) {
      throw new UnitMismatchError();
    }
  }

  private requirePositive(quantity: Quantity): void {
    this.checkUnit(quantity);

    if (quantity.isZero()) {
      throw new ValidationError('Quantity must be greater than zero');
    }
  }

  receipt(quantity: Quantity, reason?: string): void {
    this.requirePositive(quantity);

    this.onHand = this.onHand.add(quantity);

    this.addRecord('Receipt', quantity, quantity.getAmount(), reason);
  }

  usage(quantity: Quantity, reason: string): void {
    this.requirePositive(quantity);

    if (!reason.trim()) {
      throw new ValidationError('Usage reason is required');
    }

    if (quantity.getAmount() > this.getAvailable().getAmount()) {
      throw new InsufficientStockError('Insufficient stock');
    }

    this.onHand = this.onHand.subtract(quantity);

    this.addRecord('Usage', quantity, -quantity.getAmount(), reason);
  }

  reserve(quantity: Quantity): void {
    this.requirePositive(quantity);

    if (quantity.getAmount() > this.getAvailable().getAmount()) {
      throw new InsufficientStockError('Insufficient stock');
    }

    this.reserved = this.reserved.add(quantity);
  }

  releaseReservation(quantity: Quantity): void {
    this.requirePositive(quantity);

    this.reserved = this.reserved.subtract(quantity);
  }

  consumeReserved(quantity: Quantity, reason = 'Cooking'): void {
    this.requirePositive(quantity);

    const nextOnHand = this.onHand.subtract(quantity);
    const nextReserved = this.reserved.subtract(quantity);

    this.onHand = nextOnHand;
    this.reserved = nextReserved;

    this.addRecord('Usage', quantity, -quantity.getAmount(), reason);
  }

  countAdjustment(countedQuantity: Quantity, reason: string): void {
    this.checkUnit(countedQuantity);

    if (!reason.trim()) {
      throw new ValidationError('Adjustment reason is required');
    }

    if (countedQuantity.getAmount() < this.reserved.getAmount()) {
      throw new ValidationError('Counted stock cannot be below reserved stock');
    }

    const difference = countedQuantity.getAmount() - this.onHand.getAmount();

    this.onHand = countedQuantity;

    this.addRecord('CountAdjustment', Quantity.create(Math.abs(difference), this.ingredient.unit), difference, reason);
  }

  private addRecord(kind: StockRecordKind, quantity: Quantity, delta: number, reason?: string): void {
    this.history.push({
      date: this.clock.now(),
      kind,
      quantity,
      delta,
      resultingBalance: this.onHand,
      ...(reason !== undefined && reason.trim() ? { reason } : {}),
    });
  }

  toSnapshot(): KitchenStockSnapshot {
    return {
      ingredient: this.ingredient.toSnapshot(),
      onHand: this.onHand.getAmount(),
      reserved: this.reserved.getAmount(),
      history: this.history.map((record) => ({
        date: record.date.toISOString(),
        kind: record.kind,
        amount: record.quantity.getAmount(),
        delta: record.delta,
        resultingBalance: record.resultingBalance.getAmount(),
        ...(record.reason !== undefined ? { reason: record.reason } : {}),
      })),
    };
  }

  static fromSnapshot(snapshot: KitchenStockSnapshot, clock: Clock): KitchenStock {
    const ingredient = Ingredient.fromSnapshot(snapshot.ingredient);
    const unit = ingredient.unit;
    const stock = new KitchenStock(ingredient, Quantity.create(snapshot.onHand, unit), clock);

    stock.reserved = Quantity.create(snapshot.reserved, unit);
    stock.history = snapshot.history.map((record) => ({
      date: new Date(record.date),
      kind: record.kind,
      quantity: Quantity.create(record.amount, unit),
      delta: record.delta,
      resultingBalance: Quantity.create(record.resultingBalance, unit),
      ...(record.reason !== undefined ? { reason: record.reason } : {}),
    }));

    return stock;
  }
}
