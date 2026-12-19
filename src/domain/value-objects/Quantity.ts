import { InsufficientStockError, UnitMismatchError, ValidationError } from '../errors/DomainError';

export type Unit = 'g' | 'ml' | 'pcs';

const UNITS: readonly Unit[] = ['g', 'ml', 'pcs'];

/** Immutable whole-number amount of an ingredient in a given unit. */
export class Quantity {
  private constructor(
    private readonly amount: number,
    private readonly unit: Unit,
  ) {}

  static create(amount: number, unit: Unit): Quantity {
    if (!Number.isInteger(amount) || amount < 0) {
      throw new ValidationError('Invalid quantity amount');
    }

    if (!UNITS.includes(unit)) {
      throw new ValidationError('Invalid quantity unit');
    }

    return new Quantity(amount, unit);
  }

  static zero(unit: Unit): Quantity {
    return Quantity.create(0, unit);
  }

  getAmount(): number {
    return this.amount;
  }

  getUnit(): Unit {
    return this.unit;
  }

  isZero(): boolean {
    return this.amount === 0;
  }

  add(other: Quantity): Quantity {
    if (this.unit !== other.unit) {
      throw new UnitMismatchError();
    }

    return Quantity.create(this.amount + other.amount, this.unit);
  }

  subtract(other: Quantity): Quantity {
    if (this.unit !== other.unit) {
      throw new UnitMismatchError();
    }

    if (this.amount < other.amount) {
      throw new InsufficientStockError('Insufficient quantity');
    }

    return Quantity.create(this.amount - other.amount, this.unit);
  }

  multiply(factor: number): Quantity {
    if (!Number.isInteger(factor) || factor < 0) {
      throw new ValidationError('Invalid multiplication factor');
    }

    return Quantity.create(this.amount * factor, this.unit);
  }
}
