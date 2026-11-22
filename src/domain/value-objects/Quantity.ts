
export type Unit = "g" | "ml" | "pcs";

export class Quantity {
  private constructor(
    private readonly amount: number,
    private readonly unit: Unit
  ) {}

  static create(amount: number, unit: Unit): Quantity {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error("Invalid quantity amount");
    }

    if (!["g", "ml", "pcs"].includes(unit)) {
      throw new Error("Invalid quantity unit");
    }

    return new Quantity(amount, unit);
  }

  getAmount(): number {
    return this.amount;
  }

  getUnit(): Unit {
    return this.unit;
  }

  add(other: Quantity): Quantity {
    if (this.unit !== other.unit) {
      throw new Error("Unit mismatch");
    }

    return Quantity.create(this.amount + other.amount, this.unit);
  }

  subtract(other: Quantity): Quantity {
    if (this.unit !== other.unit) {
      throw new Error("Unit mismatch");
    }

    if (this.amount < other.amount) {
      throw new Error("Insufficient quantity");
    }

    return Quantity.create(this.amount - other.amount, this.unit);
  }
}

