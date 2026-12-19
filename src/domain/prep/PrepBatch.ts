import type { Clock } from '../Clock';
import type { TrackingSnapshot } from '../TrackedDocument';
import { TrackedDocument } from '../TrackedDocument';
import { ValidationError } from '../errors/DomainError';
import type { Quantity } from '../value-objects/Quantity';

import type { PrepRecipeSnapshot } from './PrepRecipe';
import { PrepRecipe } from './PrepRecipe';

export type PrepBatchStatus = 'Planned' | 'Completed' | 'Cancelled';

export interface PrepBatchSnapshot extends TrackingSnapshot<PrepBatchStatus> {
  number: string;
  recipe: PrepRecipeSnapshot;
  batchCount: number;
}

/**
 * A planned production run of a prepared ingredient. The batch only knows
 * what it needs and what it yields; moving stock is done by the use cases.
 */
export class PrepBatch extends TrackedDocument<PrepBatchStatus> {
  constructor(
    number: string,
    private readonly recipe: PrepRecipe,
    private readonly batchCount: number,
    clock: Clock,
  ) {
    super(number, clock, 'Planned');

    if (!Number.isInteger(batchCount) || batchCount <= 0) {
      throw new ValidationError('Batch count must be a positive integer');
    }
  }

  getOutputIngredientCode(): string {
    return this.recipe.outputIngredientCode;
  }

  getBatchCount(): number {
    return this.batchCount;
  }

  getRequirements(): Map<string, Quantity> {
    return this.recipe.requirementsFor(this.batchCount);
  }

  getOutput(): Quantity {
    return this.recipe.outputFor(this.batchCount);
  }

  complete(): void {
    this.transitionTo('Completed', ['Planned']);
  }

  cancel(): void {
    this.transitionTo('Cancelled', ['Planned']);
  }

  toSnapshot(): PrepBatchSnapshot {
    return {
      ...this.trackingSnapshot(),
      number: this.number,
      recipe: this.recipe.toSnapshot(),
      batchCount: this.batchCount,
    };
  }

  static fromSnapshot(snapshot: PrepBatchSnapshot, clock: Clock): PrepBatch {
    const batch = new PrepBatch(snapshot.number, PrepRecipe.fromSnapshot(snapshot.recipe), snapshot.batchCount, clock);

    batch.restoreTracking(snapshot);

    return batch;
  }
}
