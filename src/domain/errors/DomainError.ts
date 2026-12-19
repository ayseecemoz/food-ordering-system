/**
 * Common base class of every business-rule violation in the domain.
 * Presentation code can catch `DomainError` to show a friendly message
 * and let unexpected (technical) errors bubble up.
 */
export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/** An input value or object state is not acceptable. */
export class ValidationError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}

/** Two quantities with different units were combined. */
export class UnitMismatchError extends DomainError {
  constructor(message = 'Unit mismatch') {
    super(message);
  }
}

/** The kitchen does not have enough of an ingredient. */
export class InsufficientStockError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}

/** A document was moved to a status that is not reachable from its current one. */
export class InvalidStatusTransitionError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}

/** A requested entity does not exist. */
export class EntityNotFoundError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}
