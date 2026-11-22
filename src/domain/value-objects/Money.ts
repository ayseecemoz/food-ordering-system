export class Money {
  private constructor(
    private readonly amount: number
  ) {}

  static create(amount: number): Money {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error("Invalid money amount");
    }

    return new Money(amount);
  }

  getAmount(): number {
    return this.amount;
  }

  add(other: Money): Money {
    return Money.create(this.amount + other.amount);
  }

  subtract(other: Money): Money {
    if (this.amount < other.amount) {
      throw new Error("Insufficient money");
    }

    return Money.create(this.amount - other.amount);
  }
}