import { UnitMismatchError, ValidationError } from '../errors/DomainError';
import type { Unit } from '../value-objects/Quantity';
import { Quantity } from '../value-objects/Quantity';

export interface IngredientSnapshot {
  code: string;
  name: string;
  unit: Unit;
  reorderLevel: number;
  prepared: boolean;
}

export class Ingredient {
  constructor(
    public readonly code: string,
    public readonly name: string,
    public readonly unit: Unit,
    public readonly reorderLevel: Quantity,
    /** True when the kitchen makes it in-house through a prep batch. */
    public readonly prepared: boolean = false,
  ) {
    if (!code.trim() || !name.trim()) {
      throw new ValidationError('Ingredient code and name are required');
    }

    if (reorderLevel.getUnit() !== unit) {
      throw new UnitMismatchError();
    }
  }

  toSnapshot(): IngredientSnapshot {
    return {
      code: this.code,
      name: this.name,
      unit: this.unit,
      reorderLevel: this.reorderLevel.getAmount(),
      prepared: this.prepared,
    };
  }

  static fromSnapshot(snapshot: IngredientSnapshot): Ingredient {
    return new Ingredient(
      snapshot.code,
      snapshot.name,
      snapshot.unit,
      Quantity.create(snapshot.reorderLevel, snapshot.unit),
      snapshot.prepared,
    );
  }
}
