export class Money {
  private constructor(
    private readonly minorUnits: number
  ) {}

  static create(amount: number): Money {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error("Invalid money amount");
    }

    const kuruş = Math.floor(amount * 100 + 0.5);
    return new Money(kuruş);
  }

  getAmount(): number {
    return this.minorUnits / 100;
  }

  add(other: Money): Money {
    return new Money(this.minorUnits + other.minorUnits);
  }

  subtract(other: Money): Money {
    if (this.minorUnits < other.minorUnits) {
      throw new Error("Insufficient money");
    }

    return new Money(this.minorUnits - other.minorUnits);
  }

  multiply(factor: number): Money {
    if (!Number.isFinite(factor) || factor < 0) {
      throw new Error("Invalid multiplication factor");
    }

    return new Money(
      Math.floor(this.minorUnits * factor + 0.5)
    );
  }

  isLessThan(other: Money): boolean {
    return this.minorUnits < other.minorUnits;
  }
}
