
import { MenuItem } from "../menu/MenuItem";
import { Money } from "../value-objects/Money";

export class OrderLine {
  private quantity: number;

  constructor(
    public readonly menuItem: MenuItem,
    quantity: number
  ) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error("Quantity must be a positive integer");
    }

    this.quantity = quantity;
  }

  getQuantity(): number {
    return this.quantity;
  }

  getMenuItem(): MenuItem {
    return this.menuItem;
  }

  getSubtotal(): Money {
    return Money.create(
      this.menuItem.price().getAmount() * this.quantity
    );
  }

  increaseQuantity(amount: number): void {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new Error("Invalid quantity");
    }

    this.quantity += amount;
  }

  decreaseQuantity(amount: number): void {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new Error("Invalid quantity");
    }

    if (amount > this.quantity) {
      throw new Error("Insufficient order quantity");
    }

    this.quantity -= amount;
  }
}
